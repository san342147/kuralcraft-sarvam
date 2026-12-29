import test from 'node:test'
import assert from 'node:assert/strict'
import {triage} from './prism.js'

const answer = (choice, p) => ({type:'choice', choice, confidence:0.2, probabilities:{[choice]: p}})
test('Prism checks action and dates together and returns calibrated probabilities', async () => {
  const text = 'Submit the report tomorrow.'
  const result = await triage(text, async (path, body) => {
    assert.equal(path, 'v2/systemone')
    const request = JSON.parse(body)
    assert.equal(request.model, 'sarvam-prism')
    assert.deepEqual(request.state, {notice:text})
    assert.equal(request.questions.action.type, 'choice')
    assert.equal(request.questions.timing.type, 'choice')
    assert.equal(request.questions.urgency.type, 'choice')
    return {answers:{action:answer('submit',0.95), timing:answer('relative',0.81)}}
  })
  assert.deepEqual(result, {action:'submit', actionConfidence:0.95, timing:'relative', timingConfidence:0.81})
  const urgent = await triage('Submit now', async () => ({answers:{
    action:answer('submit',.99), timing:answer('missing',.83), urgency:answer('immediate',.91)
  }}))
  assert.equal(urgent.urgency, 'immediate')
  assert.equal(urgent.urgencyConfidence, .91)
})
test('Prism avoids billable calls for blank, malformed or oversized notices', async () => {
  for (const text of [' ', null, {}, 'a'.repeat(19002)])
    await assert.rejects(triage(text, assert.fail), /Provide a notice/)
})
test('Prism refuses incomplete, unknown and out-of-range answers', async () => {
  for (const action of [undefined, answer('constructor',1), answer('attend',2), answer('read','0.75')])
    await assert.rejects(triage('Attend tomorrow',async () => ({answers:{action,timing:answer('relative',1)}})), /incomplete/)
})
