// Use the same Indian calendar day for every example, independent of device zone.
export function makeExamples(now=new Date()){
  const today=new Date(now.getTime()+330*60000)
  today.setUTCHours(0,0,0,0)
  function day(offset){
    const date=new Date(+today+offset*86400000)
    const month=locale=>date.toLocaleString(locale,{month:'long',timeZone:'UTC'})
    const n=date.getUTCDate(),year=date.getUTCFullYear()
    return {iso:date.toISOString().slice(0,10),en:n+' '+month('en-IN')+' '+year,
      ta:n+' '+month('ta-IN')+' '+year}
  }
  const submit=day(1),review=day(3),interview=day(8),trip=day(6-today.getUTCDay()+7),award=day(19)
  return [
  {
    icon:'book',name:'College circular',hint:'Plan a project submission',
    source:`Final year review • Submit a two-page abstract by ${submit.en}. Bring a printed copy and your college ID to Lab 3 on ${review.en} at 10 AM IST.`,
    title:'Project review in Lab 3',
    tasks:['Write the two-page abstract',`Submit the abstract by ${submit.en}`,'Print a copy and pack your college ID'],
    events:[{title:'Submit abstract',date:submit.iso,quote:`Submit a two-page abstract by ${submit.en}.`},{title:'Lab 3 review · 10 AM IST',date:review.iso,quote:`Lab 3 on ${review.en} at 10 AM IST.`}],
    subject:'Project review in Lab 3',
    draft:`Dear Project Coordinator,\n\nI will submit my two-page abstract by ${submit.en} and bring my printed copy and college ID to Lab 3 on ${review.en} at 10 AM.\n\nCould you confirm the preferred submission format?\n\nThank you.`
  },
  {
    icon:'case',name:'Interview invite',hint:'Prepare and draft a reply',
    source:`Your design internship interview is on ${interview.en} at 2 PM IST. Please confirm attendance and have two portfolio projects ready to present.`,
    title:'Design internship interview',
    tasks:['Confirm attendance','Select two portfolio projects','Practise a short walkthrough of each project'],
    events:[{title:'Design interview · 2 PM IST',date:interview.iso,quote:`${interview.en} at 2 PM IST`}],
    subject:'Confirming my design internship interview',
    draft:`Hello,\n\nThank you for the invitation. I can attend on ${interview.en} at 2 PM IST. I will have two portfolio projects ready to share.\n\nLooking forward to our conversation!`
  },
  {
    icon:'train',name:'Trip reminder',hint:'Organise a weekend away',
    source:`Chennai to Madurai on ${trip.en}. Meet at Egmore station by 6 AM IST. Bring ID and tickets. Ask the group which platform to meet on.`,
    title:'Weekend in Madurai',tasks:['Pack ID and tickets','Confirm the meeting platform','Reach Egmore by 6 AM IST'],
    events:[{title:'Egmore station · 6 AM IST',date:trip.iso,quote:`Chennai to Madurai on ${trip.en}.`}],
    subject:'Egmore meeting point',
    draft:`Hi everyone,\n\nWhich platform should we meet on at Egmore at 6 AM on ${trip.en}? I’ll bring my ID and tickets.\n\nSee you there!`
  },
  {
    icon:'award',name:'Scholarship notice',hint:'Apply for a scholarship',
    source:`Thulir Scholarship • Attach your latest mark sheet to the application. உதவித்தொகை விண்ணப்பத்தை ${award.ta} அன்று அல்லது அதற்கு முன் கல்லூரி அலுவலகத்தில் சமர்ப்பிக்கவும்.`,
    title:'Thulir scholarship application',
    tasks:['Attach your latest mark sheet',`Submit the application at the college office by ${award.en}`],
    events:[{title:'உதவித்தொகை விண்ணப்பத்தைச் சமர்ப்பிக்கவும்',date:award.iso,quote:`உதவித்தொகை விண்ணப்பத்தை ${award.ta} அன்று அல்லது அதற்கு முன் கல்லூரி அலுவலகத்தில் சமர்ப்பிக்கவும்.`}],
    subject:'துளிர் உதவித்தொகை விண்ணப்பம்',
    draft:`வணக்கம்,\n\nதுளிர் உதவித்தொகைக்கு விண்ணப்பிக்க விரும்புகிறேன். எனது சமீபத்திய மதிப்பெண் பட்டியலை இணைத்து ${award.ta} தேதிக்குள் கல்லூரி அலுவலகத்தில் விண்ணப்பத்தைச் சமர்ப்பிப்பேன்.\n\nவேறு ஆவணங்கள் தேவையா என்பதைத் தெரிவிக்க முடியுமா?\n\nநன்றி.`
  }]

}
export const examples=makeExamples()
