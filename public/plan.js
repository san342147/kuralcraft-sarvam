// An exact quote can still be paired with the wrong date by the model.
const months=new Map()
for(const locale of ['en','ta','hi']){
  const format=new Intl.DateTimeFormat(locale,{month:'long',timeZone:'UTC'})
  for(let i=0;i<12;i++)months.set(format.format(Date.UTC(2027,i,1)).toLowerCase(),String(i+1).padStart(2,'0'))
}
function consistentDate({date,quote}){
  const dates=Array.from(quote.matchAll(/\b\d{4}-\d{2}-\d{2}\b/g),m=>m[0])
  for(const [,day,name,year] of quote.matchAll(/\b(\d{1,2})\s+([\p{L}\p{M}]+)\s+(\d{4})\b/gu)){
    const month=months.get(name.toLowerCase())
    if(month)dates.push(year+'-'+month+'-'+day.padStart(2,'0'))
  }
  return !dates.length||dates.includes(date)
}
export function validate(data,input){
  const required=v=>{if(typeof v!=='string'||!v.trim())throw Error('Missing text');return v.trim()}
  const tasks=data.tasks.map(required).slice(0,7)
  if(!tasks.length)throw Error('Missing tasks')
  const events=data.events.filter(e=>/^\d{4}-\d\d-\d\d$/.test(e?.date)&&
    !isNaN(Date.parse(e.date))&&new Date(e.date).toISOString().startsWith(e.date)&&
    typeof e.quote==='string'&&e.quote.trim()&&input.includes(e.quote)&&consistentDate(e)&&typeof e.title==='string'&&e.title.trim())
  return {title:required(data.title),tasks,events,subject:required(data.subject),draft:required(data.draft)}
}
export function calendar(events){
  const escape=s=>s.replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/[,;]/g,'\\$&').replace(/\r/g,'')
  const fmt=d=>d.toISOString().slice(0,10).replaceAll('-','')
  const stamp=new Date().toISOString().replace(/[-:]/g,'').split('.')[0]+'Z'
  const rows=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//KuralCraft//Suvadu//EN']
  for(const e of events)rows.push('BEGIN:VEVENT','UID:'+crypto.randomUUID()+'@suvadu.local','DTSTAMP:'+stamp,
    'DTSTART;VALUE=DATE:'+e.date.replaceAll('-',''),'DTEND;VALUE=DATE:'+fmt(new Date(Date.parse(e.date)+86400000)),
    'SUMMARY:'+escape(e.title),'DESCRIPTION:'+escape(e.quote),'END:VEVENT')
  const enc=new TextEncoder()
  return [...rows,'END:VCALENDAR',''].map(row=>{
    let line='',out=''
    for(const c of row){
      if(enc.encode(line+c).length>75){out+=line+'\r\n';line=' '}
      line+=c
    }
    return out+line
  }).join('\r\n')
}
export function localPlan(source,language){
  const [title,reply]={
    English:['My notice','Hello,\n\nThank you for the notice. Could you confirm whether any extra documents are required?'],
    Tamil:['எனது அறிவிப்பு','வணக்கம்,\n\nஅறிவிப்புக்கு நன்றி. கூடுதல் ஆவணங்கள் ஏதேனும் தேவையா?'],
    Hindi:['मेरी सूचना','नमस्ते,\n\nसूचना के लिए धन्यवाद। क्या किसी अतिरिक्त दस्तावेज़ की आवश्यकता है?']
  }[language]
  const tasks=source.split(/[\n।]+|(?<=[.!?])\s+/u).map(x=>x.trim()).filter(Boolean)
  if(!tasks.length||tasks.length>7||source.length>2000)throw Error('Paste 1–7 short instructions, up to 2,000 characters.')
  const events=[]
  for(const quote of tasks){
    for(const [raw,day,name,year] of quote.matchAll(/\b(?:\d{4}-\d{2}-\d{2}|(\d{1,2})\s+([\p{L}\p{M}]+)\s+(\d{4}))\b/gu)){
      const date=day?year+'-'+months.get(name.toLowerCase())+'-'+day.padStart(2,'0'):raw
      events.push({date,quote,title:quote.slice(0,100)})
    }
  }
  return {...validate({title,tasks,events,subject:title,draft:reply},source),source,prompt:'',local:true}
}
