const services=[
 ['document','Document AI','doc-ai/v1','Read a scanned circular or PDF','clip'],
 ['speech','Saaras','saaras:v4','Transcribe a spoken instruction','mic'],
 ['plan','Sarvam 105B','sarvam-105b-conversations','Plan tasks and draft replies','spark'],
 ['triage','Prism','sarvam-prism','Check actions and date ambiguity','zap'],
 ['search','Token Factory','embeddinggemma-2','Rank original lines by meaning','layers'],
 ['translate','Mayura','mayura:v1','Translate into your chosen language','lang'],
 ['listen','Bulbul','bulbul:v3','Read text aloud','speaker'],
 ['dictate','Dictate','v2/dictate','Clean spoken corrections before planning','mic']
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
  function draw(item){
    const {chip,status,count,ms,stat}=item
    chip.dataset.state=status||'idle'
    chip.querySelector('small').textContent=count?ms+' ms':''
    if(stat?.isConnected){
      stat.dataset.state=chip.dataset.state
      stat.textContent=count?({pending:'Running',ok:'Passed',error:'Failed'})[status]+' · '+count+' request'+(count===1?'':'s')+' · '+ms+' ms':live()?'Ready · untested':'Demo · idle'
    }
  }
  function open(selected){
    $('heading').textContent='Sarvam Engine'
    const box=$('content')
    box.textContent=live()?'Live Sarvam · Requests and round-trip time in this tab. Only the tools you use consume credits.':'Demo Preview · Examples and text planning run locally. Start Connect.cmd for live requests.'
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
    $('panel').showModal();grid.querySelector('.inspected')?.scrollIntoView({block:'nearest'})
  }
  async function track(path,request){
    const item=stats.get(path)
    if(!item)return request()
    const n=++item.count,start=performance.now()
    function update(status){
      if(item.count!==n)return
      item.status=status
      item.ms=Math.round(performance.now()-start)
      draw(item)
    }
    update('pending')
    const id=setInterval(()=>update('pending'),85)
    try{const data=await request();update('ok');return data}
    catch(e){update('error');throw e}
    finally{clearInterval(id)}
  }
  return {track,open}
}
