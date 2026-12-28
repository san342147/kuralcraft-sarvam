export function desk({$,examples,studio,live,calendar,download,speakOrTranslate}){
  const scene=$('scene'), root=document.documentElement
  const [submit,review]=examples[0].events.map(e=>new Date(e.date).toLocaleDateString('en-GB',{day:'numeric',month:'short',timeZone:'UTC'}))
  const walker=document.createTreeWalker(scene,NodeFilter.SHOW_TEXT)
  while(walker.nextNode())walker.currentNode.nodeValue=walker.currentNode.nodeValue.replaceAll('{submit}',submit).replaceAll('{review}',review)
  document.querySelector('.sendTile p').textContent=examples[0].draft.split('\n\n')[1]
  const motion=()=>root.dataset.motion!=='reduce'&&!matchMedia('(prefers-reduced-motion: reduce)').matches
  // Topographic contours behind the route, one path per elevation.
  for(let j=0;j<18;j++){
    const path=document.createElementNS('http://www.w3.org/2000/svg','path')
    const points=Array.from({length:80},(_,i)=>{
      const a=i*Math.PI/40,r=20+j*11
      return [354+r*(Math.cos(a)*1.7+Math.sin(3*a)*.22),240+r*(Math.sin(a)+Math.sin(5*a)*.1)]
    })
    path.setAttribute('d','M'+points.join('L')+'Z')
    path.setAttribute('opacity',.72-j*.032)
    $('terrain').append(path)
  }
  const scripts=Array.from($('language').options).slice(1)
  for(let i=0;i<2;i++)for(const o of scripts){
    const el=document.createElement('span')
    el.textContent=o.text
    if(i)el.setAttribute('aria-hidden','true')
    $('scriptLine').append(el)
  }
  $('engineDetails').onclick=()=>$('mode').click()
  $('mobileHistory').onclick=()=>$('history').click()
  $('startSample').onclick=()=>$('samples').firstElementChild.click()
  if(!live)$('realExample').querySelector('span').textContent='Try a sample plan'
  $('realExample').onclick=()=>{
    if(!live)return $('startSample').click()
    if($('input').readOnly)return
    if(($('input').value.trim()||!$('attachment').hidden)&&!confirm('Replace your notice with the sample?'))return
    $('clear').click()
    $('input').value=examples[0].source
    $('input').dispatchEvent(new Event('input'))
    $('composer').requestSubmit()
  }
  $('composer').addEventListener('submit',()=>{
    if(!motion()||!$('input').value.trim()&&$('attachment').hidden)return
    const target=($('orb')||scene.querySelector('.step')).getBoundingClientRect()
    const box=$('input').getBoundingClientRect()
    const dx=target.left-box.left+target.width/2-box.width/2,dy=target.top-box.top
    for(let i=0;i<3;i++){
      const line=document.createElement('div')
      Object.assign(line.style,{position:'fixed',pointerEvents:'none',zIndex:25,left:box.left+'px',top:box.top+i*18+'px',
        width:box.width+'px',height:'5px',background:'var(--path)',borderRadius:'8px'})
      document.body.append(line)
      const flight=line.animate([
        {opacity:0,transform:'translateY(10px) scaleX(.8)'},
        {opacity:.7,transform:'translateY(-20px) scaleX(.4)'},
        {opacity:.9,transform:'translate('+dx+'px,'+dy+'px) scaleX(.025)'},
        {opacity:0,transform:'translate('+dx+'px,'+dy+'px) scaleX(0)'}
      ],{duration:770,delay:i*65,fill:'backwards',easing:'cubic-bezier(.2,.8,.2,1)'})
      flight.onfinish=flight.oncancel=()=>line.remove()
    }
    scene.querySelector('.pathInk').animate([{strokeDashoffset:1},{strokeDashoffset:0}],{duration:900})
  })
  const visibility=()=>root.toggleAttribute('data-paused',document.hidden)
  document.addEventListener('visibilitychange',visibility)
  visibility()
  $('pickLang').onclick=()=>{$('choose').scrollIntoView({block:'center'});$('choose').click()}
  $('sampleCal').onclick=()=>download('sample.ics',calendar(examples[0].events,studio.settings().lead),'text/calendar;charset=utf-8')
  $('sampleCopy').onclick=async()=>{
    try{await navigator.clipboard.writeText(document.querySelector('.sendTile p').textContent);studio.toast('Reply copied')}
    catch{studio.toast('Select the reply and copy it manually.')}
  }
  let total=120,left=total,end=0,tick
  function draw(){
    if(end)left=Math.max(0,Math.ceil((end-Date.now())/1000))
    if(!left&&end){clearInterval(tick);end=0;studio.activity('minute',total/60);studio.toast('Sprint complete')}
    for(const b of [$('miniClock'),$('stageClock')]){
      b.textContent=Math.floor(left/60)+':'+String(left%60).padStart(2,'0')
      b.style.setProperty('--arc',360*left/total+'deg')
      b.setAttribute('aria-label',(end?'Pause':'Start')+' focus timer '+b.textContent)
    }
    $('stagePlay').querySelector('path').setAttribute('d',end?'M8 4v16M16 4v16':'M6 4l13 8-13 8z')
    $('stageLabel').textContent=total===120?'Next two minutes':'Focus sprint'
    $('run').textContent=end?'Pause':left===total?'Start sprint':left?'Resume':'Restart'
    $('two').setAttribute('aria-pressed',total===120)
    $('long').setAttribute('aria-pressed',total===1500)
  }
  for(const [id,n] of [['two',120],['long',1500]])$(id).onclick=()=>{clearInterval(tick);end=0;total=left=n;draw()}
  $('stagePlay').onclick=$('run').onclick=$('stageClock').onclick=$('miniClock').onclick=()=>{
    if(end){clearInterval(tick);end=0}
    else{end=Date.now()+(left||total)*1000;tick=setInterval(draw,500)}
    draw()
  }
  draw()
  const mobile=matchMedia('(max-width:767px)')
  const wrapper=$('composer').parentElement
  function resizeKeyboard(){
    const v=window.visualViewport
    if(v)wrapper.style.setProperty('--keyboard',Math.max(0,innerHeight-v.height-v.offsetTop)+'px')
  }
  function dismiss(){
    wrapper.classList.remove('sheet')
    $('closeComposer').hidden=true
    if(document.activeElement===$('input'))$('input').blur()
  }
  $('input').addEventListener('focus',()=>{
    if(!mobile.matches||$('input').readOnly)return
    wrapper.classList.add('sheet')
    $('closeComposer').hidden=false
    resizeKeyboard()
  })
  window.visualViewport?.addEventListener('resize',resizeKeyboard)
  mobile.addEventListener('change',dismiss)
  $('closeComposer').onclick=dismiss
  $('composer').addEventListener('submit',dismiss)
  wrapper.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('languages').hidden)dismiss()})
  document.addEventListener('pointerdown',e=>{if(wrapper.classList.contains('sheet')&&!wrapper.contains(e.target))dismiss()})
  const nav=document.querySelector('.segments')
  function slide(){
    const b=$('historyView')&&!$('historyView').hidden?$('history'):$('deadlineDesk').hidden?$('workspace'):$('deadlines')
    nav.style.setProperty('--x',b.offsetLeft+'px')
    nav.style.setProperty('--w',b.offsetWidth+'px')
  }
  new ResizeObserver(slide).observe(nav)
  const update=new MutationObserver(slide)
  for(const el of [$('deadlineDesk'),$('historyView')])if(el)update.observe(el,{attributes:true,attributeFilter:['open','hidden']})
  function menus(){
    for(const select of document.querySelectorAll('dialog:not(#workroom) select:not([hidden])')){
      select.hidden=true
      const button=document.createElement('button'),list=document.createElement('div')
      button.type='button';button.className='choice';list.className='options';list.hidden=true
      const label=select.parentElement.firstChild.textContent
      select.after(button,list)
      function toggle(show){
        list.hidden=!show
        button.setAttribute('aria-expanded',show)
        button.textContent=(select.selectedOptions[0]?.text||'Choose')
        button.setAttribute('aria-label',label+' '+button.textContent)
        if(!show)return
        list.replaceChildren()
        for(const opt of select.options){
          const item=document.createElement('button')
          item.type='button';item.textContent=(opt.selected?'✓ ':'')+opt.text
          item.onclick=()=>{select.value=opt.value;select.dispatchEvent(new Event('input'));select.dispatchEvent(new Event('change'));toggle(false);button.focus()}
          list.append(item)
        }
        list.children[select.selectedIndex]?.focus()
      }
      button.onclick=()=>toggle(list.hidden)
      list.onkeydown=e=>{if(e.key==='Escape'){e.preventDefault();toggle(false);button.focus()}}
      select.parentElement.onfocusout=e=>{if(!select.parentElement.contains(e.relatedTarget))toggle(false)}
      button.disabled=select.disabled
      select.addEventListener("options-changed",()=>{button.disabled=select.disabled;toggle(false)})
      toggle(false)
    }
  }
  new MutationObserver(menus).observe(document.body,{childList:true,subtree:true})
  menus()
}
