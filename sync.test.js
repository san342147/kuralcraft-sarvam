import test from 'node:test'
import assert from 'node:assert/strict'
import {reconcile} from './public/sync.js'
const remote={value:'cloud',rev:'new'}
test('fresh installs receive remote data and offline changes are queued',()=>{
 assert.equal(reconcile(null,remote,null,null),'receive')
 assert.equal(reconcile('saved',undefined,null,null),'send')
 assert.equal(reconcile('edit',remote,'new',true),'send')
 assert.equal(reconcile('cloud',remote,'old',true),'match')
})
test('deletions propagate without reviving stale data or overwriting another edit',()=>{
 assert.equal(reconcile('old',{...remote,value:null},'old',false),'receive')
 assert.equal(reconcile(null,remote,'new',true),'send')
 assert.equal(reconcile(null,remote,'old',true),'conflict')
 assert.equal(reconcile('old',remote,null,false),'conflict')
})
