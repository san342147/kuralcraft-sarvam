import {readPlans, savePlan} from './saved.js?v=5b403c0240c3'

export function setupPlanMenu({$,studio,recent,getCurrent}) {
  const menu=document.createElement('dialog')
  menu.id='planActions'
  menu.setAttribute('aria-labelledby','planActionsLabel')
  document.body.append(menu)
  menu.addEventListener('click',e=>{
    const box=menu.getBoundingClientRect()
    if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)menu.close()
  })

  function show(trigger,id,event){
    const lookup=()=>readPlans(localStorage).find(p=>p.id===id)
    let plan
    try{plan=lookup()}catch{}
    if(!plan)return studio.toast('Save this plan first to manage it.')
    menu.replaceChildren()
    const label=document.createElement('strong')
    label.id='planActionsLabel'
    label.textContent=plan.title
    menu.append(label)
    function action(text,fn){
      const b=document.createElement('button')
      b.textContent=text
      b.type='button'
      b.onclick=fn
      menu.append(b)
      return b
    }
    function update(change){
      try{
        const latest=lookup()
        if(!latest)throw Error()
        const patch=change(latest)
        savePlan(localStorage,{...latest,...patch})
        for(const item of [getCurrent(),...recent])if(item?.id===id)Object.assign(item,patch)
        if(getCurrent()?.id===id)$('title').textContent=getCurrent().title
        menu.close()
        window.dispatchEvent(new Event('storage'))
        if(!$('historyView').hidden)$('historyView').querySelector('input')?.dispatchEvent(new Event('input'))
        studio.toast('title' in patch?'Plan renamed.':patch.pinned?'Pinned in recent plans.':'Plan unpinned.')
      }catch{studio.toast('Could not update this plan. Check device storage.')}
    }
    function position(){
      const box=trigger.getBoundingClientRect()
      const pointer=event?.clientX||event?.clientY
      const x=pointer?event.clientX:box.left
      const y=pointer?event.clientY:box.bottom
      menu.style.left=Math.max(10,Math.min(x,innerWidth-menu.offsetWidth-10))+'px'
      menu.style.top=Math.max(10,Math.min(y,innerHeight-menu.offsetHeight-10))+'px'
    }
    action(plan.pinned?'Unpin plan':'Pin plan',()=>update(p=>({pinned:!p.pinned})))
    action('Rename',()=>{
      menu.replaceChildren(label)
      label.textContent='Rename plan'
      const input=document.createElement('input')
      input.setAttribute('aria-label','Plan name')
      input.maxLength=100
      input.value=plan.title
      menu.append(input)
      const save=action('Save name',()=>{
        const title=input.value.trim()
        if(title)update(()=>({title}))
      })
      input.oninput=()=>save.disabled=!input.value.trim()
      input.onkeydown=e=>{
        if(e.key==='Enter'&&!e.isComposing){e.preventDefault();save.click()}
      }
      action('Cancel',()=>menu.close())
      position()
      input.focus()
      input.select()
    })
    action('Copy checklist',async()=>{
      const text=[plan.title,...plan.tasks.map((t,i)=>(plan.done?.[i]?'[x] ':'[ ] ')+t)].join('\n')
      try{await navigator.clipboard.writeText(text);menu.close();studio.toast('Checklist copied.')}
      catch{label.textContent='Copy unavailable. Select the text below.';const box=document.createElement('textarea');box.value=text;box.readOnly=true;menu.append(box);position();box.select()}
    })
    action('Cancel',()=>menu.close())
    menu.showModal()
    position()
  }

  function bind(row,button,id){
    const more=document.createElement('button')
    more.className='planMore'
    more.type='button'
    more.textContent='•••'
    more.setAttribute('aria-haspopup','dialog')
    more.setAttribute('aria-label','Plan options for '+(button.firstChild?.textContent||'saved plan'))
    more.onclick=()=>show(more,id())
    row.append(more)
    row.oncontextmenu=e=>{e.preventDefault();show(more,id(),e)}
    button.addEventListener('keydown',e=>{
      if(e.key==='ContextMenu'||(e.shiftKey&&e.key==='F10')){e.preventDefault();show(button,id())}
    })
  }
  function decorate(){
    const rail=$('railRecents')
    for(const b of rail.querySelectorAll(':scope > div > button[data-plan-id]')){
      const row=document.createElement('div')
      row.className='planLine'
      b.replaceWith(row)
      row.append(b)
      bind(row,b,()=>b.dataset.planId)
    }
    for(const row of $('historyView').querySelectorAll('.sv-plan[data-plan-id]')){
      if(!row.querySelector('.planMore'))bind(row,row.firstElementChild,()=>row.dataset.planId)
    }
  }
  const observer=new MutationObserver(decorate)
  for(const id of ['railRecents','historyView'])observer.observe($(id),{childList:true,subtree:true})
  decorate()
}

