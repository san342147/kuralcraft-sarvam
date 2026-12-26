import assert from 'node:assert/strict'
if(process.argv[2]!=='--live')throw Error('Use --live for two billable tests with synthetic text.')
const origin='http://127.0.0.1:4318'
const text='Submit the report tomorrow. Bring your ID card. Lunch is free.'
for(const path of ['search','triage']){
  const result=await fetch(origin+'/'+path,{method:'POST',redirect:'error',signal:AbortSignal.timeout(48000),
    headers:{origin,'x-folio':'1','content-type':'application/json'},
    body:JSON.stringify({text,query:'What identification is needed?'})})
  assert.ok(result.ok,'Check local Sarvam service '+path+' HTTP '+result.status)
  const data=await result.json()
  if(path==='triage'){
    assert.equal(data.timing,'relative')
    assert.equal(data.action,'submit')
  }else assert.equal(data.quotes[0],'Bring your ID card.')
  console.log(path,'PASS',data)
}
