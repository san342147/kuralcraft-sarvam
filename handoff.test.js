import test from 'node:test'
import assert from 'node:assert/strict'
import {prepareBrief} from './public/exports.js'
import {dictate} from './dictate.js'
test('exports respect checked tasks and excluded dates',()=>{
 for(const kind of ['studio','cowork','coach']){
 const value=prepareBrief({title:'Review',tasks:['Already done','Print report'],done:[true,false],events:[{title:'Ignored'}],include:[false]},kind)
 assert.match(value,/Print report/);assert.doesNotMatch(value,/Ignored|Already done/)
 }
})
test('Dictate sends a clean clip and keeps the raw fallback',async()=>{
 const r=await dictate(Buffer.from('clip'),'audio/wav','Tamil',async(path,f)=>{
 assert.equal(path,'v2/dictate');assert.equal(f.get('language_code'),'ta-IN')
 return {transcript:'Friday',degraded:true}
 })
 assert.equal(r.text,'Friday')
})
