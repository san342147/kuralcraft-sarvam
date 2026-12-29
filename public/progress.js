import {workspaceStore as localStorage} from './workspace.js'
const key='suvadu.park.v1'
const today=()=>new Date(Date.now()+19800000).toISOString().slice(0,10)
export function parked(){
 try{
  const list=JSON.parse(localStorage.getItem(key))
  if(Array.isArray(list))return list.filter(x=>typeof x==='string')
  return []
 }catch{return []}
}
export function storeNotes(list){
 try{localStorage.setItem(key,JSON.stringify(list));return true}catch{return false}
}
export function momentum(){
 try{
  const date=today(),stats=JSON.parse(localStorage.getItem('suvadu.studio.v1'))?.days?.[date]
  const home=JSON.parse(localStorage.getItem('suvadu.sprint'))
  return (stats?.task||0)+' finished today · '+((stats?.minute||0)+(home?.date===date?home.minutes:0))+' focus min'
 }catch{return 'Progress unavailable'}
}
export function sprint(){
 const refresh=()=>document.getElementById('wProgress').textContent=momentum()
 const form=document.getElementById('wPark'),msg=document.getElementById('wFeedback')
 function show(){
  document.getElementById('wNotes').replaceChildren(...parked().map((text,i)=>{
   const b=document.createElement('button')
   b.textContent=text+' ×'
   b.setAttribute('aria-label','Remove '+text)
   b.onclick=()=>{const list=parked();list.splice(i,1);msg.textContent=storeNotes(list)?'':'Storage unavailable';show()}
   return b
  }))
  refresh()
 }
 form.onsubmit=e=>{
  e.preventDefault()
  const text=form.elements.note.value.trim(),list=parked()
  if(!text)return
  if(list.length>=12){msg.textContent='Remove a thought to make room.';return}
  if(!storeNotes([...list,text])){msg.textContent='Storage unavailable';return}
  form.reset();show();msg.textContent='Captured. Back to your two-minute move. Review after the timer.'
 }
 window.addEventListener('storage',show)
 show()
 return ()=>{
  try{
   const date=today(),old=JSON.parse(localStorage.getItem('suvadu.sprint'))
   localStorage.setItem('suvadu.sprint',JSON.stringify({date,minutes:2+(old?.date===date?old.minutes:0)}))
  }catch{}
  refresh()
 }
}
