import {localPlan} from './plan.js'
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
  $('replay').disabled=value
  document.querySelectorAll('#composer button,#composer select,#samples button,#new,#history').forEach(b=>b.disabled=value)
  $('input').readOnly=value
}
async function post(path,body,headers={}){
  const res=await fetch('/'+path,{method:'POST',body,headers:{'X-Folio':'1',...headers}}).catch(()=>{throw Error('Live server unreachable. Reopen Connect.cmd and keep its window open on port 4318.')})
  const data=await res.json()
  if(!res.ok)throw Error(({document:'Document AI',speech:'Saaras',plan:'Sarvam 105B'}[path])+': '+data.error)
  return data
}
function explain(){
  modal(live?'Sarvam AI connected to this server':'Try Suvadu locally',live?
    'A key is loaded. Uploads go to Document AI, recordings to Saaras and submitted text to Sarvam 105B. Use non-sensitive data. Examples run locally.':
    'This preview runs in your browser. For live AI, open Connect.cmd on your computer, keep the window open and use http://127.0.0.1:4318. A passed chat check only tests Sarvam 105B.')
}
$('mode').onclick=explain
$('about').onclick=()=>{
  modal('How Suvadu uses Sarvam AI','The local live version uses these three products. The example cards use prepared data and spend no credits.')
  for(const [label,note] of [
    ['Document AI','Reads the attached scan or PDF.'],
    ['Saaras','Transcribes your spoken instructions, including mixed-language speech.'],
    ['Sarvam 105B','Turns the text into a checklist, proposed dates and a reply.']
  ]){
    add('content','h4',label)
    add('content','p',note)
  }
}
function reset(){
  $('results').hidden=true
  $('home').hidden=false
  $('input').value=''
  $('remove').click()
  say()
  if(live)$('input').focus()
  else selectExample(examples[0])
}
$('new').onclick=reset
$('back').onclick=()=>{
  $('results').hidden=true
  $('home').hidden=false
  if(!live){
    selectExample(examples.find(e=>e.name===current.name) || examples[0])
    return
  }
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
  kit.include=kit.events.map(()=>true)
  recent.unshift(kit)
  if(recent.length>8)recent.pop()
  render(kit)
}
function render(kit){
  current=kit
  $('home').hidden=true
  $('results').hidden=false
  $('back').textContent=live?'← Edit request':'← Choose another sample'
  $('badge').textContent=kit.local?'Private mode · Original sentences and template reply · No AI':kit.example?'Sample · No API call':'Generated with Sarvam 105B · Review before use'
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
  kit.events.forEach((event,i)=>{
    const label=add('events','label',event.date+' · '+event.title)
    const box=document.createElement('input')
    box.type='checkbox'
    box.checked=kit.include[i]
    box.onchange=()=>{kit.include[i]=box.checked;count()}
    label.prepend(box)
    const quote=add('events','button','“'+event.quote+'” ↗')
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
  if(!kit.events.length)add('events','p','No date with a matching excerpt. Edit the request to add one.')
  $('save').onclick=()=>download('suvadu.ics',calendar(kit.events.filter((_,i)=>kit.include[i])),'text/calendar;charset=utf-8')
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
let selected=examples[0]
function selectExample(example){
  selected=example
  $('kind').textContent=example.name
  const notice=$('notice')
  notice.replaceChildren()
  for(const part of example.source.split(/(\d{1,2} [\p{L}\p{M}]+ \d{4})/gu)){
    if(/^\d{1,2} [\p{L}\p{M}]+ \d{4}$/u.test(part))add('notice','mark',part)
    else notice.append(part)
  }
  Array.from($('samples').children).forEach((button,i)=>button.setAttribute('aria-pressed',String(examples[i]===example)))
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
    $('preview').animate([{transform:'translateY(-9px) rotate(-1.5deg)'},{transform:'none'}],{duration:390,easing:'ease-out'})
    $('notice').animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:270})
  }
}
function tryExample(example){
  const locale=$('language').value
  const alt=translations[example.name]?.[locale]
  const kit={...example,example:true,prompt:''}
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
  card.onclick=()=>live?tryExample(example):selectExample(example)
}
setupLanguages()
setupOpening()
if(location.hostname==='127.0.0.1'||location.hostname==='localhost'){
  try{live=(await (await fetch('/status')).json()).configured===true}catch{say('Server unreachable. Local examples still work.',true)}
}
if(!live){
  $('composer').hidden=true
  $('preview').hidden=false
  $('pickSlot').append($('picker'))
  $('run').onclick=()=>tryExample(selected)
  $('new').textContent='Start over'
  document.querySelector('.sub').textContent='Pick a college notice, check the highlighted dates and get a plan in your language.'
  selectExample(selected)
}
$('mode').textContent=live?'Sarvam key loaded':'Local tools · AI off'
$('mode').className=live?'live':''
if(live)say('Your submitted text is processed by Sarvam AI.')

// Fold the notice into three outputs before revealing the desk.
function setupOpening(){
  const intro=$('intro')
  const motion=matchMedia('(prefers-reduced-motion: reduce)')
  let delay,exit
  function finish(){
    clearTimeout(delay)
    clearTimeout(exit)
    if(!intro.open)return
    intro.close()
    intro.classList.remove('leaving')
    if(!motion.matches||intro.classList.contains('requested')){
      const items=$('home').hidden?document.querySelectorAll('#results article'):document.querySelectorAll('.overline,h1,.sub,.outputs,.stack,.sectionlabel,#samples button')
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
    first=!sessionStorage.getItem('suvadu.introSeen')
    sessionStorage.setItem('suvadu.introSeen','1')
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

$('custom').onclick=()=>{
  modal('Private notice planner','Paste one action per line. Dates like 15 January 2027 or 2027-01-15 become reminders. Original wording stays on this device. The reply is a template in your selected language.')
  const input=add('content','textarea','')
  input.setAttribute('aria-label','Notice text')
  input.placeholder='Submit my abstract by 28 December 2026.'
  input.maxLength=2000
  input.rows=5
  const error=add('content','p','')
  error.role='alert'
  const create=add('content','button','Build checklist →')
  create.type='button'
  create.onclick=()=>{
    try{
      const kit=localPlan(input.value.trim(),$('language').value)
      $('panel').close()
      openKit(kit)
    }catch(e){error.textContent=e.message}
  }
  input.focus()
}
