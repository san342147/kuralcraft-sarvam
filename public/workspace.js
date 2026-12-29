export const hosted=typeof location!=='undefined'&&location.hostname==='suvadu-kuralcraft.onrender.com'
export let user=null
export function scopedStorage(storage,id){
 const key=k=>id?'suvadu.user.'+id+'.'+k:k
 return {
  getItem:k=>storage.getItem(key(k)),
  setItem:(k,v)=>storage.setItem(key(k),v),
  removeItem:k=>storage.removeItem(key(k))
 }
}
const browserStore={
 getItem:k=>globalThis.localStorage.getItem(k),
 setItem:(k,v)=>globalThis.localStorage.setItem(k,v),
 removeItem:k=>globalThis.localStorage.removeItem(k)
}
export let workspaceStore=scopedStorage(browserStore,null)
const marker='suvadu.identity.changed'
export function switchWorkspace(path){
 try{browserStore.setItem(marker,crypto.randomUUID())}catch{}
 if(path && location.hash.startsWith('#app')){
  history.replaceState(null,'','/'+path)
  location.reload()
 }else if(!path&&!location.hash)location.reload()
 else location.replace('/'+path)
}
let cloud
export async function signOut(){
 if(cloud)await cloud.flush()
 const endpoint=user?.provider==='github'?'/auth/logout':'/alerts/logout'
 const r=await fetch(endpoint,{method:'POST',headers:{'X-Folio':'1'},body:'{}'})
 if(!r.ok)throw Error('Could not sign out. Please retry.')
 switchWorkspace('')
}
async function identify(){
 const opts={cache:'no-store',signal:AbortSignal.timeout(12000)}
 const result=await fetch('/alerts/identity',{...opts,method:'POST',body:'{}',headers:{'X-Folio':'1'}})
 if(!result.ok)throw Error()
 const sv=await result.json()
 if(sv.username)return {provider:'suvadu',login:sv.username,id:'sv-'+sv.id}
 const github=await fetch('/auth/me',opts)
 if(!github.ok)throw Error()
 const gh=await github.json()
 return gh.login?{provider:'github',login:gh.login,id:'gh-'+gh.id}:null
}
export async function startWorkspace(){
 if(!hosted)return
 user=await identify()
 workspaceStore=scopedStorage(browserStore,user?.id)
 if(user?.provider==='suvadu'){
  const {connect}=await import('./sync.js')
  cloud=await connect(workspaceStore,user)
  workspaceStore=cloud
 }
 window.addEventListener('storage',e=>{if(e.key===marker)location.reload()})
 window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
 document.addEventListener('visibilitychange',async()=>{
  if(!document.hidden&&navigator.onLine){
   try{if((await identify())?.id!==user?.id)location.reload()}catch{}
  }
 })
}
