// One deterministic recommendation per plan. Never mark a task complete automatically.
export function queue(plans,day){
 return plans.flatMap(p=>{
  const open=p.tasks.map((_,i)=>i).filter(i=>!p.done?.[i])
  if(!open.length)return []
  const i=open.find(i=>p.priority?.[i])??open[0]
  const dates=p.events.filter((_,j)=>p.include?.[j]!==false).map(e=>e.date).sort()
  const date=dates.find(d=>d>=day)||dates.at(-1)||''
  return [{plan:p,i,date,task:p.smaller?.[i]?.at(-1)||p.tasks[i],left:open.length,priority:!!p.priority?.[i]}]
 }).sort((a,b)=>Number(b.priority)-Number(a.priority)||(a.date||'9999').localeCompare(b.date||'9999')||b.plan.savedAt-a.plan.savedAt)
}
export function route(text){
 const t=text.trim().toLowerCase().replace(/[.!?,]+$/,'').replace(/^(please |can you )/,'')
 const rules={
  chat:/^(open |start )?(work chat|chat|writing desk)$/,
  history:/^(show |open )?(my )?(history|saved plans|recent plans)$/,
  pick:/^(pick for me|what should i do first|resume my plan|open my next task|what should i work on)$/,
  summary:/^(read |tell me |give me |show )?(a |my |the )?(briefing|progress|plan summary|daily briefing|day summary|summary|what.s left)$/,
  voice:/^(open |show )?(voice tools|translation|translator)$/,
  listenDraft:/^read (out )?(my |the )?(draft|reply)$/,
  save:/^save (this |my |the )?plan$/,
  start:/^(start |open )?(a )?(two|2)[ -]minute (timer|sprint|focus|session)$/,
  quiz:/^(quiz me|test me)( on .+)?$/,
  write:/^(help me write|draft me|write me|explain |teach me |help me draft|draft a |write a )/
 }
 return Object.keys(rules).find(k=>rules[k].test(t))||''
}
export function briefing(row){
 if(!row)return 'No unfinished steps here. Open a saved plan or tell me what you want to start.'
 const {task,left,date,plan}=row
 return plan.title+'. '+(plan.tasks.length-left)+' of '+plan.tasks.length+' complete. '+(date?'Plan date: '+date+'. ':'')+'Next: '+task
}
