import test from 'node:test'
import assert from 'node:assert/strict'
import {command} from './command.js'
import {accepts,stopPhrase,taskLines,taskMatch} from './public/commands.js'

const answer=(choice,p=0.8)=>({answers:{intent:{type:'choice',choice,probabilities:{[choice]:p}}}})
test('voice routes one command to a bounded Prism classifier',async()=>{
  const value=await command({text:' I finished my printout. '},(path,data)=>{
    const req=JSON.parse(data)
    assert.equal(path,'v2/systemone')
    assert.equal(req.model,'sarvam-prism')
    assert.deepEqual(req.state,{utterance:'I finished my printout.'})
    assert.ok(Object.hasOwn(req.questions.intent.criteria,'done'))
    assert.ok(!Object.hasOwn(req.questions.intent.criteria,'delete'))
    return answer('done')
  })
  assert.deepEqual(value,{intent:'done',confidence:0.8})
})
test('uncertain decisions and malformed commands do not dispatch',async()=>{
  const act=p=>command({text:'hello'},()=>p)
  assert.equal((await act(answer('done',.3))).intent,'unknown')
  for(const invalid of [{},answer('delete'),answer('constructor'),answer('done',-1),answer('done',2)])await assert.rejects(act(invalid),/verify/)
  for(const text of ['',null,{},'x'.repeat(601)])await assert.rejects(command({text},()=>assert.fail()),/short command/)
})
test('voice completion only maps quotes from open rows and requires an explicit yes',()=>{
  const lines=taskLines({tasks:['Finish','Pack ID.\nPrint a copy!','Pack ID.\nPrint a copy!'],done:[true,false,false]})
  assert.deepEqual(lines,['2) Pack ID Print a copy','3) Pack ID Print a copy'])
  assert.equal(taskMatch(lines,lines[1]),2)
  assert.equal(taskMatch(lines,'1) Finish'),-1)
  assert.equal(taskMatch(lines,'2) Something else'),-1)
  for(const s of ['Yes.','ஆம்','हाँ।','CONFIRM'])assert.ok(accepts(s))
  for(const s of ['not yet','no','yes, but wait','maybe'])assert.ok(!accepts(s))
  assert.ok(stopPhrase('Stop listening!'))
  assert.ok(!stopPhrase('start listening'))
})
