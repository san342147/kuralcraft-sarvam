// Build a separate static tree. Version every asset so old tabs cannot mix releases.
import {execFileSync} from 'node:child_process'
const git=(args,input)=>execFileSync('git',args,{input,encoding:'utf8'}).trimEnd()

import './build.js'
import {binary,textFiles} from './assets.js'
const version=git(['rev-parse','--short','HEAD:public'])
const entries=[...binary,...textFiles,'sw.js'].map(name=>'100644 blob '+git(['hash-object','-w','--no-filters','dist/'+name])+'\t'+name)
entries.unshift('100644 blob '+git(['rev-parse','HEAD:Suvadu-demo.mp4'])+'\tSuvadu-demo.mp4')
entries.unshift('100644 blob '+git(['rev-parse','HEAD:Suvadu-checkpoint2.mp4'])+'\tSuvadu-checkpoint2.mp4')
entries.unshift('100644 blob '+git(['rev-parse','HEAD:Suvadu-90s.mp4'])+'\tSuvadu-90s.mp4')
const tree=git(['mktree'],entries.join('\n')+'\n')
const old=git(['rev-parse','gh-pages'])
if(tree!==git(['rev-parse','gh-pages^{tree}'])){
  const next=git(['commit-tree',tree,'-p',old,'-m','Publish versioned Suvadu assets '+version])
  git(['update-ref','refs/heads/gh-pages',next,old])
}
console.log('Prepared gh-pages for '+version)
