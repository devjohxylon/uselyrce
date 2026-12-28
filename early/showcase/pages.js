const support=document.querySelector('#support'),opt=document.querySelector('#opt'),status=document.querySelector('#response')
const token=location.hash.slice(1)
if(opt&&!/^\d{1,15}\.[a-f0-9]{64}$/.test(token)){
 opt.hidden=true;status.textContent='Open the unsubscribe link in your invitation, or use the contact form below.'
}
const form=support||opt
if(form&&location.hostname.endsWith('.chatgpt.site')){
 form.hidden=true
 const link=document.createElement('a')
 link.href='https://www.usely.dev/'+(opt?'unsubscribe#'+token:'contact')
 link.className='primary';link.textContent='Continue on usely.dev ↗';status.replaceChildren(link)
}
if(form)form.onsubmit=async e=>{
 e.preventDefault()
 const b=form.querySelector('button')
 if(b.disabled)return
 b.disabled=true;status.textContent='Saving…'
 const payload=support?Object.fromEntries(new FormData(form)):{leave:token}
 if(support&&payload.message.trim().length<8){status.textContent='Add a little more detail.';b.disabled=false;return}
 const stop=new AbortController(),timer=setTimeout(()=>stop.abort(),14000)
 try{
  const r=await fetch('/join-usely',{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),signal:stop.signal})
  const data=await r.json()
  if(!r.ok||!data.ok){
   status.textContent=r.status===400?(opt?'This link is invalid. Please contact Usely.':'Check your address and message.'):r.status===429?'Try again in ten minutes.':'Unable to save. Please try again.';return
  }
  form.reset();form.hidden=true
  if(opt)history.replaceState(null,'',location.pathname)
  status.textContent=support?'We received your request.':'You’re unsubscribed from Usely early access emails.'
 }catch{status.textContent='We couldn’t confirm the change. Please try again.'}
 finally{clearTimeout(timer);b.disabled=false}
}
const links=[...document.querySelectorAll('aside a')]
if(links.length){
 const sections=links.map(link=>document.querySelector(link.hash))
 const update=()=>{
  let i=sections.findLastIndex(s=>s.getBoundingClientRect().top<120)
  if(innerHeight+scrollY>=document.documentElement.scrollHeight-3)i=links.length-1
  links.forEach((a,n)=>a.setAttribute('aria-current',String(n===Math.max(0,i))))
 }
 addEventListener('scroll',update,{passive:true});update()
}
