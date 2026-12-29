import test from 'node:test'
import assert from 'node:assert/strict'
import {scopedStorage} from './public/workspace.js'
import {readPlans,savePlan} from './public/saved.js'
test('guest plans survive account switches and accounts reopen their own work',()=>{
 const m=new Map()
 const store={getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)}
 const guest=scopedStorage(store,null),alice=scopedStorage(store,'sv-123'),bob=scopedStorage(store,'sv-345'),github=scopedStorage(store,'gh-123')
 for(const [s,title] of [[guest,'Guest'],[alice,'Revision'],[bob,'Homework']])savePlan(s,{title,tasks:['Read'],events:[]})
 assert.equal(readPlans(scopedStorage(store,'sv-123'))[0].title,'Revision')
 assert.equal(readPlans(github).length,0)
 assert.equal(readPlans(bob)[0].title,'Homework')
 assert.equal(JSON.parse(m.get('suvadu.saved-plans.v1'))[0].title,'Guest')
 for(const key of ['suvadu.work.v1','suvadu.finish.v1','suvadu.studio.v1','suvadu.language','suvadu.park.v1','suvadu.sprint']){
  alice.setItem(key,'mine')
  assert.equal(bob.getItem(key),undefined)
  bob.removeItem(key)
  assert.equal(alice.getItem(key),'mine')
 }
})
