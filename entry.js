const workspace=()=>['#app','#demo'].includes(location.hash)||location.hash.startsWith('#share=')||location.search==='?offline'
const inside=workspace()
window.addEventListener('hashchange',()=>{
  if(inside!==workspace()) location.reload()
})
if(inside){
  document.getElementById('welcome').remove()
  document.body.classList.remove('arrival')
  import('./app.js?v=a1b07801df4f')
}else{
  document.title='Suvadu | Start small. Finish strong.'
  if(location.hash==='#steps')document.getElementById('steps').scrollIntoView()
}
