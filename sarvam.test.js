import test from 'node:test'
import assert from 'node:assert/strict'
import {chat} from './sarvam.js'

test('no key makes no request',async()=>{
  await assert.rejects(chat([],10,()=>assert.fail(),''),/Missing key/)
})
test('chat contract',async()=>{
  const reply=await chat([],10,async(url,options)=>{
    assert.equal(url,'https://api.sarvam.ai/v2/chat/completions')
    assert.equal(options.headers['api-subscription-key'],'fake')
    assert.equal(JSON.parse(options.body).model,'sarvam-105b-conversations')
    return Response.json({choices:[{message:{content:' Vanakkam '}}]})
  },'fake')
  assert.equal(reply,'Vanakkam')
})
for(const status of [401,429,500]) test('safe error '+status,async()=>{
  await assert.rejects(chat([],10,async()=>new Response('sensitive',{status}),'fake'),
    e=>e.message.includes(String(status))&&!e.message.includes('sensitive'))
})
test('reject empty reply',async()=>assert.rejects(chat([],10,async()=>Response.json({}),'fake'),/No text/))
