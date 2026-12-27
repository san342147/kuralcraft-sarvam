import test from 'node:test'
import assert from 'node:assert/strict'
import {examples} from './public/examples.js'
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
