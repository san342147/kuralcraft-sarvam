export async function chat(messages,max_tokens=600,request=fetch,key=process.env.SARVAM_API_KEY) {
  if (!key?.trim()) throw Error('Missing key. Run Connect.cmd to enter it privately.')
  let response
  try {
    response=await request('https://api.sarvam.ai/v2/chat/completions',{
      method:'POST',redirect:'error',signal:AbortSignal.timeout(30000),
      headers:{'content-type':'application/json','api-subscription-key':key.trim()},
      body:JSON.stringify({model:'sarvam-105b-conversations',messages,max_tokens})
    })
  } catch {throw Error('Cannot reach Sarvam. Check internet access and retry.')}
  if(!response.ok) {
    const advice={401:'Check your Indus key.',403:'Check model access.',402:'Check credits.',429:'Wait and retry or check your quota.'}
    throw Error('Sarvam HTTP '+response.status+'. '+(advice[response.status]||'Check API status and request settings.'))
  }
  const data=await response.json().catch(()=>null)
  const reply=data?.choices?.[0]?.message?.content
  if(typeof reply!=='string'||!reply.trim()) throw Error('No text returned by Sarvam.')
  return reply.trim()
}
