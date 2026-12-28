import {route,queue,briefing} from './momentum.js?v=dc120b7bd016'
import {momentum} from './progress.js?v=dc120b7bd016'
const clean=text=>text.trim().toLowerCase().replace(/[.?!।,]+$/u,'').trim()
const affirmative=['yes','confirm','yes confirm','ஆம்','ஆமாம்','சரி','हाँ','हां','అవును','ಹೌದು','അതെ','হ্যাঁ','हो','હા','ਹਾਂ','ହଁ']
export const accepts=text=>affirmative.includes(clean(text))
export const stopPhrase=text=>['off','stop listening','turn off voice mode','voice off','stop voice mode','mic off','மைக் ஆஃப்','सुनना बंद करो'].includes(clean(text))

// Keep stable source row numbers even after sorting or checking a step.
export function taskLines(kit){
  return kit.tasks.flatMap((text,i)=>kit.done[i]?[]:[(i+1)+') '+text.replace(/[\n\r.!?।]+/gu,' ').trim().slice(0,420)])
}
export function taskMatch(lines,quote){
  if(!lines.includes(quote))return -1
  return parseInt(quote,10)-1
}

const todayIST=()=>new Date(Date.now()+19800000).toISOString().slice(0,10)
const weekdays=['sunday','monday','tuesday','wednesday','thursday','friday','saturday']
const spokenNumbers=['zero','one','two','three','four','five','six','seven','eight','nine','ten']
function ordinal(value){
  return /^\d+$/.test(value)?Number(value):spokenNumbers.indexOf(value)
}
export function voiceDate(value,today=todayIST()){
  const day=new Date(today)
  const relative={today:0,tomorrow:1,'day after tomorrow':2,'next week':7,'இன்று':0,'நாளை':1}
  const weekday=weekdays.indexOf(value.replace(/^next /,''))
  if(Object.hasOwn(relative,value))day.setUTCDate(day.getUTCDate()+relative[value])
  else if(weekday>=0)day.setUTCDate(day.getUTCDate()+((weekday-day.getUTCDay()+7)%7||7))
  else if(/^\d{4}-\d{2}-\d{2}$/.test(value)){
    const d=new Date(value)
    return value>=today&&Number.isFinite(+d)&&d.toISOString().startsWith(value)?value:null
  }else return null
  return day.toISOString().slice(0,10)
}

