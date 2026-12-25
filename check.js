import { execFileSync } from 'node:child_process'
import { chat } from './sarvam.js'

try {
  if (Number(process.versions.node.split('.')[0]) < 22) throw Error('Install Node 22 or newer.')
  console.log('Node',process.version)
  if (process.argv.includes('--live')) {
    const result = await chat([{role:'user', content:'Say hello in Tanglish in five words.'}], 64)
    console.log('Live chat passed.',result.replaceAll(process.env.SARVAM_API_KEY,'[hidden]').replace(/[\x00-\x1f]/g,' '))
  } else {
    const git = (...args) => execFileSync('git',args,{encoding:'utf8'}).trim()
    console.log(git('--version'),git('branch','--show-current'))
    for(const file of ['.env','.env.local','.private/key','recordings/test.wav']){
      if(git('check-ignore',file)!==file) throw Error('Check .gitignore for '+file)
    }
    for(const field of ['user.name','user.email']) if(!git('config',field)) throw Error('Configure git '+field)
    console.log('Git identity and ignore rules OK. Key present:',Boolean(process.env.SARVAM_API_KEY))
  }
} catch(error) {
  console.error(error.message)
  process.exitCode=1
}
