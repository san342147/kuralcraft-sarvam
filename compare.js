import {validate} from './public/plan.js'
const notices=[
 ['Submit the lab report by 28 December 2026. Bring your ID on 30 December 2026.',['2026-12-28','2026-12-30']],
 ['Confirm your attendance by 4 January 2027.',['2027-01-04']],
 ['Collect your card at reception. No date has been set.',[]],
 ['The deadline is 31 December 2026. Submit the application to the office.',['2026-12-31']],
 ['Print the form on 2 January 2027. Deliver it on 5 January 2027.',['2027-01-02','2027-01-05']]
]
const cache=new Map()
export function compare(id,instructions){
 if(!Number.isInteger(id)||id<0||id>9)throw Error('Choose a fixed comparison.')
 if(!cache.has(id))cache.set(id,run(id,instructions))
 return cache.get(id)
}
async function run(id,instructions){
 const model=id%2?'sarvam-105b':'sarvam-105b-conversations'
 const [prompt,expected]=notices[Math.floor(id/2)],start=performance.now()
 const info={model,prompt,expected}
 try{
 const r=await fetch('https://api.sarvam.ai/v2/chat/completions',{method:'POST',redirect:'error',headers:{'api-subscription-key':process.env.SARVAM_API_KEY,'Content-Type':'application/json'},signal:AbortSignal.timeout(30000),body:JSON.stringify({model,messages:[{role:'system',content:instructions},{role:'user',content:JSON.stringify({prompt,source:''})}],max_tokens:2200})})
 if(!r.ok)throw Error('HTTP '+r.status)
 const raw=(await r.json()).choices[0].message.content
 const kit=validate(JSON.parse(raw.slice(raw.indexOf('{'),raw.lastIndexOf('}')+1)),'\n'+prompt)
 const dates=kit.events.map(e=>e.date).sort()
 return {...info,tasks:kit.tasks,dates,correct:JSON.stringify(dates)===JSON.stringify(expected),ms:Math.round(performance.now()-start)}
 }catch(e){return {...info,correct:false,ms:Math.round(performance.now()-start),error:e.message.startsWith('HTTP ')?e.message:'Timeout or invalid plan'}}
}
