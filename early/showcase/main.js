import './waitlist.js'
// Every encoded frame contains two views, After on top. Changing take never
// seeks, starts another decoder, or creates a competing network request.
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const D=$('#demo'),v=$('video'),view=$('#viewer'),privacy=$('#privacy'),rail=$('#rail'),scrollBox=$('#sceneScroll')
const motion=matchMedia('(prefers-reduced-motion: reduce)'),dataSaver=navigator.connection?.saveData===true
const seek=$('#seek'),glyph=name=>'<svg aria-hidden="true"><use href="#'+name+'"/></svg>'
const groups=[
 [
  ['shore','Beach','Ocean','Wet sand',4.667,
   'Roll waves up a sandy beach and let the foam recede.',
   'Store wetness in shore coordinates. After each wave, multiply by exp(−0.28 × Δt) with Δt in seconds. Darken wet sand and increase reflections at grazing angles.',
   'The sand remembers where the wave was',
   'With a drying rate of 0.28 per second, the wetness mask should retain 75.6% after one second. A separate Godot 4.8 test reproduced that value at 30, 60 and 120 updates per second.',
   'A 32 × 32 patch of exposed sand stayed darker for 65 frames. At the marked frame, mean luma fell from 165 to 95. A dry patch farther inland changed by less than one level.'],
  ['surf','Buoy','Ocean','Wave impact',.667,
   'Make the buoy rise and tilt with the swell.',
   'Preserve the buoy’s motion. Sample water depth at 156 rim points. Scale spray velocity with the local submersion rate and advect foam across the wave surface.',
   'Spray starts on the closing side',
   'Four height probes drive heave and tilt. The rim samples measure how quickly water rises relative to the hull. Faster entry throws up a larger sheet. The foam fades over roughly 1.8 seconds.',
   'In this frame, 6,222 of 6,308 large brightness changes fall in the lower-right quarter around the impact. The light and camera stay in sync.'],
  ['below','Underwater','Diving','Bubbles',4.667,
   'Show the underside of the buoy and its mooring chain.',
   'Emit bubbles in a ring below the waterline. Vary rise speed and lateral drift. Depth-test against the hull and fade particles at the displaced surface.',
   'Bubbles pass behind the hull',
   'The bubbles rise at two rates. A depth test rejects fragments behind solid surfaces. A separate lighting pass adds shafts of sunlight.',
   'Switch views and watch the lower edge of the hull. The rim should stay solid while the surrounding water fills with bubbles. The two views share a camera and timestamp.'],
  ['reef','Kelp','Kelp forest','Kelp bed',4.667,
   'Follow the mooring chain down to a bed of kelp.',
   'Place fish in four depth bands with staggered swim cycles. Reverse the far school’s heading and depth-test the fish against the chain and kelp.',
   'The school has depth',
   'Nearby fish cross the foreground faster than distant fish. Individual tail phases prevent the entire school from turning in sync.',
   'Toggle the fish. The outlines of the kelp and chain should stay put. In this frame 96% of the pixels stay within eight luma levels.']
 ],[
  ['rig','Swing','Construction','Load swing',3.2,'Move the slab across the site with the crane.','Model the suspended load as a damped pendulum with variable cable length. Integrate at 192 Hz so the slab overshoots when the trolley brakes.','Inertia carries the load','The reference advances eight physics steps per rendered frame.','Compare the load center with the trolley after braking. The cable should slope before the load settles.'],
  ['hook','Hook','Rigging','Hook assembly',4.1,'Show the crane hook carrying the slings.','Seat the master link in the hook saddle. Rotate the hook on its swivel while the axle cap and all eight bolts stay fixed to the cheek plate.','Separate the rotating parts','The hook can turn independently of the pulley block. The cap and the stripes share the plate’s local frame.','Track a single bolt against the painted plate as the camera moves. It should stay in the same place.'],
  ['deck','Placement','Placement','Landing',4,'Lower the concrete slab and lift it again.','Ease the slab onto the timber supports. Tighten contact shadows as the gap closes, hold the load briefly, then lift clear.','The shadow reveals the gap','The shadow should close against the support as the slab lands.','Check the edges of the timbers and the gap below the slab as it settles.']
 ],[
  ['pvp','Peek','PvP','Corner peek',3.2,'Step out from behind the container and aim.','Ease into a lateral lean with a slight camera roll. Blend the optic into alignment on the first peek and keep it lowered on the second.','Sight alignment follows the pose','The sight housing, lens and mount share one transform. The dot is gated by eye alignment.','Pause the second peek. The lowered lens should stay clear of the reticle.'],
  ['optic','Recovery','Optic','Sight recovery',2.55,'Hold the other player in the scope, then pull back.','Apply a recoil impulse and damp the sight’s return. On hit, transfer the opponent’s current pose to a constrained 14-point ragdoll.','One continuous pose','The hit triggers recoil and the fall on the same simulation clock.','Compare the opponent’s position before and after the shot. The uniform should stay consistent through the fall.'],
  ['third','Smoke','Other','Smoke screen',3.4,'Have the canister bounce and release a puff of smoke.','Emit smoke along the rolling canister’s path. Advect each plume downwind and integrate opacity through depth until the lane clears.','Visibility changes over time','Pockets of smoke expand and drift from the moving source.','Look through the lane as the smoke thickens. The opponent should disappear, then come back into view.']
 ],[
  ['harbor','Harbor','Main menu','Harbor menu',3.45,'Put a tugboat behind the menu at dusk.','Keep the helm visible through the glass. Raise reflectance at grazing angles, add slanted rain and spawn spray where waves meet the hull.','Match the weather to the menu','The helm sits behind the reflective windows. Rain, drifting exhaust and contact spray follow the harbor scene.','Compare the windows and the waterline. The menu labels should match the weather.'],
  ['harbor','Dispatch','Dispatch','Dispatch',3.45,'Show a dispatch menu over a harbor at dusk.','Keep the route overlay anchored while the tug moves. Add rain and light the cabin behind reflective glass without reducing chart contrast.','Keep the chart readable','The chart uses a separate screen-space layer above the boat.','Select a second job. Check that the route endpoint and distance update together.'],
  ['harbor','Settings','Settings','Settings',3.45,'Let me adjust the harbor brightness.','Apply exposure to the harbor layer only. Preserve menu contrast while previewing brighter cabin lights and reflected highlights in the rain.','Scope the brightness change','The brightness preference changes the rendered background independently of the controls.','Move the slider between its limits and check the text contrast. Reset to return to the original view.']
 ]]
