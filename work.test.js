import {test} from 'node:test'
import assert from 'node:assert/strict'
import {work} from './work.js'
const base={goal:'Chemistry',draft:'H2O',history:[{role:'assistant',text:'What is water?'}],question:'Check my answer',language:'English'}
test('work carries context and drops unexpected actions',async()=>{
 const result=await work(base,async m=>{
 assert.equal(m.at(-2).content,'What is water?')
 assert.equal(m.at(-1).content,base.question)
 assert.match(m[1].content,/H2O/)
 return JSON.stringify({reply:'Correct',execute:'delete',step:'Try again'})})
 assert.deepEqual(result,{reply:'Correct',proposal:'',step:'Try again'})
})
test('invalid history and oversized drafts fail before sending',async()=>{
 for(const input of [{history:[{role:'system',text:'x'}]},{draft:'x'.repeat(4001)},{question:' '}])
 await assert.rejects(work({...base,...input},()=>assert.fail()),/Shorten/)
})
test('malformed response does not replace work',async()=>{await assert.rejects(work(base,async()=>'{invalid'),/clear answer/)})
