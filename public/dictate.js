export function setupDictate(){
  const dialog=document.getElementById('voiceConsent')
  const label=document.createElement('label')
  const toggle=document.createElement('input')
  toggle.type='checkbox'
  toggle.id='useDictate'
  label.append(toggle,' Clean up speech with Sarvam Dictate')
  const description=dialog.querySelector('p')
  const standard=description.textContent
  toggle.onchange=()=>{
    description.textContent=toggle.checked
      ?'Send up to 25 seconds to Sarvam Dictate to remove filler words and handle spoken corrections. Check names and dates before planning.'
      :standard
  }
  description.after(label)
}
