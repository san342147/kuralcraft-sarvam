// Run with node verify-translations.js --live after starting Connect.cmd.
// One short, billable request per language. No credentials are read here.
const targets = {
  Hindi: /\p{Script=Devanagari}/u,
  Tamil: /\p{Script=Tamil}/u,
  Telugu: /\p{Script=Telugu}/u,
  Kannada: /\p{Script=Kannada}/u,
  Malayalam: /\p{Script=Malayalam}/u,
  Bengali: /\p{Script=Bengali}/u,
  Marathi: /\p{Script=Devanagari}/u,
  Gujarati: /\p{Script=Gujarati}/u,
  Punjabi: /\p{Script=Gurmukhi}/u,
  Odia: /\p{Script=Oriya}/u
}
const [, , mode, ...requested] = process.argv
const languages = requested.length ? [...new Set(requested)] : Object.keys(targets)
if (mode !== '--live' || languages.some(name => !Object.hasOwn(targets, name))) {
  console.log('Use node verify-translations.js --live [Hindi Tamil ...] to test up to 10 translations with your credits.')
  process.exit(1)
}
const origin = 'http://127.0.0.1:4318'
const status = await fetch(origin + '/status', {signal: AbortSignal.timeout(4000), redirect:'error'})
  .then(r => r.json()).catch(() => null)
if (!status?.configured || !status.tools?.includes('translate')) {
  console.error('Start Connect.cmd and wait for LIVE on port 4318.')
  process.exit(1)
}
let passed = 0
for (const language of languages) {
  try {
    const response = await fetch(origin + '/translate', {
      method: 'POST', redirect: 'error', signal: AbortSignal.timeout(48000),
      headers: {origin, 'x-folio':'1', 'content-type':'application/json'},
      body: JSON.stringify({language, text:'Submit your report tomorrow.'})
    })
    const data = await response.json()
    if (response.ok && typeof data.text === 'string' && targets[language].test(data.text)) {
      console.log(language, 'PASS', data.text)
      passed++
    } else {
      console.error(language, response.ok ? 'Unexpected output script' : 'HTTP ' + response.status)
      if (!response.ok) break
    }
  } catch {
    console.error(language, 'Request failed. Check the local connection.')
    break
  }
}
console.log(passed + '/' + languages.length + ' target scripts verified. Check translation meaning separately.')
if (passed !== languages.length) process.exitCode = 1
