import test from 'node:test'
import assert from 'node:assert/strict'
import {rescue} from './rescue.js'
const sample={task:'Write a lab report',reason:'fear',language:'Tamil'}
test('rescue passes the selected Prism intervention and language to the coach',async()=>{
 const result=await rescue(sample,async(path,body)=>{
  assert.equal(path,'v2/systemone')
  assert.match(JSON.parse(body).state.barrier,/afraid/)
  return {answers:{intervention:{choice:'rough'}}}
 },async messages=>{
  assert.match(messages[0].content,/Tamil.*rough draft/)
  return 'Draft a title.'
 })
 assert.equal(result.strategy,'rough')
})
test('rescue rejects invalid reasons before spending credits and rejects invented strategies',async()=>{
 let calls=0
 const call=async()=>{calls++;return {answers:{intervention:{choice:'unknown'}}}}
 for(const reason of ['__proto__','other',''])await assert.rejects(rescue({...sample,reason},call),/Choose/)
 assert.equal(calls,0)
 await assert.rejects(rescue(sample,call),/intervention/)
})

for(const [reason,choice] of [['unclear','clarify'],['fear','rough']]){
 test('rescue handles '+reason,async()=>{
  const answer=await rescue({...sample,reason},async()=>({answers:{intervention:{choice}}}),async()=>'Write one line.')
  assert.equal(answer.strategy,choice)
 })
}
