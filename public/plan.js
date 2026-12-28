export const regional={
  Telugu:['te','తెలుగు','నా నోటీసు','నమస్కారం, సమాచారానికి ధన్యవాదాలు. అదనపు పత్రాలు అవసరమా?','28 డిసెంబర్ 2026 లోపు నివేదిక సమర్పించండి.'],
  Kannada:['kn','ಕನ್ನಡ','ನನ್ನ ಸೂಚನೆ','ನಮಸ್ಕಾರ, ಮಾಹಿತಿಗೆ ಧನ್ಯವಾದಗಳು. ಹೆಚ್ಚುವರಿ ದಾಖಲೆಗಳು ಬೇಕೇ?','28 ಡಿಸೆಂಬರ್ 2026 ರೊಳಗೆ ವರದಿ ಸಲ್ಲಿಸಿ.'],
  Malayalam:['ml','മലയാളം','എന്റെ അറിയിപ്പ്','നമസ്കാരം, അറിയിപ്പിന് നന്ദി. കൂടുതൽ രേഖകൾ ആവശ്യമുണ്ടോ?','28 ഡിസംബർ 2026 ന് മുമ്പ് റിപ്പോർട്ട് സമർപ്പിക്കുക.'],
  Bengali:['bn','বাংলা','আমার বিজ্ঞপ্তি','নমস্কার, বিজ্ঞপ্তির জন্য ধন্যবাদ। অতিরিক্ত কোনো নথি লাগবে কি?','২৮ ডিসেম্বর ২০২৬ তারিখের মধ্যে প্রতিবেদন জমা দিন।'],
  Marathi:['mr','मराठी','माझी सूचना','नमस्कार, सूचनेबद्दल धन्यवाद. आणखी काही कागदपत्रे आवश्यक आहेत का?','२८ डिसेंबर २०२६ पर्यंत अहवाल जमा करा.'],
  Gujarati:['gu','ગુજરાતી','મારી સૂચના','નમસ્તે, સૂચના બદલ આભાર. શું વધારાના દસ્તાવેજો જરૂરી છે?','૨૮ ડિસેમ્બર ૨૦૨૬ સુધીમાં અહેવાલ સોંપો.'],
  Punjabi:['pa','ਪੰਜਾਬੀ','ਮੇਰੀ ਸੂਚਨਾ','ਸਤ ਸ੍ਰੀ ਅਕਾਲ, ਸੂਚਨਾ ਲਈ ਧੰਨਵਾਦ। ਕੀ ਹੋਰ ਦਸਤਾਵੇਜ਼ਾਂ ਦੀ ਲੋੜ ਹੈ?','੨੮ ਦਸੰਬਰ ੨੦੨੬ ਤੱਕ ਰਿਪੋਰਟ ਜਮ੍ਹਾਂ ਕਰੋ।'],
  Odia:['or','ଓଡ଼ିଆ','ମୋର ସୂଚନା','ନମସ୍କାର, ସୂଚନା ପାଇଁ ଧନ୍ୟବାଦ। ଆଉ କିଛି ଦଲିଲ ଦରକାର କି?','୨୮ ଡିସେମ୍ବର ୨୦୨୬ ସୁଦ୍ଧା ରିପୋର୍ଟ ଦାଖଲ କରନ୍ତୁ।']
}
const asciiDigits=s=>s.replace(/[०-९০-৯੦-੯૦-૯୦-୯௦-௯౦-౯೦-೯൦-൯]/gu,d=>String((d.charCodeAt(0)-0x966)%128))
// Mayura and Bulbul use od-IN. Intl uses or for Odia.
const targets=new Map([['English','en-IN'],['Hindi','hi-IN'],['Tamil','ta-IN'],
  ...Object.entries(regional).map(([name,[code]])=>[name,(code==='or'?'od':code)+'-IN'])])
export const languageCode=name=>targets.get(name)
// An exact quote can still be paired with the wrong date by the model.
const months=new Map()
for(const locale of ['en','ta','hi',...Object.values(regional).map(v=>v[0])]){
  const format=new Intl.DateTimeFormat(locale,{month:'long',timeZone:'UTC'})
  for(let i=0;i<12;i++)months.set(format.format(Date.UTC(2027,i,1)).toLowerCase(),String(i+1).padStart(2,'0'))
}
const weekdayLabels=Array.from({length:7},(_,i)=>['ta','hi',...Object.values(regional).map(r=>r[0])].map(locale=>
  new Intl.DateTimeFormat(locale,{weekday:'long',timeZone:'UTC'}).format(Date.UTC(2026,11,27+i)).normalize('NFC')))
