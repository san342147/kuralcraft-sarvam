import {workspaceStore as localStorage} from './workspace.js'
import {regional} from './plan.js'

const key='suvadu.finish.v1'
const clock=seconds=>String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0')

// Keep time for one recall attempt. A missed item gets the reserve first.
export function finishSchedule(topics,minutes){
  if(!topics.length||topics.length>6||!Number.isInteger(minutes)||minutes<topics.length*2+2||minutes>180)throw Error('Allow two minutes per topic plus two for review, up to 180 minutes.')
  const reserve=Math.max(2,Math.min(Math.floor(minutes/5),minutes-2*topics.length))
  const work=minutes-reserve
  return {reserve,queue:topics.map((topic,i)=>({topic,minutes:Math.floor(work/topics.length)+(i<work%topics.length?1:0)}))}
}

export function setupFinish({post,live,language,studio}){
  const dialog=document.createElement('dialog')
  dialog.id='finishRoom'
  dialog.setAttribute('aria-label','Finish Mode')
  dialog.innerHTML=`<header><strong>Finish Mode</strong><span class="fmSave"></span><button type="button" aria-label="Close Finish Mode">×</button></header>
  <div class="fmBody"></div><footer role="status"></footer>`
  document.body.append(dialog)
  const body=dialog.querySelector('.fmBody')
  const say=text=>dialog.querySelector('footer').textContent=text
  const valid=['English','Tamil','Hindi',...Object.keys(regional)]
  let session=null,player,rec,epoch=0,interval,locked=false,voiceTimeout,formDraft
  function save(){
    try{
      localStorage.setItem(key,JSON.stringify(session))
      dialog.querySelector('.fmSave').textContent='Saved on this device'
    }catch{dialog.querySelector('.fmSave').textContent='Storage full · copy your work'}
  }
  function cancel(){
    epoch++;player?.pause()
    const voice=body.querySelector('.fmRecording')
    if(voice){voice.classList.remove('fmRecording');voice.textContent='Speak'}
    if(rec){
      rec.onstop=null
      if(rec.state==='recording')rec.stop()
      rec.stream.getTracks().forEach(t=>t.stop())
      rec=null
    }
    clearTimeout(voiceTimeout);clearInterval(interval)
    locked=false
  }
  dialog.querySelector('header button').onclick=()=>dialog.close()
  dialog.onclose=cancel
  window.addEventListener('pagehide',cancel)
  window.addEventListener('workclear',()=>{dialog.close();cancel();session=formDraft=null;localStorage.removeItem(key)})
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden&&rec){cancel();lock(false);say('Recording cancelled when you left. Try again.')}
  })
  function el(parent,tag,text='',cls=''){
    const item=document.createElement(tag)
    item.className=cls;item.textContent=text;parent.append(item);return item
  }
  const row=p=>el(p,'div','','fmRow')
  function button(p,text,fn,cls=''){
    const b=el(p,'button',text,cls);b.type='button'
    b.onclick=()=>{if(!locked)fn()}
    return b
  }
  function field(p,label,value,placeholder='',limit=4000){
    const wrap=el(p,'label',label)
    const input=el(wrap,'textarea')
    input.placeholder=placeholder;input.value=value;input.maxLength=limit
    input.rows=limit>1000?6:2
    return input
  }
  function lock(on){
    locked=on
    for(const item of body.querySelectorAll('button,input,select,textarea'))item.disabled=on
  }
  async function run(message,work,done){
    if(locked)return
    const id=++epoch
    player?.pause();lock(true);say(message)
    try{
      const data=await work()
      if(id!==epoch||!dialog.open)return
      lock(false);say('');done(data)
    }catch(e){
      if(id!==epoch||!dialog.open)return
      lock(false);say(e.message||'Try again.')
    }
  }
  function listen(p,text){
    if(!live()||!text)return
    button(p,'Listen',()=>run('Bulbul is reading…',async()=>{
      const data=await post('listen',JSON.stringify({text:text.slice(0,1500),language:session.lang,speaker:studio.settings().speaker}))
      return data.audio
    },audio=>{
      player=new Audio('data:audio/wav;base64,'+audio)
      player.playbackRate=studio.settings().speed
      p.querySelector('audio')?.remove()
      player.controls=true;p.append(player);player.play().catch(()=>say('Tap play to listen.'))
    }))
  }
  function dictate(p,input,lang){
    if(!live()||!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)return
    const b=button(p,'Speak',async()=>{
      const id=++epoch
      player?.pause();lock(true);say('Requesting microphone access…')
      let stream
      const release=()=>stream?.getTracks().forEach(t=>t.stop())
      const fail=()=>{release();if(epoch===id){rec=null;clearTimeout(voiceTimeout);lock(false);b.classList.remove('fmRecording');b.textContent='Speak';say('Check microphone access or type your answer.')}}
      try{
        stream=await navigator.mediaDevices.getUserMedia({audio:true})
        if(epoch!==id||!dialog.open||document.hidden){fail();return}
        const mimeType=['audio/webm;codecs=opus','audio/webm','audio/mp4','audio/ogg'].find(t=>MediaRecorder.isTypeSupported?.(t))
        const chunks=[],mic=new MediaRecorder(stream,mimeType?{mimeType}:{})
        rec=mic
        mic.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
        mic.onerror=()=>{mic.onstop=null;fail()}
        mic.onstop=()=>{
          release()
          if(epoch!==id||!dialog.open)return
          clearTimeout(voiceTimeout);rec=null;b.classList.remove('fmRecording');b.textContent='Speak';lock(false)
          const mime=mic.mimeType.split(';')[0]
          run('Transcribing with Saaras…',()=>post('speech',new Blob(chunks,{type:mime}),{'Content-Type':mime,'X-Spoken':lang()}),data=>{
            input.value=(input.value+' '+data.text).trim().slice(0,input.maxLength)
            input.dispatchEvent(new Event('input'));input.focus();say('Check the transcript before continuing.')
          })
        }
        mic.start();b.disabled=false;b.classList.add('fmRecording');b.textContent='Stop recording'
        say('Listening · up to 20 seconds sent to Saaras')
        voiceTimeout=setTimeout(()=>{if(mic.state==='recording')mic.stop()},20000)
      }catch{fail()}
    })
    b.addEventListener('click',()=>{if(rec?.state==='recording')rec.stop()},true)
  }
  function clear(){
    cancel();body.replaceChildren();body.scrollTop=0
    say(live()?'AI output can be wrong. Review before using.':'Offline · use your own notes and self-check.')
  }
  function setup(goal){
    clear()
    const d=formDraft??={goal,topics:'',mins:30,kind:'Study',lang:language()}
    if(!valid.includes(d.lang))d.lang='English'
    el(body,'h2','What will you finish?')
    el(body,'p','Turn one goal into a timed session, then check what you can do without help.')
    const g=field(body,'Goal',d.goal,'I have a physics exam tomorrow',500)
    g.oninput=()=>d.goal=g.value
    const settings=row(body)
    function select(name,values,k){
      const select=el(el(settings,'label',name),'select')
      for(const v of values)select.add(new Option(v,v))
      select.value=d[k];select.onchange=()=>d[k]=select.value
    }
    select('Output',['Study','Draft'], 'kind')
    select('Language',valid,'lang')
    const mins=el(el(settings,'label','Minutes'),'input')
    Object.assign(mins,{type:'number',value:d.mins,min:'4',max:'180'})
    mins.oninput=()=>d.mins=Number(mins.value)
    const t=field(body,'Which chapters or sections?','', 'Forces, momentum, energy',500)
    t.value=d.topics;t.oninput=()=>d.topics=t.value
    const actions=row(body)
    dictate(actions,t,()=>d.lang)
    button(actions,'Try physics',()=>{g.value=d.goal='Physics revision';t.value=d.topics='Forces, momentum, energy';d.kind='Study';setup(d.goal)})
    button(actions,'Build session →',()=>{
      const topics=[...new Set(d.topics.split(/[,\n]+/).map(t=>t.trim()).filter(Boolean))]
      if(!d.goal.trim())return g.focus()
      if(!topics.length)return t.focus()
      if(topics.length>6||topics.some(t=>t.length>140))return say('Choose up to six topics, each under 140 characters.')
      try{
        const schedule=finishSchedule(topics,d.mins)
        if(session&&!confirm('Replace your saved Finish session? Download your recap first if you want to keep it.'))return
        session={...d,...schedule,history:[],spent:0};formDraft=null
        save();render()
      }catch(e){say(e.message)}
    },'fmPrimary')
    if(session)button(actions,'Back to my session',()=>{formDraft=null;render()})
    say('Separate topics with commas. Speak sends audio to Sarvam. Lessons and checks use your goal, topic and notes.')
  }
  function work(topic,question,draft='',mode){
    return post('work',JSON.stringify({language:session.lang,goal:session.goal,draft:draft.slice(0,4000),history:[],question:'Current topic: '+topic+'. '+question,mode}))
  }
  function report(){
    const text=[session.goal,...session.history.map(a=>[a.topic,a.notes,a.question,a.answer,a.feedback,a.outcome].filter(Boolean).join('\n')), ...session.queue.map(a=>[a.topic,a.notes,a.answer].filter(Boolean).join('\n'))].join('\n\n')
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'text/plain'}))
    a.download='Suvadu-session.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
  }

  function finishBlock(a,weak){
    const s=session
    pause(a)
    const spent=a.minutes*60-a.left
    s.spent+=spent
    const credit=Math.floor(s.spent/60)-Math.floor((s.spent-spent)/60)
    if(credit)studio.activity('minute',credit)
    if(!weak)studio.activity('task')
    a.outcome=weak?'Needs review':'Completed'
    s.history.push(s.queue.shift())
    if(weak&&s.reserve){
      s.queue.unshift({topic:a.topic,minutes:s.reserve,retry:true,prior:a.feedback||a.answer||a.notes})
      s.reserve=0
    }
    s.recap=true;save();render()
  }
  function pause(a){
    if(a.end){a.left=Math.max(0,Math.ceil((a.end-Date.now())/1000));delete a.end}
  }
  function render(){
    clear()
    const s=session,a=s.queue[0],study=s.kind==='Study'
    const top=row(body)
    el(top,'small',s.kind+' · '+s.lang+' · '+s.mins+' min')
    button(top,'Download work',report)
    button(top,'New session',()=>{formDraft=null;setup('')})
    el(body,'h2',s.goal)
    const bar=el(body,'progress');bar.max=s.history.length+s.queue.length;bar.value=s.history.length
    bar.setAttribute('aria-label','Blocks finished')
    const grid=el(body,'div','','fmGrid'),side=el(grid,'div','','fmSide'),main=el(grid,'div','','fmMain')
    el(side,'small','Session plan')
    for(const [i,item] of s.queue.entries()){
      const line=el(side,'div','',i?'fmLine':'fmLine fmCurrent')
      el(line,'span',(item.retry?'Review · ':'')+item.topic)
      el(line,'b',item.minutes+' min')
    }
    if(s.reserve&&a)el(side,'p',s.reserve+' min saved for the first topic that needs another pass.')
    if(s.history.length){
      el(side,'small','Work log')
      for(const item of s.history){
        const log=el(side,'details')
        el(log,'summary',item.topic+' · '+item.outcome)
        el(log,'p',[item.notes,item.question,item.answer,item.feedback].filter(Boolean).join('\n\n'))
      }
    }
    if(!a||s.recap){
      const last=s.history.at(-1)
      el(main,'small',a?'Block recap':'Session recap')
      el(main,'h3',last.topic+' · '+last.outcome)
      el(main,'p',clock(s.spent)+' focused · '+s.history.length+(s.history.length===1?' block logged':' blocks logged'))
      el(main,'p',last.answer||last.notes,'fmExcerpt')
      if(last.feedback)el(main,'p',last.feedback)
      const gaps=[...new Set(s.history.map(x=>x.topic))].filter(t=>s.history.filter(x=>x.topic===t).at(-1).outcome==='Needs review')
      if(gaps.length)el(main,'p','Practise again: '+gaps.join(', '))
      if(a)button(main,(a.retry?'Review ':'Continue with ')+a.topic,()=>{s.recap=false;save();render()},'fmPrimary')
      else if(gaps.length)button(main,'Plan another pass',()=>{
        formDraft={goal:s.goal,topics:gaps.join(', '),mins:Math.max(10,gaps.length*3),kind:s.kind,lang:s.lang};setup(s.goal)
      },'fmPrimary')
      else el(main,'p','All topics checked. Download your work before starting another session.')
      return
    }
    a.left??=a.minutes*60
    el(main,'h3',a.topic)
    const controls=row(main),timer=el(controls,'strong','','fmTime')
    const toggle=button(controls,'Start focus',()=>{
      if(a.end)pause(a)
      else if(a.left)a.end=Date.now()+a.left*1000
      save();tick()
    },'fmPrimary')
    const tick=()=>{
      const seconds=a.end?Math.max(0,Math.ceil((a.end-Date.now())/1000)):a.left
      timer.textContent=clock(seconds)
      toggle.hidden=!seconds
      toggle.textContent=a.end?'Pause':seconds===a.minutes*60?'Start focus':'Resume'
      if(!seconds&&a.end){pause(a);save();say('Time’s up. Check your work before moving on.')}
    }
    tick();interval=setInterval(tick,500)
    if(!a.question){
      if(live()&&!a.lesson)button(controls,study?'Teach me':'Generate draft',()=>run('Sarvam 105B is preparing your '+(study?'lesson':'draft')+'…',()=>work(a.topic,
        (study?'Teach one core concept now. Include a worked example. Return the explanation in reply and concise study notes in proposal. No quiz yet.':'Write a concrete first draft of this section in proposal. Explain the edit in reply. Use placeholders for unknown details.')+
        (a.retry?' Revisit the weakness in the previous attempt using a different example.':''),a.prior||a.notes||''),data=>{
          a.lesson=data.reply
          if(!a.notes)a.notes=data.proposal||data.reply
          else if(data.proposal)a.lesson+='\n'+data.proposal
          save();render()
        }))
      if(a.lesson){el(main,'p',a.lesson,'fmExcerpt');listen(controls,a.lesson)}
      const notes=field(main,study?'My study notes':'My draft',a.notes||'','Write here or generate a starting point.')
      notes.oninput=()=>{a.notes=notes.value;save()}
      const actions=row(main)
      dictate(actions,notes,()=>s.lang)
      button(actions,study?'Quiz me →':'Check my draft →',()=>{
        if(!a.notes?.trim()){notes.focus();say('Add a note or generate a starting point first.');return}
        if(!live()){a.question=study?'Explain the main idea in your own words.':'What is the main point of your draft?';save();render();return}
        run('Preparing a recall question…',()=>work(a.topic,study?'Ask one short practice question based on this topic and notes. Only the question in reply. No answer.':'Ask one question to check clarity or completeness of this draft. Only the question in reply.',a.notes),data=>{
          a.question=data.reply;save();render()
        })
      },'fmPrimary')
    }else{
      el(main,'p',a.question,'fmExcerpt')
      listen(controls,a.question)
      if(!a.feedback){
        const reply=field(main,'Your answer',a.answer||'','Try from memory…',900)
        reply.oninput=()=>{a.answer=reply.value;save()}
        const actions=row(main)
        dictate(actions,reply,()=>s.lang)
        button(actions,'Back to notes',()=>{delete a.question;delete a.answer;save();render()})
        button(actions,live()?'Check answer':'Self-check',()=>{
          if(!a.answer?.trim()){reply.focus();return}
          if(!live()){a.feedback='Compare with your notes: '+a.notes;save();render();return}
          const attempt=JSON.stringify({question:a.question,answer:a.answer,context:a.notes?.slice(0,1000)})
          if(attempt.length>4000){say('Shorten your answer before checking it.');return}
          run('Checking your answer…',()=>work(a.topic,'Check this answer.',attempt,'assessment'),data=>{
            const comparison=data.reference ? (data.match?'Number matches':'Check the number')+' · '+a.answer.trim()+' '+(data.match?'=':'≠')+' '+data.reference+'\n\n' : ''
            a.feedback=comparison+data.reply
            a.suggestion=/^pass\b/i.test(data.step)?'Completed':/^review\b/i.test(data.step)?'Needs review':''
            save();render()
          })
        },'fmPrimary')
      }else{
        el(main,'p','Your answer · '+a.answer)
        el(main,'p',a.feedback,'fmExcerpt')
        if(a.suggestion)el(main,'p','Suggested · '+a.suggestion+'. You decide what to log.')
        const actions=row(main)
        listen(actions,a.feedback)
        button(actions,'Try again',()=>{
          delete a.feedback;delete a.suggestion
          save();render();body.querySelector('.fmMain textarea')?.focus()
        })
        button(actions,s.reserve?'Review next · '+s.reserve+' min':'Flag for review',()=>finishBlock(a,true),a.suggestion==='Needs review'?'fmPrimary':'')
        button(actions,'Mark complete',()=>finishBlock(a,false),a.suggestion==='Needs review'?'':'fmPrimary')
      }
    }
    say(live()?'Speak sends up to 20 seconds to Saaras. AI answers can be wrong.':'Offline · self-check against your notes.')
  }
  return function open(goal=''){
    if(dialog.open)return
    try{
      const value=JSON.parse(localStorage.getItem(key))
      if(Array.isArray(value?.queue)&&Array.isArray(value.history)&&valid.includes(value.lang))session=value
    }catch{}
    dialog.showModal()
    if(session){
      dialog.querySelector('.fmSave').textContent='Saved on this device'
      render()
      if(goal&&goal!==session.goal){
        const b=button(body,'Start with this plan instead',()=>{formDraft=null;setup(goal.slice(0,500))})
        body.prepend(b)
      }
    }else setup(goal.slice(0,500))
  }
}
