// Compare numeric tokens after normalising digits and reordering for local date formats.
export function numbers(text){
  const zeros=[0x966,0x9e6,0xa66,0xae6,0xb66,0xbe6,0xc66,0xce6,0xd66]
  const plain=text.replace(/\p{Nd}/gu,c=>{
    const cp=c.codePointAt(0),base=zeros.find(n=>cp>=n&&cp<n+10)
    return base?String(cp-base):c
  })
  return (plain.match(/[0-9]+/g)||[]).map(n=>n.replace(/^0+(?=\d)/,'')).sort().join('|')
}
export function checkTranslation(original,translation){
  if(numbers(original)!==numbers(translation))throw Error('A number or date changed in translation. Use the original notice and verify the deadline before sharing.')
  return translation
}
