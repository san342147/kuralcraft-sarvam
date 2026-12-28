import test from 'node:test'
import assert from 'node:assert/strict'
import {voiceDate,localAction,dayBrief,reminderChange} from './public/commands.js'

const day='2026-12-31'
test('voice date validates year rollover, weekday and leap dates',()=>{
  assert.equal(voiceDate('tomorrow',day),'2027-01-01')
  assert.equal(voiceDate('next thursday',day),'2027-01-07')
  assert.equal(voiceDate('2028-02-29',day),'2028-02-29')
  for(const value of ['2027-02-29','2025-11-10','Friday at 6','in a while'])assert.equal(voiceDate(value,day),null)
})
test('voice launch preserves subject and completion selects stable row numbers',()=>{
  assert.deepEqual(localAction('Open Finish Mode for AP Physics'),{type:'finish',goal:'AP Physics'})
  assert.deepEqual(localAction('Finish Mode'),{type:'finish',goal:''})
  assert.deepEqual(localAction('Mark task two done.'),{type:'done',index:1})
  assert.deepEqual(localAction('I finished step 3'),{type:'done',index:2})
  assert.deepEqual(localAction('mark this task complete'),{type:'done'})
  assert.equal(localAction('do not mark task 1 done'),null)
  assert.equal(localAction('I am done with the first part only'),null)
})
test('voice rescheduling rejects ambiguous dates and avoids changing source data',()=>{
  const original={title:'Report',date:'2026-12-31',quote:'Due Thursday'}
  const kit={events:[original,{...original,title:'Interview'}],include:[true,true]}
  const command=localAction('Move reminder 1 to Friday',day)
  assert.deepEqual(command,{type:'reschedule',date:'2027-01-01',index:0})
  assert.equal(localAction('Reschedule to tomorrow',day).date,'2027-01-01')
  assert.equal(localAction('Move reminder to Friday at 6',day).date,null)
  assert.match(reminderChange(kit,null,command.date).error,/Several/)
  const change=reminderChange(kit,command.index,command.date)
  assert.deepEqual(kit.include,[true,true])
  assert.equal(kit.events.length,2)
  assert.equal(change.events[0],original)
  assert.deepEqual(change.include,[false,true,true])
  assert.equal(change.events[2].manual,true)
  assert.equal(change.events[2].date,command.date)
  assert.equal(reminderChange(change,2,'2027-01-02').events.length,3)
})
test('briefing prioritizes a deadline over future work and reports actual totals',()=>{
  const rows=['2027-01-01',day].map((date,i)=>({date,plan:{title:'Plan '+i,tasks:['Read','Submit']},left:1,task:'Submit'}))
  const brief=dayBrief(rows,day,'1 finished today')
  assert.match(brief,/2 open steps across 2 plans/)
  assert.match(brief,/1 due today or overdue. Plan 1/)
  assert.match(dayBrief([],day,'0 finished today'),/No unfinished steps/)
})
