// Return exact sentences, never generated answers. Keep embeddings request-scoped.
export async function evidence({text,query},call){
  if(typeof text!=='string'||text.length>19002||!text.trim()||
     typeof query!=='string'||!query.trim()||query.length>180)throw Error('Use a short search phrase and a notice.')
  const passages=[...new Set(text.split(/\n+|(?<=[.!?।])\s+/u).map(s=>s.trim()).filter(Boolean))]
  const groups=[]
  for(const passage of passages){
    const last=groups.at(-1)
    if(passages.length>24&&last&&last.length+passage.length<800&&text.includes(last+' '+passage))
      groups[groups.length-1]=last+' '+passage
    else groups.push(passage)
  }
  if(groups.length>60)throw Error('Too many lines. Search a shorter section of this notice.')
  const input=['task: search result | query: '+query.trim(),...groups.map(s=>'title: none | text: '+s)]
  const result=await call('v2/embeddings',JSON.stringify({model:'embeddinggemma-2',input}))
  const vectors=Array.from(input,(_,i)=>result.data?.find(row=>row.index===i)?.embedding)
  if(vectors.some(v=>!Array.isArray(v)||!v.length||v.length!==vectors[0].length||!v.every(Number.isFinite)))
    throw Error('Incomplete search results. Please retry.')
  const unit=v=>{
    const length=Math.sqrt(v.reduce((sum,n)=>sum+n*n,0))
    if(!length||!Number.isFinite(length))throw Error('Invalid search result.')
    return v.map(n=>n/length)
  }
  const [needle,...docs]=vectors.map(unit)
  const matches=docs.map((doc,i)=>({quote:groups[i],score:doc.reduce((s,n,j)=>s+n*needle[j],0)}))
  return {quotes:matches.sort((a,b)=>b.score-a.score).slice(0,2).map(m=>m.quote)}
}
