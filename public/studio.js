import {accountPanel,hostedAlerts} from './alerts.js'
import {readPlans,savePlan,removePlan} from './saved.js'

export function setupStudio({$,open,recent,reset,focus,engine,getCurrent}) {
  const key='suvadu.studio.v1'
  let account=null
  const state={name:'',role:'Student',org:'',accent:'Paper',speed:1,speaker:'shubh',lead:1440,
    theme:'light',reduce:false,days:{}}
  try{Object.assign(state,JSON.parse(localStorage.getItem(key)))}catch{}
  const settings=()=>({speed:state.speed,speaker:state.speaker,lead:state.lead})
  const el=(p,tag,text='',cls='')=>{
    const node=document.createElement(tag)
    node.className=cls
    node.textContent=text
    p.append(node)
    return node
  }
  const btn=(p,title,fn,cls='')=>{
    const b=el(p,'button',title,cls)
    b.type='button'
    b.onclick=fn
    return b
  }
  const dialog=el(document.body,'dialog','','sv-panel')
  dialog.setAttribute('aria-labelledby','sv-title')
  const stack=el(document.body,'div','','sv-stack')
  stack.setAttribute('aria-live','polite')
  const footer=document.querySelector('.sitefoot')
  if(footer)new IntersectionObserver(([entry])=>{
    stack.classList.toggle('aboveFooter',entry.isIntersecting)
  },{rootMargin:'0px 0px 36px'}).observe(footer)
  function toast(message,undo){
    if(stack.childElementCount>=3)stack.firstElementChild.remove()
    const row=el(stack,'div','','sv-toast')
    el(row,'span','ⓘ  '+message)
    if(typeof undo==='function')btn(row,'Undo',()=>{row.remove();undo()})
    btn(row,'×',()=>row.remove()).setAttribute('aria-label','Dismiss')
    setTimeout(()=>row.remove(),undo?9000:4000)
  }
  dialog.addEventListener('close',()=>{if(!dialog.open)document.body.append(stack)})
  dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
  function panel(title,compact=false){
    dialog.classList.toggle('sv-compact',compact)
    dialog.replaceChildren()
    const body=el(dialog,'div','','sv-body')
    const h=el(body,'div','','sv-row')
    h.classList.add('sv-head')
    el(h,'h2',title).id='sv-title'
    btn(h,'×',()=>dialog.close()).setAttribute('aria-label','Close')
    dialog.append(stack)
    if(!dialog.open)dialog.showModal()
    dialog.scrollTop=0
    return body
  }
  const save=()=>{try{localStorage.setItem(key,JSON.stringify(state))}catch{toast('Settings could not be saved.')}}
  const plans=()=>{try{return readPlans(localStorage)}catch{toast('Saved plans unavailable.');return []}}
  const day=(offset=0)=>new Date(Date.now()+19800000+offset*86400000).toISOString().slice(0,10)
  function streak(){
    let i=0
    while(state.days[day(-i)])i++
    return i
  }
  function paint(){
    const root=document.documentElement
    root.dataset.theme=state.theme
    root.dataset.motion=state.reduce?'reduce':'full'
    const light=state.theme==='light'
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content',light?'#EAEEF9':'#0E1446')
    if($('theme')){
      $('theme').title='Switch to '+(light?'dark':'light')+' theme'
      $('theme').setAttribute('aria-label',$('theme').title)
      $('theme').querySelector('svg path')?.setAttribute('d',light
        ?'M20 15a9 9 0 0 1-11-11 9 9 0 1 0 11 11Z'
        :'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0')
    }
    const avatar=$('avatar')
    if(!avatar)return
    avatar.replaceChildren()
    const initials=(state.name||account?.login||'').trim().split(/\s+/).slice(0,2).map(s=>Array.from(s)[0]).join('').toUpperCase()||'S'
    el(avatar,'span',initials,'sv-avatar').dataset.accent=state.accent
    avatar.setAttribute('aria-label','Profile and settings')
  }
  if(!state.trailTheme){
    state.trailTheme=true
    state.theme='light';state.reduce=false
    state.accent=state.accent==='Cyan'?'Sage':state.accent==='Saffron'?'Peach':'Paper'
    save()
  }
  paint()
  const theme=()=>{state.theme=state.theme==='dark'?'light':'dark';paint();save()}
  function activity(type,n=1){
    if(!['task','minute','notice'].includes(type)||!(n>0))return
    const d=state.days[day()]??={task:0,minute:0,notice:0}
    d[type]+=n
    save();paint()
  }
  const language=value=>{
    $('language').value=value
    $('language').dispatchEvent(new Event('change'))
  }

  function identity(parent){
    if(!account?.enabled)return
    const label=account.login?'Signed in as @'+account.login:'Guest · No sign-in required'
    el(parent,'strong',label)
    el(parent,'p','GitHub confirms your username only. Plans and sessions stay in this browser, even after sign-out.')
    if(account.login){
      btn(parent,'Sign out',async()=>{
        try{
          const response=await fetch('/auth/logout',{method:'POST',headers:{'X-Folio':'1'}})
          if(!response.ok)throw Error()
          account.login=null
          parent.replaceChildren()
          identity(parent);paint()
          toast('Signed out. Local history remains on this device.')
        }catch{toast('Sign-out failed. Please retry.')}
      })
    }else{
      const a=el(parent,'a','Sign in with GitHub ↗')
      a.href='/auth/github'
      a.style.cssText='display:inline-block;padding:12px 16px;border-radius:12px;background:var(--ink);color:var(--bg)'
    }
  }
  if(location.hostname==='suvadu-kuralcraft.onrender.com'){
    fetch('/auth/me').then(r=>r.json()).then(data=>{
      account=data;paint()
      const container=$('accountPanel')
      if(container)identity(container)
    }).catch(()=>{})
  }
  function profile(){
    const body=panel('Profile & settings')
    if(hostedAlerts)btn(body,'Account & reminders',()=>accountPanel())
    const accountPanel=el(body,'section')
    accountPanel.id='accountPanel';identity(accountPanel)
    el(body,'p','Stored locally in your browser · '+($('mode')?.textContent||'Private mode'))
    const stats=el(body,'div','','sv-grid')
    const total=k=>Object.values(state.days).reduce((n,d)=>n+d[k],0)
    const xp=10*total('task')+total('minute')+5*total('notice')
    for(const [name,value] of [['Action streak',streak()+' days'],['Tasks completed',total('task')],['Focus minutes',total('minute')],['Notices converted',total('notice')]]){
      const card=el(stats,'div','','sv-stat')
      el(card,'strong',value)
      el(card,'small',name)
    }
    el(body,'h3','Level '+(1+Math.floor(xp/100))+' · '+xp+' XP · Last 7 days')
    el(body,'small','Active days show a check. Today is on the right.')
    const week=el(body,'div','','sv-week')
    for(let i=-6;i<=0;i++){
      const d=state.days[day(i)],cell=el(week,'span',new Date(day(i)).toLocaleDateString('en-IN',{weekday:'short'})+(d?' ✓':''))
      cell.title=day(i)+' · '+(d?d.task+' tasks, '+d.minute+' min, '+d.notice+' notices':'No activity')
      if(d)cell.style.background='color-mix(in srgb,var(--accent-primary) '+Math.min(55,20+d.task*5+d.minute+d.notice*5)+'%,var(--bg-input))'
    }
    el(body,'h3','Your details')
    const grid=el(body,'div','','sv-grid')
    function field(label,k,values){
      const row=el(grid,'label',label)
      const input=el(row,values?'select':'input')
      if(values)for(const v of values){
        const [value,text]=Array.isArray(v)?v:[v,v]
        input.add(new Option(text,value))
      }
      else input.maxLength=48
      input.value=k==='language'?$('language').value:state[k]
      input.oninput=()=>{
        if(k==='language')return language(input.value)
        state[k]=typeof state[k]==='number'?Number(input.value):input.value
        paint();save()
      }
    }
    field('Display name','name')
    field('Role','role',['Student','Developer','Founder','Working Pro'])
    field('College or organisation','org')
    field('Avatar colour','accent',['Paper','Sage','Peach'])
    field('Default language','language',Array.from($('language').options,o=>[o.value,o.text]))
    field('Theme','theme',[['light','Day'],['dark','Night']])
    field('Bulbul voice','speaker',[['shubh','Shubh'],['kavitha','Kavitha']])
    field('Playback speed','speed',[[.8,'0.8×'],[1,'1×'],[1.25,'1.25×']])
    field('Reminder lead time','lead',[[1440,'1 day'],[120,'2 hours'],[30,'30 minutes']])
    const label=el(grid,'label','Reduce motion ')
    const box=el(label,'input')
    box.type='checkbox';box.checked=state.reduce
    box.onchange=()=>{state.reduce=box.checked;paint();save()}
    const controls=el(body,'div','','sv-row')
    btn(controls,'History',history)
    btn(controls,'Keyboard shortcuts',shortcuts)
    if(window.canInstall)btn(controls,'Install app',()=>window.dispatchEvent(new Event('installapp')))
    btn(controls,'Export my data (.json)',()=>{
      const a=document.createElement('a')
      a.href=URL.createObjectURL(new Blob([JSON.stringify({profile:state,language:$('language').value,finish:JSON.parse(localStorage.getItem('suvadu.finish.v1')||'null'),plans:plans(),recent,chats:JSON.parse(localStorage.getItem('suvadu.work.v1')||'[]')},null,2)],{type:'application/json'}))
      a.download='suvadu-data.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
    })
    btn(controls,'Clear history',()=>{
      if(!confirm('Remove all saved plans, work chats, drafts and recent history? This also clears upcoming reminders.'))return
      try{localStorage.removeItem('suvadu.saved-plans.v1');localStorage.removeItem('suvadu.park.v1');localStorage.removeItem('suvadu.work.v1');window.dispatchEvent(new Event('workclear'));recent.length=0;reset();dialog.close();toast('History cleared.')}
      catch{toast('Unable to clear history.')}
    })
  }
  const launch=fn=>()=>{dialog.close();fn()}
  function empty(root,text){
    const block=el(root,'div','','sv-empty')
    block.innerHTML='<svg width="72" height="58" viewBox="0 0 72 58" fill="none" stroke="currentColor" stroke-width="1.75"><rect x="12" y="8" width="44" height="42" rx="8"/><path d="M12 21h44M24 3v10M44 3v10M24 34l6 6 12-13M60 30h10m-5-5v10"/></svg>'
    el(block,'p',text)
    btn(block,'Try a sample',launch(()=>{reset();$('samples').querySelector('button')?.click()}))
  }
  function search(body,placeholder){
    const input=el(body,'input')
    input.type='search';input.placeholder=placeholder;input.setAttribute('aria-label',placeholder)
    input.focus()
    return input
  }
  function confirmRemoval(kit){
    const confirm=el(document.body,'dialog','','removePlanDialog')
    confirm.setAttribute('aria-labelledby','removalTitle')
    confirm.setAttribute('aria-describedby','removalText')
    const head=el(confirm,'div')
    el(head,'h2',kit.id?'Remove saved plan?':'Remove plan?').id='removalTitle'
    btn(head,'×',()=>confirm.close()).setAttribute('aria-label','Close')
    const description=el(confirm,'p')
    description.id='removalText'
    el(description,'strong','“'+kit.title+'”')
    description.append(kit.id?'will be permanently removed from this device.':'will be removed from this session.')
    const actions=el(confirm,'div')
    const cancel=btn(actions,'Cancel',()=>confirm.close())
    const refresh=()=>{
      window.dispatchEvent(new Event('storage'))
      if(!$('historyView').hidden)$('historyView').querySelector('input')?.dispatchEvent(new Event('input'))
      if(!$('deadlineDesk').hidden)$('deadlines').click()
    }
    btn(actions,'Remove plan',()=>{
      const id=kit.id,current=getCurrent?.()
      try{if(id)removePlan(localStorage,id)}catch{confirm.close();return toast('Unable to remove this plan.')}
      for(let i=recent.length-1;i>=0;i--)if(recent[i]===kit||(id&&recent[i].id===id))recent.splice(i,1)
      const active=id&&current?.id===id
      if(active){
        delete current.id
        $('keepPlan').textContent='Save on this device'
        $('savedStatus').textContent='This plan is no longer saved.'
      }
      confirm.close();refresh()
      toast('Plan removed',()=>{
        try{
          if(id){
            if(plans().some(p=>p.id===id))return toast('Plan already restored.')
            savePlan(localStorage,{...kit,id})
            if(active&&current===getCurrent()&&!current.id){
              current.id=id
              $('savedStatus').textContent='Plan restored.'
            }
          }else recent.unshift(kit)
          refresh()
        }catch{toast('Could not restore the plan.')}
      })
    },'removePlanButton')
    confirm.onclose=()=>confirm.remove()
    confirm.showModal()
    cancel.focus()
  }
  function history(){
    if(dialog.open)dialog.close()
    for(const id of ['home','results','deadlineDesk'])$(id).hidden=true
    const body=$('historyView')
    body.replaceChildren()
    body.hidden=false
    el(body,'h2','History')
    window.scrollTo(0,0)
    const input=search(body,'Search saved plans and this session')
    const list=el(body,'div')
    function draw(){
      list.replaceChildren()
      const saved=plans()
      const all=[...saved,...recent.filter(k=>!saved.some(s=>s.id===k.id))]
      const rows=all.filter(k=>[k.title,k.prompt,k.source].join(' ').toLowerCase().includes(input.value.trim().toLowerCase())).sort((a,b)=>Number(!!b.pinned)-Number(!!a.pinned))
      if(!rows.length)return empty(list,all.length?'No matches.':'Save your first notice or open a sample.')
      for(const kit of rows){
        const row=el(list,'div','','sv-row sv-plan')
        if(kit.id)row.dataset.planId=kit.id
        const title=btn(row,kit.title,launch(()=>open(kit)))
        el(title,'small',kit.id?'Saved on device':'This session')
        const pin=btn(row,kit.pinned?'★':'☆',()=>{
          try{const next=savePlan(localStorage,{...kit,pinned:!kit.pinned});Object.assign(kit,next);for(const k of recent)if(k.id===next.id)k.pinned=next.pinned;draw()}
          catch{toast('Could not save the pin.')}
        })
        pin.setAttribute('aria-label',(kit.pinned?'Unpin ':'Pin and save ')+kit.title)
        btn(row,'Delete',()=>confirmRemoval(kit))
      }
    }
    input.oninput=draw;draw()
  }
  function shortcuts(){
    const body=panel('Quick actions',true)
    const input=search(body,'Search commands, languages or saved plans')
    el(body,'p','⌘ / Ctrl + K opens this menu. ⌘ / Ctrl + Enter creates a plan.')
    const list=el(body,'div','','sv-commands')
    const actions=[['Workspace',reset],['Deadlines',()=>$('deadlines').click()],['History',history],['Focus timer',focus],['Sarvam Engine',engine],['Toggle theme',theme],['Profile & settings',profile],
      ...plans().map(k=>['Open · '+k.title,()=>open(k)]),
      ...Array.from($('language').options,o=>['Language · '+o.value+' '+o.text,()=>language(o.value)])]
    function draw(){
      list.replaceChildren()
      for(const [name,fn] of actions)if(name.toLowerCase().includes(input.value.trim().toLowerCase()))btn(list,name,launch(fn))
      if(!list.childElementCount)el(list,'p','No matching actions.')
    }
    input.oninput=draw;draw()
    input.onkeydown=e=>{
      if(e.key==='Enter')list.firstElementChild?.click()
      if(e.key==='ArrowDown')list.firstElementChild?.focus()
    }
    list.onkeydown=e=>{
      if(!['ArrowDown','ArrowUp'].includes(e.key))return
      e.preventDefault()
      if(e.key==='ArrowDown')e.target.nextElementSibling?.focus()
      else (e.target.previousElementSibling||input).focus()
    }
  }
  document.addEventListener('keydown',e=>{
    if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();shortcuts()}
  })
  let ticker
  function deadlines(){
    clearInterval(ticker)
    const root=$('upcoming')
    const items=plans().flatMap(plan=>plan.events.flatMap((event,i)=>plan.include[i]?[{plan,event,i}]:[])).sort((a,b)=>a.event.date.localeCompare(b.event.date))
    root.replaceChildren()
    if(!items.length)return empty(root,'Save a plan with a date to start your timeline.')
    const labels=['Overdue','Today','This Week','Later']
    const filters=el(root,'div','','sv-row sv-filters')
    const timeline=el(root,'div','','due-trail')
    let filter='All',today=day()
    function tick(){
      if($('deadlineDesk').hidden)return clearInterval(ticker)
      if(day()!==today)return $('deadlines').click()
      for(const node of timeline.querySelectorAll('time')){
        const diff=Date.parse(node.dateTime+'T00:00:00+05:30')+86400000-Date.now()
        const mins=Math.ceil(Math.abs(diff)/60000)
        node.textContent=node.dateTime+' · '+(mins>=1440?Math.floor(mins/1440)+'d ':'')+Math.floor(mins%1440/60)+'h '+mins%60+'m '+(diff>0?'left':'overdue')
      }
    }
    function draw(){
      timeline.replaceChildren()
      for(const b of filters.children)b.setAttribute('aria-pressed',String(b.textContent===filter))
      const groups=new Map()
      for(const {event,plan,i} of items){
        const d=(Date.parse(event.date)-Date.parse(today))/86400000
        const group=labels[d<0?0:d===0?1:d<=6-(new Date(today).getUTCDay()+6)%7?2:3]
        if(filter!=='All'&&filter!==group)continue
        if(!groups.has(group)){el(timeline,'h4',group);groups.set(group,true)}
        const row=el(timeline,'div','','sv-event')
        row.dataset.urgent=String(d<=0)
        const time=el(row,'time')
        time.dateTime=event.date
        if(items.some(x=>x.event.date===event.date&&x.plan.id!==plan.id))el(row,'small','Multiple plans due')
        const title=btn(row,event.title,()=>open(plan))
        const next=plan.tasks.find((_,j)=>!plan.done?.[j])
        el(title,'small',next?'Next · '+next:'All tasks complete')
        btn(row,'Mark done',()=>{
          function update(value){
            try{
              const fresh=plans().find(k=>k.id===plan.id)
              fresh.include[i]=value
              savePlan(localStorage,fresh)
              if(!$('deadlineDesk').hidden)$('deadlines').click()
              return true
            }catch{toast('Unable to update the reminder.')}
          }
          if(update(false))toast('Reminder removed from upcoming dates.',()=>update(true))
        })
      }
      if(!timeline.childElementCount)el(timeline,'p','No reminders in this group.')
      tick()
    }
    for(const label of ['All',...labels])btn(filters,label,()=>{filter=label;draw()})
    draw()
    el(root,'small','Countdown to the end of each day in India. Check the notice for exact times.')
    ticker=setInterval(tick,30000)
  }
  return {settings,activity,toast,profile,history,shortcuts,theme,deadlines,confirmRemoval}
}
