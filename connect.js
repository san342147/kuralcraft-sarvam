import {createInterface} from 'node:readline/promises'
import {Writable} from 'node:stream'

if (!process.env.SARVAM_API_KEY) {
  console.log('Get your key at https://indus.sarvam.ai/key-management')
  console.log('One short test will be sent to Sarvam. Your key stays in memory.')
  if (!process.stdin.isTTY) throw Error('Open Connect.cmd in a terminal.')
  const silent = new Writable({write(chunk,encoding,done){done()}})
  const prompt = createInterface({input:process.stdin,output:silent,terminal:true,historySize:0})
  prompt.on('SIGINT',()=>process.exit(1))
  process.stdout.write('Paste your key (hidden), then press Enter: ')
  process.env.SARVAM_API_KEY = (await prompt.question('')).trim()
  prompt.close()
  console.log()
}
process.argv.push('--live')
await import('./check.js')
