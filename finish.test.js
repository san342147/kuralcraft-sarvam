import test from 'node:test'
import assert from 'node:assert/strict'
import {finishSchedule} from './public/finish.js'
import {githubAuth} from './github-auth.js'
test('Finish Mode budgets every minute including a review reserve',()=>{
 for(let n=1;n<=6;n++)for(let m=2*n+2;m<=180;m++){
  const {queue,reserve}=finishSchedule(Array.from({length:n},(_,i)=>String(i)),m)
  assert.equal(queue.reduce((total,x)=>total+x.minutes,reserve),m)
  assert.ok(reserve>=2&&queue.every(x=>x.minutes>=2))
 }
 assert.throws(()=>finishSchedule(['a','b'],5))
 assert.throws(()=>finishSchedule([],30))
})
test('GitHub login binds callback to the browser, stores only a session and signs out',async()=>{
 const calls=[]
 const auth=githubAuth('fixture',async(url,opt)=>{
  calls.push(url)
  return Response.json(calls.length===1?{access_token:'fixture-token'}:{login:'student'})
 })
 async function route(url,cookie='',method='GET'){
  let result
  await auth({url,method,headers:{cookie,origin:'https://suvadu-kuralcraft.onrender.com','x-folio':'1'}},
    {setHeader(){},writeHead(code,h){result=h},end(){}},(code,data)=>result=data)
  return result
 }
 const start=await route('/auth/github')
 const state=new URL(start.Location).searchParams.get('state')
 const callback='/auth/github/callback?code=sample&state='+state
 await route(callback)
 assert.equal(calls.length,0)
 const signed=await route(callback,start['Set-Cookie'][0].split(';')[0])
 const sid=signed['Set-Cookie'][1].split(';')[0]
 assert.ok(!JSON.stringify(signed).includes('fixture-token'))
 assert.equal((await route('/auth/me',sid)).login,'student')
 await route('/auth/logout',sid,'POST')
 assert.equal((await route('/auth/me',sid)).login,null)
})
