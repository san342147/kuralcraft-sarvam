import {calendar} from './plan.js'
import {examples} from './examples.js'
const $=id=>document.getElementById(id)
const paths={
 clock:'M3 12a9 9 0 1 0 2-5.7L3 9m0-5v5h5m4-2v5l3 2',
 plus:'M12 4v16M4 12h16',clip:'M20 11 11 20a6 6 0 0 1-8-8L13 2a4 4 0 0 1 6 6L9 18a2 2 0 1 1-3-3L16 5',
 mic:'M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0zM5 10v2a7 7 0 0 0 14 0v-2M12 19v3',
 arrow:'M12 20V4m-7 7 7-7 7 7',up:'M6 18 18 6M6 6h12v12',
 book:'M3 5q5-2 9 1 4-3 9-1v15q-5-2-9 1-4-3-9-1zM12 6v15',
 case:'M3 7h18v13H3zM8 7V4h8v3M3 11q9 4 18 0M12 12v3',
 train:'M5 5q0-3 7-3t7 3v11q0 2-2 2H7q-2 0-2-2zM5 11h14M12 3v8M8 15h.5m7 0h.5M8 18l-3 4m11-4 3 4',
 list:'M3 6l2 2 4-5m2 3h10M3 16l2 2 4-5m2 3h10',
 calendar:'M3 5h18v16H3zM7 3v5m10-5v5M3 11h18',
 mail:'M2 5h20v14H2zM2 6l10 8L22 6'
}
const icon=k=>'<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'
document.querySelectorAll('[data-icon]').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.icon)))
const petals=(n,path)=>Array.from({length:n},(_,i)=>'<g transform="rotate('+i*360/n+' 100 100)">'+path+'</g>').join('')
$('art').innerHTML='<svg viewBox="0 0 200 200"><defs><linearGradient id="petal" x1="0" x2=".4" y2="1"><stop stop-color="#ffa642"/><stop offset=".32" stop-color="#ff6395"/><stop offset=".68" stop-color="#b042ea"/><stop offset="1" stop-color="#3724c6"/></linearGradient></defs><g class="spin">'+
petals(12,'<path d="M100 99C38 45 101 32 100 7C144 50 134 68 100 99Z" fill="url(#petal)" fill-opacity=".68" stroke="white" stroke-width=".75"/><circle cx="100" cy="2" r="1.8" fill="#ff9a54"/>')+
'</g><g class="spin reverse">'+petals(8,'<path d="M100 95C35 38 165 38 100 95C35 152 165 152 100 95" stroke="#fff" stroke-opacity=".82" stroke-width="1.6" fill="none"/>')+'</g><path fill="white" d="M100 63Q101 98 137 100Q101 102 100 137Q99 102 63 100Q99 98 100 63"/></svg>'
let source='',live=false,busy=false,recorder,timer,current
const recent=[]
function modal(title,body){
  $('heading').textContent=title
  $('content').textContent=body
  $('panel').showModal()
}
$('close').onclick=()=>$('panel').close()
function say(message='',bad=false){
  $('status').textContent=message
  $('status').className=bad?'error':''
}
function lock(value){
  busy=value
  document.body.classList.toggle('working',value)
  replay.disabled=value
  document.querySelectorAll('#composer button,#composer select,#samples button,#new,#history').forEach(b=>b.disabled=value)
  $('input').readOnly=value
}
async function post(path,body,headers={}){
  const res=await fetch('/'+path,{method:'POST',body,headers:{'X-Folio':'1',...headers}})
  const data=await res.json()
  if(!res.ok)throw Error(data.error)
  return data
}
function explain(){
  modal(live?'Sarvam AI connected to this server':'Try Folio locally',live?
    'A key is loaded. Uploads go to Document AI, recordings to Saaras and submitted text to Sarvam 105B. Use non-sensitive data. Examples run locally.':
    'Open an example below for an interactive offline preview. For your own tasks, start Connect.cmd with your Indus key. Stop this preview server first if it uses the same port.')
}
$('mode').onclick=explain
function reset(){
  $('results').hidden=true
  $('home').hidden=false
  $('input').value=''
  $('remove').click()
  say()
  $('input').focus()
}
$('new').onclick=reset
$('back').onclick=()=>{
  $('results').hidden=true
  $('home').hidden=false
  source=current.source
  $('attachment').hidden=!source
  $('filename').textContent=current.name
  $('input').value=current.prompt
  say()
}
$('remove').onclick=()=>{source='';$('attachment').hidden=true;$('file').value='';say()}
$('attach').onclick=()=>$('file').click()
$('file').onchange=async()=>{
  const f=$('file').files[0]
  if(!f)return
  $('remove').click()
  if(f.size>4000000)return say('Choose a file smaller than 4 MB.',true)
  const plain=f.name.toLowerCase().endsWith('.txt')
  if(!live&&!plain)return explain()
  if(!plain&&!confirm('Send this document to Sarvam Document AI for reading? Use a short, non-sensitive notice.'))return
  lock(true)
  say('Reading your notice…')
  try{
    const text=plain?await f.text():(await post('document',f,{'X-Language':{English:'en-IN',Tamil:'ta-IN',Hindi:'hi-IN'}[$('language').value]})).text
    if(!text.trim()||text.length>16000)throw Error('Use 1 to 16,000 characters.')
    source=text
    $('attachment').hidden=false
    $('filename').textContent=f.name
    say('Notice attached. Add instructions or press the arrow.')
  }catch(e){say(e.message,true)}finally{lock(false)}
}
$('mic').onclick=async()=>{
  if(recorder?.state==='recording'){recorder.stop();return}
  if(!live)return explain()
  if(!navigator.mediaDevices||!window.MediaRecorder)return say('Microphone unavailable. Type your instructions.',true)
  if(!confirm('Record up to 25 seconds and send the clip to Sarvam Saaras for transcription?'))return
  lock(true)
  let stream
  try{
    stream=await navigator.mediaDevices.getUserMedia({audio:true})
    recorder=new MediaRecorder(stream)
    const parts=[]
    recorder.ondataavailable=e=>parts.push(e.data)
    recorder.onstop=async()=>{
      clearTimeout(timer)
      stream.getTracks().forEach(t=>t.stop())
      $('mic').classList.remove('active')
      $('mic').innerHTML=icon('mic')
      $('mic').disabled=true
      $('mic').setAttribute('aria-label','Record a voice note')
      say('Transcribing with Saaras…')
      try{
        const response=await post('speech',new Blob(parts,{type:recorder.mimeType}))
        const text=($('input').value+' '+response.text).trim()
        if(text.length>3000)throw Error('Voice note too long. Shorten your instructions.')
        $('input').value=text
        say('Check the transcript, then press the arrow.')
      }catch(e){say(e.message,true)}finally{lock(false)}
    }
    recorder.start()
    $('mic').disabled=false
    $('mic').classList.add('active')
    $('mic').textContent='Stop'
    $('mic').setAttribute('aria-label','Stop recording')
    say('Listening for up to 25 seconds…')
    timer=setTimeout(()=>{if(recorder.state==='recording')recorder.stop()},25000)
  }catch{stream?.getTracks().forEach(t=>t.stop());lock(false);say('Could not record. Check microphone permission.',true)}
}
$('composer').onsubmit=async e=>{
  e.preventDefault()
  if(busy)return
  const prompt=$('input').value.trim()
  if(!prompt&&!source)return say('Type a task, attach a notice or try an example.',true)
  if(!live)return explain()
  lock(true)
  say('Sarvam 105B is preparing your action kit…')
  try{
    const data=await post('plan',JSON.stringify({prompt,source,language:$('language').value}))
    openKit({...data,prompt,source,name:$('filename').textContent})
  }catch(e){say(e.message,true)}finally{lock(false)}
}
$('input').onkeydown=e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey))$('composer').requestSubmit()}
function download(name,content,type){
  const a=document.createElement('a')
  a.href=URL.createObjectURL(new Blob([content],{type}))
  a.download=name
  a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
function add(parent,tag,text){
  const el=document.createElement(tag)
  el.textContent=text
  $(parent).append(el)
  return el
}
function openKit(kit){
  kit.done=kit.tasks.map(()=>false)
  recent.unshift(kit)
  if(recent.length>8)recent.pop()
  render(kit)
}
function render(kit){
  current=kit
  $('home').hidden=true
  $('results').hidden=false
  $('badge').textContent=kit.example?'Local example · No API call':'Generated with Sarvam 105B · Review before use'
  $('title').textContent=kit.title
  $('original').textContent=[kit.source,kit.prompt].filter(Boolean).join('\n\n')
  $('tasks').replaceChildren()
  $('meter').max=kit.tasks.length
  const update=()=>$('meter').value=kit.done.filter(Boolean).length
  kit.tasks.forEach((task,i)=>{
    const label=add('tasks','label',task)
    const box=document.createElement('input')
    box.type='checkbox'
    box.checked=kit.done[i]
    box.onchange=()=>{kit.done[i]=box.checked;update()}
    label.prepend(box)
  })
  update()
  $('events').replaceChildren()
  kit.events.forEach(event=>{
    add('events','strong',event.date+' · '+event.title)
    add('events','p','“'+event.quote+'”')
  })
  $('save').hidden=!kit.events.length
  if(!kit.events.length)add('events','p','No date with a matching excerpt. Edit the request to add one.')
  $('save').onclick=()=>download('folio.ics',calendar(kit.events),'text/calendar;charset=utf-8')
  $('export').onclick=()=>download('checklist.txt',kit.tasks.map((t,i)=>(kit.done[i]?'[x] ':'[ ] ')+t).join('\n'),'text/plain')
  for(const id of ['subject','draft']){
    $(id).value=kit[id]
    $(id).oninput=()=>{kit[id]=$(id).value;$('copy').textContent='Copy draft'}
  }
  $('copy').textContent='Copy draft'
  $('copy').onclick=async()=>{
    try{await navigator.clipboard.writeText(kit.subject+'\n\n'+kit.draft);$('copy').textContent='Copied ✓'}
    catch{modal('Clipboard unavailable','Select the draft and copy it manually.')}
  }
  window.scrollTo(0,0)
}
$('history').onclick=()=>{
  modal('Recent tasks',recent.length?'This tab only. Refreshing clears your history.':'Your last eight tasks will appear here until you refresh.')
  recent.forEach(kit=>add('content','button',kit.title).onclick=()=>{$('panel').close();render(kit)})
}
for(const example of examples){
  const card=add('samples','button','')
  card.innerHTML='<i>'+icon(example.icon)+'</i>'+icon('up')
  for(const [tag,field] of [['strong','name'],['small','hint']]){
    const el=document.createElement(tag);el.textContent=example[field];card.append(el)
  }
  card.onclick=()=>openKit({...example,example:true,prompt:''})
}
setupLanguages()
setupOpening()
try{live=(await (await fetch('/status')).json()).configured}catch{say('Server unreachable. Local examples still work.',true)}
$('mode').textContent=live?'Sarvam key loaded':'Sample mode'
$('mode').className=live?'live':''
if(live)say('Your submitted text is processed by Sarvam AI.')

// The opening reuses the workspace rosette, with independent gradient IDs.
function setupOpening(){
  const intro=$('intro')
  const motion=matchMedia('(prefers-reduced-motion: reduce)')
  $('bloom').innerHTML=$('art').innerHTML.replaceAll('petal','openingPetal')
  const silk=intro.querySelector('.silk')
  const threads=Array.from({length:42},(_,i)=>
    '<path d="M-60 '+(210+6*i)+' C240 '+(30+10*i)+' 390 '+(790-12*i)+' 740 '+(460+3*i)+' S1190 '+(100+11*i)+' 1510 '+(370-5*i)+'"/>'
  ).join('')
  silk.innerHTML='<svg viewBox="0 0 1440 800" preserveAspectRatio="none"><defs><linearGradient id="thread"><stop stop-color="#fa8738"/><stop offset=".28" stop-color="#ec4598"/><stop offset=".5" stop-color="#fff" stop-opacity=".1"/><stop offset=".72" stop-color="#9a50ff"/><stop offset="1" stop-color="#3779ff"/></linearGradient></defs><g fill="none" stroke="url(#thread)" stroke-width="1.1">'+threads+'</g></svg>'
  let delay,exit
  function finish(){
    clearTimeout(delay)
    clearTimeout(exit)
    if(!intro.open)return
    intro.close()
    intro.classList.remove('leaving')
    if(!motion.matches||intro.classList.contains('requested')){
      const items=$('home').hidden?document.querySelectorAll('#results article'):document.querySelectorAll('#art,h1,.sub,#composer,.sectionlabel,#samples button')
      items.forEach((el,i)=>el.animate([{opacity:0,transform:'translateY(16px)'},{opacity:1,transform:'none'}],{duration:480,delay:i*48,fill:'backwards',easing:'cubic-bezier(.18,.76,.3,1)'}))
    }
  }
  function play(requested=false){
    if(intro.open)return
    intro.classList.toggle('requested',requested)
    intro.showModal()
    delay=setTimeout(()=>{
      intro.classList.add('leaving')
      exit=setTimeout(finish,450)
    },3200)
  }
  $('skip').onclick=finish
  intro.oncancel=e=>{e.preventDefault();finish()}
  $('replay').onclick=()=>play(true)
  motion.addEventListener('change',finish)
  let first=true
  try{
    first=!sessionStorage.getItem('folio.introSeen')
    sessionStorage.setItem('folio.introSeen','1')
  }catch{}
  if(first&&!motion.matches)play()
}

function setupLanguages(){
  const select=$('language'),trigger=$('choose'),menu=$('languages')
  const names=[['en','A'],['ta','அ'],['hi','अ']]
  const choices=Array.from(select.options,(option,i)=>{
    const button=document.createElement('button')
    button.type='button'
    button.role='menuitemradio'
    button.tabIndex=-1
    const [lang,letter]=names[i]
    button.innerHTML='<b lang="'+lang+'">'+letter+'</b><span lang="'+lang+'">'+option.text+'</span>'+(i?'<small>'+option.value+'</small>':'')
    menu.append(button)
    button.onclick=()=>{
      select.selectedIndex=i
      select.dispatchEvent(new Event('change',{bubbles:true}))
      close(true)
    }
    return button
  })
  function sync(){
    const option=select.selectedOptions[0]
    trigger.querySelector('span').textContent=option.text
    trigger.setAttribute('aria-label','Response language: '+option.value)
    choices.forEach((b,i)=>b.setAttribute('aria-checked',String(i===select.selectedIndex)))
  }
  function close(restore=false){
    menu.hidden=true
    trigger.setAttribute('aria-expanded','false')
    if(restore)trigger.focus()
  }
  function open(){
    menu.hidden=false
    trigger.setAttribute('aria-expanded','true')
    choices[select.selectedIndex].focus({preventScroll:true})
  }
  trigger.onclick=()=>menu.hidden?open():close(true)
  trigger.onkeydown=e=>{
    if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();open()}
  }
  menu.onkeydown=e=>{
    const i=choices.indexOf(document.activeElement)
    if(e.key==='Escape'){e.preventDefault();close(true);return}
    const index={ArrowDown:(i+1)%choices.length,ArrowUp:(i+choices.length-1)%choices.length,Home:0,End:choices.length-1}[e.key]
    if(index!==undefined){e.preventDefault();choices[index].focus()}
  }
  for(const event of ['pointerdown','focusin'])document.addEventListener(event,e=>{
    if(!menu.hidden&&!$('picker').contains(e.target))close()
  })
  select.addEventListener('change',()=>{
    sync()
    try{localStorage.setItem('folio.language',select.value)}catch{}
  })
  try{
    const saved=localStorage.getItem('folio.language')
    if(Array.from(select.options).some(o=>o.value===saved))select.value=saved
  }catch{}
  sync()
}
