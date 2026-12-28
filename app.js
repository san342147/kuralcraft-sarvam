import {setupFinish} from './finish.js?v=dc120b7bd016'
import {momentum} from './progress.js?v=dc120b7bd016'
import {setupPlanMenu} from './plan-menu.js?v=dc120b7bd016'
import {orbit} from './orbit.js?v=dc120b7bd016'
import {queue} from './momentum.js?v=dc120b7bd016'
import {workspace as workChat} from './work.js?v=dc120b7bd016'
import {setupCommands} from './commands.js?v=dc120b7bd016'
import {checkTranslation} from './guard.js?v=dc120b7bd016'
import {setupDictate} from './dictate.js?v=dc120b7bd016'
setupDictate()
import {setupEngine} from './engine.js?v=dc120b7bd016'
import {setupStudio} from './studio.js?v=dc120b7bd016'
import {setupOutput} from './output.js?v=dc120b7bd016'
import {readPlans, savePlan, removePlan, upcomingReminders} from './saved.js?v=dc120b7bd016'
import {localPlan,regional} from './plan.js?v=dc120b7bd016'
import {calendar} from './plan.js?v=dc120b7bd016'
import {examples} from './examples.js?v=dc120b7bd016'
const $=id=>document.getElementById(id)
import {desk} from './desk.js?v=dc120b7bd016'
const paths={
 award:'M12 2a7 7 0 1 0 .01 0M8 15l-1 7 5-3 5 3-1-7',
 dictate:'M2 10v4m4-9v14M10 2v20M14 7v10m4-8v6m4-4v2',
 spark:'M10 4l2.6 7.4L20 14l-7.4 2.6L10 24l-2.6-7.4L0 14l7.4-2.6ZM19 1v7m-3.5-3.5h7',
 zap:'M14 2 3 14h8l-1 8 11-13h-8z',
 layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
 lang:'M3 5h12M9 2v3M5 9c2 4 5 7 8 8M13 5c-1 5-5 10-10 12M13 22l5-13 5 13m-8-4h6',
 speaker:'M3 9h4l5-4v14l-5-4H3ZM16 9q3 3 0 6M19 5q6 7 0 14',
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
const intent=location.hash.split('/')[1]
const reasons={unclear:'Don’t understand',overwhelmed:'Too big',distracted:'Distracted',fear:'Afraid to fail',time:'Short on time'}
let rescueReason=Object.hasOwn(reasons,intent)?intent:null
let failed=false
let source='',live=false,busy=false,recorder,timer,current
const recent=[]
function modal(title,body){
  $('heading').textContent=title
  $('content').textContent=body
  $('panel').showModal()
}
$('close').onclick=()=>$('panel').close()
function syncControls(){
  const empty=!($('input').value.trim()||source)
  $('clear').disabled=busy||empty
  for(const id of ['translate','listen']){
    const label=id==='translate'?'Translate':'Listen'
    $(id).disabled=busy
    $(id).title=empty?label+' with a sample notice':label+' selected text or full notice'
  }
}
$('input').addEventListener('input',syncControls)
function say(message='',bad=false){
  syncControls()
  $('status').textContent=message
  $('status').className=bad?'error':''
}
function lock(value){
  busy=value
  document.body.classList.toggle('working',value)
  $('replay').disabled=value
  document.querySelectorAll('#composer button,#composer select,#samples button,#lanes button,#rail button,#new,#history,#services button,#readDraft').forEach(b=>b.disabled=value)
  $('input').readOnly=value;syncControls()
}
const engine=setupEngine({$,icon,live:()=>live})
function post(path,body,headers={}){
  return engine.track(path,async()=>{
    const data=await request(path,body,headers)
    if(path==='translate')checkTranslation(JSON.parse(body).text,data.text)
    return data
  })
}
async function request(path,body,headers={}){
  if(!regionalLive&&regional[$('language').value]&&['plan','translate','listen'].includes(path))
    throw Error('Restart Connect.cmd and reload this page to use '+$('language').value+' with Sarvam.')
  const res=await fetch('/'+path,{method:'POST',body,headers:{'X-Folio':'1',...headers}}).catch(()=>{throw Error('Live server unreachable. Check your connection and try again.')})
  const data=await res.json()
  if(!res.ok)throw Error(({work:'Sarvam 105B',command:'Prism',search:'Token Factory',triage:'Sarvam Prism',document:'Document AI',dictate:'Dictate',speech:'Saaras',plan:'Sarvam 105B',listen:'Bulbul',translate:'Mayura'}[path])+': '+data.error)
  return data
}
let extended=false,regionalLive=false
const localHost=['127.0.0.1','localhost'].includes(location.hostname)
const explain=engine.open
$('mode').onclick=$('about').onclick=explain
$('panel').onclose=()=>$('content').querySelector('audio')?.pause()
const speakOrTranslate=async(path,passage,language=$('language').value)=>{
  if(!live)return explain()
  if(!extended)return modal('Restart Connect.cmd','This server predates translation and speech playback. Close it and reopen Connect.cmd.')
  const text=passage.trim()
  const listening=path==='listen',limit=listening?1500:1000
  if(!text||text.length>limit)return modal('Check your text','Enter 1 to '+limit+' characters. You can select a shorter passage in the notice box.')
  lock(true)
  modal(listening?'Bulbul · '+language:'Mayura · '+language,listening?'Preparing audio…':'Translating…')
  const pending=add('content','span','')
  try{
    const result=await post(path,JSON.stringify({text,language,speaker:studio.settings().speaker}))
    if(!pending.isConnected||!$('panel').open)return
    $('content').replaceChildren()
    if(listening){
      const audio=add('content','audio','')
      audio.controls=true
      audio.playbackRate=studio.settings().speed
      audio.onplaying=()=>bars(audio.parentNode)
      audio.onpause=()=>audio.parentNode?.querySelector('.voiceBars')?.remove()
      audio.src='data:audio/wav;base64,'+result.audio
      add('content','p',text)
      audio.play().catch(()=>{})
    }else{
      add('content','p',result.text)
      add('content','button','Copy translation').onclick=async e=>{
        try{await navigator.clipboard.writeText(result.text);e.target.textContent='Copied ✓'}catch{e.target.textContent='Select the text above to copy'}
      }
      add('content','button','Listen').onclick=()=>speakOrTranslate('listen',result.text,language)
    }
  }catch(e){if(pending.isConnected)$('content').textContent=e.message}
  finally{lock(false)}
}
for(const path of ['translate','listen'])$(path).onclick=()=>{
  const box=$('input')
  if(!live){
    modal('Use live Sarvam','Translation and audio are available in the public app. Your notice stays here until you paste it there.')
    const link=add('content','a','Open live Suvadu ↗')
    link.href='https://suvadu-kuralcraft.onrender.com/'
    link.target='_blank'; link.rel='noopener'
    return
  }
  const selected=box.value.slice(box.selectionStart,box.selectionEnd).trim()
  let passage=selected||box.value.trim()||source
  if(!passage){
    const language=$('language').value
    const tamil='வெள்ளிக்கிழமைக்குள் உங்கள் அறிக்கையைச் சமர்ப்பிக்கவும்.'
    const english='Submit your report by Friday.'
    passage=path==='translate'?(language==='English'?tamil:english):
      language==='Tamil'?tamil:regional[language]?.[4]||(language==='Hindi'?'शुक्रवार तक अपनी रिपोर्ट जमा करें।':english)
    box.value=passage
    box.dispatchEvent(new Event('input'))
    say('Sample loaded. Replace it with your own notice anytime.')
  }
  speakOrTranslate(path,passage)
}
$('readDraft').onclick=()=>speakOrTranslate('listen',$('draft').value)
$('filename').onclick=()=>modal('Extracted notice',source)
$('clear').onclick=()=>{engine.reset();$('input').value='';$('remove').click();$('input').focus()}
function reset(){
  engine.reset()
  $('historyView').hidden=true
  $('deadlineDesk').hidden=true
  $('results').hidden=true
  $('home').hidden=false
  $('input').value=''
  $('remove').click()
  say()
  $('input').focus()
}
$('new').onclick=reset
$('sampleEdit').onclick=()=>$('back').click()
$('back').onclick=()=>{
  $('deadlineDesk').hidden=true
  $('results').hidden=true
  $('home').hidden=false
  if(current.example||current.local){$('clear').click();$('input').value=current.source;$('input').focus();say(live?'Choose Plan to run Sarvam 105B on this example.':'Edit the text and choose Plan.');return}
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
  $('file').value=''
  if(f.size>4000000)return say('Choose a file smaller than 4 MB.',true)
  const plain=f.name.toLowerCase().endsWith('.txt')
  if(!live&&!plain)return explain()
  if(!plain){
    const scan=$('scan')
    scan.returnValue=''
    const closed=new Promise(resolve=>scan.addEventListener('close',resolve,{once:true}))
    scan.showModal()
    await closed
    if(scan.returnValue!=='read')return
  }
  lock(true)
  say('Reading your notice…')
  try{
    const text=plain?await f.text():(await post('document',f,{'X-Language':$('scanLang').value})).text
    if(!text.trim()||text.length>16000)throw Error('Use 1 to 16,000 characters.')
    if(!live){if(text.length>2000)throw Error('Demo Preview accepts up to 2,000 characters.');$('input').value=text;say('Text loaded. Demo Preview supports up to 2,000 characters.');return}
    source=text
    $('attachment').hidden=false
    $('filename').textContent=f.name
    say('Notice attached. Click the filename to check the extracted text.')
  }catch(e){say(e.message,true)}finally{lock(false)}
}
$('mic').onclick=async()=>{
  if(recorder?.state==='recording'){recorder.stop();return}
  if(!live)return explain()
  if(!navigator.mediaDevices||!window.MediaRecorder)return say('Microphone unavailable. Type your instructions.',true)
  const consent=$('voiceConsent')
  $('spoken').replaceChildren(new Option('Detect automatically',''),...Array.from($('language').options,o=>new Option(o.text,o.value)))
  consent.returnValue=''
  const closed=new Promise(resolve=>consent.addEventListener('close',resolve,{once:true}))
  consent.showModal()
  await closed
  if(consent.returnValue!=='record')return
  const spoken=$('spoken').value,clean=$('useDictate').checked
  lock(true)
  let stream
  try{
    stream=await navigator.mediaDevices.getUserMedia({audio:true})
    const mimeType=['audio/webm;codecs=opus','audio/webm','audio/mp4','audio/ogg'].find(t=>MediaRecorder.isTypeSupported?.(t))
    recorder=new MediaRecorder(stream,mimeType?{mimeType}:{})
    const parts=[]
    recorder.ondataavailable=e=>parts.push(e.data)
    let discarded=false
    const hide=()=>{if(document.hidden&&recorder.state==='recording'){discarded=true;recorder.stop()}}
    recorder.onstop=async()=>{
      document.removeEventListener('visibilitychange',hide)
      clearTimeout(timer)
      stream.getTracks().forEach(t=>t.stop())
      $('mic').classList.remove('active')
      $('mic').innerHTML=icon('mic')+'Speak'
      $('mic').disabled=true
      $('mic').setAttribute('aria-label','Record a voice note')
      if(discarded){lock(false);say('Recording cancelled when you left the tab.');return}
      say(clean?'Cleaning with Dictate…':'Transcribing with Saaras…')
      try{
        const response=await post(clean?'dictate':'speech',new Blob(parts,{type:recorder.mimeType}),{'X-Spoken':spoken})
        if(!response.text?.trim())throw Error('No speech detected. Tap Speak and try again closer to the microphone.')
        const text=($('input').value+' '+response.text).trim()
        if(text.length>3000)throw Error('Voice note too long. Shorten your instructions.')
        $('input').value=text
        say(response.degraded?'Cleanup unavailable. Review the raw transcript.':'Check your transcript, then choose Plan.')
      }catch(e){say(e.message,true)}finally{lock(false)}
    }
    recorder.start()
    document.addEventListener('visibilitychange',hide)
    hide()
    $('mic').disabled=false
    $('mic').classList.add('active')
    $('mic').textContent='Stop';bars($('mic'))
    $('mic').setAttribute('aria-label','Stop recording')
    const start=Date.now(),meter=document.createElement('progress'),clock=document.createElement('span')
    meter.max=25;meter.value=0;meter.setAttribute('aria-label','Voice note duration')
    const update=()=>{
      meter.value=Math.min(25,(Date.now()-start)/1000)
      clock.textContent='00:'+String(Math.floor(meter.value)).padStart(2,'0')+' / 00:25 '
    }
    update()
    $('status').replaceChildren(clock,meter)
    const pulse=setInterval(update,200)
    recorder.addEventListener('stop',()=>clearInterval(pulse),{once:true})
    timer=setTimeout(()=>{if(recorder.state==='recording')recorder.stop()},25000)
  }catch{stream?.getTracks().forEach(t=>t.stop());lock(false);say('Allow microphone access in site settings and tap Speak again, or type your task.',true)}
}
$('examTry').onclick=()=>{
 const input=$('input')
 if(input.value.trim()||source)return say('Clear the current notice before loading an example.')
 input.value='Make a study schedule for my exam on '+new Date(Date.now()+7*86400000).toISOString().slice(0,10)
 input.dispatchEvent(new Event('input'))
 input.focus()
 say('Edit the exam date and subject, then choose Make my plan.')
}
$('composer').onsubmit=async e=>{
  e.preventDefault()
  if(busy)return
  const prompt=$('input').value.trim()
  if(!prompt&&!source)return say('Type a task, attach a notice or try an example.',true)
  if(!live){
    try{openKit(localPlan(prompt,$('language').value))}catch(e){say(e.message,true)}
    return
  }
  lock(true)
  say('Sarvam 105B is preparing your action kit…')
  try{
    const data=await post('plan',JSON.stringify({prompt,source,language:$('language').value}))
    say()
    openKit({...data,prompt,source,requestedLanguage:$('language').value,name:$('filename').textContent})
    if(rescueReason){
      $('moveShrink').click()
      document.querySelector('[data-reason="'+rescueReason+'"]')?.click()
      rescueReason=null
      $('rescueIntent')?.remove()
    }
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
  if(!kit.example)studio.activity('notice')
  kit.done=kit.tasks.map(()=>false)
  kit.include=kit.events.map(()=>true)
  recent.unshift(kit)
  if(recent.length>8)recent.pop()
  engine.attach(kit)
  if(!kit.example){
    try{
      Object.assign(kit,savePlan(localStorage,kit))
      studio.toast('Plan saved on this device',()=>{
        try{
          removePlan(localStorage,kit.id)
          delete kit.id
          if(current===kit){$('keepPlan').textContent='Save on this device';$('savedStatus').textContent='Automatic save undone.'}
          if(!$('deadlineDesk').hidden)showDeadlines()
          if(!$('historyView').hidden)studio.history()
        }catch{studio.toast('Could not undo. Remove the plan in History.')}
      })
    }catch{studio.toast('Not saved. Check storage or delete an older plan in History.')}
  }
  render(kit)
}
let proofVersion=0
async function inspectNotice(triage){
  const text=$('original').textContent,query=$('question').value.trim()
  const answer=$('proofAnswer'),version=++proofVersion
  answer.replaceChildren()
  if(!text.trim()){answer.textContent='This plan has no source. Paste a notice to check it.';return}
  if(!live){
    const words=query.toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu)||[]
    const hits=text.split(/\n+|(?<=[.!?।])\s+/u).filter(s=>words.some(w=>s.toLowerCase().includes(w)))
    for(const hit of hits.slice(0,3))add('proofAnswer','blockquote',hit)
    if(!hits.length)answer.textContent='No matching words. Try a word from the notice.'
    return
  }
  $('findProof').disabled=$('triage').disabled=true
  answer.textContent=triage?'Checking deadline wording…':'Looking for relevant lines…'
  try{
    const result=await post(triage?'triage':'search',JSON.stringify({text,query}))
    if(version!==proofVersion)return
    if(triage){
      current.prism=result
      $('proofAnswer').dispatchEvent(new CustomEvent('prism',{detail:result}))
      const caution=result.timing!=='explicit'||result.timingConfidence<.8
      const action=result.actionConfidence<.8?'unclear':result.action
      answer.textContent='Sarvam Prism · Suggested action: '+action+' · '+(caution?'Confirm the exact deadline with the sender before scheduling.':'Date wording looks explicit. Check the source before importing.')
      add('proofAnswer','blockquote',text)
    }else{
      answer.textContent='Closest lines from your notice. Check that they answer your question.'
      for(const quote of result.quotes)if(text.includes(quote))add('proofAnswer','blockquote',quote)
    }
  }catch(error){if(version===proofVersion)answer.textContent=error.message}
  finally{if(version===proofVersion)$('findProof').disabled=$('triage').disabled=false}
}
$('proofForm').onsubmit=e=>{e.preventDefault();inspectNotice(false)}
$('triage').onclick=()=>inspectNotice(true)
function render(kit){
  $('historyView').hidden=true;engine.show(kit)
  proofVersion++
  $('proofAnswer').replaceChildren()
  $('question').value=''
  $('findProof').disabled=$('triage').disabled=false
  $('triage').hidden=!live
  $('question').placeholder=live?'What should I bring?':'Search the notice by keyword'
  $('proofHint').textContent=live?'Token Factory finds related lines. Prism checks timing. Each sends this notice to Sarvam.':'Private keyword search · Connect Sarvam for meaning-based search and deadline checks.'
  current=kit
  $('deadlineDesk').hidden=true
  $('keepPlan').textContent=kit.id?'Update saved plan':'Save on this device'
  $('savedStatus').textContent=''
  $('readDraft').hidden=!live
  $('sampleEdit').hidden=!kit.example
  $('sampleEdit').textContent=live?'Use this notice with Sarvam →':'Edit example →'
  $('home').hidden=true
  $('results').hidden=false
  $('back').textContent='← Back to notice'
  $('badge').textContent=kit.study?'Study schedule template · No AI':kit.local?'Demo Preview · Original sentences and template reply · No AI':kit.example?'Sample · No API call':'Generated with Sarvam 105B · Review before use'
  const script={Tamil:'Tamil',Hindi:'Devanagari',Marathi:'Devanagari',Punjabi:'Gurmukhi',Odia:'Oriya',Telugu:'Telugu',Kannada:'Kannada',Malayalam:'Malayalam',Bengali:'Bengali',Gujarati:'Gujarati'}
  const lang=kit.requestedLanguage
  if(live&&Object.hasOwn(script,lang)&&!new RegExp('\\p{Script='+script[lang]+'}','u').test(kit.tasks.join(' '))){
    add('badge','p','The checklist may not be in '+lang+'. Review it before sharing.')
    const list=kit.tasks.join('\n')
    if(list.length<=1000)add('badge','button','Translate checklist to '+lang).onclick=()=>speakOrTranslate('translate',list,lang)
    else kit.tasks.forEach((task,i)=>{
      if(task.length<=1000)add('badge','button','Translate task '+(i+1)+' to '+lang).onclick=()=>speakOrTranslate('translate',task,lang)
    })
  }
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
  const count=()=>{
    const n=kit.include.filter(Boolean).length
    $('save').disabled=!n
    $('save').textContent=n?'Download '+n+' reminder'+(n===1?'':'s')+' (.ics)':'Select a date to export'
  }
  if(kit.dateConflict)add('events','p','A saved date did not match the weekday in your request. It has been excluded. Confirm a date below.')
  kit.events.forEach((event,i)=>{
    const label=add('events','label',event.date+' · '+event.title)
    const box=document.createElement('input')
    box.type='checkbox'
    box.checked=kit.include[i]
    box.onchange=()=>{kit.include[i]=box.checked;count()}
    label.prepend(box)
    const quote=add('events','button','“'+event.quote+'” ↗')
    if(event.manual){quote.textContent='Chosen by you';quote.disabled=true}
    quote.className='quote'
    quote.title='See the date in the original text'
    quote.onclick=()=>{
      const text=$('original').textContent
      const pos=text.indexOf(event.quote)
      modal('Check the date',pos<0?text:text.slice(0,pos))
      if(pos>=0){
        add('content','mark',event.quote)
        $('content').append(text.slice(pos+event.quote.length))
        $('content').querySelector('mark').scrollIntoView({block:'center'})
      }
    }
  })
  count()
  $('save').hidden=!kit.events.length
  if(!kit.events.length&&!kit.dateConflict)add('events','p','No verified date. Choose one below if you want a reminder.')
  const controls=add('events','div','')
  controls.className='outRow'
  const day=document.createElement('input')
  day.type='date'
  day.setAttribute('aria-label','Your reminder date')
  controls.append(day)
  const confirmDate=document.createElement('button')
  confirmDate.textContent='Add my reminder'
  confirmDate.disabled=true
  day.oninput=()=>{confirmDate.disabled=!day.value||!day.validity.valid}
  confirmDate.onclick=()=>{
    if(!day.value||!day.validity.valid)return
    if(kit.events.some(e=>e.date===day.value&&e.manual)){studio.toast('Already added');return}
    kit.events.push({title:kit.title,date:day.value,quote:'Chosen by you',manual:true})
    kit.include.push(true)
    kit.dateConflict=false
    render(kit)
    $('outTab2').click()
    studio.toast('Reminder added. Save the plan to keep it.')
  }
  controls.append(confirmDate)
  $('save').onclick=()=>download('suvadu.ics',calendar(kit.events.filter((_,i)=>kit.include[i]),studio.settings().lead),'text/calendar;charset=utf-8')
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
  output.render(kit)
  window.scrollTo(0,0)
}
$('keepPlan').onclick=()=>{
  if(!current)return
  try{
    Object.assign(current,savePlan(localStorage,current))
    $('keepPlan').textContent='Update saved plan'
    $('savedStatus').textContent='Saved in this browser. Open My deadlines to find it.'
  }catch(error){$('savedStatus').textContent=error.message==='Your list is full. Remove a plan before saving another.'?error.message:'Could not save in this browser. Try downloading the checklist instead.'}
}

const sprintDuration=5*60*1000
let sprint, sprintInterval

function refreshSprint(){
  const ms=sprint.end?Math.max(0,sprint.end-Date.now()):sprint.remaining
  const minutes=Math.floor((sprintDuration-ms)/60000)
  if(minutes>(sprint.credited||0))studio.activity('minute',minutes-(sprint.credited||0))
  sprint.credited=minutes
  const seconds=Math.ceil(ms/1000)
  $('sprintClock').textContent=[Math.floor(seconds/60),seconds%60].map(n=>String(n).padStart(2,'0')).join(':')
  $('sprintClock').style.setProperty('--elapsed',100*(1-ms/sprintDuration)+'%')
  if(ms===0){
    clearInterval(sprintInterval)
    sprint.end=0
    sprint.remaining=0
  }
  $('sprintStart').textContent=sprint.end?'Pause':ms===0?'Start again':ms<sprintDuration?'Resume':'Start 5 min'
  const hint=ms===0?'Five minutes up. Mark the task done or try another round.':
    sprint.end?'Focus on this one task. The timer runs while this tab is open.':
    ms<sprintDuration?'Timer paused. Resume when ready.':'Take five minutes to get started. Mark it done when you finish.'
  if($('sprintHint').textContent!==hint)$('sprintHint').textContent=hint
}

function showSprint(plans,reminders){
  clearInterval(sprintInterval)
  const unfinished=p=>p.tasks.some((_,i)=>!p.done[i])
  const closest=reminders.find(r=>unfinished(r.plan))
  const plan=closest?.plan??plans.find(unfinished)
  $('sprint').hidden=!plans.length
  $('sprintControls').hidden=!plan
  if(!plan){
    sprint=null
    $('sprintLabel').textContent='All caught up'
    $('sprintTask').textContent='Every saved task is complete.'
    $('sprintHint').textContent='Open a saved plan below to review your work.'
    return
  }
  const index=plan.done.findIndex(v=>!v)
  const key=JSON.stringify([plan.id,index,plan.tasks[index]])
  if(sprint?.key!==key)sprint={key,end:0,remaining:sprintDuration}
  const when=closest?'Due '+new Intl.DateTimeFormat('en-IN',{day:'numeric',month:'short',timeZone:'UTC'}).format(new Date(closest.date)):'Saved plan'
  $('sprintLabel').textContent='Focus sprint · '+when+' · '+plan.title
  $('sprintTask').textContent=plan.tasks[index]
  refreshSprint()
  if(sprint.end)sprintInterval=setInterval(refreshSprint,1000)
  $('sprintStart').onclick=()=>{
    if(sprint.end){
      sprint.remaining=Math.max(0,sprint.end-Date.now())
      sprint.end=0
      clearInterval(sprintInterval)
    }else{
      sprint.end=Date.now()+(sprint.remaining||sprintDuration)
      sprintInterval=setInterval(refreshSprint,1000)
    }
    refreshSprint()
  }
  $('sprintDone').onclick=()=>{
    try{
      const latest=readPlans(localStorage).find(p=>p.id===plan.id)
      if(!latest||latest.tasks[index]!==plan.tasks[index]||latest.done[index]){
        showDeadlines()
        modal('Plan changed','Your saved tasks have been refreshed. Review the next task before continuing.')
        return
      }
      latest.done[index]=true
      if(!latest.earned?.[index]){(latest.earned??=[])[index]=true;studio.activity('task')}
      savePlan(localStorage,latest)
      for(const entry of [current,...recent]){
        if(entry?.id===plan.id&&entry.tasks[index]===plan.tasks[index])entry.done[index]=true
      }
    }catch{
      modal('Task could not be saved','Check that this browser allows local storage and try again.')
      return
    }
    showDeadlines()
    $('sprintTask').focus()
  }
}

function showDeadlines(){
  $('historyView').hidden=true
  if(busy)return
  $('home').hidden=true
  $('results').hidden=true
  $('deadlineDesk').hidden=false
  $('sprint').hidden=true
  $('upcoming').replaceChildren()
  $('savedPlans').replaceChildren()
  $('exportUpcoming').hidden=true
  let plans
  try{plans=readPlans(localStorage)}catch{
    add('savedPlans','p','Saved plans are unavailable in this browser.')
    return
  }
  const today=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata'}).format(new Date())
  const reminders=upcomingReminders(plans,today)
  showSprint(plans,reminders)
  $('deadlineCount').textContent=reminders.length+' upcoming · '+plans.length+' saved · '+momentum()
  if(!reminders.length)add('upcoming','p','No upcoming reminders. Save a plan with a selected future date to see it here.')
  const clashes=new Map()
  for(const {date,plan} of reminders){
    if(!clashes.has(date))clashes.set(date,new Set())
    clashes.get(date).add(plan.id)
  }
  for(const item of reminders){
    const card=add('upcoming','div','')
    card.className='deadline-item'
    const date=document.createElement('time')
    date.dateTime=item.date
    date.textContent=new Intl.DateTimeFormat(undefined,{dateStyle:'medium',timeZone:'UTC'}).format(new Date(item.date))
    const open=document.createElement('button')
    open.textContent=item.title
    open.onclick=()=>render(item.plan)
    const days=(Date.parse(item.date)-Date.parse(today))/86400000
    const count=clashes.get(item.date).size
    const urgency=document.createElement('strong')
    urgency.textContent=days===0?'Due today':days===1?'Tomorrow':'In '+days+' days'
    if(count>1)urgency.textContent+=' · '+count+' plans due'
    date.prepend(urgency)
    if(days<=1||count>1)card.classList.add('priority')
    const detail=document.createElement('span')
    detail.className='deadline-detail'
    const next=item.plan.tasks.find((_,i)=>!item.plan.done?.[i])
    detail.textContent=next?'Next task · '+next:'All tasks complete'
    open.append(detail)
    card.append(date,open)
  }
  if(reminders.length){
    $('exportUpcoming').hidden=false
    $('exportUpcoming').onclick=()=>{
      const unique=[...new Map(reminders.map(({date,title,quote})=>[JSON.stringify([date,title,quote]),{date,title,quote}])).values()]
      download('suvadu-upcoming.ics',calendar(unique,studio.settings().lead),'text/calendar;charset=utf-8')
    }
  }
  if(!plans.length)add('savedPlans','p','Create a plan or try an example, then choose Save on this device.')
  for(const plan of plans){
    const row=add('savedPlans','div','')
    row.className='saved-row'
    const label=document.createElement('div')
    const title=document.createElement('button')
    title.textContent=plan.title
    title.onclick=()=>render(plan)
    const count=document.createElement('small')
    count.textContent=plan.done.filter(Boolean).length+' of '+plan.tasks.length+' tasks done'
    label.append(title,count)
    const remove=document.createElement('button')
    remove.textContent='Remove'
    remove.setAttribute('aria-label','Remove '+plan.title)
    remove.onclick=()=>{
      modal('Remove saved plan?',plan.title)
      add('content','button','Remove plan').onclick=()=>{
        try{
          removePlan(localStorage,plan.id)
          if(current?.id===plan.id)delete current.id
          $('panel').close()
          showDeadlines()
        }catch{add('content','p','Could not remove this plan.')}
      }
    }
    row.append(label,remove)
  }
  studio.deadlines()
  window.scrollTo(0,0)
}

$('deadlines').onclick=showDeadlines
$('deskBack').onclick=reset

function tryExample(example){
  const locale=$('language').value
  const template=translations[example.name]?.[locale]
  const alt=template&&JSON.parse(JSON.stringify(template).replace(/15 January|(?:15|4|9) जनवरी|(?:28|30) दिसंबर|ஜனவரி (?:15|4|9)|டிசம்பர் (?:28|30)/g,label=>{
    const date=example.events[label.includes('30')?1:0].date
    const d=new Date(date)
    const month=d.toLocaleDateString(locale==='Tamil'?'ta':locale==='Hindi'?'hi':'en',{month:'long',timeZone:'UTC'})
    return locale==='Tamil'?month+' '+d.getUTCDate():d.getUTCDate()+' '+month
  }))
  const kit={...structuredClone(example),example:true,prompt:''}
  if(alt){
    const [title,tasks,titles,draft]=alt
    Object.assign(kit,{title,tasks,subject:title,draft,events:example.events.map((e,i)=>({...e,title:titles[i]}))})
  }
  openKit(kit)
}
for(const example of examples){
  const card=add('samples','button','')
  card.innerHTML='<i>'+icon(example.icon)+'</i>'+icon('up')
  for(const [tag,field] of [['strong','name'],['small','hint']]){
    const el=document.createElement(tag);el.textContent=example[field];card.append(el)
  }
  card.onclick=()=>tryExample(example)
}
$('replay').onclick=()=>{
  const hero=document.querySelector('.hero')
  hero.classList.add('rewind')
  requestAnimationFrame(()=>requestAnimationFrame(()=>hero.classList.remove('rewind')))
  window.scrollTo(0,0)
}
for(const b of document.querySelectorAll('[data-for]'))b.onclick=()=>{
  if(!live)return explain()
  if(b.dataset.for==='go'){$('input').focus();say('Add a notice and choose Plan to run Sarvam 105B.');return}
  $(b.dataset.for).click()
}
if(localHost||location.hostname.endsWith('.onrender.com')){
  try{
    const hint=setTimeout(()=>{
      const a=document.createElement('a')
      a.href='https://san342147.github.io/kuralcraft-sarvam/?offline'
      a.textContent='Try offline samples'
      $('mode').textContent='Waking server…'
      $('mode').title='Free Render server wakes in ~30s. Local preview works immediately.'
      $('status').replaceChildren('Free Render server wakes in ~30s. Local preview works immediately. ',a)
    },2000)
    const state=await fetch('/status',{signal:AbortSignal.timeout(45000)}).then(r=>r.json()).finally(()=>clearTimeout(hint))
    live=state.configured===true
    extended=state.tools?.includes('listen')
    regionalLive=state.regionalLanguages===true
  }catch{failed=true}
}
$('mode').textContent=failed?'Retry connection':live?'Live Sarvam':'Demo mode'
$('mode').title=live?'Server key configured · view session activity':'Local examples and text planning · no live Sarvam key'
$('mode').classList.toggle('live',live)
if(failed){
  $('mode').title='Connection failed. Retry by reloading the app.'
  $('mode').onclick=()=>location.reload()
}
if(!live){
  $('mic').title=$('translate').title=$('listen').title='Requires the connected local app'
  $('file').accept='.txt'
  $('attach').title='Text files in demo mode. Live mode also scans PDF, JPG and PNG.'
  $('input').placeholder='Paste a notice or task here…'
  $('status').textContent='Paste text or upload TXT. Scans and voice need live access.'
}else{
  say('Use non-sensitive notices. Plans save on this device.')
}
setupLanguages()
syncControls()
function setupLanguages(){
  const select=$('language'),trigger=$('choose'),menu=$('languages')
  const names=[['en','A'],['ta','அ'],['hi','अ']]
  for(const [name,[code,label]] of Object.entries(regional)){
    select.add(new Option(label,name))
    names.push([code,Array.from(label)[0]])
  }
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
    document.documentElement.dataset.language=select.value
    const family={Tamil:'tamil',Hindi:'devanagari',Marathi:'devanagari',Kannada:'kannada',Telugu:'telugu',Bengali:'bangla',Malayalam:'malayalam',Punjabi:'gurmukhi',Gujarati:'gujarati',Odia:'odia'}[select.value]
    if(family&&!document.getElementById('font-'+family)){
      const face=new FontFace('Anek Indic','url(anek-'+family+'.woff2)',{weight:'100 800',display:'swap'})
      face.load().then(()=>document.fonts.add(face)).catch(()=>{})
      const flag=document.createElement('meta');flag.id='font-'+family;document.head.append(flag)
    }
    const sample=regional[select.value]?.[4]
    $('nativeExample').hidden=!sample
    if(sample){
      $('nativeExample').textContent=(live?'Load ':'Try ')+option.text+' → '+sample
      $('nativeExample').onclick=()=>{
        if(!live)return openKit(localPlan(sample,select.value))
        if(busy||((source||$('input').value)&&!confirm('Replace the current notice with this sample?')))return
        $('clear').click()
        $('input').value=sample
        $('input').focus()
        say('Choose Plan to process this sample with Sarvam 105B.')
      }
    }
    $('samples').setAttribute('aria-label',sample?'English examples':'Quick examples')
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
    menu.scrollIntoView({block:'nearest'})
    trigger.setAttribute('aria-expanded','true')
    choices[select.selectedIndex].focus({preventScroll:true})
    choices[select.selectedIndex].scrollIntoView({block:'nearest'})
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
    try{localStorage.setItem('suvadu.language',select.value)}catch{}
  })
  try{
    const saved=localStorage.getItem('suvadu.language')
    if(Array.from(select.options).some(o=>o.value===saved))select.value=saved
  }catch{}
  sync()
}

