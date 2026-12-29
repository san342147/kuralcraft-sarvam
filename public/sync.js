const slots=['saved-plans.v1','work.v1','finish.v1','studio.v1','sprint','park.v1','language','railClosed']
const key=f=>'suvadu.'+f
export function reconcile(local,remote,base,dirty){
 if(!remote)return local===null?'skip':'send'
 if(local===remote.value)return 'match'
 if(!base&&local===null&&!dirty)return 'receive'
 if(remote.rev===base)return dirty?'send':'skip'
 return dirty||!base?'conflict':'receive'
}
export async function connect(store,user){
 const account=user.id.slice(3)
 const enabled=()=>store.getItem('sync')==='yes'
 const rev=f=>'revision.'+f, pending=f=>'pending.'+f
 const version=new Map(slots.map(f=>[f,store.getItem(rev(f))]))
 let timer,running,notice,blocked=false
 function show(message,action){
  notice?.remove()
  notice=document.createElement('button')
  notice.style.cssText='position:fixed;top:8px;left:50%;transform:translateX(-50%);z-index:99999;background:#192c24;color:white;padding:12px;border-radius:18px;max-width:90vw'
  notice.textContent=message
  notice.onclick=action||(()=>notice.remove())
  document.body.append(notice)
 }
 async function rpc(params){
  const r=await fetch('/alerts/sync',{method:'POST',headers:{'X-Folio':'1','Content-Type':'application/json'},body:JSON.stringify({account,...params}),signal:AbortSignal.timeout(20000)})
  if(!r.ok)throw Error('Sync failed')
  return r.json()
 }
 function mark(f,id){
  version.set(f,id)
  store.setItem(rev(f),id)
  store.removeItem(pending(f))
 }
 async function upload(){
  for(const field of slots){
   if(!store.getItem(pending(field)))continue
   const stamp=crypto.randomUUID(),content=store.getItem(key(field))
   const result=await rpc({field,content,previous:version.get(field),stamp})
   if(result.saved===false){
    blocked=true
    show('Changes on another device. Reload to compare',()=>location.reload())
    return
   }
   if(!result.saved)throw Error()
   version.set(field,stamp)
   store.setItem(rev(field),stamp)
   if(store.getItem(key(field))===content)store.removeItem(pending(field))
  }
 }
 function queue(){
  clearTimeout(timer)
  timer=setTimeout(flush,700)
 }
 async function flush(){
  if(!enabled()||blocked)return
  if(running)await running
  if(blocked)return
  running=upload().catch(()=>show('Saved locally. Tap to retry sync',()=>location.reload()))
  await running
  running=null
 }
 async function load(){
  const {rows}=await rpc({})
  if(!Array.isArray(rows))throw Error()
  for(const f of slots){
   const remote=rows.find(r=>r.slot===f),local=store.getItem(key(f))
   let choice=reconcile(local,remote,version.get(f),store.getItem(pending(f)))
   if(choice==='conflict'){
    const keep=confirm('Two versions of '+f.split('.')[0]+'. OK keeps this device and replaces the cloud copy. Cancel keeps the cloud copy. The other version will be backed up locally.')
    store.setItem('backup.'+f+'.'+Date.now(),JSON.stringify(keep?remote.value:local))
    choice=keep?'send':'receive'
   }
   if(choice==='receive'){
    if(remote.value===null)store.removeItem(key(f))
    else store.setItem(key(f),remote.value)
   }
   if(choice==='receive'||choice==='match')mark(f,remote.rev)
   if(choice==='send'){
    version.set(f,remote?.rev||null)
    store.setItem(pending(f),'1')
   }
  }
  await flush()
 }
 if(enabled()){
  try{await load()}catch{blocked=true;show('Sync paused. Tap to reconnect',()=>location.reload())}
  window.addEventListener('online',()=>show('Back online. Reload to sync',()=>location.reload()))
  document.addEventListener('visibilitychange',async()=>{
   if(document.hidden)return flush()
   try{
    const {rows}=await rpc({})
    if(rows.some(r=>version.get(r.slot)!==r.rev))show('Workspace changed. Reload to sync',()=>location.reload())
   }catch{show('Sync unavailable. Reload to retry',()=>location.reload())}
  })
 }
 function changed(k){
  const f=k.slice(7)
  if(!enabled()||!slots.includes(f))return
  store.setItem(pending(f),'1')
  queue()
 }
 return {...store,flush,
  setItem(k,v){if(store.getItem(k)!==String(v)){store.setItem(k,v);changed(k)}},
  removeItem(k){store.removeItem(k);changed(k)},
  syncPanel(parent){
   const p=document.createElement('p'),button=document.createElement('button')
   p.textContent=enabled()?(blocked?'Sync paused':slots.some(f=>store.getItem(pending(f)))?'Local changes pending':'Cloud sync enabled. Reload to get the latest version.'):'Sync plans, chats, drafts, Finish Mode, progress and preferences with Supabase. Enable on each device. Guest work stays local.'
   button.textContent=enabled()?'Sync now and reload':'Enable cloud sync'
   button.onclick=async()=>{if(enabled())await flush();store.setItem('sync','yes');location.reload()}
   parent.append(p,button)
  }
 }
}