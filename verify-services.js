// Opt-in, billable check against Connect.cmd. No private files or credentials needed.
import assert from 'node:assert/strict'

if (process.argv[2] !== '--live') {
  console.error('Run node verify-services.js --live to send one synthetic notice through five Sarvam services.')
  process.exit(1)
}
const origin = 'http://127.0.0.1:4318'
const notice = 'Submit your report by 28 December 2026.'
const status = await fetch(origin+'/status', {redirect:'error', signal:AbortSignal.timeout(4000)})
  .then(r=>r.json()).catch(()=>null)
if (!status?.configured) {
  console.error('Start Connect.cmd first and wait for LIVE.')
  process.exit(1)
}

// One page of ASCII text with byte offsets for the PDF cross-reference table.
function samplePDF() {
  const stream = 'BT /F1 20 Tf 40 300 Td ('+notice+') Tj ET\n'
  const objects = [
    '/Type /Catalog /Pages 2 0 R',
    '/Type /Pages /Count 1 /Kids [3 0 R]',
    '/Type /Page /Parent 2 0 R /MediaBox [0 0 640 360] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R',
    '/Type /Font /Subtype /Type1 /BaseFont /Helvetica',
    '/Length '+stream.length+' >>\nstream\n'+stream+'endstream'
  ]
  let pdf = '%PDF-1.4\n', xref = 'xref\n0 6\n0000000000 65535 f \n'
  objects.forEach((content, i) => {
    xref += String(pdf.length).padStart(10,'0')+' 00000 n \n'
    pdf += (i+1)+' 0 obj\n<< '+content+(i===4?'':' >>')+'\nendobj\n'
  })
  return Buffer.from(pdf+xref+'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+pdf.length+'\n%%EOF\n')
}

async function send(path, value, type='application/json') {
  const response=await fetch(origin+'/'+path, {
    method:'POST', redirect:'error', signal:AbortSignal.timeout(120000),
    headers:{origin,'x-folio':'1','content-type':type,'x-language':'en-IN'},
    body:Buffer.isBuffer(value)?value:JSON.stringify(value)
  })
  if (!response.ok) throw Error('HTTP '+response.status)
  return response.json()
}

let passed=0
async function check(name, run) {
  try {
    const result = await run()
    console.log(name, 'PASS')
    passed++
    return result
  } catch (e) {
    console.error(name, 'FAIL', e.code==='ERR_ASSERTION'?'Unexpected content':e.message)
  }
}
const source = await check('Document AI', async()=>{
  const {text}=await send('document',samplePDF(),'application/pdf')
  assert.match(text,/report.*28\s+December\s+2026/is)
  return text
})
await check('Sarvam 105B', async()=>{
  const plan=await send('plan',{source:source||notice,prompt:'',language:'English'})
  assert.ok(plan.tasks.length && plan.draft.trim() && plan.events.some(event =>
    event.date==='2026-12-28' && event.quote && (source||notice).includes(event.quote)))
})
await check('Mayura', async()=>{
  const {text}=await send('translate',{text:notice,language:'Tamil'})
  assert.match(text,/\p{Script=Tamil}/u)
})
const audio=await check('Bulbul', async()=>{
  const {audio}=await send('listen',{text:'Submit your report tomorrow.',language:'English'})
  const wav=Buffer.from(audio,'base64')
  assert.ok(wav.length>44 && wav.toString('ascii',0,4)==='RIFF' && wav.toString('ascii',8,12)==='WAVE')
  return wav
})
if (audio) await check('Saaras',async()=>{
  const {text}=await send('speech',audio,'audio/wav')
  assert.match(text,/report.*tomorrow/i)
})
else console.error('Saaras skipped because no valid WAV was available.')
console.log(passed+'/5 live checks passed.')
if (passed!==5) process.exitCode=1
