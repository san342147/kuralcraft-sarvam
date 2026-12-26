import {timingSafeEqual} from 'node:crypto'
export function authorize(req,res,domain,password){
  if(!domain||req.headers.host!==domain||req.headers['x-forwarded-proto']!=='https'){
    res.writeHead(403);res.end('Open the HTTPS service URL.');return false
  }
  const expected=Buffer.from('Basic '+Buffer.from('suvadu:'+password).toString('base64'))
  const given=Buffer.from(req.headers.authorization||'')
  if(!password||password.length<16||expected.length!==given.length||!timingSafeEqual(expected,given)){
    res.writeHead(401,{'WWW-Authenticate':'Basic realm="Suvadu demo"'});res.end('Use the private demo credentials.');return false
  }
  return true
}

export function dailyBudget(){
  let day,requests,scans
  return (path,now=Date.now())=>{
    const today=Math.floor((now+19800000)/86400000)
    if(today!==day){day=today;requests=0;scans=0}
    if(requests>=60)return 'Daily live request limit reached. Try a sample or return after midnight IST.'
    if(path==='/document'){
      if(scans>=5)return 'Daily scan limit reached. Paste your notice instead.'
      scans++
    }
    requests++
    return null
  }
}