// Prepared sample outputs are local and distinct from live Sarvam responses.
const translations={
  'Scholarship notice':{
    English:['Thulir scholarship application',
      ['Attach your latest mark sheet','Submit the application at the college office by 15 January'],
      ['Submit the scholarship application'],
      'Dear Scholarship Office,\n\nI plan to submit my Thulir application with my latest mark sheet by 15 January. Are any other documents required?\n\nThank you.'],
    Tamil:['துளிர் உதவித்தொகை விண்ணப்பம்',
      ['சமீபத்திய மதிப்பெண் பட்டியலை இணைக்கவும்','ஜனவரி 15க்குள் கல்லூரி அலுவலகத்தில் விண்ணப்பத்தைச் சமர்ப்பிக்கவும்'],
      ['உதவித்தொகை விண்ணப்பத்தைச் சமர்ப்பிக்கவும்'],
      examples.find(e=>e.name==='Scholarship notice').draft],
    Hindi:['थुलिर छात्रवृत्ति आवेदन',
      ['अपनी नवीनतम अंकतालिका संलग्न करें','15 जनवरी तक कॉलेज कार्यालय में आवेदन जमा करें'],
      ['छात्रवृत्ति आवेदन जमा करें'],
      'नमस्ते,\n\nमैं 15 जनवरी तक अपनी नवीनतम अंकतालिका के साथ थुलिर छात्रवृत्ति के लिए आवेदन करना चाहता हूँ। क्या किसी और दस्तावेज़ की आवश्यकता है?\n\nधन्यवाद।']
  },
  'College circular':{
    Tamil:['ஆய்வகம் 3 · திட்ட மதிப்பாய்வு',
      ['இரண்டு பக்கச் சுருக்கம் எழுதவும்','டிசம்பர் 28க்குள் சுருக்கத்தைச் சமர்ப்பிக்கவும்','அச்சுப் பிரதியையும் கல்லூரி அடையாள அட்டையையும் எடுத்துச் செல்லவும்'],
      ['சுருக்கம் சமர்ப்பிக்கக் கடைசி நாள்','ஆய்வகம் 3 · காலை 10 மணி IST'],
      'வணக்கம்,\n\nடிசம்பர் 28க்குள் திட்டச் சுருக்கத்தைச் சமர்ப்பிக்கிறேன். டிசம்பர் 30 அன்று காலை 10 மணிக்கு அச்சுப் பிரதியுடனும் அடையாள அட்டையுடனும் ஆய்வகம் 3க்கு வருகிறேன்.\n\nஎந்த வடிவில் சுருக்கத்தை அனுப்ப வேண்டும்?\n\nநன்றி.'],
    Hindi:['प्रयोगशाला 3 में परियोजना समीक्षा',
      ['दो पन्नों का सारांश लिखें','28 दिसंबर तक सारांश जमा करें','प्रिंट और कॉलेज का पहचान पत्र साथ रखें'],
      ['सारांश जमा करें','प्रयोगशाला 3 · सुबह 10 बजे IST'],
      'नमस्ते,\n\nमैं 28 दिसंबर तक सारांश जमा कर दूँगा। 30 दिसंबर को सुबह 10 बजे प्रयोगशाला 3 में प्रिंट और पहचान पत्र के साथ उपस्थित रहूँगा।\n\nकृपया बताएं कि सारांश किस प्रारूप में भेजना है।\n\nधन्यवाद।']
  },
  'Interview invite':{
    Tamil:['வடிவமைப்புப் பயிற்சிக்கான நேர்காணல்',
      ['வருகையை உறுதிப்படுத்தவும்','இரண்டு திட்டங்களைத் தேர்வு செய்யவும்','ஒவ்வொரு திட்டத்தையும் விளக்கிப் பழகவும்'],
      ['நேர்காணல் · மதியம் 2 மணி IST'],
      'வணக்கம்,\n\nஅழைப்புக்கு நன்றி. ஜனவரி 4 அன்று மதியம் 2 மணிக்கு நேர்காணலில் கலந்துகொள்கிறேன். எனது இரண்டு திட்டங்களையும் விளக்கத் தயாராக வருகிறேன்.'],
    Hindi:['डिज़ाइन इंटर्नशिप का साक्षात्कार',
      ['उपस्थिति की पुष्टि करें','दो प्रोजेक्ट चुनें','दोनों को समझाने का अभ्यास करें'],
      ['साक्षात्कार · दोपहर 2 बजे IST'],
      'नमस्ते,\n\nनिमंत्रण के लिए धन्यवाद। मैं 4 जनवरी को दोपहर 2 बजे उपलब्ध हूँ। मेरे दोनों प्रोजेक्ट प्रस्तुति के लिए तैयार रहेंगे।']
  },
  'Trip reminder':{
    Tamil:['மதுரைக்குப் பயணம்',
      ['அடையாள அட்டையையும் பயணச்சீட்டையும் எடுத்துக்கொள்ளவும்','சந்திக்கும் நடைமேடையை உறுதி செய்யவும்','காலை 6 மணிக்குள் எழும்பூர் செல்லவும்'],
      ['எழும்பூர் நிலையம் · காலை 6 மணி IST'],
      'வணக்கம் நண்பர்களே,\n\nஜனவரி 9 அன்று காலை 6 மணிக்கு எழும்பூர் ரயில் நிலையத்தில் எந்த நடைமேடையில் சந்திப்போம்? அடையாள அட்டையையும் பயணச்சீட்டையும் கொண்டு வருகிறேன்.'],
    Hindi:['मदुरै की यात्रा',
      ['पहचान पत्र और टिकट रख लें','प्लेटफ़ॉर्म की पुष्टि करें','सुबह 6 बजे तक एग्मोर पहुँचें'],
      ['एग्मोर स्टेशन · सुबह 6 बजे IST'],
      'नमस्ते दोस्तों,\n\n9 जनवरी को सुबह 6 बजे एग्मोर स्टेशन के किस प्लेटफ़ॉर्म पर मिलें? मैं टिकट और पहचान पत्र साथ लाऊँगा।']
  }
}
if((location.origin==='https://san342147.github.io'||location.hostname.endsWith('.onrender.com')) && 'serviceWorker' in navigator){
  navigator.serviceWorker.register('./sw.js').catch(error=>console.warn('Could not enable offline mode:',error.message))
}

