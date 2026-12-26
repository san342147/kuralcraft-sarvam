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
