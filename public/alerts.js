export async function request(action,data={}){
 const response=await fetch('/alerts/'+action,{method:'POST',headers:{'Content-Type':'application/json','X-Folio':'1'},body:JSON.stringify(data)})
 const result=await response.json()
 if(!response.ok)throw Error(result.error||'Try again later.')
 return result
}
export function accountPanel(event){
 const dialog=document.createElement('dialog')
 dialog.className='svAlerts'
 document.body.append(dialog)
 dialog.onclose=()=>dialog.remove()
 function node(tag,text='',parent=dialog){
  const n=document.createElement(tag);n.textContent=text;parent.append(n);return n
 }
 function button(text,fn,parent=dialog){
  const b=node('button',text,parent);b.type='button'
  b.onclick=async()=>{
   b.disabled=true
   try{await fn()}catch(e){status.textContent=e.message||'Please try again.'}
   finally{b.disabled=false}
  }
  return b
 }
 function input(parent,label,type,value=''){
  const field=node('input','',node('label',label,parent))
  field.type=type;field.value=value;field.required=true;return field
 }
 button('Close',()=>dialog.close()).className='svDismiss'
 const heading=node('h2','My reminders')
 const content=node('div')
 const status=node('p','Loading…')
 status.setAttribute('role','status')
 dialog.showModal()
 function signUp(create){
  content.replaceChildren();status.textContent=''
  heading.textContent=create?'Create account':'Sign in'
  node('p','Use a Suvadu username for phone alerts. Plans stay in this browser. Save your password securely. There is no email recovery.',content)
  const form=node('form','',content)
  const name=input(form,'Username','text')
  name.pattern='[a-zA-Z0-9_]{3,24}';name.placeholder='3–24 letters, numbers or _'
  name.autocomplete='username';name.autocapitalize='none'
  const pw=input(form,'Password','password')
  pw.minLength=12;pw.placeholder='At least 12 characters';pw.autocomplete=create?'new-password':'current-password'
  const submit=node('button',create?'Create account':'Sign in',form)
  submit.className='svConfirm'
  form.onsubmit=async e=>{
   e.preventDefault();submit.disabled=true
   try{
    await request(create?'signup':'login',{username:name.value,password:pw.value})
    pw.value=''
    await refresh()
   }catch(err){status.textContent=err.message}finally{submit.disabled=false}
  }
  button(create?'Already registered? Sign in':'Create a new account',()=>signUp(!create),content)
 }
 async function refresh(){
  const {username,items,key}=await request('list')
  if(!username)return signUp(false)
  heading.textContent='@'+username
  content.replaceChildren();status.textContent=''
  node('p','Reminders are saved to this account. Your phone may show the title on its lock screen. Delivery can be delayed. Cancel pending alerts before signing out on a shared device.',content)
  const label=input(content,'Reminder','text',event?.title?.slice(0,100)||'Time for a two-minute step')
  label.maxLength=100
  const later=new Date(Date.now()+600000)
  const local=new Date(later.getTime()-later.getTimezoneOffset()*60000).toISOString().slice(0,16)
  const when=input(content,'Local date and time','datetime-local',event?.date&&event.date>local.slice(0,10)?event.date+'T09:00':local)
  const add=button('Notify this phone',async()=>{
   if(!label.value.trim()||!(Date.parse(when.value)>Date.now()))throw Error('Enter a title and a future time.')
   if(await Notification.requestPermission()!=='granted')throw Error('Allow notifications in device settings first.')
   const reg=await navigator.serviceWorker.register('./sw.js')
   await navigator.serviceWorker.ready
   const device=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:key})
   const result=await request('add',{device,label:label.value.trim(),due:new Date(when.value).toISOString()})
   if(!result.ok)throw Error('Please sign in again.')
   await refresh();status.textContent='Reminder scheduled on this device.'
  },content)
  add.className='svConfirm'
  button('Save as calendar alert',()=>{
   const start=Date.parse(when.value)
   if(!label.value.trim()||!(start>Date.now()))throw Error('Choose a title and a future time.')
   const stamp=t=>new Date(t).toISOString().replace(/[-:]/g,'').split('.')[0]+'Z'
   const text=label.value.trim().replace(/[\\,;]/g,'\\$&').replace(/[\r\n]/g,' ')
   const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Suvadu//Reminder//EN','BEGIN:VEVENT',
    'UID:'+crypto.randomUUID()+'@suvadu','DTSTAMP:'+stamp(Date.now()),'DTSTART:'+stamp(start),
    'DTEND:'+stamp(start+600000),'SUMMARY:'+text,'BEGIN:VALARM','TRIGGER:PT0S','ACTION:DISPLAY',
    'DESCRIPTION:'+text,'END:VALARM','END:VEVENT','END:VCALENDAR','']
   const link=document.createElement('a')
   link.download='Suvadu-alert.ics'
   link.href=URL.createObjectURL(new Blob([lines.join('\r\n')],{type:'text/calendar'}))
   link.click();setTimeout(()=>URL.revokeObjectURL(link.href),10000)
   status.textContent='Open the file in Calendar and confirm the alert time.'
  },content)
  if(!key||!('PushManager' in window)||!('Notification' in window)||!('serviceWorker' in navigator)){
   add.disabled=true
   node('p',!key?'Push service is not configured.':'Use Chrome on Android or open Suvadu from your iPhone Home Screen on iOS 16.4 or newer.',content)
  }
  node('h3','Scheduled · '+items.length,content)
  for(const item of items){
   const row=node('section',item.label+' · '+new Date(item.due).toLocaleString(),content)
   button('Cancel',async()=>{await request('cancel',{id:item.id});await refresh()},row)
  }
  button('Sign out of reminders',async()=>{await request('logout');dialog.close()},content)
 }
 refresh().catch(()=>status.textContent='Reminders are unavailable. Check your connection and try again.')
}
export const hostedAlerts=location.hostname==='suvadu-kuralcraft.onrender.com'
if(hostedAlerts){
 const root=document.getElementById('wAccess')?.querySelector('.wAccount')
 if(root){
  const b=document.createElement('button')
  b.type='button';b.textContent='Account & reminders';b.className='svAccountOpen'
  b.onclick=()=>accountPanel()
  root.querySelector('#wHint').after(b)
 }
}
