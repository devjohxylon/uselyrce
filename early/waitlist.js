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
        body: JSON.stringify({...visit,email,company:form.elements.company.value}),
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
      if(!res.ok)return
      const {count}=await res.json()
      if(seq===latest&&Number.isSafeInteger(count)&&count>=0){$('countText').textContent=count.toLocaleString('en-US')+' on the waitlist';updateMap(count)}else if(seq===latest)throw Error()
    }catch{ if(seq===latest)$('trailTally').textContent='Count temporarily unavailable' }
  }
  updateCount()
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)updateCount()})
  setInterval(()=>{if(!document.hidden)updateCount()},60000)
  const demos=[
    ['The fox falls when jump is pressed 60 ms after the edge.','The fox can jump for 90 ms after leaving the ledge.',
     'Give the player a 90 ms grace window after walking off a ledge. Keep jump height, gravity and existing controls unchanged.',
     'Start the timer only on a grounded-to-air transition caused by walking off a surface. Spend it once on a fresh press. Clear it on jump, landing, respawn and loss of control. A held button must never trigger a second jump.',
     ['Capture the jump edge in the active Unity input path. Store the timestamp on the movement component. Validate it in the same motor tick that applies the current jump impulse.',
      'On the existing CharacterBody, compare floor contact before and after move_and_slide(). Track the remaining time in _physics_process(delta) and consume the mapped jump action once.',
      'Track the walk-to-fall transition in the Character movement mode callback. Extend the existing jump eligibility check only while the grace window is open. Preserve jump count and the normal jump velocity.',
      'Queue a non-repeating keydown or pointer press using the same clock as the movement simulation. Compare elapsed seconds in the fixed step.'],
     'Try inputs 60 ms and 120 ms past the same edge at 30 and 120 fps. Only the first should jump. Retry while holding jump.'],
    ['Every press takes the fox to full height, even a tap.','The same tap now gives the fox a shorter jump.',
     'Add a short hop when jump is released early. Preserve the current full jump, ground speed and horizontal control.',
     'On release during ascent, clamp the remaining upward velocity once. Begin tuning at 50% of launch speed. Ignore releases after the apex. Keep gravity unchanged and clear pending releases on restart.',
     ['Read the release through the existing input package, then apply the change to the motor’s vertical component in its simulation tick.',
      'Use Input.is_action_just_released with the existing jump mapping in _physics_process. In a 2D project remember that upward velocity.y is negative.',
      'Use the current jump input release event. Check CharacterMovement velocity along the up axis before adjusting only its upward component.',
      'Record the keyup or pointerup event. Consume it once during the fixed simulation step and clear stale input on blur.'],
     'Compare a tap, a full hold and a release after the apex. The tap should land first. The last two should match the previous jump.'],
    ['The landing has no visual cue.','A short burst of dust marks the exact frame of contact.',
     'Add a small burst of dust to a hard landing. Keep movement and collision unchanged.',
     'Capture downward speed immediately before contact. Emit only on the airborne-to-grounded transition above a tunable impact threshold. Start with 12 particles spreading sideways from the feet and fading within 340 ms. Match the floor normal and skip dust on water.',
     ['Use a pooled ParticleSystem with looping off. Trigger one burst at the contact point from the existing controller.',
      'Use one-shot GPUParticles2D or GPUParticles3D to match the scene. Restart it on the landing signal and use world coordinates so the dust stays put.',
      'On the Character Landed event use the impact point and normal from the hit result. Spawn one pooled Niagara burst.',
      'Keep a fixed particle pool. Advance ages in elapsed seconds, draw behind the character and recycle expired particles.'],
     'Drop from a ledge, stand still, walk downhill and land twice rapidly. Count one burst for each hard landing. Walk away and confirm the dust stays at the impact point.']
  ]
  const extra=[
    ['A normal jump carries the fox across the gap.','The fox gets one short burst of speed in midair.',
     'Give the character one horizontal dash per jump without changing normal jump height. Preserve the active movement and input systems.',
     'On a fresh dash press in the air, take the last facing direction if there is no movement input. Start with a 160 ms burst at about 2.8 times run speed. Preserve vertical velocity and gravity throughout. Sweep for walls, end on impact and clamp exit speed. Refresh only on a confirmed landing.',
     ['Consume the input in the existing motor tick. Use the current CharacterController or Rigidbody collision path, never a second transform write.',
      'Set horizontal CharacterBody velocity in _physics_process before move_and_slide(). End early on a wall slide collision.',
      'Use a timed movement ability within the current CharacterMovement setup. Keep movement prediction and correction in the same path.',
      'Buffer one key or pointer edge. Sweep the collider over each fixed time step, including the last partial step of the dash.'],
     'Try a second dash before landing, dash into a wall and dash after touching down. Only the last should start another burst.'],
    ['','','Light a wooden bridge with a torch. Keep the distant cave and water dark enough to read the silhouette of the player.',
     'Anchor the light just above the flame. Start with a radius of three character heights. Use a warm center and soft distance falloff. Let the nearest planks catch the light, block it behind solid stone and break up the reflection on the water. Use a smoothed noise signal with no more than 8% brightness variation. Avoid changing global exposure.',
     ['Use the project’s active lighting pipeline. For URP 2D, target the bridge layers with Light2D and check their lit sprite materials. In 3D use one local point light and the existing shadow budget.',
      'For a 2D scene use PointLight2D with a radial gradient texture and LightOccluder2D along rock edges. In 3D use OmniLight3D with a limited range.',
      'Use a local Point Light with inverse-square attenuation. Check exposure in the game camera. Drive the emissive flame and reflected highlight from the same intensity value.',
      'Reuse the renderer. For Canvas, composite a masked radial gradient over the nearby boards and a narrow rippled reflection below. In Three.js use one range-limited PointLight.'],
     'Turn off the torch. The highlight and reflection should vanish together. Walk behind the rock and check for light leaks.'],
    ['','','Give the knight one readable warning before the sword can deal damage. Keep the current reach and damage values.',
     'When a valid target enters range, face it, stop tracking, and raise the blade over 450 ms. Show a short glint near the end. Enable a swept hit test only during the next 120 ms, once per target. Recover for 650 ms before acquiring another target. An interruption must clear the active hit window immediately.',
     ['Use the current Animator and attack controller. Drive state changes from a single clock. Disable the damage volume on state exit and OnDisable.',
      'Drive the windup, strike and recovery in the enemy’s physics update. Coordinate AnimationPlayer with the existing attack Area and clear hit IDs on the next swing.',
      'Keep target acquisition in the current AI logic. Use a montage notify state for the damage window, sweep the weapon sockets and handle interrupted montage cleanup.',
      'Advance an explicit attack state with simulation time. Check the interval swept between ticks so a slow frame cannot skip a hit.'],
     'Step away during the windup, stay inside for a full swing, then interrupt the next swing. Expect zero hits, one hit and zero hits respectively.'],
    ['','','Send a gust across the mountain so the flag, snow and loose powder all move in the same direction.',
     'Use one wind signal. Ramp up over 450 ms, hold roughly one second and decay over 900 ms. Drift small distant flakes more slowly than large foreground flakes. Bend the flag away from its pinned edge. Lift powder only from exposed ridge edges. Reuse particles and do not change player physics.',
     ['Share a normalized gust value between the particle systems’ velocity modules and the flag material’s property block. Keep the particle simulation in the appropriate world space.',
      'Pass one gust value to the flag shader and the existing snow particle material. Use separate depth layers and a bounded particle count for the ridge.',
      'Send the same wind vector to a Niagara user parameter and the flag material. Mask displacement to zero at the pole and cap the ridge emitter.',
      'Use the existing frame clock for a shared wind function. Recycle flakes at viewport edges, cap long frame deltas and keep the pole-side flag vertices fixed.'],
     'Trigger a gust, pause and resume it, then wait three seconds. The flag should settle as the powder clears. Check again with reduced motion enabled.']
  ]
  demos.push(...extra)
  const labels=['Late jumps','Short hops','Landing dust','Air dash','Torchlight','Knight attack','Wind gust']
  const groups=['Movement','Movement','Movement','Movement','Lighting','Enemy AI','Weather']
  const mechanic=$('mechanic'),dialog=$('briefDialog'),engine=$('engine'),copy=$('copyExample'),label=copy.querySelector('span')
  let after=true,text='',timer
  let current=0
  function showPrompt(){
   const i=current,parts=demos[i]
   $('promptGroup').textContent=groups[i]+' demo'
   $('briefTitle').textContent=labels[i]
   const paragraphs=[engine.value+' · '+parts[2],parts[3],parts[4][engine.selectedIndex],'Playtest — '+parts[5]]
   text=paragraphs.join('\n\n')
   $('preview').replaceChildren(...paragraphs.map(s=>{const p=document.createElement('p');p.textContent=s;return p}))
   label.textContent='Copy prompt'
  }
  function openPrompt(i){
   current=i;showPrompt();dialog.showModal();track('engine',engine.value)
  }
  function render(){
   $('outcome').textContent=demos[mechanic.selectedIndex][after?1:0]
   $('after').setAttribute('aria-pressed',String(after));$('before').setAttribute('aria-pressed',String(!after))
   label.textContent='Copy prompt'
  }
  function play(){
   const rect=$('summit').getBoundingClientRect()
   if(rect.bottom>innerHeight+105||rect.bottom<rect.height*.58)$('demo').scrollIntoView({block:'end',behavior:'instant'})
   track('play',labels[mechanic.selectedIndex])
   window.uselyLeap?.(mechanic.selectedIndex,after)
  }
  mechanic.onchange=()=>{render();play()}
  $('after').onclick=()=>{after=true;render();play()}
  $('before').onclick=()=>{after=false;render();play()}
  $('jump').onclick=play
  document.querySelector('.demoLink').addEventListener('click',play)
  document.addEventListener('keydown',event=>{
   if(event.code==='Space'&&!event.repeat&&!document.querySelector('dialog[open]')&&event.target===document.body&&$('summit').getBoundingClientRect().bottom>0){event.preventDefault();play()}
  })
  $('openBrief').onclick=()=>openPrompt(mechanic.selectedIndex)
  engine.onchange=()=>{showPrompt();track('engine',engine.value)}
  copy.onclick=async()=>{
    try{await navigator.clipboard.writeText(text);track('copy',labels[current]);label.textContent='Copied'}
    catch{const range=document.createRange();range.selectNodeContents($('preview'));const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);label.textContent='Text selected · Copy to clipboard'}
    clearTimeout(timer);timer=setTimeout(()=>label.textContent='Copy prompt',2500)
  }
  let count=null,selected=0,custom=false
  const goals=[...document.querySelectorAll('.goal')],levels=goals.map(g=>Number(g.dataset.at))
  const names=goals.map(g=>g.querySelector('strong').textContent)
  const descriptions=['Give the fox a white winter coat in every scene.','Switch the forest from sunset to moonlight.','Try an air dash in the forest and copy the prompt.','Reveal pink crystals and a treasure chest beneath the bridge.','We’ll start inviting the first group of testers. We’ll send invitations in batches.']
  const claim=$('claim')
  function paintIcons(){
   for(const [i,g] of goals.entries()){
    const c=g.querySelector('canvas').getContext('2d')
    const pix=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
    if(i===0){
     const restore=window.uselyFrost
     window.uselyFrost=true;window.drawFox(c,21,25,0,'idle',1);window.uselyFrost=restore
    }
    if(i===1){
     for(let y=-10;y<=10;y++)for(let x=-10;x<=10;x++)if(x*x+y*y<108&&(x-5)**2+(y+4)**2>75)pix(18+x,14+y,1,1,y<7?'#ffe187':'#fca046')
     for(const [x,y] of [[25,7],[32,15],[7,5]]){pix(x-1,y,3,1,'#fff3b1');pix(x,y-2,1,5,'#fff3b1')}
    }
    if(i===2){
     for(let j=0;j<3;j++)pix(3+j*3,9+j*5,13,2,'#ffa56b')
     for(let j=-9;j<=9;j++)for(let k=0;k<2;k++)pix(19+9*k-Math.abs(j),13+j,6,1,k?'#fff5b4':'#ff7a45')
    }
    if(i===3){
     for(let j=0;j<3;j++)for(let y=0;y<=17;y++){
      const x=20+(j-1)*8,top=j===1?2:8,w=Math.max(1,Math.min(y,4,18-y)),dx=Math.round((j-1)*(17-y)/5)
      pix(x+dx-w,top+y,w,1,'#ffb6f3');pix(x+dx,top+y,w+1,1,'#c27ae2')
     }
    }
    if(i===4){
     pix(11,4,2,22,'#f8de9c');pix(9,3,6,3,'#ffefb2');pix(8,25,9,2,'#f8de9c')
     for(let y=0;y<11;y++)pix(13,6+y,18-Math.min(y,10-y),1,y>7?'#bf4731':'#ff7246')
     pix(18,11,6,2,'#ffefb2');pix(20,9,2,6,'#ffefb2')
    }
   }
  }
  paintIcons()
  function updateMap(n){
   const previous=count
   count=n
   const upcoming=levels.findIndex(level=>n<level)
   if(!custom)selected=upcoming<0?4:upcoming
   if(n>=100&&mechanic.options.length===3)mechanic.add(new Option('Air dash'))
   if(n<100&&mechanic.options.length>3){mechanic.remove(3);render()}
   if(previous!==n){
    if(n<25)window.uselyFrost=false
    if(n<50)window.uselyNight=false
    if(previous>=25&&n<previous)window.uselyClothes?.()
    if((n>=250)!==(previous>=250))scenes[0]?.refresh()
   }
   const next=upcoming<0?500:levels[upcoming]
   $('trailTally').textContent=upcoming<0?n.toLocaleString()+' on the waitlist':n.toLocaleString()+' / '+next+' signups'
   const start=levels[upcoming-1]||0
   const fraction=(n-start)/(next-start)
   const part=upcoming<0?1:matchMedia('(max-width:600px)').matches?(upcoming+fraction)/5:((upcoming?2*upcoming-1:0)+fraction*(upcoming?2:1))/9
   document.querySelector('.trailTrack').style.setProperty('--progress',(100*part)+'%')
   refreshGoals()
  }
  function refreshGoals(){
   const ready=count!==null&&count>=levels[selected]
   goals.forEach((el,i)=>{
    const unlocked=count!==null&&count>=levels[i]
    el.classList.toggle('earned',unlocked)
    el.setAttribute('aria-pressed',String(selected===i))
    el.setAttribute('aria-label',names[i]+' · '+levels[i]+' signups'+(unlocked?' · unlocked':''))
   })
   const prefix=count===null?'':ready?(selected===4?'Goal reached. ':'Unlocked. '):(levels[selected]-count)+' more '+(levels[selected]-count===1?'signup':'signups')+'. '
   $('explain').textContent=prefix+descriptions[selected]
   claim.href=ready?['#summit','#summit','#demo','#cave','#join'][selected]:'#join'
   claim.textContent=ready?[window.uselyFrost?'Use red fox':'Use arctic fox',window.uselyNight?'Show sunset':'Show night sky','Try air dash','Visit the grotto','Join the waitlist'][selected]:'Join the waitlist'
  }
  goals.forEach((el,i)=>el.onclick=()=>{custom=true;selected=i;refreshGoals()})
  claim.onclick=e=>{
   if(count===null||count<levels[selected]||selected===4)return
   e.preventDefault()
   if(selected<2){
    if(selected===0)window.uselyFrost=!window.uselyFrost
    else window.uselyNight=!window.uselyNight
    window.uselyClothes?.()
    scenes.forEach(s=>s.refresh())
    refreshGoals()
    $('summit').scrollIntoView({block:'end'})
   }else if(selected===2){
    mechanic.selectedIndex=3;after=true;render();play()
   }else $('cave').scrollIntoView({block:'center'})
  }
  const reduce=matchMedia('(prefers-reduced-motion: reduce)'),narrow=matchMedia('(max-width:850px)')
  function chapter(el,i){
    const kind=4+i,cv=el.querySelector('canvas'),buttons=[...el.querySelectorAll('[data-compare]')]
    let active=false,improved=true,started=-1,last=-1,frame=0,draw,w,h,played=false
    const refresh=()=>{
     const r=cv.getBoundingClientRect()
     if(!r.width||!r.height)return
     const mobile=narrow.matches
     const scale=mobile?Math.max(1.75,r.width/355):Math.min(4,Math.max(2.05,r.width/552))
     const W=Math.round(r.width/scale),H=Math.round(r.height/scale)
     if(W!==w||H!==h||!draw){
      w=cv.width=W;h=cv.height=H
      draw=[window.uselyCave,window.uselyCastle,window.uselyPeak][i](cv.getContext('2d',{alpha:false}),W,H,mobile)
     }
     once(performance.now())
    }
    function once(now){
     const phase=started<0?99:Math.max(0,(now-started)/1000)
     draw?.(reduce.matches?0:now/1000,improved,phase,count>=250)
    }
    const step=now=>{
     frame=0
     if(!active||document.hidden)return
     if(now-last>=32){last=now;once(now)}
     if(!reduce.matches||(started>=0&&now-started<2500))schedule()
    }
    function schedule(){if(!frame&&active&&!document.hidden)frame=requestAnimationFrame(step)}
    function playScene(user){
     started=performance.now()
     if(user){track('play',labels[kind]);played=true}
     if(!draw)refresh()
     once(started);schedule()
    }
    const observer=new IntersectionObserver(([entry])=>{
     active=entry.isIntersecting
     if(active){
      if(!draw)refresh()
      if(!played&&!reduce.matches&&entry.intersectionRatio>=.55){
       played=true;playScene(false)
      }
      schedule()
     }
    },{threshold:[0,.55]})
    observer.observe(cv)
    new ResizeObserver(()=>{if(active)refresh();else draw=null}).observe(cv)
    document.addEventListener('visibilitychange',schedule)
    reduce.addEventListener('change',schedule)
    buttons.forEach(b=>b.onclick=()=>{
     improved=b.dataset.compare==='after'
     buttons.forEach(btn=>btn.setAttribute('aria-pressed',String(btn===b)))
     el.querySelector('.legend p').textContent=el.dataset[b.dataset.compare]
     playScene(true)
    })
    el.querySelector('.replay').onclick=()=>playScene(true)
    el.querySelector('.showWorld').onclick=()=>openPrompt(kind)
    return {refresh}
  }
  const scenes=Array.from(document.querySelectorAll('.chapter'),chapter)
  $('privacyBtn').onclick=()=>$('privacy').showModal()
  document.querySelectorAll('a[href="#join"]').forEach(a=>a.addEventListener('click',()=>{if(!form.hidden&&a.hash==='#join')form.elements.email.focus({preventScroll:true})}))
  render()
})()
