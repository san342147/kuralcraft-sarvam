import {randomBytes,createHash} from 'node:crypto'

const origin='https://suvadu-kuralcraft.onrender.com'
const redirect_uri=origin+'/auth/github/callback'
const client_id='Ov23liNIfhmGs3N6juWs'
const random=()=>randomBytes(32).toString('base64url')
const digest=text=>createHash('sha256').update(text).digest('base64url')
const cookie=(key,value,age)=>'__Host-'+key+'='+value+'; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age='+age

export function githubAuth(client_secret,request=fetch){
 const sessions=new Map()
 return async (req,res,send)=>{
  res.setHeader('Referrer-Policy','no-referrer')
  const url=new URL(req.url,origin)
  const read=key=>(req.headers.cookie||'').split(/; */).find(c=>c.startsWith('__Host-'+key+'='))?.split('=')[1]
  const id=read('suvadu')
  const session=sessions.get(id)
  const login=session?.expires>Date.now()?session.login:null
  const redirect=(to,cookies=[])=>{res.writeHead(303,{Location:to,'Set-Cookie':cookies});res.end()}
  if(req.method==='POST'&&url.pathname==='/auth/logout'&&req.headers.origin===origin&&req.headers['x-folio']==='1'){
   sessions.delete(id)
   res.setHeader('Set-Cookie',cookie('suvadu','',0))
   return send(200,{ok:true})
  }
  if(req.method!=='GET')return send(405,{error:'Unsupported method'})
  if(url.pathname==='/auth/me')return send(200,{login,id:login?session.userId:null,enabled:!!client_secret})
  if(!client_secret)return redirect('/#app/unavailable')
  if(url.pathname==='/auth/github'){
   const state=random(),verifier=random()
   const params=new URLSearchParams({client_id,redirect_uri,state,scope:'',code_challenge:digest(verifier),code_challenge_method:'S256'})
   return redirect('https://github.com/login/oauth/authorize?'+params,[cookie('oauth',state+'.'+verifier,600)])
  }
  if(url.pathname!=='/auth/github/callback')return send(404,{error:'Unknown route'})
  const [state,verifier]=(read('oauth')||'').split('.')
  const code=url.searchParams.get('code')
  const clear=cookie('oauth','',0)
  const fail=()=>redirect('/#app/cancelled',[clear])
  if(!state||!verifier||state!==url.searchParams.get('state')||!code)return fail()
  try{
   const token=await request('https://github.com/login/oauth/access_token',{method:'POST',headers:{Accept:'application/json'},body:new URLSearchParams({client_id,client_secret,code,redirect_uri,code_verifier:verifier}),signal:AbortSignal.timeout(12000),redirect:'error'})
   if(!token.ok)return fail()
   const {access_token}=await token.json()
   if(!access_token)return fail()
   const profile=await request('https://api.github.com/user',{headers:{Authorization:'Bearer '+access_token,Accept:'application/vnd.github+json','User-Agent':'Suvadu'},signal:AbortSignal.timeout(12000),redirect:'error'})
   if(!profile.ok)return fail()
   const {login,id:userId}=await profile.json()
   if(typeof login!=='string'||!login)return fail()
   for(const [k,v] of sessions)if(v.expires<=Date.now())sessions.delete(k)
   sessions.delete(id)
   if(sessions.size>=5000)sessions.delete(sessions.keys().next().value)
   const next=random()
   sessions.set(next,{login,userId:userId||login,expires:Date.now()+86400000})
   return redirect('/#app/signed-in',[clear,cookie('suvadu',next,86400)])
  }catch{return fail()}
 }
}
