import test from 'node:test'
import assert from 'node:assert/strict'
import {alerts,validDevice,vapid} from './alerts.js'
import {generateRequestDetails} from 'web-push'
import {createECDH,randomBytes} from 'node:crypto'
const pair=createECDH('prime256v1')
const device={endpoint:'https://fcm.googleapis.com/fcm/send/test',keys:{p256dh:pair.generateKeys('base64url'),auth:randomBytes(16).toString('base64url')}}
test('accept mobile push providers only',()=>{
 assert.ok(validDevice(device))
 assert.ok(validDevice({...device,endpoint:'https://web.push.apple.com/example'}))
 for(const endpoint of ['http://fcm.googleapis.com','https://fcm.googleapis.com.example.org','https://localhost','https://push.apple.com:8000'])assert.equal(validDevice({...device,endpoint}),false)
})
test('stable signing identity produces encrypted Web Push payload',async()=>{
 const seed=randomBytes(32).toString('hex')
 const keys=vapid(seed)
 assert.deepEqual(keys,vapid(seed))
 const r=await generateRequestDetails(device,'Study',{vapidDetails:keys})
 assert.ok(r.body.length>5)
 assert.ok(!r.body.includes('Study'))
})
test('reject unrelated web origins and allow guest status without a session',async()=>{
 const req={method:'POST',url:'/alerts/list',headers:{'x-folio':'1'},async *[Symbol.asyncIterator](){yield '{}'},setEncoding(){}}
 await alerts(req,{},code=>assert.equal(code,403))
 req.headers.origin='https://suvadu-kuralcraft.onrender.com'
 await alerts(req,{},(code,data)=>assert.deepEqual([code,data],[200,{username:null}]))
})
