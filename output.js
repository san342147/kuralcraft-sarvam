import {setupExports} from './exports.js?v=91f9e014981b'
export function setupOutput(api){
  const {$,post,live,toast,activity,settings,language}=api
  const root=$('results'), grid=root.querySelector('.grid')
  const panels=['Checklist','Focus','Calendar','Reply','Voice & Translate']
  const tasks=$('meter').closest('article'), agenda=$('events').closest('article'), reply=$('draft').closest('article')
  const create=(tag,html,cls='')=>{
    const el=document.createElement(tag)
    el.className=cls
    el.innerHTML=html
    return el
  }
  const hero=create('section',`
    <div><small>Start Right Now — 2-Minute First Step</small>
    <h3 id="moveTitle"></h3><span id="moveHint"></span></div>
    <div class="outRow"><button id="moveQuick">Start 2m</button><button id="moveSprint">Start 25m Focus Sprint</button></div>`,'moveCard')
  const nav=create('div',panels.map((name,i)=>`<button role="tab" id="outTab${i}" aria-controls="outView${i}">${name}</button>`).join('')+'<span></span>','outNav')
  nav.setAttribute('role','tablist')
  nav.setAttribute('aria-label','Plan tools')
  const focusView=create('article',`
    <label>Focus task<select id="focusChoice"></select></label>
    <div id="focusDial">
      <svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="54"/><circle id="focusArc" cx="60" cy="60" r="54" pathLength="100" stroke-dasharray="100"/></svg>
      <output id="focusClock" role="timer">25:00</output>
    </div>
    <div class="outRow" id="focusLengths"><button>2m</button><button>15m</button><button>25m</button>
      <input id="focusMins" type="number" aria-label="Custom minutes" min="1" max="180" placeholder="Min"><button id="focusCustom">Set</button></div>
    <div class="outRow"><button id="focusRun">Start</button><button id="focusReset">Reset</button><button id="focusCheck">Mark task done</button><button id="focusNudge">Bulbul nudge</button></div>
    <small id="focusState" role="status"></small>`,'focusView')
  const voice=create('article',`
    <div class="outRow"><h3>Voice & Translate</h3><select id="voiceSource" aria-label="Choose text"><option>Notice</option><option>Checklist</option><option>Draft</option></select></div>
    <div class="voiceColumns">
      <label>Source text<textarea id="voiceInput" maxlength="1500"></textarea></label>
      <label>Mayura translation<textarea id="voiceOutput" placeholder="Choose a target language and translate." maxlength="1500"></textarea></label>
    </div>
    <div class="outRow"><select id="voiceLang" aria-label="Target language"></select><button id="voiceTranslate">Translate</button><button id="voiceSpeak">Listen with Bulbul</button></div>
    <small id="voiceStatus" role="status"></small>
    <div id="voicePlayer" class="outRow" hidden>
      <button id="voiceToggle">Play</button>
      <div class="voiceWave" aria-hidden="true">${Array.from({length:22},(_,i)=>`<i style="animation-delay:-${i*.137}s;height:${20+(i*47)%80}%"></i>`).join('')}</div>
      <input type="range" id="voiceSeek" min="0" max="100" value="0" aria-label="Audio position">
      <select id="voiceSpeed" aria-label="Playback speed"><option value="0.8">0.8×</option><option value="1">1×</option><option value="1.25">1.25×</option></select>
      <a id="voiceDownload" download="suvadu.wav">Download audio</a>
    </div>`)
  const views=[tasks,focusView,agenda,reply,voice]
  const deck=create('div','','outDeck')
  views.forEach((view,i)=>{
    view.id='outView'+i
    view.setAttribute('role','tabpanel')
    view.setAttribute('aria-labelledby','outTab'+i)
    deck.append(view)
  })
  grid.replaceWith(hero,nav,deck,$('original').closest('details'))
  tasks.append(root.querySelector('.proof'))
  $('meter').before(create('div',`
    <select id="priorityPick" aria-label="Task filter"><option>All tasks</option><option>Priority</option><option>Open</option><option>Completed</option></select>
    <span id="outCount"></span><span id="outDue"></span><span id="outPrism"></span>`,'outRow'))
  const form=create('form','<input aria-label="Custom step" required maxlength="300" placeholder="Add a small step"><button>Add step</button>','outRow')
  const empty=create('div','<svg aria-hidden="true" viewBox="0 0 48 48" width="48" height="48" stroke="currentColor" fill="none" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="5" width="29" height="38" rx="6"/><path d="M15 15h15m-15 7h8m3 10 5 5 11-13"/></svg><p></p><button>Show all tasks</button>','outEmpty')
  $('tasks').after(empty,form)
  empty.querySelector('button').onclick=()=>{
    if(!kit.tasks.length){$('back').click();$('samples').querySelector('button')?.click();return}
    $('priorityPick').selectedIndex=0
    update()
  }
  $('save').after(create('button','Copy summary','copyAgenda'))
  $('subject').before(create('div',`
    <button id="outEmail">Formal Email</button><button id="outChat">WhatsApp Note</button>
    <select id="outTone" aria-label="Reply tone"><option>Polite</option><option>Concise</option><option>Firm</option></select>`,'outRow'))
  const resetExport=setupExports($,()=>kit)
  let kit,tab=0,index=-1
  const indicator=nav.querySelector('span')
  function place(){
    const b=$('outTab'+tab)
    indicator.style.transform='translateX('+b.offsetLeft+'px) scaleX('+b.offsetWidth+')'
  }
  function select(i){
    tab=i
    views.forEach((v,j)=>{
      v.hidden=i!==j
      const btn=$('outTab'+j)
      btn.tabIndex=i===j?0:-1
      btn.setAttribute('aria-selected',i===j)
    })
    place()
  }
  new ResizeObserver(place).observe(nav)
  panels.forEach((_,i)=>{
    const btn=$('outTab'+i)
    btn.onclick=()=>select(i)
    btn.onkeydown=e=>{
      const j={ArrowLeft:(i+4)%5,ArrowRight:(i+1)%5,Home:0,End:4}[e.key]
      if(j===undefined)return
      e.preventDefault()
      select(j)
      $('outTab'+j).focus()
    }
  })
  const persist=()=>{if(kit.id)api.save()}
  function update(){
    const completed=kit.done.filter(Boolean).length
    $('meter').max=kit.tasks.length
    $('meter').value=completed
    $('outCount').textContent=completed+' / '+kit.tasks.length+' done'
    if(index<0||kit.done[index]){
      index=kit.tasks.findIndex((_,i)=>!kit.done[i]&&kit.priority[i])
      if(index<0)index=kit.done.indexOf(false)
      reset()
    }
    const all=index<0
    $('moveTitle').textContent=all?'Every step complete':kit.tasks[index]
    $('moveHint').textContent=all?'Your checklist is clear.':'Open the materials you need and begin with one small action.'
    $('focusChoice').replaceChildren()
    kit.tasks.forEach((text,i)=>{
      if(!kit.done[i])$('focusChoice').add(new Option(text,i))
      const row=$('tasks').children[i],filter=$('priorityPick').selectedIndex
      row.hidden=[false,!kit.priority[i],kit.done[i],!kit.done[i]][filter]
      row.lastChild.setAttribute('aria-pressed',!!kit.priority[i])
    })
    if(all)$('focusChoice').add(new Option('All tasks complete',-1))
    empty.hidden=!!$('tasks').querySelector('label:not([hidden])')
    empty.querySelector('p').textContent=kit.tasks.length?'No tasks match this filter.':'Try a sample plan or add a first step.'
    empty.querySelector('button').textContent=kit.tasks.length?'Show all tasks':'Try a sample'
    $('focusChoice').value=index
    for(const id of ['focusChoice','focusCheck','focusRun','moveSprint','moveQuick'])$(id).disabled=all
    $('focusNudge').disabled=all||!live()||voice.hasAttribute('aria-busy')
  }
  function bind(row,i){
    const box=row.querySelector('input')
    row.style.setProperty('--row',Math.min(i,8))
    const star=create('button','<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" aria-hidden="true"><path d="M5 21V4c5-4 9 4 15 0v11c-6 4-10-4-15 0"/></svg>')
    star.type='button'
    star.setAttribute('aria-label','Prioritize '+kit.tasks[i])
    star.onclick=e=>{
      e.preventDefault()
      kit.priority[i]=!kit.priority[i]
      if(!end&&left===duration)index=-1
      update()
      persist()
    }
    row.append(star)
    box.addEventListener('change',()=>{
      kit.done[i]=box.checked
      if(box.checked){
        if(!kit.earned[i]){kit.earned[i]=true;activity('task')}
        if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&!document.querySelector('[data-motion="reduce"]'))$('outCount').animate?.([{transform:'scale(1.1)'},{transform:'scale(1)'}],180)
      }
      update()
      persist()
    })
  }
  $('priorityPick').onchange=update
  form.onsubmit=e=>{
    e.preventDefault()
    const text=form.elements[0].value.trim()
    if(!text)return
    const row=create('label','<input type="checkbox">')
    row.append(text)
    $('tasks').append(row)
    bind(row,kit.tasks.push(text)-1)
    kit.done.push(false)
    kit.priority[kit.tasks.length-1]=false
    form.reset()
    $('priorityPick').selectedIndex=0
    update()
    persist()
  }
  function due(){
    const date=kit.events.filter((_,i)=>kit.include[i]).map(e=>e.date).sort()[0]
    const days=Math.round((Date.parse(date)-Date.parse(new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata'}).format(new Date())))/86400000)
    $('outDue').textContent=!date?'No date selected':days<0?'Overdue by '+(-days)+'d':days===0?'Due today':days===1?'Due tomorrow':'Due in '+days+'d'
  }
  $('events').addEventListener('change',due)
  setInterval(()=>{if(kit&&!root.hidden)due()},60000)
  function prism(r){
    $('outPrism').textContent=Number.isFinite(r?.timingConfidence)?'Prism · '+r.timing+' timing · '+Math.round(r.timingConfidence*100)+'% confidence':''
  }
  $('proofAnswer').addEventListener('prism',e=>prism(e.detail))
  const copy=async text=>{
    try{await navigator.clipboard.writeText(text);toast('Copied')}
    catch{toast('Clipboard unavailable. Select and copy the text manually.')}
  }
  agenda.querySelector('.copyAgenda').onclick=()=>{
    const dates=kit.events.filter((_,i)=>kit.include[i])
    if(!dates.length)return toast('Select a reminder first.')
    copy([kit.title,...dates.map(e=>e.date+' · '+e.title)].join('\n'))
  }
  let duration=1500000,left=duration,end=0,ticker,credited=0
  function draw(){
    if(end)left=Math.max(0,end-Date.now())
    const elapsed=Math.floor((duration-left)/60000)
    if(elapsed>credited){
      activity('minute',elapsed-credited)
      credited=elapsed
    }
    const sec=Math.ceil(left/1000)
    $('focusClock').textContent=[Math.floor(sec/60),sec%60].map(x=>String(x).padStart(2,'0')).join(':')
    $('focusArc').style.strokeDashoffset=100*(1-left/duration)
    if(!left&&end){
      clearInterval(ticker)
      end=0
      toast('Sprint complete. Take a break or mark your task done.')
    }
    $('focusDial').classList.toggle('running',!!end)
    $('focusRun').textContent=end?'Pause':left===0?'Restart':left<duration?'Resume':'Start'
    $('focusState').textContent=end?'Focus in progress · Keep this tab open':left===0?'Session complete':left<duration?'Paused':'Ready'
    for(const b of $('focusLengths').querySelectorAll('button:not([id])'))b.setAttribute('aria-pressed',parseInt(b.textContent)*60000===duration)
  }
  function reset(minutes=duration/60000){
    clearInterval(ticker)
    end=credited=0
    duration=left=minutes*60000
    draw()
  }
  function run(){
    if(index<0)return
    if(end){
      left=Math.max(0,end-Date.now())
      end=0
      clearInterval(ticker)
    }else{
      if(!left)reset()
      end=Date.now()+left
      ticker=setInterval(draw,1000)
    }
    draw()
  }
  $('focusChoice').onchange=()=>{index=Number($('focusChoice').value);reset();update()}
  $('focusRun').onclick=run
  $('focusReset').onclick=()=>reset()
  $('focusCheck').onclick=()=>$('tasks').children[index].querySelector('input').click()
  for(const b of $('focusLengths').querySelectorAll('button:not([id])'))b.onclick=()=>reset(parseInt(b.textContent))
  $('focusCustom').onclick=()=>{
    const field=$('focusMins')
    if(!field.value||!field.reportValidity())return toast('Enter 1 to 180 minutes.')
    reset(Number(field.value))
  }
  for(const [name,m] of [['moveQuick',2],['moveSprint',25]])$(name).onclick=()=>{select(1);reset(m);run()}

  let chat=false,variants={},base=''
  function switchTone(next,tone){
    const key=Number(next)+tone
    const text=base.trim()
    const body=text.replace(/^(hello|hi|dear)\b[^\n]*\n+/i,'').replace(/\n+(thanks|regards|sincerely|best regards)\b[\s\S]*$/i,'').trim()
    const english=/[a-z]/i.test(body)&&!/[\u0900-\u0dff]/.test(body)
    let out=next?body.replace(/\s+/g,' '):text
    if(tone===1)out=body.replace(/\s+/g,' ').split(/(?<=[.!?।])\s/).slice(0,2).join(' ')
    if(tone===2){
      const firm={
        Tamil:'பெற்றதை உறுதிப்படுத்தவும்.',Hindi:'कृपया प्राप्ति की पुष्टि करें।',Telugu:'అందినట్లు నిర్ధారించండి.',
        Malayalam:'ലഭിച്ചതായി സ്ഥിരീകരിക്കുക.',Kannada:'ಸ್ವೀಕರಿಸಿದ್ದನ್ನು ದೃಢೀಕರಿಸಿ.',Bengali:'প্রাপ্তি নিশ্চিত করুন।',
        Marathi:'मिळाल्याची पुष्टी करा.',Gujarati:'મળ્યાની પુષ્ટિ કરો.',Punjabi:'ਪ੍ਰਾਪਤੀ ਦੀ ਪੁਸ਼ਟੀ ਕਰੋ।',Odia:'ପ୍ରାପ୍ତି ନିଶ୍ଚିତ କରନ୍ତୁ।'
      }
      out=body+'\n'+(!english&&firm[kit.requestedLanguage||language()]||'Please confirm receipt.')
    }
    $('draft').value=variants[key]??out
    $('subject').hidden=chat=next
    $('outTone').selectedIndex=tone
    $('outChat').setAttribute('aria-pressed',next)
    $('outEmail').setAttribute('aria-pressed',!next)
    $('draft').dispatchEvent(new Event('input'))
  }
  $('draft').addEventListener('input',()=>{variants[String(Number(chat))+$('outTone').selectedIndex]=$('draft').value})
  $('outTone').onchange=()=>switchTone(chat,$('outTone').selectedIndex)
  $('outChat').onclick=()=>switchTone(true,$('outTone').selectedIndex)
  $('outEmail').onclick=()=>switchTone(false,$('outTone').selectedIndex)
  const audio=new Audio()
  let playingUrl,request=0
  function clearAudio(){
    request++
    audio.pause()
    if(playingUrl)URL.revokeObjectURL(playingUrl)
    playingUrl=null
    $('voicePlayer').hidden=true
    $('voiceStatus').textContent=live()?'Bulbul reads the translation if available, otherwise the source.':'Connect Sarvam using Connect.cmd to translate or generate audio.'
    for(const id of ['voiceTranslate','voiceSpeak','focusNudge'])$(id).disabled=!live()||(id==='focusNudge'&&index<0)
    voice.removeAttribute('aria-busy')
  }
  function chooseSource(){
    const text=[$('original').textContent,kit.tasks.join('\n'),$('draft').value][$('voiceSource').selectedIndex]
    $('voiceInput').value=text
    $('voiceOutput').value=''
    clearAudio()
  }
  $('voiceSource').onchange=chooseSource
  $('voiceInput').oninput=$('voiceLang').onchange=()=>{$('voiceOutput').value='';clearAudio()}
  $('voiceOutput').oninput=clearAudio
  async function speak(translate,nudge=false){
    if(!live())return toast('Connect Sarvam to use live audio and translation.')
    const text=(nudge?'Take one small step. Start with '+kit.tasks[index]:translate?$('voiceInput').value:$('voiceOutput').value||$('voiceInput').value).trim()
    const limit=translate?1000:1500
    if(!text||text.length>limit)return toast('Use 1–'+limit+' characters.')
    clearAudio()
    const token=request
    const status=$('voiceStatus')
    status.textContent=translate?'Translating…':'Preparing audio…'
    if(nudge)toast('Preparing Bulbul nudge…')
    voice.setAttribute('aria-busy','true')
    for(const id of ['voiceTranslate','voiceSpeak','focusNudge'])$(id).disabled=true
    try{
      const result=await post(translate?'translate':'listen',JSON.stringify({text,language:nudge?'English':$('voiceLang').value,speaker:settings().speaker}))
      if(token!==request)return
      if(translate){
        $('voiceOutput').value=result.text
        status.textContent='Mayura · Review the translation before sharing.'
      }else{
        playingUrl=URL.createObjectURL(new Blob([Uint8Array.from(atob(result.audio),x=>x.charCodeAt(0))],{type:'audio/wav'}))
        audio.src=playingUrl
        $('voiceDownload').href=playingUrl
        $('voicePlayer').hidden=false
        audio.playbackRate=Number($('voiceSpeed').value)
        status.textContent='Bulbul · Audio ready'
        try{await audio.play()}catch{toast('Open Voice & Translate and press Play.')}
      }
    }catch(e){if(token===request){status.textContent=e.message;toast(e.message)}}
    finally{
      if(token===request){
        voice.removeAttribute('aria-busy')
        $('voiceTranslate').disabled=$('voiceSpeak').disabled=false
        $('focusNudge').disabled=index<0
      }
    }
  }
  $('voiceTranslate').onclick=()=>speak(true)
  $('voiceSpeak').onclick=()=>speak(false)
  $('focusNudge').onclick=()=>{if(!audio.paused)audio.pause();else speak(false,true)}
  $('voiceToggle').onclick=()=>audio.paused?audio.play().catch(()=>toast('Playback failed. Try downloading the audio.')):audio.pause()
  audio.onplay=audio.onpause=audio.onended=()=>{
    $('voicePlayer').classList.toggle('playing',!audio.paused)
    $('voiceToggle').textContent=audio.paused?'Play':'Pause'
    $('focusNudge').textContent=audio.paused?'Bulbul nudge':'Pause audio'
  }
  audio.ontimeupdate=()=>$('voiceSeek').value=audio.duration?audio.currentTime/audio.duration*100:0
  $('voiceSeek').oninput=()=>{if(audio.duration)audio.currentTime=audio.duration*$('voiceSeek').value/100}
  $('voiceSpeed').onchange=()=>audio.playbackRate=Number($('voiceSpeed').value)
  new MutationObserver(()=>{if(root.hidden)clearAudio()}).observe(root,{attributes:true,attributeFilter:['hidden']})
  return {
    render(next){
      if(kit!==next){
        reset(25)
        index=-1
      }
      kit=next;resetExport()
      kit.priority??=[]
      kit.earned??=kit.done.slice()
      $('priorityPick').selectedIndex=0
      form.reset()
      Array.from($('tasks').children).forEach(bind)
      update()
      due()
      prism(kit.prism)
      base=kit.draft
      variants={}
      switchTone(false,0)
      $('copy').onclick=()=>copy(chat?$('draft').value:$('subject').value+'\n\n'+$('draft').value)
      $('voiceLang').replaceChildren(...Array.from($('language').options,o=>new Option(o.text,o.value)))
      $('voiceLang').value=kit.requestedLanguage||language()
      $('voiceSpeed').value=String(settings().speed||1)
      if(!$('voiceSpeed').value)$('voiceSpeed').value='1'
      $('voiceSource').selectedIndex=0
      chooseSource()
      $('focusNudge').hidden=!live()
      select(0)
    },
    focus(){if(!kit)return false;select(1);$('outTab1').focus();return true}
  }
}
