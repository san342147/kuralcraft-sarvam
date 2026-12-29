import test from 'node:test'
import assert from 'node:assert/strict'
import {weekdayConflict,validate} from './public/plan.js'
import {readPlans} from './public/saved.js'
const quote='Plan my physics revision for Friday'
const wrong={title:'Physics',date:'2026-12-26',quote}
const right={...wrong,date:'2027-01-01'}
test('exclude Saturday when Friday was requested',()=>{
 assert.equal(weekdayConflict(wrong),true)
 assert.deepEqual(validate({title:'Review',tasks:['Read'],subject:'Hello',draft:'Review',events:[wrong,right]},quote).events,[right])
})
test('saved plan keeps remaining date selections aligned',()=>{
 const [p]=readPlans({getItem:()=>JSON.stringify([{id:'p',tasks:[],events:[wrong,right],include:[true,false]}])})
 assert.deepEqual(p.events,[right])
 assert.deepEqual(p.include,[false])
})

test('Tamil and Hindi Fridays must not be exported as Sunday',()=>{
 for(const quote of ['வெள்ளிக்கிழமை இயற்பியல் தேர்வுக்குப் படிக்க ஒரு திட்டம் வேண்டும்.','शुक्रवार को परीक्षा है']){
   assert.equal(weekdayConflict({quote,date:'2026-12-27'}),true)
   assert.equal(weekdayConflict({quote,date:'2027-01-01'}),false)
 }
})

test('Hindi Wednesday matches Wednesday but conflicts with Thursday',()=>{
 const quote='बुधवार को रिपोर्ट जमा करें'
 assert.equal(weekdayConflict({quote,date:'2027-01-06'}),false)
 assert.equal(weekdayConflict({quote,date:'2027-01-07'}),true)
})
