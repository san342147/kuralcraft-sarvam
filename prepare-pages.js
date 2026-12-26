// Build a separate static tree. Version every asset so old tabs cannot mix releases.
import {execFileSync} from 'node:child_process'
const git=(args,input)=>execFileSync('git',args,{input,encoding:'utf8'}).trimEnd()
const version=git(['rev-parse','--short','HEAD:public'])
const files=['app.js','examples.js','index.html','manifest.webmanifest','plan.js','saved.js','style.css','sw.js']
const entries=files.map(name=>{
  const content=git(['show','HEAD:public/'+name])
  const fresh=content.replace('SUVADU_RELEASE',version)
    .replace('</head>','<link rel="manifest" href="./manifest.webmanifest"><meta name="theme-color" content="#6041df"><link rel="apple-touch-icon" href="./icon-192.png"></head>')
    .replace(/\.\/(app\.js|plan\.js|saved\.js|examples\.js|style\.css)(?=["'])/g,'./$1?v='+version)
  const hash=git(['hash-object','-w','--stdin'],fresh+'\n')
  return '100644 blob '+hash+'\t'+name
})
entries.unshift('100644 blob '+git(['rev-parse','HEAD:Suvadu-demo.mp4'])+'\tSuvadu-demo.mp4')
entries.unshift('100644 blob '+git(['rev-parse','HEAD:Suvadu-checkpoint2.mp4'])+'\tSuvadu-checkpoint2.mp4')
for(const icon of ['icon-192.png','icon-512.png']){
  entries.push('100644 blob '+git(['rev-parse','HEAD:public/'+icon])+'\t'+icon)
}
const tree=git(['mktree'],entries.join('\n')+'\n')
const old=git(['rev-parse','gh-pages'])
if(tree!==git(['rev-parse','gh-pages^{tree}'])){
  const next=git(['commit-tree',tree,'-p',old,'-m','Publish versioned Suvadu assets '+version])
  git(['update-ref','refs/heads/gh-pages',next,old])
}
console.log('Prepared gh-pages for '+version)
