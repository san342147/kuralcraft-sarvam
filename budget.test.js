import {test} from 'node:test'
import assert from 'node:assert/strict'
import {dailyBudget} from './hosted.js'
test('shared scans, combined request ceiling and IST reset',()=>{
 const use=dailyBudget(),t=Date.UTC(2026,11,26,18,29)
 for(let i=0;i<5;i++) assert.equal(use('/document',t),null)
 assert.match(use('/document',t),/scan/)
 for(let i=0;i<55;i++)assert.equal(use('/plan',t),null)
 assert.match(use('/speech',t),/limit/)
 assert.equal(use('/document',t+60000),null)
})