export function localAction(text,today=todayIST()){
  const phrase=clean(text).replace(/^(?:please |can you )/,'')
  const finish=phrase.match(/^(?:(?:open|launch|start|enter) )?finish mode(?: (?:for|on|with) (.+))?$/)
  if(finish)return {type:'finish',goal:finish[1]?text.trim().replace(/^.*?finish mode (?:for|on|with) /i,''):''}
  if(/^(?:mark (?:this|current|the current)(?: task| step)? (?:as )?(?:done|complete|completed)|i(?:'m| am) done|i finished (?:this|the current task)|done|முடித்துவிட்டேன்|முடிந்தது)$/.test(phrase))return {type:'done'}
  const numbered=phrase.match(/^(?:(?:mark |i finished |complete )(?:task|step) (\w+)(?: (?:as )?(?:done|complete|completed))?|(?:task|step) (\w+) (?:is )?(?:done|complete|completed))$/)
  if(numbered&&(!phrase.startsWith('mark ')||/ (done|complete|completed)$/.test(phrase)))return {type:'done',index:ordinal(numbered[1]||numbered[2])-1}
  const move=phrase.match(/^(?:move|reschedule|postpone|shift)(?: (?:my |the |this )?(?:reminder|deadline|date|plan)(?: (?:number )?(\w+))?)? (?:to|for) (.+)$/)
  if(move)return {type:'reschedule',index:move[1]?ordinal(move[1])-1:null,date:voiceDate(move[2],today)}
  if(/^(?:reschedule|postpone|move (?:the |my )?(?:deadline|reminder|date))\b/.test(phrase))return {type:'reschedule',date:null}
  return null
}

// Rescheduling changes the app's reminder, never the notice or an external calendar.
export function reminderChange(kit,index,date){
  const selected=kit.events.flatMap((_,i)=>kit.include[i]?[i]:[])
  if(index===null&&selected.length>1)return {error:'Several dates are selected. Say “Move reminder 2 to Friday” using its row in Dates.'}
  const i=index??selected[0]
  const event=kit.events[i]
  if(index!==null&&!event)return {error:'No such reminder. Check the row number in Dates.'}
  if(event?.date===date&&kit.include[i])return {error:'That reminder is already selected for '+date+'.'}
  const title=event?.title||kit.title
  const events=kit.events.slice(),include=kit.include.slice()
  if(event)include[i]=false
  const match=events.findIndex(e=>e.date===date&&e.title===title)
  if(match>=0)include[match]=true
  else if(event?.manual){events[i]={...event,date};include[i]=true}
  else{events.push({title,date,manual:true,quote:'Chosen by you'});include.push(true)}
  return {title,from:event?.date,events,include}
}

export function dayBrief(rows,today,progress){
  const due=rows.filter(r=>r.date&&r.date<=today)
  const first=due[0]||rows[0]
  const count=rows.reduce((total,r)=>total+r.left,0)
  if(!first)return progress+'. No unfinished steps. Open Finish Mode to begin a new session.'
  return progress+'. '+count+' open step'+(count===1?'':'s')+' across '+rows.length+' plan'+(rows.length===1?'':'s')+'. '+due.length+' due today or overdue. '+briefing(first)
}

// Match complete utterances only. Other requests still use Prism.
export function planShortcut(text){
  const phrase=clean(text).replace(/^please +/,'')
  if(/^(?:show|open) (?:my |the |this )?(?:calendar|plan dates|dates)$/.test(phrase))return {tab:2}
  if(/^(?:show|open) (?:my |the )?(?:reply|reply draft)$/.test(phrase))return {tab:3}
  if(/^(?:show|open) (?:my |the )?(?:checklist|steps|tasks)$/.test(phrase))return {tab:0}
  if(/^(?:show|open) (?:my |the )?focus(?: timer)?$/.test(phrase))return {tab:1}
  const match=phrase.match(/^translate (?:my |the |this )?(notice|checklist|reply|draft)(?: (?:to|into|in) ([a-z]+))?$/)
  if(match)return {tab:4,source:match[1]==='notice'?0:match[1]==='checklist'?1:2,target:match[2]}
  return null
}

export function setupCommands({$,post,recommendations,render,live,output,studio,getKit}){
  const button=document.createElement('button')
  button.id='commandToggle'
  button.type='button'
  button.setAttribute('aria-controls','commandBox')
  button.title='Voice commands'
  button.setAttribute('aria-label','Voice commands')
  button.setAttribute('aria-pressed','false')
  button.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" width="21" height="21" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"><path d="M2 10v4m4-8v12m4-16v20m4-14v8m4-11v14m4-9v4"/></svg>'
  document.querySelector('.right').prepend(button)
  const box=document.createElement('section')
  box.setAttribute('aria-label','Voice controls')
  box.id='commandBox'
  box.hidden=true
  box.innerHTML=`
    <div class="cmdRow"><strong>Voice mode</strong><button id="cmdOff">Turn off</button></div>
    <div class="cmdWave" aria-hidden="true"><i style="--h:6px;--delay:-0ms"></i><i style="--h:10px;--delay:-79ms"></i><i style="--h:20px;--delay:-158ms"></i><i style="--h:30px;--delay:-237ms"></i><i style="--h:36px;--delay:-316ms"></i><i style="--h:34px;--delay:-395ms"></i><i style="--h:25px;--delay:-474ms"></i><i style="--h:14px;--delay:-553ms"></i><i style="--h:7px;--delay:-632ms"></i><i style="--h:7px;--delay:-711ms"></i><i style="--h:14px;--delay:-790ms"></i><i style="--h:25px;--delay:-869ms"></i><i style="--h:34px;--delay:-948ms"></i><i style="--h:36px;--delay:-1027ms"></i><i style="--h:30px;--delay:-1106ms"></i><i style="--h:19px;--delay:-1185ms"></i><i style="--h:10px;--delay:-1264ms"></i><i style="--h:6px;--delay:-1343ms"></i><i style="--h:10px;--delay:-1422ms"></i><i style="--h:20px;--delay:-1501ms"></i><i style="--h:30px;--delay:-1580ms"></i><i style="--h:36px;--delay:-1659ms"></i><i style="--h:34px;--delay:-1738ms"></i><i style="--h:25px;--delay:-1817ms"></i><i style="--h:14px;--delay:-1896ms"></i><i style="--h:7px;--delay:-1975ms"></i><i style="--h:7px;--delay:-2054ms"></i><i style="--h:15px;--delay:-2133ms"></i><i style="--h:25px;--delay:-2212ms"></i><i style="--h:34px;--delay:-2291ms"></i><i style="--h:36px;--delay:-2370ms"></i><i style="--h:30px;--delay:-2449ms"></i><i style="--h:19px;--delay:-2528ms"></i></div><p id="cmdInfo">Start listening to send up to 12 seconds of speech per turn to Sarvam. Say “stop listening” to turn off. Avoid private information.</p>
    <label><input type="checkbox" id="cmdAgain"> Hands-free for up to 3 turns</label>
    <p id="cmdHeard"></p>
    <p id="cmdState" role="status">Try “Start a two-minute timer”, “I'm stuck” or “Read my next step”.</p>
    <audio controls hidden></audio>
    <div class="cmdRow" id="cmdConfirm" hidden><button id="cmdYes">Confirm</button><button id="cmdNo">Cancel</button></div>
    <div id="shortCommands"><button>My briefing</button><button>Pick for me</button><button>Open work chat</button><button>Finish Mode</button></div><form class="cmdRow"><input type="text" maxlength="600" aria-label="Type a command" placeholder="Or type a command"><button>Run</button></form>
    <button id="cmdMic">Start listening</button>`
  const style=document.createElement('style')
  style.textContent=`
  #commandToggle{min-width:44px;min-height:44px}
  #commandToggle[aria-pressed=true],#cmdMic{color:var(--bg);background:var(--ink)}
  #commandBox{position:fixed;z-index:55;right:max(12px,env(safe-area-inset-right));bottom:calc(84px + env(safe-area-inset-bottom));width:min(385px,100vw - 24px);max-height:calc(100dvh - 110px);overflow:auto;padding:18px;background:var(--surface);color:var(--ink);border-radius:24px;border:1px solid var(--border);box-shadow:0 8px 36px #0003;overflow-wrap:anywhere}
  #commandBox .cmdRow{display:flex;align-items:center;justify-content:space-between;gap:8px}
  #commandBox p,#commandBox label{font-size:15px;line-height:1.45;margin:10px 0}
  #commandBox label{display:flex;align-items:center;gap:9px}
  #commandBox button{min-height:44px;padding:8px 14px}
  #commandBox button:not(#cmdMic){background:var(--surface-2);color:var(--ink)}
  #commandBox input[type=text]{flex:1;min-width:0;height:44px;font-size:16px;padding:8px}
  #cmdAgain{height:18px;width:18px}
  #cmdMic{margin-top:10px;width:100%;justify-content:center}
  #cmdConfirm{margin-bottom:10px}
  #cmdMic[data-listening=true]{background:var(--now,#ffc53d);color:#0e1446}
  #commandBox audio{max-width:100%}
  #commandBox [hidden],#commandBox[hidden],#cmdHeard:empty{display:none!important}
  @media(max-width:700px){#commandToggle{display:none!important}}
  `
  document.head.append(style)
  document.body.append(box)
  const audio=box.querySelector('audio'),form=box.querySelector('form'),input=form.querySelector('input')
  const mic=$('cmdMic'),again=$('cmdAgain'),heard=$('cmdHeard')
  const message=text=>$('cmdState').textContent=text
  let session=0,recorder,stream,timeout,levelTimer,ctx,remaining=0,confirmation=null
  const dock=document.querySelector('[data-nav=mic]')
  dock?.setAttribute('aria-pressed','false')
  const valid=n=>n===session&&!box.hidden
  const active=()=>!$('results').hidden&&getKit()
  function lock(busy,recording=false){
    input.disabled=form.querySelector('button').disabled=busy
    mic.disabled=busy&&!recording
    mic.textContent=recording?'Finish speaking':busy?'Working…':'Start listening'
    mic.dataset.listening=String(recording)
  }
  for(const b of $('shortCommands').children)b.onclick=()=>{if(!mic.disabled&&!recorder){input.value=b.textContent;form.requestSubmit()}}
  function release(){
    box.style.removeProperty('--gain')
    clearTimeout(timeout)
    clearInterval(levelTimer)
    stream?.getTracks().forEach(t=>t.stop())
    stream=null
    ctx?.close().catch(()=>{})
    ctx=null
    recorder=null
  }
  function cancel(){
    confirmation=null
    $('cmdConfirm').hidden=true
  }
  function off(){
    session++
    if(recorder?.state==='recording')recorder.stop()
    release()
    remaining=0
    cancel()
    audio.pause()
    audio.removeAttribute('src')
    audio.hidden=true
    again.checked=false
    input.value=heard.textContent=''
    box.hidden=true
    button.setAttribute('aria-pressed','false')
    dock?.setAttribute('aria-pressed','false')
    lock(false)
  }
  function toggle(){
    if(!box.hidden)return off()
    if(!live()){studio.toast('Voice mode needs the connected Suvadu app.');return}
    if(document.body.classList.contains('working'))return studio.toast('Finish the current request first.')
    box.hidden=false
    button.setAttribute('aria-pressed','true')
    dock?.setAttribute('aria-pressed','true')
    message(active()?'Try “Mark task two done”, “Move reminder 1 to Friday” or “Read my next step”.':'Try “Start Finish Mode for physics”, “My briefing” or “Quiz me on biology”.')
    mic.focus({preventScroll:true})
  }
  function ask(text,fn){
    $('cmdState').dataset.question=text
    message(text+' Say “yes” or choose Confirm.')
    confirmation=fn
    $('cmdConfirm').hidden=false
  }
  function answer(ok){
    const commit=confirmation
    cancel()
    if(!ok)return message('Cancelled. Nothing changed.')
    if(commit)commit()
  }
  function confirmDone(kit,pos){
    const original=kit.tasks[pos]
    if(!original||kit.done[pos])return message('No open step at that number. Check the task list.')
    ask('Mark “'+original+'” done?',()=>{
      const checkbox=$('tasks').children[pos]?.querySelector('input[type=checkbox]')
      if(active()!==kit||kit.tasks[pos]!==original||kit.done[pos]||!checkbox||checkbox.checked)return message('Your plan changed. Please try again.')
      output.select(0)
      checkbox.click()
      message(kit.done[pos]?'Done. '+(kit.done.every(Boolean)?'Plan complete.':'Next: '+$('moveTitle').textContent):'Please check the task directly.')
    })
  }
  async function execute(text,n){
    if(!valid(n))return
    if(!text.trim())return message('Try a short command.')
    heard.textContent=text
    if(stopPhrase(text))return off()
    if(confirmation)return answer(accepts(text))
    const local=localAction(text)
    if(local){
      const target=active()
      if(local.type==='finish'){
        const goal=local.goal||target?.title||$('input').value.trim()
        off()
        window.dispatchEvent(new CustomEvent('suvadu:finish',{detail:goal}))
        return
      }
      if(!target)return message('Open a plan first.')
      if(local.type==='done')return confirmDone(target,local.index??output.currentIndex())
      if(!local.date)return message('Try “Reschedule to tomorrow” or “Move reminder 1 to Friday”. Use a future date without a time.')
      output.select(2)
      const change=reminderChange(target,local.index,local.date)
      if(change.error)return message(change.error)
      const previous=JSON.stringify([target.events,target.include])
      ask((change.from?'Move':'Add')+' “'+change.title+'” '+(change.from?'from '+change.from+' ':'')+'to '+local.date+' in Suvadu only?',()=>{
        if(active()!==target||JSON.stringify([target.events,target.include])!==previous||local.date<todayIST())return message('Your plan changed. Please try again.')
        target.events=change.events
        target.include=change.include
        render(target)
        output.select(2)
        if(target.id)$('keepPlan').click()
        message((target.id?$('savedStatus').textContent:'Save the plan to keep this date.')+' External calendars are unchanged.')
      })
      return
    }
    const shortcut=planShortcut(text)
    if(shortcut&&active()){
      if(shortcut.tab===4){
        const selector=$('voiceLang')
        const target=Array.from(selector.options).find(o=>o.value.toLowerCase()===(shortcut.target||selector.value.toLowerCase()))
        if(!target)return message('Choose one of the response languages, for example “Translate my checklist to Tamil”.')
        if($('voiceTranslate').disabled)return message('Finish the current voice request first.')
        $('voiceSource').selectedIndex=shortcut.source
        $('voiceSource').dispatchEvent(new Event('change'))
        selector.value=target.value
        selector.dispatchEvent(new Event('change'))
      }
      off()
      output.select(shortcut.tab)
      $('outTab'+shortcut.tab).scrollIntoView({block:'center'})
      if(shortcut.tab===4)$('voiceTranslate').click()
      return
    }
    const action=route(text)
    if(action==='chat'||action==='history'){
      off()
      $(action==='chat'?'chatLaunch':'history').click()
      return
    }
    if(action==='write'||action==='quiz'){
      const prompt=text+(action==='quiz'&&active()?' about '+active().title:'')
      off()
      window.dispatchEvent(new CustomEvent('suvadu:ask',{detail:prompt}))
      return
    }
    if(action==='pick'){
      const row=recommendations()[0]
      if(!row)return message('No open saved tasks yet. Try “Plan my exam for Friday”.')
      render(row.plan)
      return message(briefing(row))
    }
    if(action==='summary'||action==='listenDraft'){
      const today=todayIST(),current=active(),saved=recommendations().map(r=>r.plan)
      const rows=queue(current?[current,...saved.filter(p=>p.id!==current.id)]:saved,today)
      const words=action==='summary'?dayBrief(rows,today,momentum()):current?$('draft').value:''
      if(!words)return message('Open a plan with a reply first.')
      message(words)
      if(!rows.length&&action==='summary')return
      remaining=0
      const result=await post('listen',JSON.stringify({text:words.slice(0,1500),language:$('language').value,speaker:studio.settings().speaker}))
      if(!valid(n))return
      audio.src='data:audio/wav;base64,'+result.audio
      audio.playbackRate=studio.settings().speed
      audio.hidden=false;await audio.play().catch(()=>{})
      return
    }
    if(action==='save'||action==='voice'){
      const target=active()
      if(!target)return message('Open a plan first.')
      if(action==='voice'){output.select(4);off();return}
      return ask('Save this plan on this device?',()=>{if(active()===target){$('keepPlan').click();message($('savedStatus').textContent||'Check the save status in your plan.')}})
    }
    if(action==='start'&&!active()){
      if($('home').hidden)return message('Open Plan first to start a focus sprint.')
      if($('run').textContent==='Pause')return message('A sprint is already running.')
      off();$('two').click();$('run').click();$('miniClock').scrollIntoView({block:'center'});return
    }
    message('Checking the command with Prism…')
    const {intent}=action==='start'?{intent:'quick'}:await post('command',JSON.stringify({text}))
    if(!valid(n))return
    if(intent==='off')return off()
    if(intent==='unknown'){message('I’m not sure. Try one action, like “Show deadlines”.');return}
    if(intent==='dates'){
      $('deadlines').click()
      message($('deadlineCount').textContent||'Showing deadlines.')
      return
    }
    if(intent==='plan'){
      if($('home').hidden)return message('Open Plan first to avoid replacing an existing notice.')
      const field=$('input')
      const useNotice=field.value.trim()||!$('attachment').hidden
      ask(useNotice?'Make a plan from the current notice?':'Plan this request: “'+text+'”?',()=>{
        if($('home').hidden||$('go').disabled)return message('Return to the notice first.')
        if(!useNotice&&!field.value.trim()){
          field.value=text
          field.dispatchEvent(new Event('input'))
        }
        off()
        $('composer').requestSubmit()
      })
      return
    }
    const kit=active()
    if(!kit)return message('Open a plan first. Try “Plan my report for Friday”.')
    if(intent==='checklist'||intent==='reply'){
      output.select(intent==='checklist'?0:3)
      return message(intent==='checklist'?'Checklist opened.':'Reply draft opened. Nothing was sent.')
    }
    const i=output.currentIndex()
    if(!Number.isInteger(i)||i<0||!kit.tasks[i]||kit.done[i])return message('No unfinished task is selected.')
    if(intent==='done'){
      const lines=taskLines(kit)
      const {quotes}=await post('search',JSON.stringify({text:lines.join('\n'),query:text.slice(0,180)}))
      if(!valid(n))return
      const pos=taskMatch(lines,quotes[0])
      if(pos<0||active()!==kit)return message('I couldn’t match an open task. Try naming it.')
      return confirmDone(kit,pos)
    }
    if(intent==='smaller'||intent==='proof'){
      output.select(0)
      off()
      if(intent==='smaller')await output.shrink(i)
      else await output.proof(i)
      return
    }
    if(intent==='read'){
      const task=kit.smaller?.[i]?.at(-1)||kit.tasks[i]
      message(task)
      const sample=await post('listen',JSON.stringify({text:task,language:$('language').value,speaker:studio.settings().speaker}))
      if(!valid(n))return
      remaining=0
      audio.src='data:audio/wav;base64,'+sample.audio
      audio.playbackRate=studio.settings().speed
      audio.hidden=false
      await audio.play().catch(()=>{if(valid(n))message('Press play to hear your next step.')})
      return
    }
    if(['quick','sprint','pause','resume'].includes(intent)){
      output.select(1)
      const control=$('focusRun')
      const running=control.textContent.trim()==='Pause'
      if(intent==='pause'||intent==='resume'){
        if((intent==='pause'&&running)||(intent==='resume'&&control.textContent.trim()==='Resume'))control.click()
        return message($('focusState').textContent)
      }
      if(running)return message('A timer is already running. Pause it first.')
      $(intent==='quick'?'moveQuick':'moveSprint').click()
      message('Focus timer started.')
    }
  }
  function failure(n,error){
    if(!valid(n))return
    remaining=0
    release()
    lock(false)
    message(error.name==='NotAllowedError'?'Allow microphone access or type a command.':error.message||'Please try again.')
  }
  function pauseAudio(){
    for(const a of document.querySelectorAll('audio'))a.pause()
    audio.hidden=true
  }
  async function capture(n){
    if(!valid(n)||recorder||stream)return
    if(document.body.classList.contains('working')||document.querySelector('dialog[open]'))return off()
    clearTimeout(timeout)
    pauseAudio()
    lock(true)
    try{
      if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)throw Error('Recording is unavailable here. Type a command instead.')
      message('Waiting for microphone access…')
      const s=await navigator.mediaDevices.getUserMedia({audio:true})
      if(!valid(n)||document.body.classList.contains('working')||document.querySelector('dialog[open]')){
        s.getTracks().forEach(t=>t.stop())
        if(valid(n))off()
        return
      }
      stream=s
      const mimeType=['audio/webm;codecs=opus','audio/webm','audio/mp4','audio/ogg'].find(t=>MediaRecorder.isTypeSupported?.(t))
      const rec=new MediaRecorder(s,mimeType?{mimeType}:{})
      recorder=rec
      const parts=[]
      rec.ondataavailable=e=>{if(e.data.size)parts.push(e.data)}
      rec.onerror=e=>failure(n,e.error)
      rec.onstop=async()=>{
        if(!valid(n)||rec!==recorder)return
        release()
        lock(true)
        try{
          if(!parts.length)throw Error('No audio recorded. Try again.')
          message('Transcribing with Saaras…')
          const result=await post('speech',new Blob(parts,{type:rec.mimeType}),{'X-Spoken':''})
          await execute(result.text,n)
          if(!valid(n))return
          lock(false)
          if(again.checked&&--remaining>0&&!document.querySelector('dialog[open]')){
            timeout=setTimeout(()=>{if(valid(n)&&again.checked)capture(n)},1300)
          }
        }catch(error){failure(n,error)}
      }
      rec.start()
      lock(true,true)
      const cue=confirmation?' Say yes or no.':''
      message((confirmation?$('cmdState').dataset.question||'Confirm this action?':'Listening…')+cue)
      timeout=setTimeout(()=>{if(rec.state==='recording')rec.stop()},12000)
      // Use local energy only to stop recording. No streaming or background wake word.
      if(window.AudioContext){
        try{
          ctx=new AudioContext()
          const analyser=ctx.createAnalyser()
          analyser.fftSize=1024
          ctx.createMediaStreamSource(s).connect(analyser)
          const samples=new Float32Array(analyser.fftSize)
          let last=0,count=0
          levelTimer=setInterval(()=>{
            if(rec.state!=='recording')return
            analyser.getFloatTimeDomainData(samples)
            const rms=Math.sqrt(samples.reduce((sum,v)=>sum+v*v,0)/samples.length)
            box.style.setProperty('--gain',.5+Math.min(1,rms*12))
            if(rms>.018){last=performance.now();count++}
            if(count>=3&&performance.now()-last>1150)rec.stop()
          },80)
        }catch{ /* The manual stop button and timeout remain available. */ }
      }
    }catch(error){failure(n,error)}
  }
  button.onclick=toggle
  $('cmdOff').onclick=off
  $('cmdYes').onclick=()=>{if(!mic.disabled){session++;release();lock(false);answer(true)}}
  $('cmdNo').onclick=()=>{session++;release();lock(false);answer(false)}
  mic.onclick=()=>{
    if(recorder?.state==='recording'){mic.disabled=true;recorder.stop();return}
    remaining=again.checked?3:1
    capture(++session)
  }
  form.addEventListener('keydown',e=>{if(e.key!=='Escape')e.stopPropagation()})
  form.onsubmit=async e=>{
    e.preventDefault()
    if(input.disabled||recorder||stream)return
    clearTimeout(timeout)
    const text=input.value.trim()
    if(!text)return
    const n=++session
    pauseAudio()
    lock(true)
    input.value=''
    try{await execute(text,n)}catch(error){failure(n,error)}
    finally{if(valid(n))lock(false)}
  }
  // Stop a pending hands-free turn when focus leaves the voice panel.
  document.addEventListener('focusin',e=>{
    if(!box.hidden&&e.target.closest('dialog[open]'))off()
  })
  document.addEventListener('visibilitychange',()=>{if(document.hidden)off()})
  window.addEventListener('pagehide',off)
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!box.hidden)off()})
  document.addEventListener('click',e=>{
    if(e.isTrusted&&!box.hidden&&!box.contains(e.target)&&!button.contains(e.target)&&!e.target.closest('[data-nav=mic],#orb,#voiceLaunch'))off()
  },true)
  return {toggle,off}
}


