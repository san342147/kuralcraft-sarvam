import test from 'node:test'
import assert from 'node:assert/strict'
import {regional, localPlan, calendar} from './public/plan.js'
import {savePlan, readPlans, upcomingReminders} from './public/saved.js'

const notices = {
  Tamil: '28 டிசம்பர் 2026 அன்று அறிக்கையைச் சமர்ப்பிக்கவும்.',
  Hindi: '२८ दिसंबर २०२६ तक रिपोर्ट जमा करें।',
  ...Object.fromEntries(Object.entries(regional).map(([name, data]) => [name, data[4]]))
}
for (const [language, notice] of Object.entries(notices)) {
  test(language + ' preserves the notice through save, reopen and calendar export', () => {
    const data = new Map()
    const storage = {getItem:key => data.get(key), setItem:(key,value) => data.set(key,value)}
    const kit = localPlan(notice, language)
    savePlan(storage, {...kit, include:[true], done:[false]})
    const reminders = upcomingReminders(readPlans(storage), '2026-12-28')
    assert.equal(reminders.length, 1)
    assert.equal(reminders[0].date, '2026-12-28')
    assert.equal(reminders[0].plan.source, notice)
    const file = calendar(reminders).replaceAll('\r\n ', '')
    assert.ok(file.includes('DESCRIPTION:' + kit.tasks[0]))
    assert.ok(file.includes('DTSTART;VALUE=DATE:20261228'))
  })
}
