if(location.hostname==='san342147.github.io'&&navigator.onLine&&location.search!=='?offline'&&!location.hash)location.replace('https://suvadu-kuralcraft.onrender.com/')
import {accountPanel} from './alerts.js'
import {startWorkspace,user,hosted,signOut} from './workspace.js'
import {sprint} from './progress.js'
const workspace=()=>['#app','#demo'].includes(location.hash)||location.hash.startsWith('#app/')||location.hash.startsWith('#share=')||location.search==='?offline'
const inside=workspace()
let pendingEntry
if(!inside&&hosted){
  for(const button of document.querySelectorAll('#welcome [data-enter]')){
    button.onclick=()=>{
      pendingEntry=button
      button.setAttribute('aria-busy','true')
      button.textContent='Opening…'
    }
  }
}
let identityUnavailable=false
try{await startWorkspace()}catch{identityUnavailable=true}
window.addEventListener('hashchange',()=>{
  if(inside!==workspace()) location.reload()
})
if(inside){
  document.getElementById('welcome').remove()
  document.body.classList.remove('arrival')
  import('./app.js')
  if(identityUnavailable){
    const note=document.createElement('button')
    note.textContent='Offline guest workspace · Retry sign-in'
    note.onclick=()=>location.reload()
    document.body.prepend(note)
  }else if(location.hash==='#app/reminders')accountPanel()
}else{
  document.title='Suvadu | Less later. More now.'
  const el=id=>document.getElementById(id)
  const access=el('wAccess'),github=el('wGitHub'),guest=el('wGuest')
  if(hosted){
    const primary=document.createElement('button')
    primary.className='svAccountOpen'
    primary.textContent=user?'Open workspace · @'+user.login:'Sign in to Suvadu'
    primary.onclick=()=>user?location.assign('#app'):accountPanel()
    const secondary=document.createElement('button')
    secondary.className='svAccountAlt'
    secondary.textContent=user?'Sign out':'Create account'
    secondary.onclick=()=>user?signOut().catch(e=>el('wPrivacy').textContent=e.message):accountPanel(null,true)
    el('wHint').after(primary,secondary)
  }
  let checking
  function checkAccount(){
    if(user){
      github.hidden=true;guest.hidden=true
      el('wHint').textContent='Signed in with '+(user.provider==='github'?'GitHub':'Suvadu')
      el('wPrivacy').textContent='Your workspace is saved separately on this device.'
      return
    }
    checking?.abort()
    checking=new AbortController()
    const signal=checking.signal
    github.removeAttribute('href')
    github.setAttribute('aria-disabled','true')
    const label=github.querySelector('span')
    label.textContent='Checking GitHub access…'
    const request=checking,timeout=setTimeout(()=>request.abort(),6000)
    fetch('/auth/me',{cache:'no-store',signal})
      .then(res=>res.ok?res.json():null)
      .catch(()=>null)
      .then(account=>{
        clearTimeout(timeout)
        if(signal!==checking.signal)return
        if(!account?.enabled){
          label.textContent='GitHub sign-in unavailable'
          el('wPrivacy').textContent='Guest access is still available. Plans stay in this browser.'
          return
        }
        github.removeAttribute('aria-disabled')
        github.href=account.login?'#app':'/auth/github'
        label.textContent=account.login?'Continue as @'+account.login:'Continue with GitHub'
        guest.hidden=Boolean(account.login)
        el('wHint').textContent=account.login?'You’re already signed in.':'Choose how to enter your workspace.'
        el('wPrivacy').textContent='Each workspace stays on this device. Use a Suvadu account for phone alerts.'
        if(account.login&&access.open)github.focus()
      })
  }
  for(const button of document.querySelectorAll('#welcome [data-enter]')){
    if(button.hasAttribute('aria-busy')){
      button.removeAttribute('aria-busy')
      button.textContent='Enter Suvadu ↗'
    }
    button.onclick=()=>{
      guest.hidden=false
      el('wHint').textContent='Choose how to enter your workspace.'
      el('wPrivacy').textContent='Plans stay in this browser.'
      access.showModal()
      checkAccount()
    }
  }
  el('wClose').onclick=()=>access.close()
  pendingEntry?.click()
  access.onclick=event=>{
    if(event.target!==access)return
    const rect=access.getBoundingClientRect()
    if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)access.close()
  }
  const tasks=[
    ['Write a two-page abstract','Name the main finding','Sketch the method','Draft the conclusion','Type “We found that…” and finish it once.','Close every tab except your document. Type your project title.','Write three keywords for your result.'],
    ['Prepare for an interview','Pick one project','Describe your contribution','Practise your introduction','Say “I built…” and describe one thing you made.','Silence notifications and read the first job requirement aloud.','Write one question for the interviewer.'],
    ['Revise for physics','Choose one chapter','Recall a formula','Solve one problem','Open your notes and copy just one formula.','Put your phone face down and draw one diagram from memory.','Name one force acting on a moving bicycle.']
  ]
  const finish=sprint()
  let task=0,reason=0,left=120,end=0,tick
  function draw(){
    if(end)left=Math.max(0,Math.ceil((end-Date.now())/1000))
    el('wClock').textContent=String(Math.floor(left/60)).padStart(2,'0')+':'+String(left%60).padStart(2,'0')
    el('wDial').style.setProperty('--progress',left*3+'deg')
    if(!left&&end)finish()
    if(!left){clearInterval(tick);end=0}
    el('wRun').textContent=end?'Pause':left===120?'Start timer':left?'Resume':'Go again'
    el('wDone').textContent=!left?'Two minutes done. Check off your progress above.':''
  }
  function reset(){clearInterval(tick);end=0;left=120;draw()}
  el('wReset').onclick=reset
  el('wRun').onclick=()=>{
    if(end){draw();end=0;clearInterval(tick)}
    else{end=Date.now()+(left||120)*1000;tick=setInterval(draw,250)}
    draw()
  }
  const picks=[...el('wPicks').children],reasons=[...el('wReasons').children]
  const checked=tasks.map(()=>new Set())
  function show(){
    const row=tasks[task],done=checked[task]
    picks.forEach((b,i)=>b.setAttribute('aria-pressed',i===task))
    reasons.forEach((b,i)=>b.setAttribute('aria-pressed',i===reason))
    el('wTask').textContent=el('wTopic').textContent=row[0]
    el('wLive').href='#app/'+['overwhelmed','distracted','time','unclear','fear'][reason]
    const extra=['Circle one unfamiliar term. Write what you think it means in everyday words.','Write one messy sentence in a private draft. Nobody needs to see it.']
    el('wAdvice').textContent=el('wGoal').textContent=row[4+reason]??extra[reason-3]
    const update=()=>el('wCount').textContent=done.size+' of 3 done'
    update()
    el('wList').replaceChildren(...row.slice(1,4).map((text,i)=>{
      const label=document.createElement('label'),box=document.createElement('input')
      box.type='checkbox';box.checked=done.has(i)
      box.onchange=()=>{if(box.checked)done.add(i);else done.delete(i);update()}
      label.append(box,text);return label
    }))
  }
  picks.forEach((b,i)=>b.onclick=()=>{task=i;show()})
  reasons.forEach((b,i)=>b.onclick=()=>{reason=i;show()})
  show()
  if(location.hash)el(location.hash.slice(1))?.scrollIntoView()
}