function bars(parent){
  if(!parent||parent.querySelector('.voiceBars'))return
  const node=document.createElement('span')
  node.className='voiceBars'
  node.ariaHidden='true'
  for(let i=0;i<9;i++)node.appendChild(document.createElement('i')).style.animationDelay=(-i*.18)+'s'
  parent.append(node)
}
let install
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();install=e;window.canInstall=true})
window.addEventListener('installapp',async()=>{if(install){await install.prompt();install=null;window.canInstall=false}})
function focus(){
  if(!current)try{current=readPlans(localStorage)[0]}catch{}
  if(!current){studio.toast('Create a plan or pick an example first.');reset();return}
  if($('results').hidden)render(current)
  output.focus()
}
const historyView=document.createElement('section')
historyView.id='historyView';historyView.hidden=true
document.querySelector('main').append(historyView)
const studio=setupStudio({$,open:render,recent,reset,focus,engine:engine.open,examples,openKit})
const output=setupOutput({$,post,live:()=>live,save:()=>$('keepPlan').click(),toast:studio.toast,activity:studio.activity,language:()=>$('language').value,settings:studio.settings})
$('avatar').onclick=studio.profile
$('theme').onclick=studio.theme
$('history').onclick=studio.history
function workspace(){
  if(!$('historyView').hidden){$('historyView').hidden=true;$('home').hidden=false}
  if(busy)return
  if(!$('results').hidden)$('back').click()
  else if(!$('deadlineDesk').hidden){$('deadlineDesk').hidden=true;$('home').hidden=false}
  window.scrollTo(0,0)
}
$('workspace').onclick=workspace
const recommendations=()=>{try{return queue(readPlans(localStorage),new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata'}).format(new Date()))}catch{return []}}
const commands=setupCommands({$,post,recommendations,render,live:()=>live,output,studio,getKit:()=>current})
const nav={plan:workspace,mic:()=>commands.toggle(),history:studio.history,trail:()=>{
  if(current)render(current)
  else{workspace();studio.toast('Make a plan or choose a sample to see your trail.')}
},profile:studio.profile,engine:engine.open,deadlines:showDeadlines,focus,shortcuts:studio.shortcuts}
for(const b of document.querySelectorAll('[data-nav]'))if(nav[b.dataset.nav])b.onclick=()=>nav[b.dataset.nav]()
document.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&e.key==='Enter'&&!$('home').hidden&&!document.querySelector('dialog[open]')){
    e.preventDefault();$('composer').requestSubmit()
  }
})
const input=$('input'),form=$('composer')
input.addEventListener('input',()=>{input.style.height='auto';input.style.height=Math.min(input.scrollHeight+4,280)+'px'})
form.ondragover=e=>{e.preventDefault();form.classList.add('dragging')}
form.ondragleave=()=>form.classList.remove('dragging')
form.ondrop=e=>{
  e.preventDefault();form.classList.remove('dragging')
  if(busy||!e.dataTransfer.files.length)return
  $('file').files=e.dataTransfer.files
  $('file').dispatchEvent(new Event('change'))
}

