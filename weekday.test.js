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
