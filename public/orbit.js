import {workspaceStore as localStorage} from './workspace.js'
// The orb is drawn locally. Microphone access only happens inside the consent flows.
function light(canvas,box){
 const ctx=canvas.getContext('2d')
 if(!ctx)return
 const tau=Math.PI*2,reduce=matchMedia('(prefers-reduced-motion: reduce)')
 const ring=document.getElementById('orb')
 let visible=false,frame=0,last=0
 function draw(t){
   if(t-last<48&&last){frame=requestAnimationFrame(draw);return}
   last=t
   const quiet=reduce.matches||document.documentElement.dataset.motion==='reduce'
   const u=quiet?1:t*.00055
   const hot=!box.hidden||document.body.classList.contains('hearing')
   const gain=hot?Number(box.style.getPropertyValue('--gain')||.65):.16
   ctx.clearRect(0,0,700,470)
   ctx.save();ctx.translate(350,235)
   ctx.globalCompositeOperation='lighter'
   const halo=ctx.createRadialGradient(0,0,0,0,0,225)
   for(const [r,a] of [[0,.015],[.51,.11],[.66,.2],[1,0]])halo.addColorStop(r,'rgba(255,68,20,'+a+')')
   ctx.fillStyle=halo;ctx.fillRect(-300,-235,600,470)
   const color=ctx.createLinearGradient(-100,-130,80,140)
   ;['#ff4e0b','#fbab40','#ff5f0f','#fd2969','#a642e7'].forEach((c,i)=>color.addColorStop(i/4,c))
   ctx.strokeStyle=color
   for(let j=0;j<60;j++){
     const p=j/60*tau
     ctx.beginPath()
     for(let i=0;i<=170;i++){
       const a=i/170*tau
       const r=131+(22+gain*11)*Math.sin(p+.78*Math.sin(4*a+u))+18*Math.cos(3*a+u+p)+11*Math.sin(2*a-u*1.4)+gain*13*Math.sin(8*a+u*4+p)
       const x=r*Math.cos(a),y=r*Math.sin(a)*.97+12*Math.cos(a*2+p-u)
       if(i===0)ctx.moveTo(x,y);else ctx.lineTo(x,y)
     }
     ctx.globalAlpha=.29+.17*Math.cos(p+u);ctx.lineWidth=1.55;ctx.stroke()
   }
   ctx.fillStyle='#ffbd77'
   for(let i=1;i<420;i++){
     const a=i*2.4+u*(.08+i%8*.015),r=111+((i*53)%121)
     ctx.globalAlpha=(1-(r-111)/121)*.8
     ctx.fillRect(Math.sin(a)*r,Math.cos(a)*r,1+i%3*.55,1+i%3*.55)
   }
   ctx.restore()
   if(!quiet&&visible&&!document.hidden&&!document.querySelector('dialog[open]'))frame=requestAnimationFrame(draw)
 }
 function resume(){cancelAnimationFrame(frame);if(visible&&!document.hidden)frame=requestAnimationFrame(draw)}
 new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;resume()}).observe(ring)
 document.addEventListener('visibilitychange',resume)
 document.addEventListener('close',resume,true)
 reduce.addEventListener('change',resume)
 new MutationObserver(resume).observe(document.documentElement,{attributes:true,attributeFilter:['data-motion']})
}
export function orbit({$,commands,recommendations,render,live,studio}){
 const icon=d=>'<svg width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>'
 const wave=icon('M3 10v4m4-8v12m5-16v20m5-16v12m4-8v4')
 const chat=icon('M21 11a9 9 0 0 1-9 9H3l1.5-4A9 9 0 1 1 21 11ZM8 10h8m-8 4h5')
 const rail=document.createElement('aside')
 rail.id='rail'
 rail.innerHTML=`<div id="railTop"></div><div id="railNav"></div><div id="railRecents"><small>Recent plans</small><div></div></div><div id="railEnd"><button id="railHelp">${icon('M5 5h14v14H5zM8 9h1m3 0h1m3 0h1M9 15h6')} Shortcuts</button></div>`
 document.body.prepend(rail)
 const nav=document.querySelector('.segments'),logo=document.querySelector('.brand')
 const top=document.querySelector('.appbar nav')
 const mobileLogo=logo.cloneNode(true)
 mobileLogo.classList.add('smallBrand')
 top.prepend(mobileLogo)
 $('railTop').append(logo)
 $('railNav').append(nav)
 const toggle=document.createElement('button')
 toggle.id='toggleRail'
 toggle.innerHTML=icon('M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM9 3v18')
 toggle.setAttribute('aria-controls','rail')
 function collapse(closed){
   document.body.classList.toggle('railClosed',closed)
   toggle.setAttribute('aria-expanded',String(!closed))
   toggle.title=closed?'Show sidebar':'Hide sidebar'
   toggle.setAttribute('aria-label',toggle.title)
 }
 toggle.onclick=()=>{
   const closed=!document.body.classList.contains('railClosed')
   collapse(closed)
   try{localStorage.setItem('suvadu.railClosed',String(closed))}catch{}
 }
 collapse(false)
 try{if(localStorage.getItem('suvadu.railClosed')==='true')collapse(true)}catch{}
 top.prepend(toggle)
 const search=document.createElement('button')
 search.id='searchPlans'
 search.innerHTML=icon('M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6')
 search.title='Search all plans'
 search.setAttribute('aria-label',search.title)
 search.onclick=()=>{studio.history();$('historyView').querySelector('input[type=search]')?.focus()}
 $('railRecents').firstElementChild.append(search)
 if(!$('workspace').querySelector('svg'))$('workspace').prepend(document.createRange().createContextualFragment(icon('M12 5v14M5 12h14')))
 const launch=$('chatLaunch')
 launch.innerHTML=chat+'Work chat'
 $('workspace').after(launch)
 $('railHelp').onclick=studio.shortcuts
 const waveButton=document.createElement('button')
 waveButton.id='voiceLaunch'
 waveButton.innerHTML=wave+'Voice mode'
 waveButton.onclick=commands.toggle
 launch.after(waveButton)
 const zone=document.querySelector('.write .hero')
 zone.innerHTML=`<button id="orb" aria-label="Open voice assistant" title="Open voice assistant"><canvas width="700" height="470"></canvas><span>${wave}</span></button>
 <div class="lead"><h1>What will you finish today?</h1>
 <p>Bring a task, a voice note or a notice. Start with a two-minute step.</p></div>`
 $('orb').onclick=commands.toggle
 light($('orb').querySelector('canvas'),$('commandBox'))
 const tools=document.querySelector('.tools')
 tools.append($('go'))
 $('input').placeholder='I have a physics exam tomorrow and haven’t started…'
 $('attach').innerHTML=icon('M20.5 11.5 12 20a6 6 0 0 1-8.5-8.5L13 2a4 4 0 0 1 5.7 5.7L9.2 17.2a2 2 0 0 1-2.8-2.8L15 5.8')+'Attach'
 $('attach').setAttribute('aria-label','Attach a document or photo')
 $('attach').title='Attach PDF, JPG, PNG or TXT · up to 4 MB'
 const actions=document.createElement('div')
 actions.id='lanes'
 document.querySelector('.privacyHint').after(actions)
 const card=(id,symbol,name,copy,fn)=>{
   const b=document.createElement('button')
   b.id=id;b.type='button'
   b.innerHTML='<i>'+symbol+'</i><span><strong>'+name+'</strong><small>'+copy+'</small></span>'+icon('M6 18 18 6M7 6h11v11')
   b.onclick=fn;actions.append(b)
 }
 card('chooseOne',icon('M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5Z'),'Pick for me','Find a starting point',()=>{
   const [row]=recommendations()
   if(row){render(row.plan);studio.toast(row.priority?'Your priority step':row.date?'Next dated plan':'Latest unfinished plan');return}
   if($('input').value.trim()||!$('attachment').hidden)return $('composer').requestSubmit()
   dialog.showModal()
 })
 const dialog=document.createElement('dialog')
 dialog.id='rescue'
 dialog.innerHTML=`<form method="dialog"><h2>What’s in the way?</h2><p>Choose the closest match to start.</p>
 <button value="idea">I have too many tasks</button><button value="blank">I’m staring at a blank page</button><button value="time">I only have two minutes</button><button value="cancel">Cancel</button></form>`
 document.body.append(dialog)
 dialog.onclose=()=>{
   if(dialog.returnValue==='blank')return launch.click()
   if(dialog.returnValue==='time')return begin()
   if(dialog.returnValue==='idea'){$('input').placeholder='List what’s on your mind, one task per line. Then make a plan.';$('input').focus()}
 }
 function begin(){
   if(!['Pause','Resume'].includes($('run').textContent))$('two').click()
   $('run').click()
 }
 card('writeNow',chat,'Work chat','Draft, study or ask',()=>launch.click())
 card('focusNow',icon('M21 14a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 14l3-4M10 2h4'),'Focus sprint','Start two minutes',begin)
 const samples=$('samples')
 for(const key of ['translate','listen']){
   const b=$(key)
   b.hidden=false;b.innerHTML=icon(key==='translate'?'M2 6h12M8 3v3M5 9l7 8m0-11c-1 6-5 10-10 12m11 3 4-11 5 11m-7-4h5':'M2 9h4l5-4v14l-5-4H2zm13-1q4 4 0 8m3-11q7 7 0 14')+'<span>'+b.textContent+'</span>'
   tools.insertBefore(b,$('picker'))
 }
 const caption=document.createElement('div')
 caption.className='responseRow'
 caption.innerHTML='<label for="input">'+icon('M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5Z')+' Your task</label>'
 caption.append($('picker'))
 $('composer').prepend(caption)
 $('listen').title='Listen to your text'
 $('translate').title='Translate to the selected language'
 const bar=document.createElement('div')
 bar.id='progressDock'
 bar.innerHTML='<span></span><button type="button">Resume</button>'
 actions.after(bar)
 const timer=$('miniClock')
 function clock(){
   const running=$('run').textContent==='Pause'
   $('focusNow').querySelector('strong').textContent=running?'Pause '+timer.textContent:'Focus sprint'
   $('focusNow').querySelector('small').textContent=running?'Sprint in progress':$('run').textContent==='Resume'?'Resume '+timer.textContent:'Start two minutes'
 }
 new MutationObserver(clock).observe(timer,{childList:true,subtree:true})
 
 const exam=$('examTry')
 exam.removeAttribute('style');exam.textContent='Exam schedule'
 samples.append(exam)
 const sampleTitle=document.createElement('details')
 sampleTitle.id='exampleMenu'
 sampleTitle.innerHTML='<summary>Try a sample task</summary>'
 samples.before(sampleTitle)
 sampleTitle.append(samples)
 const scene=$('scene')
 const demo=document.createElement('details')
 demo.id='walkthrough';demo.innerHTML='<summary>See how a college notice becomes a plan</summary>'
 scene.before(demo);demo.append(scene)
 const recent=$('railRecents').lastElementChild
 function refresh(){
   const rows=recommendations()
   bar.hidden=!rows.length
   if(rows.length){bar.firstChild.textContent='Up next · '+rows[0].task;bar.lastChild.onclick=()=>render(rows[0].plan)}
   recent.replaceChildren()
   $('railRecents').hidden=!rows.length
   for(const row of [...rows].sort((a,b)=>Number(!!b.plan.pinned)-Number(!!a.plan.pinned)).slice(0,5)){
     const b=document.createElement('button');b.textContent=row.plan.title;b.title=row.task;b.onclick=()=>{const latest=recommendations().find(v=>v.plan.id===row.plan.id);if(latest)render(latest.plan);refresh()}
     b.dataset.planId=row.plan.id; b.dataset.pinned=String(!!row.plan.pinned); recent.append(b)
   }
   const target=$('chooseOne').querySelector('small')
   target.textContent=rows.length?rows.length+' unfinished plan'+(rows.length===1?'':'s'):'Find a starting point'
 }
 refresh()
 new MutationObserver(refresh).observe($('home'),{attributes:true,attributeFilter:['hidden']})
 window.addEventListener('storage',refresh)
 $('results').addEventListener('change',()=>queueMicrotask(refresh))
 window.addEventListener('workclear',refresh)
 const cmd=$('commandBox')
 const signal=()=>{
   const active=!cmd.hidden
   const recording=$('cmdMic').dataset.listening==='true'||$('mic').getAttribute('aria-label')==='Stop recording'||$('dictation').dataset.listening==='true'
   document.body.classList.toggle('voiceOn',active)
   document.body.classList.toggle('hearing',recording)
   $('orb').setAttribute('aria-pressed',String(active))
   waveButton.setAttribute('aria-pressed',String(active))
 }
 const observer=new MutationObserver(signal)
 for(const el of [cmd,$('mic'),$('cmdMic'),$('dictation')])observer.observe(el,{attributes:true,attributeFilter:['hidden','aria-label','data-listening']})
 signal()
}
