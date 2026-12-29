import {workspaceStore as localStorage} from './workspace.js'
import {parked,storeNotes} from './progress.js'
export function workspace({$:outside,post,plan,language,live,download}){
 const box=document.createElement('dialog')
 box.id='workroom'
 const $=id=>box.querySelector('#'+id)||outside(id)
 box.setAttribute('aria-label','Work chat')
 const chevron='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>'
 box.innerHTML=`<header><strong>✳ &nbsp;Work chat</strong><button id="newRoom">＋ New</button><button id="sessions" aria-controls="chatList" aria-expanded="false" aria-label="Past chats"><span></span>${chevron}</button><div id="chatList" role="group" aria-label="Chat history" hidden></div><button id="leaveRoom" aria-label="Close work chat">✕</button></header>
 <div class="roomTabs"><button id="roomChat">Chat</button><button id="roomPad">My work</button></div>
 <div class="roomBody"><section class="talk">
 <div id="messages" role="log"></div>
 <div class="ask"><div id="starters"></div><textarea id="roomQuestion" rows="2" maxlength="1200" placeholder="What are you putting off? Ask for a draft, feedback or a quiz…" aria-label="Message Suvadu"></textarea>
 <div class="roomRow"><button id="dictation">Speak</button><label><input id="includePad" type="checkbox"> Include my work</label><button id="askNow">Send ↑</button></div>
 <small role="status" id="roomStatus"></small></div></section>
 <section class="notebook"><div class="roomRow"><strong>My work</strong><button id="startRoom">Start 2 min</button><button id="resetRoom">Reset</button></div>
 <textarea maxlength="4000" id="pad" aria-label="My working draft" placeholder="Write the first sentence here. Your notes stay in this browser unless you include them in a message."></textarea>
 <div class="roomRow"><button id="undoPad" disabled>Undo edit</button><button id="saveText">Download</button><button id="checkPad">Review my work</button></div>
 <details id="laterBox"><summary>${chevron}Park a distraction <span id="laterCount"></span></summary>
 <small>Private local notes — shared with Focus sprint, never sent to Sarvam.</small>
 <form id="laterForm" class="roomRow"><input id="laterText" type="text" aria-label="Distraction to revisit" placeholder="Remember this for later…" maxlength="240" required style="flex:1;min-width:110px;width:auto;height:44px;padding:8px;font-size:16px"><button>Park</button></form>
 <div id="laterList"></div></details>
 <div id="checkpoint"></div><button id="saveChatPause">Save progress & pause</button><button id="eraseRoom">Delete chat</button></section></div>`
 document.body.append(box)
 const storage='suvadu.work.v1',pad=$('pad'),ask=$('roomQuestion'),log=$('messages'),tell=t=>$('roomStatus').textContent=t
 let rooms=[],room,undo=null,deadline=0,remaining=120,pending=false,player,mic,serial=0
 try{const data=JSON.parse(localStorage.getItem(storage));if(Array.isArray(data))rooms=data.filter(x=>x?.id&&Array.isArray(x.messages))}catch{}
 window.addEventListener('workclear',()=>{rooms=[];room=null;serial++;log.replaceChildren();pad.value=ask.value=''})
 function persist(){
   if(!room)return
   room.draft=pad.value;room.pending=ask.value
   try{localStorage.setItem(storage,JSON.stringify(rooms))}catch{tell('Storage full. Download your work before closing.')}
 }
 const picker=$('sessions'),list=$('chatList')
 const empty=x=>!x.messages.length&&!x.later?.length&&![x.goal,x.draft,x.pending,x.step].some(v=>v?.trim())
 // Earlier sessions could leave multiple blank chats that used the 20-chat limit.
 const existingBlank=rooms.find(empty)
 rooms=rooms.filter(x=>x===existingBlank||!empty(x))
 const caption=x=>[x.goal,x.draft,x.pending,x.step,x.messages[0]?.text].find(v=>v?.trim())?.trim().slice(0,80)||(empty(x)?'New chat':'Saved notes')
 function menu(){
   picker.firstElementChild.textContent=picker.title=caption(room)
   picker.setAttribute('aria-label','Past chats · '+picker.title)
   list.hidden=true
   picker.setAttribute('aria-expanded','false')
 }
 function closeList(){list.hidden=true;picker.setAttribute('aria-expanded','false')}
 picker.onclick=()=>{
   if(!list.hidden)return closeList()
   persist();menu()
   list.replaceChildren()
   const blank=empty(room)?room:rooms.find(empty)
   for(const x of rooms){
     if(empty(x)&&x!==blank)continue
     const option=btn(list,caption(x),()=>{
       persist();closeList()
       if(x!==room)select(x)
       picker.focus()
     })
     option.setAttribute('aria-current',String(x===room))
   }
   list.hidden=false
   picker.setAttribute('aria-expanded','true')
   list.querySelector('[aria-current=true]')?.focus()
 }
 box.addEventListener('pointerdown',e=>{if(!picker.contains(e.target)&&!list.contains(e.target))closeList()})
 box.addEventListener('focusin',e=>{if(!picker.contains(e.target)&&!list.contains(e.target))closeList()})
 box.addEventListener('keydown',e=>{
   if(list.hidden)return
   if(e.key==='Escape'){e.preventDefault();e.stopPropagation();closeList();picker.focus();return}
   if(list.contains(e.target)&&['ArrowDown','ArrowUp','Home','End'].includes(e.key)){
     e.preventDefault()
     const next=e.key==='Home'?list.firstChild:e.key==='End'?list.lastChild:e.key==='ArrowDown'?e.target.nextSibling||list.firstChild:e.target.previousSibling||list.lastChild
     next.focus()
   }
 })
 function node(parent,tag,text,cls){
   const n=document.createElement(tag);n.textContent=text;n.className=cls||'';parent.append(n);return n
 }
 function btn(p,t,fn){const b=node(p,'button',t);b.onclick=fn;return b}
 window.addEventListener('storage',e=>{if(room&&e.key==='suvadu.park.v1')later()})
 function later(){
   const list=$('laterList'),notes=parked(),privateNotes=room.later||[]
   list.replaceChildren()
   for(const [index,text] of privateNotes.entries()){
     const row=node(list,'div','','roomRow')
     node(row,'span','This chat only · '+text)
     btn(row,'Done',()=>{privateNotes.splice(index,1);later();persist()})
   }
   $('laterCount').textContent=notes.length+privateNotes.length?'('+(notes.length+privateNotes.length)+')':''
   $('laterText').disabled=notes.length>=12
   $('laterForm').querySelector('button').disabled=notes.length>=12
   for(const [index,note] of notes.entries()){
     const row=node(list,'div','','roomRow')
     node(row,'span',note).style.flex='1'
     btn(row,'Done',()=>{notes.splice(index,1);if(!storeNotes(notes))tell('Storage unavailable');later();persist()})
   }
 }
 $('laterForm').onsubmit=e=>{
   e.preventDefault()
   const field=$('laterText'),text=field.value.trim()
   if(!text||parked().length>=12)return
   if(!storeNotes([...parked(),text]))return tell('Storage unavailable');field.value='';later();persist()
   $('laterBox').open=false;pad.focus()
 }
 const showPad=on=>box.classList.toggle('showPad',on)
 function updatePad(next){
   if(next.length>4000)return tell('The combined draft is too long. Download your current work first.')
   undo=pad.value;$('undoPad').disabled=false;pad.value=next;persist();showPad(true);pad.focus()
 }
 function paint(){
   log.replaceChildren()
   if(room.step)node(log,'p','Pick up here: '+room.step,'nextMove')
   if(!room.messages.length){
     const start=node(log,'div','','roomIntro')
     node(start,'small',room.goal?'CURRENT TASK':'GET UNSTUCK')
     node(start,'h2',room.goal||'What would you like to finish?')
     node(start,'p','Work through a problem together. Keep your own version in My work.')
   }else if(room.goal)node(log,'small',room.goal,'roomGoal')
   for(const m of room.messages){
     const el=node(log,'div','',m.role==='user'?'mine':'partner')
     node(el,'p',m.text)
     if(m.role!=='assistant')continue
     btn(el,'Keep reply',()=>updatePad([pad.value,m.text].filter(Boolean).join('\n\n')))
     if(m.proposal){
       node(el,'pre',m.proposal)
       btn(el,'Keep suggestion',()=>updatePad([pad.value,m.proposal].filter(Boolean).join('\n\n')))
     }
     if(m.step){
       node(el,'p','Next · '+m.step,'nextMove')
       btn(el,'Start this step',()=>{room.step=m.step;persist();checkpoint();showPad(true);if(!deadline)startTimer()})
       if(linked())btn(el,'Add to plan',b=>{
         if(!linked()||plan().tasks.includes(m.step))return tell('Already included or plan changed.')
         const old=$('newTask').value
         $('newTask').value=m.step;$('addTask').click();$('newTask').value=old
         if(plan().tasks.includes(m.step)){b.currentTarget.disabled=true;tell('Added to your checklist.')}
         else tell('Could not add this step. Check your plan limit.')
       })
     }
     btn(el,'Listen',async()=>{
       const id=serial
       try{tell('Preparing audio…');const d=await post('listen',JSON.stringify({text:m.text,language:language()}))
         if(serial!==id)return
         player?.pause();player=new Audio('data:audio/wav;base64,'+d.audio);await player.play();tell('Playing · close chat to stop.')
       }catch(e){tell(e.message)}
     })
   }
   log.scrollTop=log.scrollHeight
 }
 const linked=()=>!$('results').hidden&&((room.planId&&plan()?.id===room.planId)||(!room.planId&&room.goal===$('moveTitle').textContent))
 function checkpoint(){$('checkpoint').textContent=room.step?'Resume here · '+room.step:'Choose a next step in chat or begin writing.'}
 function select(next){
   serial++;player?.pause();stopVoice()
   pending=false;ask.disabled=false;$('askNow').disabled=false
   room=next;pad.value=room.draft||'';ask.value=room.pending||'';undo=null;$('undoPad').disabled=true
   $('laterBox').open=false;$('laterText').value='';later()
   $('includePad').checked=false;showPad(false);menu();paint();checkpoint();reset()
   tell(live()?'Sarvam 105B · Saved in this browser. Avoid sensitive details.':'Offline · use My work and timer. Chat needs live access.')
 }
 function create(goal='',planId=''){
   if(rooms.length>=20){tell('Delete a chat to make room for another.');return}
   const next={id:crypto.randomUUID(),goal,planId,messages:[]}
   rooms.unshift(next);select(next);persist()
 }
 function launch(fromPlan){
   const p=fromPlan?plan():null
   const goal=p?$('moveTitle').textContent.slice(0,500):''
   box.showModal()
   const existing=p?rooms.find(x=>x.goal===goal&&x.planId===(p.id||'')):rooms[0]
   if(existing)select(existing);else if(rooms.length>=20)select(rooms[0]);else create(goal,p?.id)
   ask.focus()
 }
 window.addEventListener('suvadu:ask',event=>{
   if(box.open||pending)return
   if(rooms.length>=20)return alert('Delete an older chat to start a new voice request.')
   box.showModal();create(event.detail.slice(0,160))
   ask.value=event.detail;persist();send()
 })
 $('chatLaunch').onclick=()=>launch(false)
 $('taskChat').onclick=()=>launch(true)
 $('newRoom').onclick=()=>{
   persist()
   const blank=rooms.find(empty)
   if(!blank)create()
   else if(blank!==room)select(blank)
   else showPad(false)
   ask.focus()
 }
 $('leaveRoom').onclick=()=>box.close()
 box.onclose=()=>{serial++;persist();player?.pause();stopVoice();pending=false;reset()}
 $('roomChat').onclick=()=>showPad(false);$('roomPad').onclick=()=>showPad(true)
 $('eraseRoom').onclick=()=>{
   if(!confirm('Delete this chat and working draft from this browser?'))return
   rooms=rooms.filter(x=>x!==room);if(rooms.length)select(rooms[0]);else create();persist()
 }
 $('undoPad').onclick=()=>{if(undo!==null){pad.value=undo;undo=null;$('undoPad').disabled=true;persist()}}
 $('saveText').onclick=()=>{if(!pad.value.trim())return pad.focus();download('Suvadu-work.txt',pad.value,'text/plain;charset=utf-8')}
 pad.oninput=()=>{undo=null;$('undoPad').disabled=true;persist();menu()};ask.oninput=()=>{persist();menu()}
 function reset(){deadline=0;remaining=120;$('startRoom').textContent='Start 2 min'}
 function startTimer(){
   if(deadline){remaining=Math.max(1,Math.ceil((deadline-Date.now())/1000));deadline=0;$('startRoom').textContent='Resume '+remaining+'s'}
   else{deadline=Date.now()+remaining*1000;tick();pad.focus()}
 }
 function tick(){if(!deadline)return
   const secs=Math.ceil((deadline-Date.now())/1000)
   if(secs<=0){reset();$('checkpoint').textContent=(room.later?.length||parked().length)?'Two minutes done. Revisit your parked notes or keep going.':'Two minutes done. What changed? Keep going or save a restart note.'}
   else $('startRoom').textContent='Pause '+Math.floor(secs/60)+':'+String(secs%60).padStart(2,'0')
 }
 setInterval(tick,500);$('startRoom').onclick=startTimer;$('resetRoom').onclick=reset
 $('saveChatPause').onclick=()=>{
   const note=prompt('What is the first thing to do when you return?',room.step||'')
   if(note===null)return
   room.step=note.slice(0,300);rooms=[room,...rooms.filter(x=>x!==room)];persist();box.close()
 }
 async function send(){
   if(pending||mic||voice.disabled)return
   const question=ask.value.trim()
   if(!question)return ask.focus()
   if(!live())return tell('Chat needs the live app. Your draft is saved locally.')
   const id=serial,history=room.messages.slice(-6).map(m=>({role:m.role,text:m.text.slice(0,800)}))
   pending=true;ask.disabled=true;$('askNow').disabled=true
   tell('Thinking with Sarvam 105B…')
   node(log,'p',question,'mine');log.scrollTop=log.scrollHeight
   const draft=$('includePad').checked?pad.value:''
   try{
     const answer=await post('work',JSON.stringify({question,history,goal:room.goal,draft,language:language()}))
     if(serial!==id)return
     if(!room.goal)room.goal=question.slice(0,160)
     room.messages.push({role:'user',text:question},{role:'assistant',text:answer.reply,...answer})
     room.messages=room.messages.slice(-60)
     ask.value='';$('includePad').checked=false;rooms=[room,...rooms.filter(x=>x!==room)]
     persist();menu();paint();tell('Saved on this device · Only the last 6 messages are sent for context.')
   }catch(e){if(serial===id){paint();tell(e.message+' Your question is ready to retry.')}}
   finally{if(id===serial){pending=false;ask.disabled=false;$('askNow').disabled=false}}
 }
 $('askNow').onclick=send
 ask.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();send()}}
 $('checkPad').onclick=()=>{if(!pad.value.trim())return pad.focus();showPad(false);$('includePad').checked=true;ask.value='Review my draft. Identify the biggest gap and suggest one specific edit.';ask.focus()}
 for(const [name,text] of [['I’m stuck','Help me start this in two minutes: '],['Draft with me','Write a rough first draft for '],['Quiz me','Quiz me one question at a time on ']]){
   btn($('starters'),name,()=>{ask.value=(text+(ask.value||room.goal)).slice(0,1200);ask.focus()})
 }
 const voice=$('dictation')
 let voiceId=0
 function stopVoice(){
   voiceId++
   const old=mic
   mic=null
   if(old?.state==='recording')old.stop()
   old?.stream.getTracks().forEach(t=>t.stop())
   voice.dataset.listening='false';voice.disabled=false;voice.textContent='Speak'
   $('askNow').disabled=pending
 }
 document.addEventListener('visibilitychange',()=>{
   if(document.hidden&&box.open&&(mic||voice.disabled)){
     stopVoice();tell('Recording cancelled when you left the page.')
   }
 })
 window.addEventListener('pagehide',stopVoice)
 voice.onclick=async()=>{
   if(pending||voice.disabled)return
   if(mic){if(mic.state==='recording')mic.stop();return}
   if(!live()||!navigator.mediaDevices||!window.MediaRecorder)return tell('Recording needs the live site and microphone permission.')
   if(!confirm('Send up to 20 seconds to Sarvam for transcription? You can review before sending the message.'))return
   const id=++voiceId
   const active=()=>id===voiceId&&box.open
   voice.disabled=true;$('askNow').disabled=true;player?.pause()
   tell('Waiting for microphone access…')
   let stream
   try{
     stream=await navigator.mediaDevices.getUserMedia({audio:true})
     const release=()=>stream.getTracks().forEach(t=>t.stop())
     if(!active()){release();return}
     const type=['audio/webm','audio/mp4','audio/ogg'].find(t=>MediaRecorder.isTypeSupported?.(t))
     const rec=new MediaRecorder(stream,type?{mimeType:type}:{}),chunks=[]
     rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
     rec.onerror=()=>{release();if(active()){stopVoice();tell('Recording failed. Please try again.')}}
     rec.onstop=async()=>{
       release()
       if(!active())return
       voice.dataset.listening='false';mic=null;voice.textContent='Speak';voice.disabled=true
       if(!chunks.length){stopVoice();tell('No speech recorded. Try again.');return}
       const mime=rec.mimeType.split(';')[0]
       try{tell('Transcribing…');const d=await post('speech',new Blob(chunks,{type:mime}),{'Content-Type':mime})
         if(active()){ask.value=(ask.value+' '+d.text).trim().slice(0,1200);persist();tell('Check the transcript before sending.')}
       }catch(e){if(active())tell(e.message)}
       finally{if(active())stopVoice()}
     }
     voice.disabled=false;tell('Listening… Tap Stop when finished.')
     rec.start();voice.dataset.listening='true';mic=rec;voice.textContent='Stop';setTimeout(()=>{if(rec.state==='recording')rec.stop()},20000)
   }catch{stream?.getTracks().forEach(t=>t.stop());if(active()){stopVoice();tell('Cannot record. Check microphone access or type your question.')}}
 }
}
