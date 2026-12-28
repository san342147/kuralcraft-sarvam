import test from 'node:test'
import assert from 'node:assert/strict'
import {makeExamples} from './public/examples.js'
const examples=makeExamples(new Date('2026-12-27T09:00:00Z'))
import {calendar,validate} from './public/plan.js'

const scholarship=examples.find(example=>example.name==='Scholarship notice')

test('scholarship notice has two tasks and a Tamil reply',()=>{
  assert.ok(scholarship)
  assert.equal(scholarship.icon,'award')
  assert.match(scholarship.source,/Thulir Scholarship/)
  const plan=validate(scholarship,scholarship.source)
  assert.equal(plan.tasks.length,2)
  assert.match(plan.subject,/உதவித்தொகை/)
  assert.match(plan.draft,/வணக்கம்/)
  assert.equal(plan.draft,scholarship.draft)
})

test('scholarship deadline requires the exact Tamil excerpt',()=>{
  const {source,events}=scholarship
  const plan=validate(scholarship,source)
  assert.equal(plan.events.length,1)
  assert.equal(plan.events[0].date,'2027-01-15')
  assert.equal(plan.events[0].quote,events[0].quote)
  assert.match(events[0].quote,/15 ஜனவரி 2027/)
  assert.ok(source.includes(events[0].quote))
  assert.deepEqual(validate(scholarship,source.replace('15 ஜனவரி','16 ஜனவரி')).events,[])
})

test('all-day scholarship export preserves folded Tamil text',()=>{
  const {events}=validate(scholarship,scholarship.source)
  const file=calendar(events)
  assert.ok(file.includes('\r\n '))
  for(const line of file.split('\r\n'))assert.ok(Buffer.byteLength(line)<=75)
  const rows=Buffer.from(file).toString('utf8').replaceAll('\r\n ','').split('\r\n')
  assert.ok(rows.includes('DTSTART;VALUE=DATE:20270115'))
  assert.ok(rows.includes('DTEND;VALUE=DATE:20270116'))
  assert.ok(rows.includes('SUMMARY:'+events[0].title))
  assert.ok(rows.includes('DESCRIPTION:'+events[0].quote))
})

test('samples roll over together at Indian midnight and preserve their evidence',()=>{
  const before=makeExamples(new Date('2027-12-30T18:29:59Z'))
  const after=makeExamples(new Date('2027-12-30T18:30:00Z'))
  assert.equal(before[0].events[0].date,'2027-12-31')
  assert.equal(after[0].events[0].date,'2028-01-01')
  assert.match(after[0].tasks[1],/1 January 2028/)
  assert.match(after[0].draft,/3 January 2028/)
  assert.match(after[3].draft,/19 ஜனவரி 2028/)
  assert.equal(new Date(after[2].events[0].date).getUTCDay(),6)
  for(const item of after){
    assert.deepEqual(validate(item,item.source).events,item.events)
    for(const event of item.events)assert.ok(item.source.includes(event.quote))
  }
})

test('samples stay ahead of the Indian calendar across year and leap boundaries',()=>{
 for(const stamp of ['2026-12-31T18:31Z','2028-02-28T18:29Z','2027-01-02T12:00Z']){
  const now=new Date(stamp),today=new Date(+now+19800000).toISOString().slice(0,10)
  for(const sample of makeExamples(now))for(const event of sample.events){
   assert.ok(event.date>today)
   if(sample.icon==='train')assert.equal(new Date(event.date).getUTCDay(),6)
   for(const day of event.quote.match(/Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday/g)||[])
    assert.equal(day,new Date(event.date).toLocaleString('en-US',{weekday:'long',timeZone:'UTC'}))
  }
 }
})
