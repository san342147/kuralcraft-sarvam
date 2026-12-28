import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {binary,textFiles,scripts,head} from './assets.js'
import {createHash} from 'node:crypto'
const all=[...textFiles,...binary]
const files=new Map(all.map(n=>[n,readFileSync('public/'+n)]))
const hash=createHash('sha256')
for(const bytes of files.values())hash.update(bytes)
hash.update(readFileSync('public/sw.js'))
hash.update(readFileSync('assets.js'))
hash.update(readFileSync('build.js'))
const version=hash.digest('hex').slice(0,12)
for(const n of [...scripts,'sw.js'])execFileSync(process.execPath,['--check','public/'+n])
JSON.parse(files.get('manifest.webmanifest'))
mkdirSync('dist',{recursive:true})
for(const [name,bytes] of files){
  let data=bytes
  if(!binary.includes(name)){
    const content=name==='index.html'?head(bytes.toString()):bytes.toString()
    data=content.replace(/\.\/([\w-]+\.(?:js|css|woff2|svg|png|webp|webmanifest))(?=["')])/g,(path,n)=>files.has(n)?path+'?v='+version:path)
  }
  writeFileSync('dist/'+name,data)
}
const cache=all.filter(n=>n!=='index.html'&&!n.endsWith('.txt')).map(n=>n+'?v='+version)
writeFileSync('dist/sw.js',readFileSync('public/sw.js','utf8').replace('SUVADU_RELEASE',version).replace('/*ASSETS*/[]',JSON.stringify(cache)))
console.log('Built Suvadu '+version)
