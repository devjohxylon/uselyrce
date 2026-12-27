(() => {
  const $ = id => document.getElementById(id)
  const form = $('signup'), status = $('response')
  if (!form || form.dataset.ready) return
  form.dataset.ready = '1'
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
        body: JSON.stringify({email,company:form.elements.company.value}),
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
      if(seq===latest&&Number.isSafeInteger(count)&&count>=0)$('countText').textContent=count.toLocaleString('en-US')+' on the waitlist'
    }catch{ /* Leave the link available during a service interruption. */ }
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
  const mechanic=$('mechanic'),dialog=$('briefDialog'),engine=$('engine'),copy=$('copyExample'),label=copy.querySelector('span')
  let after=true,text='',timer
  function render(){
   const i=mechanic.selectedIndex,parts=demos[i]
   $('briefTitle').textContent=mechanic.value
   const paragraphs=[engine.value+' · '+parts[2],parts[3],parts[4][engine.selectedIndex],'Playtest — '+parts[5]]
   text=paragraphs.join('\n\n')
   $('preview').replaceChildren(...paragraphs.map(s=>{const p=document.createElement('p');p.textContent=s;return p}))
   $('outcome').textContent=parts[after?1:0]
   $('after').setAttribute('aria-pressed',String(after));$('before').setAttribute('aria-pressed',String(!after))
   label.textContent='Copy prompt'
  }
  function play(){
   const rect=$('summit').getBoundingClientRect()
   if(rect.bottom>innerHeight+105||rect.bottom<rect.height*.58)$('demo').scrollIntoView({block:'end',behavior:'instant'})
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
  $('openBrief').onclick=()=>{render();dialog.showModal()}
  engine.onchange=render
  copy.onclick=async()=>{
    try{await navigator.clipboard.writeText(text);label.textContent='Copied'}
    catch{const range=document.createRange();range.selectNodeContents($('preview'));const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);label.textContent='Text selected · Copy to clipboard'}
    clearTimeout(timer);timer=setTimeout(()=>label.textContent='Copy prompt',2500)
  }
  $('privacyBtn').onclick=()=>$('privacy').showModal()
  document.querySelectorAll('a[href="#join"]').forEach(a=>a.addEventListener('click',()=>{if(!form.hidden)form.elements.email.focus({preventScroll:true})}))
  render()
})()
