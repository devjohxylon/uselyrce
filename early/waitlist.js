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
  const samples = [
    ['Make jumps forgiving at ledge edges without changing jump height or gravity.',
     'Start with 90 ms of coyote time after leaving a ledge and a 110 ms jump buffer before landing. Expose both values for tuning. Consume a press once and clear the grace window on a successful jump.',
     ['Use the existing controller’s grounded check. Capture jump presses in Update or the input action callback, then consume them in the motor’s movement tick.',
      'Capture the jump action once. Update the grace timer in _physics_process using floor state from move_and_slide().',
      'Use the existing Character Movement Component. Start the grace window on a walking-to-falling transition and exclude intentional jumps.',
      'Queue the initial keydown or touch press. Ignore key repeats and use simulation time for both windows.',
      'Read the existing movement code first. Record press time separately from the grounded state and use elapsed time instead of a frame count.'],
     'Test a press 60 ms after stepping off, 80 ms before landing, and 180 ms after leaving. The first two should jump once. The last should fail. Holding jump must never auto-repeat.'],
    ['Add one shortcut to the existing race course. A clean run should save a second, while a missed landing should cost at least two.',
     'Branch before a familiar corner. Mark the takeoff with worn tire tracks and keep the normal turn visible. Rejoin before the same mandatory checkpoint. Keep the car’s handling unchanged.',
     ['Use trigger colliders to record split times. Reuse the current Rigidbody and respawn path.',
      'Place Area3D gates at the split and merge. Use body_entered signals to record the player’s times.',
      'Use two Trigger Boxes and the existing vehicle pawn. Record overlap times in the race manager.',
      'Check swept intersections against each gate during the simulation tick so fast cars cannot skip a gate.',
      'Use two invisible gates and the existing race timer. Keep checkpoint ordering intact.'],
     'Time five runs each way. Miss the shortcut deliberately, respawn and reverse across the gates. Verify lap count, checkpoint order and the time penalty.'],
    ['Prototype a survival game on a floodplain. You have three air tanks and one minute until the last ferry departs.',
     'An air tank can keep you submerged for ten seconds or float one crate to the surface. The nearest crate contains a map. The farthest holds the engine part the ferry needs. Surface with the part in time to win.',
     ['Block out one scene in Unity. Give one component ownership of tank spending and the departure timer. Use trigger volumes for crate pickups.',
      'Use a single Godot scene with Area3D interactions and a Timer. Signal the HUD after the game state changes.',
      'Use a single level with interactable crate actors. Keep tank count and the timer in one authoritative Blueprint.',
      'Use one canvas, a fixed simulation step, and a single state object for oxygen, cargo and the ferry clock.',
      'Use placeholder shapes, a single scene and one owner for tank state.'],
     'Show tank count and time remaining. Test spending the last tank on a crate, returning empty-handed and restarting after timeout. Each retry must restore the three tanks and all crates.']
  ]
  let chosen = 0, text = '', timer
  const copy = $('copyExample'), label = copy.querySelector('span')
  function draw(){
    const engine = $('engine'), [goal,change,detail,test] = samples[chosen]
    const parts = [engine.value+' · '+goal,change+' '+detail[engine.selectedIndex],'Playtest — '+test]
    text = parts.join('\n\n')
    $('preview').replaceChildren(...parts.map(s=>{const p=document.createElement('p');p.textContent=s;return p}))
    label.textContent='Copy prompt'
  }
  $('scenarios').querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{
    chosen=Number(b.dataset.choice)
    for(const other of b.parentElement.children)other.setAttribute('aria-pressed',String(other===b))
    draw()
  }))
  $('engine').addEventListener('change',draw)
  copy.onclick=async()=>{
    try{await navigator.clipboard.writeText(text);label.textContent='Copied'}
    catch{const range=document.createRange();range.selectNodeContents($('preview'));const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);label.textContent='Text selected'}
    clearTimeout(timer);timer=setTimeout(()=>label.textContent='Copy prompt',2500)
  }
  $('privacyBtn').onclick=()=>$('privacy').showModal()
  draw()
})()
