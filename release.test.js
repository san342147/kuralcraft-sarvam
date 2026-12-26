import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {binary,textFiles,head} from './assets.js'
import {calendar} from './public/plan.js'

test('alarm preferences are limited to supported lead times',()=>{
  const events=[{title:'Lab',quote:'Lab on 2027-01-06',date:'2027-01-06'}]
  for(const minutes of [30,120,1440]){
    const ics=calendar(events,minutes)
    assert.ok(ics.includes('TRIGGER:-PT'+minutes+'M'))
    assert.ok(ics.includes('END:VALARM\r\nEND:VEVENT'))
  }
  assert.ok(!calendar(events,-1).includes('VALARM'))
})
test('all linked PWA files and local modules are published',()=>{
  const allow=new Set([...binary,...textFiles])
  for(const name of allow){
    const file=readFileSync('public/'+name)
    if(name.endsWith('.png')){
      const size=Number(name.match(/\d+/)[0])
      assert.equal(file.readUInt32BE(16),size)
      assert.equal(file.readUInt32BE(20),size)
    }
    if(!binary.includes(name)){
      const body=name==='index.html'?head(file.toString()):file.toString()
      for(const [,asset] of body.matchAll(/(?:src=|href=|from |url\()["']?\.\/([\w.-]+)/g))
        assert.ok(allow.has(asset),asset+' missing from '+name)
    }
  }
  assert.ok(!allow.has('.env'))
})
