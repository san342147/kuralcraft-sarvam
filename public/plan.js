export function validate(data,input){
  const required=v=>{if(typeof v!=='string'||!v.trim())throw Error('Missing text');return v.trim()}
  const tasks=data.tasks.map(required).slice(0,7)
  if(!tasks.length)throw Error('Missing tasks')
  const events=data.events.filter(e=>/^\d{4}-\d\d-\d\d$/.test(e?.date)&&
    !isNaN(Date.parse(e.date))&&new Date(e.date).toISOString().startsWith(e.date)&&
    typeof e.quote==='string'&&e.quote.trim()&&input.includes(e.quote)&&typeof e.title==='string'&&e.title.trim())
  return {title:required(data.title),tasks,events,subject:required(data.subject),draft:required(data.draft)}
}
export function calendar(events){
  const escape=s=>s.replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/[,;]/g,'\\$&').replace(/\r/g,'')
  const fmt=d=>d.toISOString().slice(0,10).replaceAll('-','')
  const stamp=new Date().toISOString().replace(/[-:]/g,'').split('.')[0]+'Z'
  const rows=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//KuralCraft//Kurithen//EN']
  for(const e of events)rows.push('BEGIN:VEVENT','UID:'+crypto.randomUUID()+'@kurithen.local','DTSTAMP:'+stamp,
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
