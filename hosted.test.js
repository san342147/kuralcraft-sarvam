import test from 'node:test'
import assert from 'node:assert/strict'
import {authorize} from './hosted.js'
test('hosted access requires HTTPS, assigned domain and separate demo password',()=>{
 const domain='test.onrender.com',password='fictional-test-value'
 const headers={host:domain,'x-forwarded-proto':'https',authorization:'Basic '+Buffer.from('suvadu:'+password).toString('base64')}
 const res={writeHead(){},end(){}}
 for(const invalid of [{authorization:''},{authorization:'Basic bad'},{host:'untrusted.test'},{'x-forwarded-proto':'http'}]){
   assert.equal(authorize({headers:{...headers,...invalid}},res,domain,password),false)
 }
 assert.equal(authorize({headers},res,domain,undefined),false)
 assert.equal(authorize({headers},res,domain,password),true)
})