export function weekdayConflict({date,quote}){
  const days=['sunday','monday','tuesday','wednesday','thursday','friday','saturday']
  const names=String(quote).toLowerCase().match(/\b(?:mon|tues|wednes|thurs|fri|satur|sun)day\b/g)||[]
  const text=String(quote).normalize('NFC')
  const matches=days.map((name,i)=>names.includes(name)||weekdayLabels[i].some(label=>text.includes(label)))
  return matches.some(Boolean)&&!matches[new Date(date).getUTCDay()]
}
function consistentDate({date,quote}){
  const dates=Array.from(asciiDigits(quote).matchAll(/\b\d{4}-\d{2}-\d{2}\b/g),m=>m[0])
  for(const [,day,name,year] of asciiDigits(quote).matchAll(/\b(\d{1,2})\s+([\p{L}\p{M}]+)\s+(\d{4})\b/gu)){
    const month=months.get(name.toLowerCase())
    if(month)dates.push(year+'-'+month+'-'+day.padStart(2,'0'))
  }
  return !dates.length||dates.includes(date)
}
export function validate(data,input){
  const safe=v=>/\b(?:23:59|11:59\s*p\.?m|midnight)/i.test(input)?v:v.replace(/(?:\s+(?:at|by|before))?\s*\b(?:23:59|11:59\s*p\.?m\.?|midnight)(?:\s*IST)?/gi,'').trim()
  const required=v=>{if(typeof v!=='string'||!v.trim())throw Error('Missing text');return safe(v)||v.trim()}
  const tasks=data.tasks.map(required).slice(0,7)
  if(!tasks.length)throw Error('Missing tasks')
  const events=data.events.filter(e=>/^\d{4}-\d\d-\d\d$/.test(e?.date)&&
    !isNaN(Date.parse(e.date))&&new Date(e.date).toISOString().startsWith(e.date)&&
    typeof e.quote==='string'&&e.quote.trim()&&input.includes(e.quote)&&consistentDate(e)&&!weekdayConflict(e)&&typeof e.title==='string'&&e.title.trim()).map(e=>({...e,title:safe(e.title)||e.date}))
  return {title:required(data.title),tasks,events,subject:required(data.subject),draft:required(data.draft)}
}
export function calendar(events,lead){
  const escape=s=>s.replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/[,;]/g,'\\$&').replace(/\r/g,'')
  const fmt=d=>d.toISOString().slice(0,10).replaceAll('-','')
  const stamp=new Date().toISOString().replace(/[-:]/g,'').split('.')[0]+'Z'
  const rows=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//KuralCraft//Suvadu//EN']
  for(const e of events)rows.push('BEGIN:VEVENT','UID:'+crypto.randomUUID()+'@suvadu.local','DTSTAMP:'+stamp,
    'DTSTART;VALUE=DATE:'+e.date.replaceAll('-',''),'DTEND;VALUE=DATE:'+fmt(new Date(Date.parse(e.date)+86400000)),
    'SUMMARY:'+escape(e.title),'DESCRIPTION:'+escape(e.quote),...([1440,120,30].includes(lead)?['BEGIN:VALARM','TRIGGER:-PT'+lead+'M','ACTION:DISPLAY','DESCRIPTION:'+escape(e.title),'END:VALARM']:[]),'END:VEVENT')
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
  if(language==='English' && source.length<=2000 && /\bexams?\b/i.test(source) && /schedule|plan|study|revise/i.test(source)){
    const dates=source.match(/\b(?:\d{4}-\d{2}-\d{2}|(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+\d{1,2},?\s+\d{4}|\d{1,2}\s+[a-z]+\s+\d{4})\b/gi)||[]
    const ms=dates.length===1?Date.parse(dates[0]+' 00:00 UTC'):NaN
    const events=Number.isFinite(ms)?[{date:new Date(ms).toISOString().slice(0,10),quote:dates[0],title:'Exam'}]:[]
    const tasks=['2 min - List the topics you need to review','25 min - Practise the hardest topic without notes','15 min - Check mistakes against your notes','25 min - Answer a timed practice paper','10 min - Review missed questions and pack your ID']
    if(!events.length)tasks.unshift('Confirm your exam date and time')
    return {...validate({title:'Exam revision schedule',tasks,events,subject:'Exam details',draft:'Could you confirm the syllabus, exam time and venue?'},source),source,prompt:'',local:true,study:true}
  }
  const [title,reply]=regional[language]?.slice(2,4)??{
    English:['My notice','Hello,\n\nThank you for the notice. Could you confirm whether any extra documents are required?'],
    Tamil:['எனது அறிவிப்பு','வணக்கம்,\n\nஅறிவிப்புக்கு நன்றி. கூடுதல் ஆவணங்கள் ஏதேனும் தேவையா?'],
    Hindi:['मेरी सूचना','नमस्ते,\n\nसूचना के लिए धन्यवाद। क्या किसी अतिरिक्त दस्तावेज़ की आवश्यकता है?']
  }[language]
  const tasks=source.split(/[\n।]+|(?<=[.!?])\s+/u).map(x=>x.trim()).filter(Boolean)
  if(!tasks.length||tasks.length>7||source.length>2000)throw Error('Paste 1–7 short instructions, up to 2,000 characters.')
  const events=[]
  for(const quote of tasks){
    for(const [raw,day,name,year] of asciiDigits(quote).matchAll(/\b(?:\d{4}-\d{2}-\d{2}|(\d{1,2})\s+([\p{L}\p{M}]+)\s+(\d{4}))\b/gu)){
      const date=day?year+'-'+months.get(name.toLowerCase())+'-'+day.padStart(2,'0'):raw
      events.push({date,quote,title:quote.slice(0,100)})
    }
  }
  return {...validate({title,tasks,events,subject:title,draft:reply},source),source,prompt:'',local:true}
}
