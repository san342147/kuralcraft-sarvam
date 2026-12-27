import test from 'node:test'
import assert from 'node:assert/strict'
import {checkTranslation} from './public/guard.js'
test('rejects a changed Kannada year and missing repeated dates',()=>{
 assert.throws(()=>checkTranslation('28 December 2026 and 30 December 2026','2022 ಡಿಸೆಂಬರ್ 28, 30 ಡಿಸೆಂಬರ್ 2026'))
 assert.throws(()=>checkTranslation('2026 2026','2026'))
})
test('supports Indic digits, padding and reordering',()=>{
 for(const n of ['२८','২৮','੨੮','૨૮','୨୮','௨௮','౨౮','೨೮','൨൮'])assert.doesNotThrow(()=>checkTranslation('28 2026 03',n+' 3 2026'))
})
