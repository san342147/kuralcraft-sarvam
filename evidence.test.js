import test from 'node:test'
import assert from 'node:assert/strict'
import {evidence} from './evidence.js'
const notice={text:'Doors open tomorrow. Bring your ID. Lunch included.',query:'Identification?'}
test('search restores vector order and returns exact text',async()=>{
  const result=await evidence(notice,async(path,body)=>{
    assert.equal(path,'v2/embeddings')
    assert.equal(JSON.parse(body).input.length,4)
    return {data:[[1,0],[0,1],[8,0],[-1,0]].map((embedding,index)=>({embedding,index})).reverse()}
  })
  assert.deepEqual(result.quotes,['Bring your ID.','Doors open tomorrow.'])
})
test('search rejects missing vectors and empty queries',async()=>{
  await assert.rejects(evidence(notice,async()=>({data:[]})),/Incomplete/)
  await assert.rejects(evidence({...notice,query:' '}),/short search/)
})
