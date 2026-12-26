import {regional} from './public/plan.js'
import {setTimeout as wait} from 'node:timers/promises'
if(process.argv[2]!=='--live')throw Error('Use --live to make two billable calls per language.')
const origin='http://127.0.0.1:4318'
async function send(path,body,type,spoken=''){
 const res=await fetch(origin+'/'+path,{method:'POST',headers:{origin,'x-folio':'1','content-type':type,'x-spoken':spoken},body,redirect:'error',signal:AbortSignal.timeout(50000)})
 if(!res.ok)throw Error(path+' HTTP '+res.status)
 return res.json()
}
const samples={Tamil:'நாளை அறிக்கையைச் சமர்ப்பிக்கவும்.',Hindi:'कल अपनी रिपोर्ट जमा करें।',...Object.fromEntries(Object.entries(regional).map(([k,v])=>[k,v[4]]))}
let count=0
for(const [language,text] of Object.entries(samples)){
 if(count===5)await wait(61000)
 try{
 const {audio}=await send('listen',JSON.stringify({language,text}),'application/json')
 const wav=Buffer.from(audio,'base64')
 if(wav.toString('ascii',0,4)!=='RIFF')throw Error('Invalid audio')
 const transcript=await send('speech',wav,'audio/wav',language)
 console.log(language,transcript.text)
 }catch(e){console.error(language,e.message);process.exitCode=1;if(e.message.includes('fetch failed'))break}
 count++
}
