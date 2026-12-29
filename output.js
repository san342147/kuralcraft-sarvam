import {setupExports} from './exports.js?v=963e3bee6cfa'
export function setupOutput(api){
  const {$,post,live,toast,activity,settings,language}=api
  const root=$('results'), grid=root.querySelector('.grid')
  const panels=['Trail','Focus','Dates','Reply','Voice']
  const tasks=$('meter').closest('article'), agenda=$('events').closest('article'), reply=$('draft').closest('article')
  const create=(tag,html,cls='')=>{
    const el=document.createElement(tag)
    el.className=cls
    el.innerHTML=html
    return el
  }
  const hero=create('section',`
    <div><small>Next two minutes</small>
    <h3 id="moveTitle"></h3><span id="moveHint"></span></div>
    <div class="outRow"><button id="taskChat">Work on this</button><button id="moveQuick">Start 2 minutes</button><button id="moveShrink">I'm stuck</button><button id="moveSprint">Start 25 minutes</button><button id="moveListen">Listen</button></div>`,'moveCard')
  const nav=create('div',panels.map((name,i)=>`<button role="tab" id="outTab${i}" aria-controls="outView${i}">${name}</button>`).join('')+'<span></span>','outNav')
  nav.setAttribute('role','tablist')
  nav.setAttribute('aria-label','Plan tools')
  const focusView=create('article',`
    <button id="focusExpand">Full screen</button><label>Focus task<select id="focusChoice"></select></label>
    <div id="focusDial">
      <svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="54"/><circle id="focusArc" cx="60" cy="60" r="54" pathLength="100" stroke-dasharray="100"/></svg>
      <output id="focusClock" role="timer">2:00</output>
    </div>
    <div class="outRow" id="focusLengths"><button>2m</button><button>15m</button><button>25m</button>
      <input id="focusMins" type="number" aria-label="Custom minutes" min="1" max="180" placeholder="Min"><button id="focusCustom">Set</button></div>
    <div class="outRow"><button id="focusRun">Start</button><button id="focusReset">Reset</button><button id="focusCheck">Mark task done</button><button id="focusNudge">Bulbul nudge</button></div>
    <small id="focusState" role="status"></small>`,'focusView')
  const voice=create('article',`
    <div class="outRow"><h3>Voice and translation</h3><select id="voiceSource" aria-label="Choose text"><option>Notice</option><option>Checklist</option><option>Draft</option></select></div>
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
  const layout=create('div','','trailLayout'), sourcePanel=$('original').closest('details')
  sourcePanel.querySelector('summary').textContent='Original notice'
  sourcePanel.className='noticePane'
  sourcePanel.open=innerWidth>=1120
  const middle=create('div','','trailMiddle')
  middle.append(nav,deck)
  layout.append(sourcePanel,middle,hero)
  grid.replaceWith(layout)
  const proofStatus=create('p','','matchStatus')
  proofStatus.setAttribute('role','status')
  sourcePanel.append(proofStatus)
  const clarify=create('div','<button id="askSender">Ask the sender</button><div hidden><textarea aria-label="Clarification question"></textarea><div class="outRow"><select id="senderLanguage" aria-label="Clarification language"></select><button id="translateQuestion">Translate</button><button id="copyQuestion">Copy</button><a id="shareQuestion" target="_blank" rel="noopener noreferrer">WhatsApp</a></div></div>','clarify')
  clarify.hidden=true
  $('proofAnswer').after(clarify)
  const focusDialog=create('dialog','','focusSheet')
  focusDialog.setAttribute('aria-label','Focus sprint')
  root.append(focusDialog)
  function collapse(){
    focusDialog.close()
    deck.insertBefore(focusView,agenda)
    $('focusExpand').textContent='Full screen'
  }
  focusDialog.oncancel=e=>{e.preventDefault();collapse()}
  $('focusExpand').onclick=()=>{
    if(focusDialog.open)return collapse()
    focusDialog.append(focusView)
    $('focusExpand').textContent='Exit full screen'
    focusDialog.showModal()
  }
  tasks.append(root.querySelector('.proof'))
  $('meter').before(create('div',`
    <select id="priorityPick" aria-label="Task filter"><option>All tasks</option><option>Priority</option><option>Open</option><option>Completed</option></select>
    <span id="outCount"></span><span id="outDue"></span><span id="outPrism"></span>`,'outRow'))
  const form=create('form','<input id="newTask" aria-label="Custom step" required maxlength="300" placeholder="Add a small step"><button id="addTask">Add step</button>','outRow')
  const empty=create('div','<svg aria-hidden="true" viewBox="0 0 48 48" width="48" height="48" stroke="currentColor" fill="none" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="8" y="5" width="29" height="38" rx="6"/><path d="M15 15h15m-15 7h8m3 10 5 5 11-13"/></svg><p></p><button>Show all tasks</button>','outEmpty')
  $('tasks').after(empty,form)
  empty.querySelector('button').onclick=()=>{
    if(!kit.tasks.length){$('back').click();$('samples').querySelector('button')?.click();return}
    $('priorityPick').selectedIndex=0
    update()
  }
  $('save').after(create('button','Copy summary','copyAgenda'))
  $('subject').before(create('div',`
    <button id="outEmail">Formal email</button><button id="outChat">WhatsApp note</button>
    <select id="outTone" aria-label="Reply tone"><option>Polite</option><option>Concise</option><option>Firm</option></select>`,'outRow'))
  const resetExport=setupExports($,()=>kit,api)
  let kit,tab=0,index=-1
  const indicator=nav.querySelector('span')
  function place(){
    const b=$('outTab'+tab)
    indicator.style.width=Math.max(0,b.offsetWidth-6)+'px'
    indicator.style.transform='translateX('+(b.offsetLeft+3)+'px)'
  }
  function select(i){
    if(!kit||!views[i])return false
    if(i!==1&&focusDialog.open)collapse()
    tab=i
    views.forEach((v,j)=>{
      v.hidden=i!==j
      const btn=$('outTab'+j)
      btn.tabIndex=i===j?0:-1
      btn.setAttribute('aria-selected',i===j)
    })
    place()
    root.dataset.view=String(i)
    return true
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
    hero.classList.toggle('finished',completed===kit.tasks.length)
    $('meter').max=kit.tasks.length
    $('meter').value=completed
    $('outCount').textContent=completed+' / '+kit.tasks.length+' done'
    if(index<0||kit.done[index]){
      index=kit.tasks.findIndex((_,i)=>!kit.done[i]&&kit.priority[i])
      if(index<0)index=kit.done.indexOf(false)
      reset()
    }
    const all=index<0
    const current=kit.smaller?.[index]?.at(-1)
    $('moveTitle').textContent=current|| (all?'Every step complete':kit.tasks[index])
    $('moveHint').textContent=all?'Your checklist is clear.':current?'Part of '+kit.tasks[index]:'Start here. You can make this step smaller.'
    $('focusChoice').replaceChildren()
    kit.tasks.forEach((text,i)=>{
      if(!kit.done[i])$('focusChoice').add(new Option(kit.smaller?.[i]?.at(-1)||text,i))
      const row=$('tasks').children[i],filter=$('priorityPick').selectedIndex
      row.hidden=[false,!kit.priority[i],kit.done[i],!kit.done[i]][filter]
      row.classList.toggle('isDone',kit.done[i])
      row.classList.toggle('isNow',index===i)
      row.querySelector('.splitStep').disabled=kit.done[i]||shrinking
      row.lastChild.setAttribute('aria-pressed',!!kit.priority[i])
    })
    if(all)$('focusChoice').add(new Option('All tasks complete',-1))
    empty.hidden=!!$('tasks').querySelector('.waypoint:not([hidden])')
    empty.querySelector('p').textContent=kit.tasks.length?'No tasks match this filter.':'Try a sample plan or add a first step.'
    empty.querySelector('button').textContent=kit.tasks.length?'Show all tasks':'Try a sample'
    $('focusChoice').value=index
    for(const id of ['focusChoice','focusCheck','focusRun','moveSprint','moveQuick','moveListen','moveShrink'])$(id).disabled=all
    $('focusChoice').dispatchEvent(new Event('options-changed'))
    $('moveShrink').disabled=all||shrinking
    $('moveListen').disabled=all||voice.hasAttribute('aria-busy')
    $('focusNudge').disabled=all||!live()||voice.hasAttribute('aria-busy')
  }
  let version=0,lookups=0,shrinking=false
  function renderSource(){
    const original=$('original')
    const rows=original.textContent.split('\n')
    original.replaceChildren()
    proofStatus.textContent='Use a task’s source button to check it against this notice.'
    rows.forEach((text,i)=>{
      const line=create('span','','sourceLine')
      line.dataset.line=i+1
      line.textContent=text
      if(i)original.append('\n')
      original.append(line)
    })
  }
  const norm=s=>s.toLocaleLowerCase().replace(/[^\p{L}\p{N}\p{M}]+/gu,' ').trim()
  const terms=s=>new Set(norm(s).split(' ').filter(t=>t.length>=3&&!/^(the|and|for|with|your|this|that|from|into|before|after|submit|task|prepare|bring)$/.test(t)))
  async function proof(i=index){
    const task=kit?.tasks[i]
    if(!task)return
    const seq=++lookups,token=version
    const lines=[...$('original').children]
    const text=$('original').textContent
    const btn=$('tasks').children[i].querySelector('.proofStep')
    lines.forEach(line=>line.classList.remove('matched'))
    kit.proofs??={}
    let lineNumber=kit.proofs[i]
    if(lineNumber===undefined){
      const exact=lines.findIndex(l=>l.textContent.includes(task))
      const words=terms(task)
      let possible=lines.map((line,k)=>({k,t:line.textContent,score:[...terms(line.textContent)].filter(w=>words.has(w)).length})).filter(x=>x.score>0)
      if(exact>=0)lineNumber=exact+1
      else if(live()&&text.trim()){
        btn.textContent='Finding a source…'
        try{
          const result=await post('search',JSON.stringify({text,query:task.slice(0,180)}))
          if(token!==version)return
          const first=result.quotes?.find(q=>q&&text.includes(q))
          const best=possible.find(x=>first&&x.t.includes(first))
          lineNumber=best?best.k+1:0
        }catch(e){
          if(token!==version)return
          btn.textContent='Retry source check'
          toast(e.message)
          return
        }
      }else lineNumber=(possible.sort((a,b)=>b.score-a.score)[0]?.k??-1)+1
      kit.proofs[i]=lineNumber
      if(!root.hidden&&kit.id)persist()
    }
    const match=lines[lineNumber-1]
    btn.textContent=match?'Check line '+lineNumber:'Suggested by Suvadu'
    if(seq!==lookups||root.hidden)return
    sourcePanel.open=true
    proofStatus.textContent=match?'Closest match on line '+lineNumber+'. Check the wording.':'Suggested by Suvadu. No clear matching line was found.'
    match?.classList.add('matched')
    ;(match||proofStatus).scrollIntoView({block:'nearest'})
  }
  async function shrink(i=index){
    if(!kit?.tasks[i]||kit.done[i]||shrinking)return
    if(!live())return toast('Open live Suvadu to make a smaller step with Sarvam.')
    if(index!==i){index=i;reset();update()}
    const token=version
    const task=kit.tasks[i]
    kit.smaller??={}
    const prior=kit.smaller[i]??=[]
    const avoid=new Set([task,...prior].map(norm))
    const approaches=['Get one material ready','Open or locate one item','Write only the first word or heading','Identify one fact you need']
    shrinking=true
    $('moveShrink').disabled=true
    $('moveHint').textContent='Sarvam is finding a smaller first step…'
    try{
      const spec='Return three distinct tiny alternatives to begin the given task. One physical action per task, under 60 seconds and 12 words each. No dates, no sending, no claim of completion. Try: '+approaches[prior.length%approaches.length]+'. Never repeat: '+[task,...prior].join(' / ').slice(-1500)
      const r=await post('plan',JSON.stringify({prompt:spec,source:task.slice(0,1000),language:kit.requestedLanguage||language()}))
      if(token!==version||kit.done[i])return
      const next=r.tasks.find(t=>norm(t)&&!avoid.has(norm(t))&&t.length<=175)
      if(!next)throw Error('No distinct action returned. Try again.')
      prior.push(next)
      if(!root.hidden)persist()
      if(i===index&&!root.hidden)hero.scrollIntoView({block:'nearest'})
    }catch(e){if(token===version)toast(e.message)}
    finally{if(token===version){shrinking=false;update()}}
  }
  const barriers={
    unclear:['I’m unsure what’s expected','Write one question about the requirement you need clarified.'],
    overwhelmed:['It feels too big','Open a blank page and give the smallest part a heading.'],
    distracted:['I keep getting distracted','Silence notifications and keep just the first item in front of you.'],
    fear:['I’m afraid of getting it wrong','Write one deliberately rough sentence. Leave it unedited.'],
    time:['I have almost no time','Write down the one item you need next and put it within reach.']
  }
  const strategies={clarify:'Get clarity',shrink:'Make it smaller',shield:'Remove a distraction',rough:'Try a rough draft',sprint:'A quick win'}
  const help=create('dialog',`<h2 id="barrierTitle">What’s getting in the way?</h2>
    <p id="barrierTask"></p><div id="barriers"></div>
    <p role="status" id="barrierStatus"></p>
    <div id="barrierResult" hidden><p id="barrierMove"></p>
    <div class="outRow"><button id="useMove">Use step</button><button id="hearMove">Use &amp; listen</button><button id="runMove">Start 2 minutes</button></div></div>
    <button id="cancelMove">Cancel</button>`,'barrierDialog')
  help.setAttribute('aria-labelledby','barrierTitle')
  root.append(help)
  let attempt=0
  $('moveShrink').onclick=()=>{
    if(index<0)return
    $('barrierTask').textContent=kit.tasks[index]
    $('barrierStatus').textContent=live()?'Choose a reason to send this step to Sarvam.':'Choose a reason for an offline suggestion.'
    $('barrierResult').hidden=true
    $('barriers').replaceChildren()
    help.showModal()
    const active=()=>help.open&&!root.hidden&&index===i&&token===version&&!kit.done[i]
    const i=index,token=version
    for(const [reason,[title,fallback]] of Object.entries(barriers)){
      const btn=create('button',title)
      btn.dataset.reason=reason
      $('barriers').append(btn)
      btn.onclick=async()=>{
        const id=++attempt
        for(const b of $('barriers').children)b.disabled=true
        btn.setAttribute('aria-pressed','true')
        $('barrierStatus').textContent='Finding a first step…'
        let answer
        if(live())try{
          answer=await post('rescue',JSON.stringify({task:kit.tasks[i].slice(0,1200),reason,language:kit.requestedLanguage||language()}))
        }catch{}
        if(!active()||id!==attempt)return
        const move=answer?.move||fallback
        $('barrierStatus').textContent=answer?.move?strategies[answer.strategy]+' · Prism + Sarvam 105B':live()?'Sarvam unavailable · Local suggestion':'Local suggestion'
        $('barrierMove').textContent=move
        $('barrierResult').hidden=false
        $('hearMove').hidden=!live()
        $('useMove').focus()
        for(const [name,target] of [['useMove'],['hearMove','moveListen'],['runMove','moveQuick']]){
          $(name).onclick=()=>{
            if(!active())return help.close()
            help.close()
            kit.smaller??={}
            ;(kit.smaller[i]??=[]).push(move)
            update()
            persist()
            if(target)$(target).click()
            if(target==='moveQuick')focusView.scrollIntoView({block:'nearest'})
            else hero.scrollIntoView({block:'nearest'})
          }
        }
      }
    }
  }
  $('cancelMove').onclick=()=>help.close()
  help.onclose=()=>{attempt++}
  const clarification=clarify.querySelector('textarea')
  const updateLink=()=>$('shareQuestion').href='https://wa.me/?text='+encodeURIComponent(clarification.value)
  $('askSender').onclick=()=>{
    clarify.querySelector('div').hidden=false
    clarification.value='Could you confirm the exact deadline, including date, time and time zone, for '+kit.title.slice(0,160)+'?'
    $('senderLanguage').replaceChildren(...Array.from($('language').options,o=>new Option(o.text,o.value)))
    $('senderLanguage').value=kit.requestedLanguage||language()
    updateLink()
    clarification.focus()
  }
  clarification.oninput=updateLink
  $('copyQuestion').onclick=()=>copy(clarification.value)
  $('translateQuestion').onclick=async()=>{
    const token=version,text=clarification.value
    $('translateQuestion').disabled=true
    try{
      const target=$('senderLanguage').value
      const result=await post('translate',JSON.stringify({text,language:target}))
      if(target!==$('senderLanguage').value)return
      if(token!==version||text!==clarification.value)return
      clarification.value=result.text
      updateLink()
    }catch(e){toast(e.message)}
    finally{$('translateQuestion').disabled=false}
  }
  function bind(row,i){
    const item=create('div','','waypoint')
    row.replaceWith(item)
    item.append(row)
    const operations=create('div','<button type="button" class="proofStep">Show me where it says that</button><button type="button" class="splitStep">Make smaller</button>','wayActions')
    item.append(operations)
    operations.querySelector('.proofStep').onclick=()=>proof(i)
    operations.querySelector('.splitStep').onclick=()=>shrink(i)
    let touch
    item.addEventListener('touchstart',e=>{touch=e.touches.length===1?e.touches[0]:null},{passive:true})
    item.addEventListener('touchend',e=>{
      if(!touch||!e.changedTouches.length)return
      const dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY
      touch=null
      if(Math.abs(dx)<72||Math.abs(dx)<Math.abs(dy)*2||box.checked)return
      if(dx>0)box.click()
      else shrink(i)
    },{passive:true})
    const box=row.querySelector('input')
    const taskButton=create('button','','wayTitle')
    taskButton.textContent=kit.tasks[i];taskButton.onclick=()=>proof(i)
    box.setAttribute('aria-label','Complete '+kit.tasks[i])
    if(kit.proofs?.[i]!==undefined)operations.querySelector('.proofStep').textContent=kit.proofs[i]?'Check line '+kit.proofs[i]:'Suggested by Suvadu'
    row.replaceChildren(box)
    item.insertBefore(taskButton,operations)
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
    item.append(star)
    box.addEventListener('change',()=>{
      kit.done[i]=box.checked
      if(box.checked){
        if(kit.done.every(Boolean)&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&document.documentElement.dataset.motion!=='reduce'){
          const origin=box.getBoundingClientRect()
          for(let n=0;n<22;n++){
            const spark=document.createElement('i')
            Object.assign(spark.style,{position:'fixed',zIndex:70,pointerEvents:'none',top:origin.top+'px',left:origin.left+'px',width:'7px',height:'7px',background:['#ff9464','#71e8ce','#e6baff'][n%3],borderRadius:'50%'})
            document.body.append(spark)
            const a=n*2.4
            spark.animate([{opacity:1},{opacity:0,transform:'translate('+Math.cos(a)*90+'px,'+(Math.sin(a)*80-30)+'px) scale(.4)'}],{duration:520+n*15,easing:'ease-out'}).onfinish=()=>spark.remove()
          }
        }
        navigator.vibrate?.(10)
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
    clarify.hidden=!r||(r.timing==='explicit'&&r.timingConfidence>=.8)
    $('outPrism').textContent=Number.isFinite(r?.timingConfidence)?'Prism: '+r.timing+' timing, '+Math.round(r.timingConfidence*100)+'% confidence':''
    if (Number.isFinite(r?.urgencyConfidence)) {
      const level=r.urgencyConfidence<.8?'unclear':r.urgency
      $('outPrism').textContent+=' · Urgency in wording: '+level+' ('+Math.round(r.urgencyConfidence*100)+'% confidence)'
    }
  }
  $('proofAnswer').addEventListener('prism',e=>prism(e.detail))
  const copy=async text=>{
    try{await navigator.clipboard.writeText(text);toast('Copied')}
    catch{toast('Clipboard unavailable. Select and copy the text manually.')}
  }
  agenda.querySelector('.copyAgenda').onclick=()=>{
    const dates=kit.events.filter((_,i)=>kit.include[i])
    if(!dates.length)return toast('Select a reminder first.')
    copy([kit.title,...dates.map(e=>e.date+'. '+e.title)].join('\n'))
  }
  let duration=120000,left=duration,end=0,ticker,credited=0
  function draw(){
    if(end)left=Math.max(0,end-Date.now())
    const elapsed=Math.floor((duration-left)/60000)
    if(elapsed>credited){
      activity('minute',elapsed-credited)
      credited=elapsed
    }
    const sec=Math.ceil(left/1000)
    $('focusClock').textContent=Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')
    $('focusArc').style.strokeDashoffset=100*(1-left/duration)
    if(!left&&end){
      clearInterval(ticker)
      end=0
      toast('Sprint complete. Take a break or mark your task done.')
    }
    $('focusDial').classList.toggle('running',!!end)
    $('focusRun').textContent=end?'Pause':left===0?'Restart':left<duration?'Resume':'Start'
    $('focusState').textContent=end?'Focus in progress. Keep this tab open':left===0?'Session complete':left<duration?'Paused':'Ready'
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
  const tones=create('div','','toneBar')
  tones.setAttribute('role','group')
  tones.setAttribute('aria-label','Reply tone')
  $('outTone').hidden=true
  $('outTone').after(tones)
  for(const option of $('outTone').options){
    const button=document.createElement('button')
    button.type='button'
    button.textContent=option.text
    button.onclick=()=>switchTone(chat,option.index)
    tones.append(button)
  }
  const draftInfo=create('div','','draftInfo')
  const count=document.createElement('span')
  const download=document.createElement('button')
  download.type='button'
  download.textContent='Download .txt'
  download.onclick=()=>{
    const content=(chat?'':$('subject').value+'\n\n')+$('draft').value
    const link=document.createElement('a')
    link.href=URL.createObjectURL(new Blob([content],{type:'text/plain;charset=utf-8'}))
    link.download='Suvadu-reply.txt'
    link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),10000)
  }
  draftInfo.append(count,download)
  $('draft').after(draftInfo)
  $('draft').addEventListener('input',()=>{
    const n=$('draft').value.trim().split(/\s+/).filter(Boolean).length
    count.textContent=n+(n===1?' word':' words')
    download.disabled=!n
  })
  function switchTone(next,tone){
    Array.from(tones.children).forEach((b,i)=>b.setAttribute('aria-pressed',i===tone))
    const key=String(Number(next))+tone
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
    $('moveListen').disabled=index<0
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
    if(!live())return toast('Use the live Suvadu site for audio and translation.')
    const text=(nudge?(kit.smaller?.[index]?.at(-1)||kit.tasks[index]):translate?$('voiceInput').value:$('voiceOutput').value||$('voiceInput').value).trim()
    const limit=translate?1000:1500
    if(!text||text.length>limit)return toast('Use 1–'+limit+' characters.')
    clearAudio()
    const token=request
    const status=$('voiceStatus')
    status.textContent=translate?'Translating…':'Preparing audio…'
    $('moveListen').disabled=true
    if(nudge)toast('Preparing Bulbul nudge…')
    voice.setAttribute('aria-busy','true')
    for(const id of ['voiceTranslate','voiceSpeak','focusNudge'])$(id).disabled=true
    try{
      const result=await post(translate?'translate':'listen',JSON.stringify({text,language:nudge?(kit.requestedLanguage||language()):$('voiceLang').value,speaker:settings().speaker}))
      if(token!==request)return
      if(translate){
        $('voiceOutput').value=result.text
        status.textContent='Review the Mayura translation before sharing.'
      }else{
        playingUrl=URL.createObjectURL(new Blob([Uint8Array.from(atob(result.audio),x=>x.charCodeAt(0))],{type:'audio/wav'}))
        audio.src=playingUrl
        $('voiceDownload').href=playingUrl
        $('voicePlayer').hidden=false
        audio.playbackRate=Number($('voiceSpeed').value)
        status.textContent='Bulbul audio ready.'
        try{await audio.play()}catch{toast('Open Voice and press Play.')}
      }
    }catch(e){if(token===request){status.textContent=e.message;toast(e.message)}}
    finally{
      if(token===request){
        voice.removeAttribute('aria-busy')
        $('voiceTranslate').disabled=$('voiceSpeak').disabled=false
        $('moveListen').disabled=$('focusNudge').disabled=index<0
      }
    }
  }
  $('voiceTranslate').onclick=()=>speak(true)
  $('voiceSpeak').onclick=()=>speak(false)
  $('moveListen').onclick=()=>{if(!audio.paused)audio.pause();else speak(false,true)}
  $('focusNudge').onclick=()=>{if(!audio.paused)audio.pause();else speak(false,true)}
  $('voiceToggle').onclick=()=>audio.paused?audio.play().catch(()=>toast('Playback failed. Try downloading the audio.')):audio.pause()
  audio.onplay=audio.onpause=audio.onended=()=>{
    $('voicePlayer').classList.toggle('playing',!audio.paused)
    $('voiceToggle').textContent=audio.paused?'Play':'Pause'
    $('moveListen').textContent=audio.paused?'Listen':'Pause audio'
    $('focusNudge').textContent=audio.paused?'Bulbul nudge':'Pause audio'
  }
  audio.ontimeupdate=()=>$('voiceSeek').value=audio.duration?audio.currentTime/audio.duration*100:0
  $('voiceSeek').oninput=()=>{if(audio.duration)audio.currentTime=audio.duration*$('voiceSeek').value/100}
  $('voiceSpeed').onchange=()=>audio.playbackRate=Number($('voiceSpeed').value)
  new MutationObserver(()=>{if(root.hidden){clearAudio();if(focusDialog.open)collapse()}}).observe(root,{attributes:true,attributeFilter:['hidden']})
  return {
    select,shrink,proof,speak,currentIndex:()=>index,
    render(next){
      if(help.open)help.close()
      if(kit!==next){
        reset(2)
        index=-1
      }
      kit=next;resetExport()
      version++;renderSource();clarify.querySelector('div').hidden=true;shrinking=false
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
