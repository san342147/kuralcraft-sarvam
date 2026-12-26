import {languageCode} from './public/plan.js'

// POST /v2/dictate accepts a single clip of up to 30 seconds.
export async function dictate(body,type,spoken,call){
  const formats=new Map([['audio/mp4','mp4'],['audio/webm','webm'],['audio/ogg','ogg'],['audio/wav','wav'],['audio/mpeg','mp3']])
  const ext=formats.get(type)
  if(!ext||!body.length)throw Error('Record a short voice note in a supported browser.')
  const form=new FormData()
  form.append('file',new Blob([body],{type}),'notice.'+ext)
  form.append('language_code',languageCode(spoken)||'auto')
  form.append('mode','codemix')
  form.append('style',JSON.stringify({preset:'clean'}))
  const result=await call('v2/dictate',form)
  const transcript=result.transcript?.trim()
  const text=result.degraded?transcript:result.text?.trim()
  if(!text)throw Error('Dictate detected no speech. Try a clearer recording.')
  return {text,transcript,degraded:Boolean(result.degraded)}
}
