(() => {
  const $ = id => document.getElementById(id)
  const form = $('signup'), status = $('response')
  if (!form || form.dataset.ready) return
  form.dataset.ready = '1'
  // Source labels and a short-lived random browser ID are the only visitor context.
  const off=$('noMetrics')
  const signalOff=navigator.globalPrivacyControl===true||navigator.doNotTrack==='1'
  const from=()=>{
    const labels=[['Instagram',['instagram','ig']],['TikTok',['tiktok']],['X',['x','twitter','t.co']],['YouTube',['youtube','youtu.be']],['Search',['google','bing','duckduckgo','yahoo']],['Discord',['discord','discord.gg']],['GitHub',['github']],['Reddit',['reddit','redd.it']],['Facebook',['facebook','fb']],['LinkedIn',['linkedin']],['ChatGPT',['chatgpt']]]
    const tag=new URLSearchParams(location.search).get('utm_source')?.toLowerCase()
    let host=''
    try{host=new URL(document.referrer).hostname.toLowerCase()}catch{}
    if(!tag&&(!host||host===location.hostname))return 'Direct'
    return labels.find(([,names])=>names.some(n=>tag?n===tag:host===n||host.endsWith('.'+n)||host.split('.').includes(n)))?.[0]||'Other'
  }
  const visitKey='usely-trail-v1',optKey='usely-skip-metrics'
  let visit={}
  function identify(){
   visit={}
   try{
    off.checked=signalOff||localStorage.getItem(optKey)==='yes'
    off.disabled=signalOff
    if(off.checked){localStorage.removeItem(visitKey);return}
    if(navigator.webdriver||!['www.usely.dev','usely.dev'].includes(location.hostname))return
    let data
    try{data=JSON.parse(localStorage.getItem(visitKey))}catch{}
    if(!data||data.until<=Date.now()||!Number.isFinite(data.until)||!/^[a-f0-9]{32}$/.test(data.visitor)){
     data={visitor:crypto.randomUUID().replaceAll('-',''),source:from(),until:Date.now()+30*86400000}
     localStorage.setItem(visitKey,JSON.stringify(data))
    }
    visit={visitor:data.visitor,source:data.source}
   }catch{off.checked=true;off.disabled=true}
  }
  function track(event,item){
   if(!visit.visitor||off.checked)return
   fetch(form.action,{method:'POST',headers:{'Content-Type':'application/json'},credentials:'omit',referrerPolicy:'no-referrer',keepalive:true,
    body:JSON.stringify({...visit,event,item})}).catch(()=>{})
  }
  off.onchange=()=>{try{localStorage.setItem(optKey,off.checked?'yes':'no')}catch{}identify();track('view')}
  window.addEventListener('storage',e=>{if(e.key===optKey)identify()})
  identify();track('view')
  $('privacyBtn').onclick=()=>$('privacy').showModal()
  if(location.hostname.endsWith('.chatgpt.site')){
   form.hidden=true
   $('external').hidden=false
   return
  }
  form.addEventListener('submit', async e => {
    e.preventDefault()
    const button = form.querySelector('.joinBtn')
    if (button.disabled) return
    const email = form.elements.email.value.trim()
    if (!/^[^\s@]{1,64}@[^\s@.]+(?:\.[^\s@.]+)+$/.test(email)) {
      status.textContent = 'Enter a valid email address.'
      form.elements.email.focus()
      return
    }
    button.disabled = true
    button.textContent = 'Joining…'
    status.textContent = ''
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 15000)
    const error = 'We couldn’t confirm your signup. Please try again.'
    try {
      const res = await fetch(form.action, {
        method: 'POST', headers: {'Content-Type':'application/json'},
        body: JSON.stringify({...visit,email,notice:'early-v2',company:form.elements.company.value}),
        signal: controller.signal, credentials:'omit', referrerPolicy:'no-referrer'
      })
      const data = await res.json()
      if (res.status !== 200 || data.ok !== true) {
        status.textContent = res.status === 429 ? 'Too many attempts. Please try again in ten minutes.' : res.status === 400 ? 'Check the email address and try again.' : error
        return
      }
      form.reset()
      updateCount()
      form.hidden = true
      document.querySelector('.success').hidden = false
      status.textContent = 'Signup confirmed.'
      status.className = 'trap'
    } catch {
      status.textContent = error
    } finally {
      clearTimeout(timer)
      button.disabled = false
      button.textContent = 'Join the waitlist'
    }
  })

  let latest=0
  async function updateCount(){
    const seq=++latest
    try{
      const res=await fetch(form.action,{method:'GET',cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'})
      if(!res.ok)throw Error()
      const {count}=await res.json()
      if(seq===latest&&Number.isSafeInteger(count)&&count>=0){$('countText').textContent=count.toLocaleString('en-US')+' on the waitlist'
       $('tally').textContent=count.toLocaleString('en-US')+' / 500 signups'
       $('unlocks').hidden=false
       $('unlocks').querySelector('progress').value=Math.min(count,500)
      }else if(seq===latest)throw Error()
    }catch{ if(seq===latest)$('countText').textContent='Early access' }
  }
  updateCount()
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)updateCount()})
  setInterval(()=>{if(!document.hidden)updateCount()},60000)
  document.addEventListener('chapterMetric',e=>track(e.detail.kind,e.detail.item))
  document.addEventListener('enginechoice',e=>track('engine',e.detail==='Three.js'?'Web / JavaScript':e.detail))
})()
