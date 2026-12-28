import test from 'node:test'
import assert from 'node:assert/strict'
import {once} from 'node:events'
import {makeExamples} from './public/examples.js'
const examples=makeExamples(new Date('2026-12-27T09:00:00Z'))
import {calendar,validate} from './public/plan.js'

for(const sample of examples)test('verified excerpts for '+sample.name,()=>{
  const plan=validate(sample,sample.source)
  assert.deepEqual(plan.events,sample.events)
  assert.equal(calendar(plan.events).match(/BEGIN:VEVENT/g).length,plan.events.length)
})
test('drop invalid dates and unsupported excerpts',()=>{
  const kit=examples[0]
  const event=kit.events[0]
  assert.deepEqual(validate({...kit,events:[{...event,date:'2026-02-30'},{...event,quote:'invented'}]},kit.source).events,[])
})
test('calendar handles year rollover and folds Unicode lines safely',()=>{
  const file=calendar([{title:'தமிழ்'.repeat(20),date:'2026-12-31',quote:'a,b'}])
  assert.ok(file.includes('DTEND;VALUE=DATE:20270101'))
  for(const line of file.split('\r\n'))assert.ok(Buffer.byteLength(line)<=75)
})
test('document, voice and planning routes work together with simulated Sarvam',async t=>{
  process.env.SARVAM_API_KEY='fixture-only'
  process.env.PORT='0'
  const {server}=await import('./server.js')
  server.listen(0,'127.0.0.1')
  await once(server,'listening')
  t.after(()=>server.close())
  const sample=examples[0]
  const realFetch=globalThis.fetch
  t.mock.method(globalThis,'fetch',async(url,opts)=>{
    assert.equal(opts.headers['api-subscription-key'],'fixture-only')
    const {pathname,hostname}=new URL(url)
    assert.equal(hostname,'api.sarvam.ai')
    switch(pathname){
      case '/doc-ai/v1/job/parse':
        assert.equal(opts.body.get('file').type,'image/png')
        return Response.json({job_id:'fixture'})
      case '/doc-ai/v1/job/fixture/status':return Response.json({status:'completed'})
      case '/doc-ai/v1/job/fixture/results':return Response.json({documents:[{pages:[{blocks:[{text:sample.source}]}]}]})
      case '/translate':
        assert.equal(JSON.parse(opts.body).target_language_code,'ta-IN')
        assert.equal(JSON.parse(opts.body).model,'mayura:v1')
        return Response.json({translated_text:'வணக்கம்'})
      case '/text-to-speech':
        assert.equal(JSON.parse(opts.body).model,'bulbul:v3')
        assert.equal(opts.headers['content-type'],'application/json')
        return Response.json({audios:['UklGRg==']})
      case '/speech-to-text':
        assert.equal(opts.body.get('model'),'saaras:v4')
        return Response.json({transcript:'Reply in English'})
      case '/v2/chat/completions':
        assert.ok(opts.body.includes('Reply in English'))
        assert.ok(opts.body.includes('Lab 3'))
        return Response.json({choices:[{message:{content:JSON.stringify(sample)}}]})
      default:assert.fail(pathname)
    }
  })
  const origin='http://127.0.0.1:'+server.address().port
  const post=async(path,body,type)=>{
    const r=await realFetch(origin+path,{method:'POST',body,headers:{origin,'content-type':type,'x-folio':'1'}})
    assert.equal(r.status,200)
    return r.json()
  }
  const source=(await post('/document','image','image/png')).text
  const prompt=(await post('/speech','sound','audio/webm')).text
  const kit=await post('/plan',JSON.stringify({prompt,source,language:'English'}),'application/json')
  const tool=(path,text)=>post(path,JSON.stringify({text,language:'Tamil'}),'application/json')
  assert.equal((await tool('/translate','Hello')).text,'வணக்கம்')
  assert.equal((await tool('/listen','வணக்கம்')).audio,'UklGRg==')
  assert.deepEqual(kit.tasks,sample.tasks)
  assert.deepEqual(kit.events,sample.events)
  assert.equal((await realFetch(origin+'/.env')).status,403)
  assert.equal((await realFetch(origin+'/plan',{method:'POST'})).status,403)
})
test('a real excerpt cannot justify a conflicting explicit date',()=>{
  for(const quote of ['15 January 2027','15 ஜனவரி 2027','15 जनवरी 2027','2027-01-15']){
    const check=date=>validate({...examples[0],events:[{title:'Submit',date,quote}]},quote).events.length
    assert.equal(check('2027-01-15'),1,quote)
    assert.equal(check('2027-01-16'),0,quote)
  }
})
import {localPlan} from './public/plan.js'
test('private browser planner uses real inputs and drops impossible dates',()=>{
  const kit=localPlan('Submit by 15 ஜனவரி 2027.\nMeet 2027-02-30.','Hindi')
  assert.equal(kit.tasks.length,2)
  assert.deepEqual(kit.events.map(e=>e.date),['2027-01-15'])
  assert.match(kit.draft,/नमस्ते/)
  assert.throws(()=>localPlan('  ','Tamil'))
})
import {regional} from './public/plan.js'
for(const [language,[,,title,reply,sample]] of Object.entries(regional)){
  test(language+' notice keeps source, draft and calendar date',()=>{
    const kit=localPlan(sample,language)
    assert.equal(kit.title,title)
    assert.equal(kit.draft,reply)
    assert.equal(kit.events[0]?.date,'2026-12-28')
    assert.ok(sample.includes(kit.events[0].quote))
    assert.ok(calendar(kit.events).includes('DTSTART;VALUE=DATE:20261228'))
  })
}
import {readPlans, savePlan, removePlan, upcomingReminders} from './public/saved.js'
test('saved plans persist edits and export only selected upcoming dates',()=>{
  const stored=new Map()
  const storage={getItem:key=>stored.get(key),setItem:(key,value)=>stored.set(key,value)}
  const kit={...examples[0],done:[false,false,false],include:[true,true]}
  const saved=savePlan(storage,kit)
  saved.done[0]=true
  saved.include[1]=false
  savePlan(storage,saved)
  const plans=readPlans(storage)
  assert.equal(plans.length,1)
  assert.equal(plans[0].done[0],true)
  assert.deepEqual(upcomingReminders(plans,'2026-12-28').map(event=>event.date),['2026-12-28'])
  assert.deepEqual(upcomingReminders(plans,'2026-12-29'),[])
  removePlan(storage,saved.id)
  assert.deepEqual(readPlans(storage),[])
})
