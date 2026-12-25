import './connect.js'
import {execFile} from 'node:child_process'
if(!process.exitCode){
  await import('./server.js')
  const {SARVAM_API_KEY,...env}=process.env
  execFile('rundll32.exe',['url.dll,FileProtocolHandler','http://127.0.0.1:4318'],{env})
}
