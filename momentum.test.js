import test from 'node:test'
import assert from 'node:assert/strict'
import {queue,route,briefing} from './public/momentum.js'
test('queue respects priorities, completion, date selections and smaller tasks',()=>{
 const a={title:'Project',tasks:['one','two'],done:[true,false],events:[{date:'2027-01-01'},{date:'2027-01-07'}],include:[false,true],smaller:[[],['tiny']]}
 const b={...a,title:'Revision',priority:[false,true],events:[]}
 const rows=queue([a,b,{...b,done:[true,true]}],'2026-12-27')
 assert.equal(rows.length,2)
 assert.equal(rows[0].plan.title,'Revision')
 assert.match(briefing(rows[1]),/1 of 2 complete.*2027-01-07.*tiny/)
})
test('voice shortcuts only match defined actions',()=>{
 assert.equal(route('Open work chat.'),'chat')
 assert.equal(route('Please give me my daily briefing'),'summary')
 assert.equal(route('quiz me on biology'),'quiz')
 assert.equal(route('do not save my plan'),'')
 assert.equal(route('delete all my drafts'),'')
})

import {validate} from './public/plan.js'
test('date-only notices do not inherit a midnight cutoff',()=>{
 const src='Submit on 28 December 2026'
 const data={tasks:[src+' by 23:59 IST'],title:'Report',events:[{title:'Submit at midnight',quote:src,date:'2026-12-28'}],subject:'Work',draft:'Submit by 11:59 PM IST'}
 const result=validate(data,src)
 assert.equal(result.tasks[0],src)
 assert.equal(result.events[0].title,'Submit')
 assert.equal(result.draft,'Submit')
 assert.equal(validate(data,src+' by 23:59 IST').tasks[0],data.tasks[0])
})
