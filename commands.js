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

export function setupCommands({$,post,live,output,studio,getKit}){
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
    <p id="cmdInfo">Start listening to send up to 12 seconds of speech per turn to Sarvam. Say “stop listening” to turn off. Avoid private information.</p>
    <label><input type="checkbox" id="cmdAgain"> Hands-free for up to 3 turns</label>
    <p id="cmdHeard"></p>
    <p id="cmdState" role="status">Try “Start a two-minute timer”, “I'm stuck” or “Read my next step”.</p>
    <audio controls hidden></audio>
    <div class="cmdRow" id="cmdConfirm" hidden><button id="cmdYes">Confirm</button><button id="cmdNo">Cancel</button></div>
    <form class="cmdRow"><input type="text" maxlength="600" aria-label="Type a command" placeholder="Or type a command"><button>Run</button></form>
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
  function release(){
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
    message('Try “Plan my report for Friday”, “Show deadlines” or “Read my next step”.')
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
  async function execute(text,n){
    if(!valid(n))return
    if(!text.trim())return message('Try a short command.')
    heard.textContent=text
    if(stopPhrase(text))return off()
    if(confirmation)return answer(accepts(text))
    message('Checking the command with Prism…')
    const {intent}=await post('command',JSON.stringify({text}))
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
      const original=kit.tasks[pos]
      ask('Mark “'+original+'” done?',()=>{
        const checkbox=$('tasks').children[pos]?.querySelector('input[type=checkbox]')
        if(active()!==kit||kit.tasks[pos]!==original||kit.done[pos]||!checkbox)return message('Your plan changed. Please try again.')
        output.select(0)
        checkbox.click()
        message(kit.done[pos]?'Done.':'Please check the task directly.')
      })
      return
    }
    if(intent==='smaller'||intent==='proof'){
      output.select(0)
      off()
      if(intent==='smaller')await output.shrink(i)
      else await output.proof(i)
      return
    }
    if(intent==='read'){
      const task=kit.tasks[i]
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
    if(!valid(n))return
    pauseAudio()
    lock(true)
    try{
      if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)throw Error('Recording is unavailable here. Type a command instead.')
      message('Waiting for microphone access…')
      const s=await navigator.mediaDevices.getUserMedia({audio:true})
      if(!valid(n)){s.getTracks().forEach(t=>t.stop());return}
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
    if(recorder?.state==='recording'){recorder.stop();return}
    remaining=again.checked?3:1
    capture(++session)
  }
  form.addEventListener('keydown',e=>{if(e.key!=='Escape')e.stopPropagation()})
  form.onsubmit=async e=>{
    e.preventDefault()
    const text=input.value.trim()
    if(!text)return
    const n=++session
    pauseAudio()
    lock(true)
    input.value=''
    try{await execute(text,n)}catch(error){failure(n,error)}
    finally{if(valid(n))lock(false)}
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)off()})
  window.addEventListener('pagehide',off)
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!box.hidden)off()})
  document.addEventListener('click',e=>{
    if(e.isTrusted&&!box.hidden&&!box.contains(e.target)&&!button.contains(e.target)&&!e.target.closest('[data-nav=mic]'))off()
  },true)
  return {toggle}
}