let group=0,shot=0,before=false,running=!motion.matches&&!dataSaver,still=false,active=false,job=0,accepted=-1
let roadReturn=null
let selected='',timer,dragging=false,frameLock=false,frameRAF=0,returnToPlay=false
const current=()=>groups[group][shot]
const file=name=>new URL(name,import.meta.url).href
const canPlay=()=>running&&active&&!document.hidden&&!privacy.open&&!dragging&&!(group===3&&still)
function sync(){
 const play=canPlay()
 if(play){
  if(!v.hasAttribute('src'))v.src=file(selected+'.mp4')
  if(v.paused)v.play().catch(e=>{if(e.name==='NotAllowedError'&&canPlay()){running=false;sync()}})
 }else v.pause()
 const on=running&&!(group===3&&still)
 $('#toggle').innerHTML=glyph(on?'pause':'play')
 $('#toggle').setAttribute('aria-label',on?'Pause':'Play')
}
function progress(){
 if(dragging)return
 seek.max=v.duration||(+group?8:10)
 seek.value=v.currentTime
 seek.style.setProperty('--pos',v.currentTime/+seek.max*100+'%')
}
function metrics(){
 clearTimeout(timer)
 if(active&&!document.hidden)timer=setTimeout(()=>{
  if(!document.hidden&&active&&!privacy.open)document.dispatchEvent(new CustomEvent('chapterMetric',{detail:{kind:'play',item:current()[2]}}))
 },1100)
}
function moveTime(seconds){
 if(!v.hasAttribute('src'))v.src=file(selected+'.mp4')
 if(!v.readyState&&v.paused){v.preload='auto';v.load()}
 const expected=selected
 const seekTo=()=>{if(selected===expected){v.currentTime=Math.min(seconds,v.duration-.005);progress()}}
 if(v.readyState)seekTo();else v.addEventListener('loadedmetadata',seekTo,{once:true})
}
function changeTake(value){
 before=value
 D.classList.toggle('before',value)
 $('#plain').setAttribute('aria-pressed',String(value))
 $('#enhanced').setAttribute('aria-pressed',String(!value))
 if(accepted===-1)$('#currentJob').textContent='Evening watch  ·  18:40  ·  '+(before?'Overcast':'Light rain')
}
function details(){
 const [id,title,kind,desc,time,old,newer,heading,model,check]=current()
 $('#detailName').textContent=desc
 $('#case').textContent=heading
 $('#claim').textContent=model
 $('#watch').textContent=check
 $('#sample').textContent=group===0?'Reference frame  /  '+time.toFixed(2)+' s':'Playtest  /  '+desc
 const last=shot===groups[group].length-1
 $('.step span').textContent=last?'End of collection':'Scroll for the next scene'
 $('#next').textContent=last?'First scene':'Next scene'
 $('#proof').dataset.measure=String(group===0)
 $('#inspect').innerHTML=glyph('focusIcon')+(view.open?'Key frame':'Inspect frame')
 D.classList.toggle('measured',frameLock&&id==='shore')
}
function changeChapter(index,updateScroll=true){
 shot=index
 const [id,title,kind,desc,time,old,newer]=current()
 const name=id==='shore'&&matchMedia('(max-width:680px)').matches?'sand':id
 D.dataset.shot=id
 D.setAttribute('aria-label',desc+' comparison')
 $('#oldText').textContent=old;$('#newText').textContent=newer
 $('#port').hidden=group!==3
 $('#chart').hidden=group!==3||shot!==1
 all('.dockContent').forEach((x,i)=>x.hidden=shot!==i)
 all('#shots button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===shot)))
 const needsSwap=selected!==name
 if(needsSwap){
  selected=name
  v.pause()
  v.removeAttribute('src');v.load()
  v.hidden=false
  v.poster=file(name+'.jpg')
  $('.take').style.backgroundImage='url("'+v.poster+'")'
  progress()
 }
 if(frameLock)moveTime(time)

 if(view.open&&updateScroll)scrollBox.scrollTo({top:getComputedStyle(rail).position==='static'?0:shot*scrollBox.clientHeight*.75,behavior:'instant'})
 changeTake(before);details();sync();metrics()
}
function setGroup(g,start=0){
 group=g
 $('#group').selectedIndex=group
 $('#groupLabel').textContent=$('#group').selectedOptions[0].textContent
 $('#groupIcon use').setAttribute('href',group?'#layers':'#wave')
 $('#shots').replaceChildren(...groups[group].map((data,i)=>{
  const b=document.createElement('button')
  b.type='button';b.textContent=data[1];b.onclick=()=>changeChapter(i)
  return b
 }))
 rail.style.setProperty('--scenes',groups[group].length)
 changeChapter(start)
}
function inspect(){
 if(!view.open)openViewer(true)
 frameLock=true;running=false;sync();moveTime(current()[4]);details()
}
function unlock(){
 frameLock=false;D.classList.remove('measured')
}
function playPause(){
 unlock()
 if(group===3&&still){$('#still').checked=false;adjust();running=true}else running=!running
 sync()
}
function openViewer(pause=false){
 returnToPlay=running
 if(pause){frameLock=true;running=false}
 $('#mount').append(D);view.showModal()
 $('#expandFilm').innerHTML=glyph('collapse')
 $('#expandFilm').setAttribute('aria-label','Close expanded scene')
 scrollBox.scrollTop=getComputedStyle(rail).position==='static'?0:shot*scrollBox.clientHeight*.75
 details();active=true;sync()
}
view.addEventListener('close',()=>{
 $('#demoPlace').append(D)
 $('#expandFilm').innerHTML=glyph('expand')
 $('#expandFilm').setAttribute('aria-label','Expand scene')
 if(frameLock)running=returnToPlay
 unlock()
 if(roadReturn){
  const saved=roadReturn
  roadReturn=null
  running=false
  active=false
  setGroup(saved.group,saved.shot)
  changeTake(saved.before)
  if(saved.source&&saved.position>0)moveTime(saved.position)
  running=saved.running
  sync()
  saved.link.focus({preventScroll:true})
 }else{
  details();sync()
  $('#expandFilm').focus({preventScroll:true})
 }
})
scrollBox.addEventListener('scroll',()=>{
 if(!view.open||frameRAF||getComputedStyle(rail).position==='static')return
 frameRAF=requestAnimationFrame(()=>{
  frameRAF=0
  const n=Math.min(groups[group].length-1,Math.max(0,Math.round(scrollBox.scrollTop/(scrollBox.clientHeight*.75))))
  if(view.open&&n!==shot)changeChapter(n,false)
 })
},{passive:true})
$('#next').onclick=()=>changeChapter((shot+1)%groups[group].length)
$('#closeView').onclick=()=>view.close()
$('#expandFilm').onclick=()=>view.open?view.close():openViewer()
$('#inspect').onclick=inspect
$('#toggle').onclick=playPause
$('#plain').onclick=()=>changeTake(true)
$('#enhanced').onclick=()=>changeTake(false)
$('#group').onchange=e=>setGroup(e.target.selectedIndex)
v.muted=true
v.ontimeupdate=progress
v.onloadedmetadata=progress
v.onerror=()=>{if(v.getAttribute('src')&&v.error){v.hidden=true;running=false;sync()}}
seek.oninput=()=>{unlock();moveTime(Number(seek.value));seek.style.setProperty('--pos',seek.value/seek.max*100+'%');sync()}
seek.onpointerdown=()=>{dragging=true;sync()}
const stopDragging=()=>{if(dragging){dragging=false;sync()}}
for(const type of ['pointercancel','pointerup','blur'])window.addEventListener(type,stopDragging)
motion.onchange=()=>{running=!motion.matches;sync()}
document.addEventListener('visibilitychange',()=>{sync();metrics()})
new IntersectionObserver(([e])=>{active=e.isIntersecting;sync();metrics()},{threshold:0}).observe($('#picture'))
$('#privacyBtn').addEventListener('click',sync);privacy.addEventListener('close',sync)
function hash(){if(location.hash==='#analytics'&&!privacy.open)$('#privacyBtn').click()}
addEventListener('hashchange',hash)
for(const a of all('a[href="#join"]'))a.addEventListener('click',()=>{if(!$('#signup').hidden)$('#signup input[type=email]').focus({preventScroll:true})})

const jobs=[
 ['Tow a barge','Take the timber barge from berth 06 to the inner basin. Keep the towline clear of the fuel pier.','M95 163L175 154L239 112L338 100',338,100,'1.4 NM · 12 MIN'],
 ['Mark a channel','Replace the missing marker at the south cut before the next ferry enters the channel.','M95 163L190 168L216 228L291 240',291,240,'0.9 NM · 08 MIN']
]
function pick(i){
 job=i
 const [title,brief,d,x,y,a]=jobs[i]
 $('#brief').textContent=brief
 $('#trail').setAttribute('d',d)
 $('#destination').setAttribute('cx',x);$('#destination').setAttribute('cy',y)
 $('#arrival').textContent=a
 all('[data-job]').forEach((btn,j)=>btn.setAttribute('aria-pressed',String(i===j)))
}
for(const btn of all('[data-go]'))btn.onclick=()=>changeChapter(+btn.dataset.go)
for(const btn of all('[data-job]'))btn.onclick=()=>pick(+btn.dataset.job)
$('#log').onclick=()=>{
 $('#logNote').hidden=!$('#logNote').hidden
 $('#log span').textContent=$('#logNote').hidden?'+':'−'
}
$('#accept').onclick=()=>{
 accepted=job;$('#currentJob').textContent='Assigned   /   '+jobs[job][0]+'   ·   '+jobs[job][5]
 $('#dock .manifest strong').textContent='Change job'
 changeChapter(0)
}
function adjust(save=true){
 const value=Number($('#light').value)
 still=$('#still').checked
 $('#percent').textContent=value+'%'
 D.style.setProperty('--light',value+'%')
 $('#light').style.setProperty('--pos',((value-65)/75)*100+'%')
 if(save)try{localStorage.setItem('usely-harbor',JSON.stringify([value,still]))}catch{}
 sync()
}
$('#still').onchange=$('#light').oninput=()=>adjust()
$('#defaultSettings').onclick=()=>{$('#light').value=100;$('#still').checked=false;adjust()}
try{
 const [level,still]=JSON.parse(localStorage.getItem('usely-harbor')||'[100,false]')
 $('#light').value=level;$('#still').checked=still===true
}catch{}
pick(0);setGroup(0);adjust(false);hash()

// Use the same viewer and decoder for previews opened from the roadmap.
const milestones=all('.milestones button')
function selectMilestone(tab,focus=false){
 for(const item of milestones){
  const chosen=item===tab
  item.tabIndex=chosen?0:-1
  item.setAttribute('aria-selected',String(chosen))
  $('#'+item.getAttribute('aria-controls')).hidden=!chosen
 }
 if(focus)tab.focus({preventScroll:true})
}
milestones.forEach((tab,i)=>{
 tab.onclick=()=>selectMilestone(tab)
 tab.onkeydown=e=>{
  const index={ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:milestones.length-1}[e.key]
  if(typeof index!=='number')return
  e.preventDefault()
  selectMilestone(milestones[(index+milestones.length)%milestones.length],true)
 }
})
// Recorded from the isolated Godot 4.8 mask replay. These are data points,
// independent of the background film and the visitor's actual refresh rate.
const wetResults={30:[86.9,75.6],60:[75.6,75.6],120:[57.1,75.6]}
const rates=all('[data-wet-rate]')
for(const button of rates)button.onclick=()=>{
 const pair=wetResults[button.dataset.wetRate]
 rates.forEach(item=>item.setAttribute('aria-pressed',String(item===button)))
 all('.wetBars i').forEach((bar,i)=>bar.style.width=pair[i]+'%')
 all('.wetBars output').forEach((value,i)=>value.textContent=pair[i].toFixed(1)+'%')
}
for(const link of all('.roadShot'))link.onclick=()=>{
 if(view.open)return
 roadReturn={link,group,shot,before,running,position:v.currentTime,source:!!v.getAttribute('src')}
 running=false
 setGroup(Number(link.dataset.collection),Number(link.dataset.chapter))
 changeTake(false)
 running=!motion.matches&&!dataSaver
 if(!running)inspect()
 else openViewer()
}
