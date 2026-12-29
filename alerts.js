import * as webpush from 'web-push'
import {createECDH,hkdfSync} from 'node:crypto'
const base='https://zgumdksfwovfcstghzao.supabase.co'
const apikey='sb_publishable_Iaf5XtEgdtE60OCL4SnlNQ_1MMoluNC'
const table='/rest/v1/phone_reminders'
const origin='https://suvadu-kuralcraft.onrender.com'
const attempts=new Map()
export function validDevice(device){
 try{
  const u=new URL(device.endpoint)
  return u.protocol==='https:'&&!u.port&&!u.username&&!u.password&&
   /^(fcm\.googleapis\.com|([a-z0-9-]+\.)*push\.apple\.com|([a-z0-9-]+\.)*push\.services\.mozilla\.com|([a-z0-9-]+\.)*notify\.windows\.com)$/.test(u.hostname)&&
   /^[\w-]{87}$/.test(device.keys.p256dh)&&/^[\w-]{22}$/.test(device.keys.auth)
 }catch{return false}
}
export function vapid(seed){
 if(!seed||seed.length<32)return null
 const pair=createECDH('prime256v1')
 const key=Buffer.from(hkdfSync('sha256',seed,'suvadu','push-v1',32))
 pair.setPrivateKey(key)
 return {subject:origin,publicKey:pair.getPublicKey().toString('base64url'),privateKey:key.toString('base64url')}
}
const keys=vapid(process.env.SUVADU_PUSH_SEED)
const headers={apikey,'content-type':'application/json'}
async function api(path,method,body,bearer){
 const r=await fetch(base+path,{method,headers:{...headers,...(bearer?{Authorization:'Bearer '+bearer}:{})},
 body:JSON.stringify(body),redirect:'error',signal:AbortSignal.timeout(12000)})
 if(!r.ok)throw Error(String(r.status))
 const text=await r.text()
 return text.trim()?JSON.parse(text):null
}
const cookie=(k,v,seconds)=>'__Host-sv'+k+'='+v+'; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age='+seconds
export async function alerts(req,res,send){
 const action=req.url.slice('/alerts/'.length)
 const read=k=>(req.headers.cookie||'').split(/; */).find(c=>c.startsWith('__Host-sv'+k+'='))?.split('=')[1]
 const session=d=>res.setHeader('Set-Cookie',[cookie('a',d?.access_token||'',d?d.expires_in-60:0),cookie('r',d?.refresh_token||'',d?2592000:0)])
 try{
  if(req.method!=='POST'||(action!=='deliver'&&(req.headers.origin!==origin||req.headers['x-folio']!=='1')))return send(403,{error:'Open Suvadu to continue.'})
  let buf=''
  req.setEncoding('utf8')
  for await(const part of req){buf+=part;if(buf.length>(action==='sync'?3200000:6000))return send(413,{error:'Request too large.'})}
  const data=JSON.parse(buf)
  if(action==='deliver'){
   if(!keys||!/^[a-f\d-]{36}$/.test(data.code))return send(400,{})
   const item=await api('/rest/v1/rpc/take_alert','POST',{code:data.code})
   if(!item||!validDevice(item.device))return send(404,{})
   for(let attempt=0;;attempt++){
    try{
      await webpush.sendNotification(item.device,JSON.stringify({title:item.label,id:item.id}),{vapidDetails:keys,TTL:3600,urgency:'high',timeout:10000})
      break
    }catch(err){
     if(attempt>=2||(err.statusCode<500&&err.statusCode!==429))throw err
     await new Promise(resolve=>setTimeout(resolve,1500*(attempt+1)))
    }
   }
   return send(200,{ok:true})
  }
  if(action==='logout'){
   session(null)
   if(read('a'))await api('/auth/v1/logout?scope=local','POST',{},read('a')).catch(()=>{})
   return send(200,{ok:true})
  }
  if(['signup','login'].includes(action)){
   const username=String(data.username).trim().toLowerCase()
   if(!/^[a-z0-9_]{3,24}$/.test(username)||typeof data.password!=='string'||data.password.length<12||Buffer.byteLength(data.password)>72)return send(400,{error:'Use 3–24 letters, digits or underscores and a password of 12–72 bytes.'})
   const ip=req.headers['x-forwarded-for']?.split(',').at(-1)||req.socket.remoteAddress
   const minute=Math.floor(Date.now()/60000)
   for(const [k,v] of attempts)if(v.minute!==minute)attempts.delete(k)
   const record=attempts.get(ip)||{minute,count:0}
   attempts.set(ip,record)
   if(++record.count>10)return send(429,{error:'Wait a minute before retrying.'})
   const d=await api('/auth/v1/'+(action==='signup'?'signup':'token?grant_type=password'),'POST',{email:username+'@accounts.suvadu.invalid',password:data.password})
   if(!d.access_token)throw Error()
   session(d)
   return send(200,{ok:true})
  }
  let token=read('a')
  if(!token&&read('r')){
   const d=await api('/auth/v1/token?grant_type=refresh_token','POST',{refresh_token:read('r')})
   session(d);token=d.access_token
  }
  if(!token)return send(200,{username:null})
  if(action==='sync'){
   const {account,field,content,previous,stamp}=data
   if(!/^[a-f0-9-]{36}$/.test(account))return send(400,{error:'Missing account'})
   if(field===undefined){
    const rows=await api('/rest/v1/workspace_data?select=slot,value,rev&owner=eq.'+account,'GET',undefined,token)
    return send(200,{rows})
   }
   if(typeof field!=='string'||(content!==null&&typeof content!=='string')||!stamp)return send(400,{error:'Invalid data'})
   const saved=await api('/rest/v1/rpc/sync_slot','POST',{account,field,content,previous,stamp},token)
   return send(200,{saved})
  }
  if(action==='identity'){
   const user=await api('/auth/v1/user','GET',undefined,token)
   return send(200,{username:user.email.split('@')[0],id:user.id})
  }
  if(action==='list'){
   const user=await api('/auth/v1/user','GET',undefined,token)
   const items=await api(table+'?select=id,label,due&order=due.asc','GET',undefined,token)
   return send(200,{username:user.email.split('@')[0],items,key:keys?.publicKey})
  }
  if(action==='cancel'&&/^[a-f\d-]{36}$/.test(data.id)){
   await api(table+'?id=eq.'+data.id,'DELETE',undefined,token)
   return send(200,{ok:true})
  }
  if(action==='add'&&keys&&validDevice(data.device)&&typeof data.label==='string'&&data.label.trim()&&data.label.length<=100&&Date.parse(data.due)>Date.now()){
   await api(table,'POST',{label:data.label,due:data.due,device:data.device},token)
   return send(200,{ok:true})
  }
  return send(400,{error:'Check your reminder time and browser notification support.'})
 }catch(e){
  if(['list','identity'].includes(action)&&['400','401','403'].includes(e.message)){session(null);return send(200,{username:null})}
  return send(400,{error:e.message==='409'?'Already scheduled.':action==='login'?'Check your username and password.':action==='signup'?'Could not register. Try another username or retry later.':'Unable to complete this request. Sign in and retry.'})
 }
}
