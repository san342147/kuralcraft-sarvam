import {weekdayConflict} from './plan.js?v=d7dbab07e672'
const storageKey = 'suvadu.saved-plans.v1'
export const maxPlans = 20

export function readPlans(storage) {
  const value = JSON.parse(storage.getItem(storageKey) ?? '[]')
  if (!Array.isArray(value)) throw new Error('Saved plans could not be read.')
  return value.filter(plan => plan?.id && Array.isArray(plan.tasks) && Array.isArray(plan.events)).map(plan=>{
    if(!plan.events.some(weekdayConflict))return plan
    return {...plan, dateConflict:true,
      include:plan.events.flatMap((e,i)=>weekdayConflict(e)?[]:[plan.include?.[i]??true]),
      events:plan.events.filter(e=>!weekdayConflict(e))}
  })
}

export function savePlan(storage, plan) {
  const plans = readPlans(storage).filter(entry => entry.id !== plan.id)
  if (plans.length >= maxPlans) throw new Error('Your list is full. Remove a plan before saving another.')
  const saved = {...plan, id: plan.id ?? crypto.randomUUID(), savedAt: Date.now()}
  storage.setItem(storageKey, JSON.stringify([saved, ...plans]))
  return saved
}

export function removePlan(storage, id) {
  const plans = readPlans(storage).filter(plan => plan.id !== id)
  storage.setItem(storageKey, JSON.stringify(plans))
}

export function upcomingReminders(plans, today) {
  return plans.flatMap(plan => plan.events.flatMap((event, index) => {
    if (!plan.include[index] || event.date < today) return []
    return [{...event, plan}]
  })).sort((a, b) => a.date.localeCompare(b.date))
}

