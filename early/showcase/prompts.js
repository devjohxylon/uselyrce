import {motion} from './engines.js'
export const engines=Object.keys(motion)
export const library=[
 {
  id:'ocean',title:'Ocean buoyancy',type:'Build',summary:'Make a buoy lean into the swell without snapping to every ripple.',
  alt:'A steel buoy riding a swell. Each side of the float rises and falls as waves pass underneath.',
  task:'Make the red navigation buoy feel heavy. A crest should lift the near side of the float first. The mast should lean a moment later, coast through upright and settle without a visible snap.',
  steps:[
   ['Share the water surface','Find the displacement function used to render the sea. Query it at the same simulation time as the physics step. For horizontal wave displacement, solve backward from each probe’s world position to the source coordinates. Keep centimeter-scale ripples in the normal map. They should not steer a five-meter mast.'],
   ['Set the waterline','Start with four probes on a 1 m radius, each 0.45 m below the intended waterline. For mass m and gravity g, set each spring rate k to m × g / (4 × 0.45). Set damping c to 2 × 0.74 × √(k × m / 4). Use meters for this calculation.'],
   ['Resolve each contact','For a submerged probe, apply max(0, k × depth + c × (vertical water speed − vertical probe speed)) upward at the probe. A dry probe contributes zero force. Keep the center of mass low and let the hull rotate. Preserve any existing mooring constraint.']
  ],
  engine:0,
  test:'In still water the float should settle within 2 cm of its marked line. Send a 0.55 m amplitude, 4 s cross-swell through it. Record the tilt and immersion at 30, 60 and 120 render fps with a fixed physics rate. Look for a delayed roll, a stable mean waterline and no energy gain over ten cycles.'
 },
 {
  id:'foam',title:'Breaking waves',type:'Build',summary:'Form whitecaps on steep crests and leave broken trails behind them.',
  alt:'A low shot across the surface of dark water, with short wind chop above rolling waves and foam at the crests.',
  task:'Break up the clean, repeating ocean surface. Let dark water gather on the windward face, brighten the thin crest as light passes through it, then shear a short trail of foam off the back.',
  steps:[
   ['Separate the scales','Retain the existing water geometry. For a test patch combine a dominant 24 m swell, a 7 m crossing wave at 32° and 0.1–0.4 m ripples in shading only. Give them different speeds using deep-water dispersion. Keep wavelength independent of camera distance.'],
   ['Emit at compression','Use the determinant of the horizontal displacement Jacobian to detect converging surface points. Start foam when it drops below 0.65 and saturate at 0.30. Gate generation to raised, steepening crests. Carry existing foam down the face after fresh emission stops.'],
   ['Shade the wake','Start with a 512 × 512 history texture over 64 m. Advect it in world space with local flow. Decay old coverage by 2 raised to (−deltaTime / 0.8). Max it with the new mask. Use two drifting noise scales to tear openings in the foam. Increase roughness where bubbles collect and soften reflections at grazing angles.']
  ],
  engine:1,
  test:'Record a ten-second pass against a stationary rock. Move the camera sideways. Foam should remain attached to the moving water. Disable emission and verify that coverage falls to 25% after 1.6 seconds. Check the far shoreline for shimmer and visible texture seams.'
 },
 {
  id:'lantern',title:'Beacon lighting',type:'Build',summary:'Pulse a rain-soaked signal lamp without brightening the entire scene.',
  alt:'A close shot of the lamp on a rolling steel tower. Red light pulses through the glass and along the wet rails.',
  task:'Light the buoy’s signal lamp through ribbed red glass. When it fires, a hot center should appear behind the lens, the wet rim should catch a narrow reflection and the cloud behind the lamp should stay dark.',
  steps:[
   ['Keep one clock','Use a 1.25 second cycle. Rise smoothly from zero to full output over 70 ms, hold until 260 ms, then fade to zero by 550 ms. Sample absolute simulation time modulo the cycle so all parts remain in phase. Expose period, peak and falloff.'],
   ['Control the spill','Drive a warm emissive core, a dim red outer lens and one local light from that envelope. Start with a 2 m light radius. Keep the steel guard opaque. Make individual ridges visible even at peak output. Use roughness variation and vertical water streaks so highlights break across the paint.'],
   ['Preserve exposure','Keep bloom below the width of the housing. Occlude glow behind solid geometry. Use the project’s exposure settings and check against a fixed exposure reference before adjusting the lamp. Include a steady, low-intensity accessibility option.']
  ],
  engine:[
   'Cache the lens Renderer, the property ID used by its current shader and the nearby Light. Set a per-renderer emission value through MaterialPropertyBlock where supported. Avoid creating a new material every frame. Keep post-processing changes local to the test camera.',
   'Create the Dynamic Material Instance once on BeginPlay. Pass the pulse to an emissive scalar and the local Point Light intensity. Keep the Fresnel term on the glass shell, with opaque bars writing depth. Use a fixed-exposure Post Process Volume for the comparison only.',
   'Use one instance uniform on a spatial ShaderMaterial for the glass. Drive the core and OmniLight3D.light_energy from a shared phase value. Set the range in meters. Keep the guard depth-tested and use the existing WorldEnvironment glow settings.',
   'Use MeshStandardMaterial for the housing and a separate emissive material for the lens. Update emissiveIntensity and a finite-distance PointLight from the same normalized envelope. If the project already uses a composer, set the bloom threshold before tone mapping. Avoid a new render loop.'
  ],
  test:'Capture at 0, 70, 260, 550 and 1,250 ms. The first and last light values must match. Pass a solid plate in front of the lamp and confirm there is no visible halo through it. Check the pulse timing at 30 and 120 fps.'
 },
 {
  title:'Camera jitter',type:'Fix',summary:'Stop the horizon from tilting every time the tracked object rolls.',
  task:'Remove camera jitter when following a floating object. Keep the subject readable while the world stays level. The player should see the mast sway across the frame without the horizon following it.',
  steps:[
   ['Reproduce the fault','Run a slow cross-swell at a fixed physics rate. Log the target’s physics pose, rendered pose, camera height and horizon angle. Check for a camera inheriting roll from the hull, updates in the wrong order or two independent smoothing passes.'],
   ['Stabilize the rig','Separate the camera from the rotating object. Track a point 2 m above the interpolated center along world up. Set follow distance to 15 m. Filter aim and vertical travel independently using time constants of 0.3 s and 0.65 s. Preserve player-controlled yaw and pitch.'],
   ['Handle large corrections','Check the lens against the water height before rendering. Raise it immediately when clearance falls below 0.4 m and ease it back down. On respawn clear spring velocity and place the camera at its new target in one frame.']
  ],
  engine:2,
  test:'Record the same 15° roll at 30, 60 and 120 fps. Keep horizon error under 0.5° and check for a one-frame lurch after teleport. Report the original source of jitter and the measured before and after.'
 },
 {
  title:'Missed jump inputs',type:'Fix',summary:'Catch jump presses just before landing or just after leaving a ledge.',
  task:'Fix the dropped jump that happens when the player taps a fraction early. Preserve the existing jump arc, air steering, jump count and collision shape.',
  steps:[
   ['Trace the edge','Give every fresh jump press an ID and timestamp. Record which physics tick consumes it and the exact grounded transition. Reproduce the bug by tapping 70 ms before touchdown.'],
   ['Preserve intent','Keep the newest unspent press for 100 ms. Allow 85 ms of grace only after walking off a valid floor. On launch consume the ID and invalidate grace immediately. Holding a key must not create another press. Clear state on death, respawn and loss of control.'],
   ['Handle contact','Evaluate once before movement and again if landing was resolved on that tick. Cap consumption at one launch per tick. Use the controller’s existing slope test and inherit moving-platform velocity exactly once.']
  ],
  engine:[
   'Collect presses through the project’s current input action. For a Rigidbody controller consume the latch in FixedUpdate. For a CharacterController keep it in the same motor update as Move and check CollisionFlags.Below after the call. Use a consistent gameplay clock for both timestamps.',
   'Latch the Enhanced Input Started event on the Character. Track grounded-to-falling transitions on the movement component. Mark intentional launches so they do not open a grace window. On landing defer consumption until movement mode is walking. Preserve built-in jump counts.',
   'Latch fresh InputMap presses and timestamp them with the simulation clock. In _physics_process compare is_on_floor() before and after move_and_slide(). On buffered landing set the upward velocity for the next integration without moving a second time.',
   'Ignore repeated keydown events and map pointer presses to the same request. Queue input edges outside the fixed step. Consume a request on a supporting contact returned by the collision solver. Leave the render loop responsible only for interpolation.'
  ],
  test:'At 30 and 120 fps, test a tap 70 ms and 120 ms before landing, then 70 ms and 110 ms after a ledge. Only the 70 ms taps should launch. Hold the button across two landings and verify a single jump.'
 },
 {
  title:'Enemy search behavior',type:'Build',summary:'Let guards investigate the last place they saw the player.',
  task:'When a player breaks line of sight, have the guard search the room they disappeared into. Once the player is hidden, the guard must be able to choose the wrong doorway.',
  steps:[
   ['Restrict knowledge','Feed the guard only confirmed sightings and audible events. Record the last visible point, heading and timestamp. Remove access to the live player transform from the search state. Check vision using a 95° cone, a 15 m range and an eye-to-torso occlusion test.'],
   ['Search the space','Walk to the last visible point. Score reachable candidates within 6 m by alignment with the last heading, proximity to openings and time since inspection. Pick at most three. Reject points on other floors or across locked doors. Use paths the player can understand.'],
   ['Show the decision','Pause for 0.45 s at each opening, turn the head before the torso and sweep through 70°. Resume patrol after eight seconds without evidence. A new sound redirects the search once. A confirmed sighting immediately restores pursuit.']
  ],
  engine:[
   'Reuse NavMeshAgent and the current perception component. Validate candidates with NavMesh.SamplePosition and CalculatePath. Require a complete path. Cache the candidates at sight loss and use the existing Animator look layer for the head turn.',
   'Use AI Perception stimulus updates to populate Blackboard keys for vector, timestamp and heading. Clear the actor key on confirmed sight loss. Run a bounded Behavior Tree search branch with navigable projected points. Abort it on confirmed reacquisition.',
   'Use NavigationAgent3D for paths and a physics ray query from the eye marker for sight. Keep the last confirmed point as a Vector3 separate from the player reference. Check reachability after the navigation map has synchronized.',
   'Use a Raycaster against the level collision meshes and the project’s path graph. Supply the search module with immutable event snapshots. Check path cost against reachable nodes and reuse query vectors. Do not add another animation loop.'
  ],
  test:'Record the player disappearing left, then silently switching rooms behind a wall. Replay with the same seed while remaining still. The guard should choose the same search route until it receives new evidence. Test an unreachable doorway and two simultaneous sounds.'
 },
 {
  title:'Salvage in heavy seas',type:'Game idea',summary:'Survival · Recover cargo while the weight changes how your boat handles.',
  task:'Build a playable two-minute salvage run. The boat can carry three crates, but hauling one over the side changes its balance. Choosing where to stow the next crate is the central decision.',
  steps:[
   ['First playable version','Create a 60 m stretch of water with a harbor gate, one boat and four floating crates. Use basic geometry. Give the player throttle, steering and one interaction button. Collect within 2.5 m at under 1.5 m/s. Return through the gate with any two crates before 120 seconds.'],
   ['Make weight matter','Place the first crate on the side it was recovered from. Each crate adds 12% of the empty mass at a lateral offset of 0.7 m. Use four buoyancy points, then recompute the center of mass after pickup. Use a painted waterline to show the list. At 28° of roll for two seconds, lose the most exposed crate.'],
   ['Give the player a choice','Place the highest-value pair downwind on the same side of the route. A longer approach lets the player balance the load. Keep the timer and cargo count legible. Include a single restart action.']
  ],
  engine:[
   'Use an isolated Unity scene with a Rigidbody and four force probes. Store cargo sockets as child Transforms. Update centerOfMass from the weighted average of hull and cargo positions. Use the active input backend.',
   'Use an isolated test map with a physics Pawn. Apply forces at four sockets in a substep. Convert distances to centimeters. Show cargo and time in one UMG widget and reset all physics state on restart.',
   'Use a standalone scene with RigidBody3D and four Marker3D probes. Switch center_of_mass_mode to custom and update the local center of mass with the cargo. Track pickup areas with Area3D.',
   'Use one WebGLRenderer and an orthographic or shallow perspective chase view. In a fixed-step boat controller, model heave and roll from four sampled heights and cargo torque. Supply keyboard and touch input.'
  ],
  test:'Provide two winning routes with different risk profiles. Compare maximum heel with both crates on one side and with a balanced pair. Reset during pickup and verify that the mass, list, timer and crate positions all return to baseline.'
 },
 {
  title:'The moving blind spot',type:'Game idea',summary:'Stealth · Cross a yard while a moving freight train blocks the guards’ view.',
  task:'Build a short top-down stealth game in one rail yard. Freight cars pass between the player and the guards. A gap between cars briefly exposes anyone crossing the open ground.',
  steps:[
   ['Block out the yard','Use a 24 × 16 m test space. Add a gate at each end, two guards, a fenced track between them and the player, and three stationary shelters. Set walking speed to 3 m/s. Run 6 m freight cars with 2 m gaps past the yard at 4 m/s. Keep the track inaccessible.'],
   ['Teach the timing','Use the same moving collider for each car and its sight obstruction. Let a guard notice movement after 0.25 seconds of continuous visibility. Show a rising detection mark and fade it over 0.6 seconds in cover. Make the first gap visible from safety.'],
   ['Finish a round','Let the player choose between a slow route through shelters and a fast crossing in the shadow of a car. Win at the far gate. On detection show the sight ray that caught the player, then restart with one input.']
  ],
  engine:[
   'Use kinematic Rigidbody movement on FixedUpdate. Raycast against the active sight-blocking layer after the simulation step. Draw the debug sight lines in the scene view. Keep test objects within a single scene.',
   'Use a top-down Pawn. Put each car on a looping spline with collision enabled. Run a post-physics visibility trace on the same channel used by the guard logic. Provide a test map and restart input.',
   'Use AnimatableBody3D cars synced to physics. Query PhysicsDirectSpaceState3D after updating the cars. Draw a projected detection indicator on a CanvasLayer. Provide a standalone test scene.',
   'Update car transforms on a fixed step. Use the same boxes for rendering and segment intersection tests. Provide an orthographic view, keyboard and tap-to-move controls and a deterministic replay seed.'
  ],
  test:'A standing player in a gap should be seen. A player matching a car’s movement while fully screened should pass. Verify detection timing at 30 and 120 fps, and check that wrapping the train never sweeps a collider through the entire yard.'
 }
]
export function build(entry,engine){
 const specifics=Array.isArray(entry.engine)?entry.engine[engines.indexOf(engine)]:motion[engine][entry.engine]
 const base=entry.type==='Game idea'?'Create an isolated playable scene in '+engine+'. Use the existing project conventions and primitive assets. Leave the startup scene unchanged.':'Work in '+engine+'. Inspect the current scene, scripts and engine version first. '+(entry.type==='Fix'?'Reproduce the issue and identify the cause before editing. ':'Extend the existing system. If it is missing, make a small isolated test scene. ')+'Preserve unrelated controls, settings and dependencies.'
 return [['',entry.task],['Project',base],...entry.steps,[engine+' implementation',specifics],['Playtest',entry.test],['Delivery','Implement the changes. List modified files, tuning controls and the shortest way to reproduce the test. Report measured results separately from anything that still needs an editor check.']]
}