desk({$,examples,studio,live,calendar,download,speakOrTranslate})

$('results').addEventListener('change',()=>{
  if(current?.id)try{savePlan(localStorage,current)}catch{studio.toast('Changes could not be saved.')}
})
if(location.hash.startsWith('#share=')){
 const shared=new URLSearchParams(location.hash.slice(1)).get('share')
 history.replaceState({},'','./')
 if(shared){input.value=shared.slice(0,3000);input.dispatchEvent(new Event('input'));say('Shared text loaded. Check it before planning.')}
}

document.addEventListener('visibilitychange',()=>document.documentElement.toggleAttribute('data-paused',document.hidden))
window.visualViewport?.addEventListener('resize',()=>document.documentElement.style.setProperty('--visible',visualViewport.height+'px'))

workChat({$,post,plan:()=>current,language:()=>$('language').value,live:()=>live,download})

orbit({$,commands,recommendations,render,live:()=>live,studio})
setupPlanMenu({$,studio,recent,getCurrent:()=>current})

if(location.hash==='#demo')tryExample(examples[0])

if(intent==='chat')$('chatLaunch').click()
if(intent==='voice')commands.toggle()
if(rescueReason){
  const hint=document.createElement('p')
  hint.id='rescueIntent'
  hint.textContent=reasons[rescueReason]+' · '+(live?'Enter your task and make a plan for a Prism + 105B rescue. Choose Listen to hear it.':'Live rescue needs a connected server.')
  const cancel=document.createElement('button')
  cancel.type='button';cancel.textContent='Cancel rescue'
  cancel.onclick=()=>{hint.remove();rescueReason=null}
  hint.append(' ',cancel)
  $('composer').before(hint)
  $('input').focus()
}
const finishMode=setupFinish({post,live:()=>live,language:()=>$('language').value,studio})
const finishLaunch=document.createElement('button')
finishLaunch.id='finishLaunch'
finishLaunch.type='button'
finishLaunch.innerHTML='<i>'+icon('book')+'</i><span><strong>Finish Mode</strong><small>Study or draft</small></span>'
$('lanes').prepend(finishLaunch)
const finishRail=document.createElement('button')
finishRail.id='finishRail'
finishRail.textContent='Finish Mode'
$('workspace').after(finishRail)
const finishGoal=()=>$('results').hidden?$('input').value:(current?.prompt||current?.title||'')
finishLaunch.onclick=finishRail.onclick=$('finishResult').onclick=()=>finishMode(finishGoal())
window.addEventListener('suvadu:finish',e=>finishMode(e.detail||finishGoal()))
if(intent==='finish')finishMode()
if(intent==='signed-in')studio.toast('Signed in with GitHub. Plans stay on this device.')
if(intent==='cancelled'||intent==='unavailable')studio.toast('Sign-in did not finish. You can continue as a guest.')
if(intent)history.replaceState({},'','#app')
