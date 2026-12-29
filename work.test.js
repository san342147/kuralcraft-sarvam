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

const quiz = answer => ({...base,mode:'assessment',draft:JSON.stringify({
 question:'A 5 kg box is pushed with 20 N against 5 N of friction. What is its acceleration?',answer
})})
test('a number is checked against an independent solution, with no guess or chat history sent',async()=>{
 const checked=await work(quiz('8'),async messages=>{
  assert.equal(messages.length,2)
  assert.deepEqual(JSON.parse(messages[1].content),{question:JSON.parse(quiz('8').draft).question})
  return JSON.stringify({solution:'(20 − 5) / 5 = 3 m/s²',value:'3',needsExplanation:false,verdict:'PASS'})
 })
 assert.equal(checked.step,'REVIEW')
 assert.equal(checked.reference,'3')
 assert.equal(checked.match,false)
})
test('numeric equality, missing units, ambiguous results and malformed answers',async()=>{
 for(const [answer,value,needsExplanation,expected] of [['3.00',3,false,'PASS'],['3',3,true,'REVIEW'],['0','',false,'REVIEW'],['−2','-2',false,'PASS'],['2','2 or 3',false,'REVIEW']]){
  const result=await work(quiz(answer),async()=>JSON.stringify({solution:'Worked solution',value,needsExplanation}))
  assert.equal(result.step,expected)
 }
 await assert.rejects(work(quiz('3'),async()=>'{}'),/Could not check/)
 await assert.rejects(work(quiz(' '),()=>assert.fail()),/Include both/)
})
test('written feedback keeps the answer, with review as a safe default',async()=>{
 const result=await work(quiz('3 m/s²'),async messages=>{
  assert.equal(JSON.parse(messages[1].content).answer,'3 m/s²')
  return JSON.stringify({solution:'Compare the forces.'})
 })
 assert.equal(result.step,'REVIEW')
})

import {readFileSync} from 'node:fs'
test('workroom identifiers do not collide with planner controls',()=>{
 const template=name=>readFileSync('public/'+name,'utf8')
 const ids=name=>Array.from(template(name).matchAll(/\bid="([a-zA-Z0-9_-]+)"/g),m=>m[1])
 const planner=new Set([...ids('index.html'),...ids('output.js')])
 assert.ok(ids('work.js').includes('roomQuestion'))
 assert.deepEqual(ids('work.js').filter(id=>planner.has(id)),[])
})
