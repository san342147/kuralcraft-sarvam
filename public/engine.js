const services=[
 ['document','Document AI','Document parse API','Read a scanned circular or PDF','clip'],
 ['speech','Saaras','saaras:v4','Transcribe a spoken instruction','mic'],
 ['plan','Sarvam 105B','sarvam-105b-conversations','Plan tasks and draft replies','spark'],
 ['triage','Prism','sarvam-prism','Check deadlines and interpret voice commands','zap'],
 ['search','Token Factory','embeddinggemma-2','Rank original lines by meaning','layers'],
 ['translate','Mayura','mayura:v1','Translate into your chosen language','lang'],
 ['listen','Bulbul','bulbul:v3','Read text aloud','speaker'],
 ['dictate','Dictate','Dictate clip API','Clean spoken corrections before planning','dictate']
]
const companions=[
 ['Voice Agents','mic','Ask a focus coach for a first step and add its suggestion to your plan.','samvaad/build/my-agents'],
 ['Content Studio','speaker','Turn a checklist into narration and play the downloaded audio here.','creator-studio/text-to-speech'],
 ['Cowork','layers','Request a schedule and add the steps you choose to your checklist.','indus']
]
export function setupEngine({$,icon,live}){
  const stats=new Map()
  const strip=$('services')
  strip.replaceChildren()
  for(const [path,name,model,role,symbol] of services){
    const chip=document.createElement('button')
    chip.type='button'
    chip.title=role
    chip.innerHTML='<b>'+String(stats.size+1).padStart(2,'0')+'</b>'+icon(symbol)+'<span>'+name+'</span><small></small>'
    chip.onclick=()=>open(path)
    strip.append(chip)
    stats.set(path,{chip,count:0,name,model,role,symbol})
  }
  function handoffs(container,selected,details){
    const label=document.createElement('h3')
    label.textContent='More ways to use a plan'
    const tip=document.createElement('p')
    tip.textContent='Open a plan and expand Narrate, schedule or coach. Use Bulbul and 105B directly or continue in Indus.'
    const group=document.createElement('div')
    group.className='engineGrid'
    container.append(label,tip,group)
    companions.forEach(([name,symbol,description,path])=>{
      const card=document.createElement('div')
      card.innerHTML='<b>'+icon(symbol)+name+'</b><p>'+description+'</p>'
      if(selected===name)card.className='inspected'
      const action=document.createElement(details?'a':'button')
      if(details){
        action.href='https://indus.sarvam.ai/'+path
        action.target='_blank'
        action.rel='noopener noreferrer'
        action.textContent='Open '+name+' ↗'
      }else{
        action.type='button'
        action.textContent='How to use '+name
        action.onclick=()=>open(name)
      }
      action.style.cssText='color:inherit;min-height:44px;display:flex;align-items:center;align-self:end'
      card.append(action)
      group.append(card)
    })
  }
  const extras=document.createElement('section')
  extras.className='indusTools'
  extras.style.marginBlock='24px'
  strip.after(extras)
  handoffs(extras,null,false)
  function draw(item){
    const {chip,status,count,ms,stat}=item
    chip.dataset.state=status||'idle'
    chip.querySelector('small').textContent=count?ms+' ms':''
    if(stat?.isConnected){
      stat.dataset.state=chip.dataset.state
      stat.textContent=count?({pending:'Running',ok:'Passed',error:'Failed'})[status]+' / '+count+' request'+(count===1?'':'s')+' in '+ms+' ms':'Not used yet'
      if(status==='error')stat.textContent='Failed: '+item.error
      if(status==='pending')stat.textContent='Running'
    }
  }
  function open(selected){
    $('heading').textContent='Sarvam Engine'
    const box=$('content')
    box.textContent=live()?'8 live server APIs + 3 guided Indus workflows. Times include the round trip from your browser.':'Demo Preview · Examples and text planning run locally. Start Connect.cmd for live requests.'
    if(!live()){
      const a=document.createElement('a')
      a.href='https://github.com/san342147/kuralcraft-sarvam#live-mode'
      a.textContent='Set up connected mode ↗'
      a.target='_blank';a.rel='noopener'
      box.append(document.createElement('br'),a)
    }
    const grid=document.createElement('div')
    grid.className='engineGrid'
    box.append(grid)
    for(const [path,item] of stats){
      const el=document.createElement('div')
      el.innerHTML='<b>'+icon(item.symbol)+item.name+'</b><code>'+item.model+'</code><p>'+item.role+'</p><small></small>'
      if(path===selected)el.className='inspected'
      grid.append(el)
      item.stat=el.querySelector('small')
      draw(item)
    }
    handoffs(box,selected,true)
    $('panel').showModal()
    $('panel').scrollTop=0
    box.querySelector('.inspected')?.scrollIntoView({block:'nearest'})
  }
  const trace=document.createElement('details')
  trace.id='trace'
  $('results').append(trace)
  const traces=new WeakMap()
  let rows=[],pending=[]
  function paintTrace(){
    const title=document.createElement('summary')
    title.textContent='Sarvam activity ('+rows.length+')'
    trace.replaceChildren(title)
    if(!rows.length)trace.append('No requests recorded for this plan in this tab.')
    for(const row of rows){
      const line=document.createElement('p')
      line.textContent=row.name+' / '+row.model+' / '+row.message
      if(row.error&&row.request){
        const b=document.createElement('button')
        b.textContent='Retry check'
        b.title='Repeat this request to test the service without replacing your work'
        b.onclick=async()=>{b.disabled=true;try{await track(row.path,row.request)}catch{}}
        line.append(b)
      }
      trace.append(line)
    }
  }
  function attach(kit){
    traces.set(kit,kit.example?[]:pending)
    pending=[]
  }
  function show(kit){
    if(!traces.has(kit))traces.set(kit,[])
    rows=traces.get(kit)
    paintTrace()
  }
  async function track(path,request){
    if(path==='rescue'){
      const log=rows,entry={name:'Rescue',model:'Prism → 105B',message:'Running'}
      log.push(entry);paintTrace()
      try{const result=await request();entry.message='Done';return result}
      catch(e){entry.message='Unavailable';throw e}
      finally{if(rows===log)paintTrace()}
    }
    if(path==='work')path='plan'
    if(path==='command')path='triage'
    const item=stats.get(path)
    if(!item)return request()
    const log=$('results').hidden?pending:rows
    const entry={name:item.name,model:item.model,path}
    log.push(entry)
    if(log.length>32)log.shift()
    const n=++item.count,start=performance.now()
    function update(status){
      entry.message=status==='pending'?'Running':status==='ok'?'Done in '+Math.round(performance.now()-start)+' ms':'Failed: '+entry.error
      if(log===rows&&status!=='pending')paintTrace()
      if(item.count!==n)return
      item.status=status
      item.ms=Math.round(performance.now()-start)
      draw(item)
    }
    update('pending')
    if(log===rows)paintTrace()
    const id=setInterval(()=>update('pending'),85)
    try{const data=await request();update('ok');return data}
    catch(e){entry.error=item.error=e.message;entry.request=request;update('error');throw e}
    finally{clearInterval(id)}
  }
  return {track,open,attach,show,reset:()=>{pending=[]}}
}
