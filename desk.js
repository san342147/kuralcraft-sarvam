export function desk({$,examples,studio,live,calendar,download,speakOrTranslate}){
  const scene=$('scene'), root=document.documentElement
  const motion=()=>root.dataset.motion!=='reduce'&&!matchMedia('(prefers-reduced-motion: reduce)').matches
  scene.onpointermove=e=>{
    if(!motion()||e.pointerType!=='mouse')return
    const r=scene.getBoundingClientRect()
    scene.style.transform='perspective(1200px) rotateY('+((e.clientX-r.left)/r.width-.5)*7+'deg) rotateX('+(.5-(e.clientY-r.top)/r.height)*7+'deg)'
  }
  scene.onpointerleave=()=>scene.style.transform=''
  $('startSample').onclick=()=>$('samples').firstElementChild.click()
  for(let i=0;i<18;i++){
    const bar=document.createElement('i')
    bar.style.height=(5+Math.abs(Math.sin(i*4.3))*17)+'px'
    bar.style.animationDelay=-i*.15+'s'
    $('wave').append(bar)
  }
  $('soundSample').title=live?'Play Tamil with Bulbul':'Bulbul requires live access'
  $('soundSample').onclick=()=>live?speakOrTranslate('listen','உங்கள் திட்டத்தின் சுருக்கத்தை டிசம்பர் இருபத்தெட்டாம் தேதிக்குள் சமர்ப்பிக்கவும்.','Tamil'):$('about').click()
  $('scriptLine').textContent=Array.from($('language').options).slice(1).map(o=>o.text).join('   ·   ')
  $('pickLang').onclick=()=>{$('choose').scrollIntoView({block:'center'});$('choose').click()}
  $('sampleCal').onclick=()=>download('sample.ics',calendar(examples[0].events,studio.settings().lead),'text/calendar;charset=utf-8')
  $('sampleCopy').onclick=async()=>{
    try{await navigator.clipboard.writeText(document.querySelector('.sendTile p').textContent);studio.toast('Reply copied')}
    catch{studio.toast('Select the reply and copy it manually.')}
  }
  let total=1500,left=total,end=0,tick
  function draw(){
    if(end)left=Math.max(0,Math.ceil((end-Date.now())/1000))
    if(!left&&end){clearInterval(tick);end=0;studio.activity('minute',total/60);studio.toast('Sprint complete')}
    for(const b of [$('miniClock'),$('stageClock')]){
      b.textContent=[Math.floor(left/60),left%60].map(n=>String(n).padStart(2,'0')).join(':')
      b.style.setProperty('--arc',360*left/total+'deg')
      b.setAttribute('aria-label',(end?'Pause':'Start')+' focus timer '+b.textContent)
    }
    $('run').textContent=end?'Pause':left===total?'Start sprint':left?'Resume':'Restart'
    $('two').setAttribute('aria-pressed',total===120)
    $('long').setAttribute('aria-pressed',total===1500)
  }
  for(const [id,n] of [['two',120],['long',1500]])$(id).onclick=()=>{clearInterval(tick);end=0;total=left=n;draw()}
  $('run').onclick=$('stageClock').onclick=$('miniClock').onclick=()=>{
    if(end){clearInterval(tick);end=0}
    else{end=Date.now()+(left||total)*1000;tick=setInterval(draw,500)}
    draw()
  }
  draw()
  const nav=document.querySelector('.segments')
  function slide(){
    const b=document.querySelector('.sv-panel[open]')&&$('sv-title')?.textContent.includes('Recent')?$('history'):$('deadlineDesk').hidden?$('workspace'):$('deadlines')
    nav.style.setProperty('--x',b.offsetLeft+'px')
    nav.style.setProperty('--w',b.offsetWidth+'px')
  }
  new ResizeObserver(slide).observe(nav)
  const update=new MutationObserver(slide)
  for(const el of [$('deadlineDesk'),document.querySelector('.sv-panel')])update.observe(el,{attributes:true,attributeFilter:['open','hidden']})
  const reveal=new IntersectionObserver(items=>items.forEach(i=>{
    if(i.isIntersecting){if(motion())i.target.animate([{opacity:0,transform:'translateY(16px)'},{opacity:1,transform:'none'}],{duration:460,delay:60*[...i.target.parentElement.children].indexOf(i.target),fill:'backwards'});reveal.unobserve(i.target)}
  }))
  document.querySelectorAll('.tiles section').forEach(el=>reveal.observe(el))
  function menus(){
    for(const select of document.querySelectorAll('dialog select:not([hidden])')){
      select.hidden=true
      const button=document.createElement('button'),list=document.createElement('div')
      button.type='button';button.className='choice';list.className='options';list.hidden=true
      const label=select.parentElement.firstChild.textContent
      select.after(button,list)
      function toggle(show){
        list.hidden=!show
        button.setAttribute('aria-expanded',show)
        button.textContent=(select.selectedOptions[0]?.text||'Choose')+'  ⌄'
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
      toggle(false)
    }
  }
  new MutationObserver(menus).observe(document.body,{childList:true,subtree:true})
  menus()
}
