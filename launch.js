import './connect.js'
import {execFile} from 'node:child_process'
if(!process.exitCode){
  const {server}=await import('./server.js')
  if(!server.listening)await new Promise((resolve,reject)=>server.once('listening',resolve).once('error',reject))
  console.log('LIVE: http://127.0.0.1:4318 — keep this terminal open. Chat passed. Test document and voice separately.')
  const {SARVAM_API_KEY,...env}=process.env
  execFile('rundll32.exe',['url.dll,FileProtocolHandler','http://127.0.0.1:4318'],{env})
}
