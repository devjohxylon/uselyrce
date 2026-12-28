export const examples=[
 {
  id:'dive',title:'Schooling fish',type:'Build',summary:'Split a school around a stand of kelp and let it close ranks on the other side.',
  alt:'Silver fish thread through shafts of sunlight between tall kelp stalks.',
  task:'Send a school of silver fish through a kelp forest. The front row should peel off to either side of a thick clump. The last few fish should hurry to catch up in open water.',
  steps:[
   ['Give each fish a view','Start with 72 fish, each 25 cm long, cruising at 1.2 m/s. On a fixed tick, read the previous positions and velocities. Match the six closest neighbors within 1.5 m, steer gently toward their center and give separation priority inside 35 cm.'],
   ['Choose a gap','Sweep a 14 cm radius ahead by one second of travel against the dense stalks. If blocked, compare left and right arcs at 35° and 65°. Pick the clearest pass. Break ties by which side of the clump the fish is already on. Hold that choice until the obstacle clears.'],
   ['Close the gap','Set a shared waypoint 5 m past the clump. Ease back toward the school over 1.5 seconds. Let trailing fish reach 1.6 m/s. Cap turns at 120° per second and bank into each turn.']
  ],
  engine:[
   'Use FixedUpdate with two state buffers. Query the kelp layer with Physics.SphereCast and interpolate each fish’s rendered pose between ticks.',
   'Run the school in one manager with a fixed time accumulator. Use sphere traces against a kelp trace channel with a 14 cm radius. Batch the transforms on an Instanced Static Mesh Component.',
   'Update the school in _physics_process. Reuse a SphereShape3D with cast_motion against a kelp collision mask. Write each pose to a MultiMeshInstance3D.',
   'Keep fish in two typed arrays. Sweep against simple stalk capsules expanded by 0.14 m. Update one InstancedMesh and mark instanceMatrix.needsUpdate once per frame.'
  ],
  test:'Center a 2 m clump in a 6 m lane. Replay one seed at 30 and 120 fps. Count fish on each side, stalk contacts and stragglers more than 3 m behind the school five seconds after the split. Expect both routes, zero contacts and no stragglers.'
 },
 {
  id:'kelp',title:'Kelp in a current',type:'Build',summary:'Anchor the roots and carry a change in the current all the way to the tips.',
  alt:'Long kelp blades arch in the current above a rocky seabed.',
  task:'Make a bed of kelp move like flexible blades in water. A pulse should travel across the bed, bend the middle of each stalk and reach the loose tips a beat later.',
  steps:[
   ['Mark the length','Give each 4 m blade at least 16 segments. Store normalized distance from the root in a spare vertex channel. Keep the first 5% fixed. Ramp bend strength up with the square of the remaining normalized length.'],
   ['Pass the wave along','Drive a 0.21 Hz sway from simulation time and each root’s position along the current. Use a 7 m wavelength and delay the tip by 0.55 seconds. Start with 0.65 m of sideways travel at the tip. Add 4 cm of faster flutter near the edges.'],
   ['Keep the silhouette','Bend along a curved centerline and shorten the vertical projection as the blade leans. Rebuild the shading normal from the deformed surface. Expand the bounds by the maximum displacement and use the same bend for shadows.']
  ],
  engine:[
   'Use a shared vertex deformation function in the material’s visible, depth and shadow passes. Supply world root position per instance and store blade length fraction in UV2.',
   'Use a Material Function for World Position Offset. Read the root from the instance transform and the bend mask from vertex color. Convert the 0.65 m tip offset to 65 cm.',
   'Use a spatial shader with UV2.y for height and INSTANCE_CUSTOM for phase variation. Transform world current into local space. Extend extra_cull_margin on the geometry.',
   'Use InstancedMesh with a custom root attribute. Share the bend function between the visible shader and customDepthMaterial. Expand the batch bounding sphere.'
  ],
  test:'Freeze time at full bend. Check that roots stay within 1 mm of the seabed and blade length changes by less than 2%. Orbit the camera, then reverse the current over two seconds. Watch the tips follow the change without popping.'
 },
 {
  id:'rig',title:'Crane load swing',type:'Build',summary:'Give a suspended slab enough momentum to keep swinging after the trolley stops.',
  alt:'A tower crane carries a concrete slab over an unfinished floor in the evening sun.',
  task:'Make the player feel the weight of a suspended concrete slab. When the trolley starts, the slab should lag behind. When the trolley brakes, the slab should swing past the hook’s resting point.',
  steps:[
   ['Build the suspension','Start with a fixed 9 m hoist line from the moving trolley to the hook. Treat the hook, sling and slab as one rigid assembly. Put the suspension point at the hook and the center of mass below it. Set the line to pull only when taut.'],
   ['Move the trolley','Run physics at 60 Hz or faster. Ramp trolley speed toward 2 m/s with a 1.2 m/s² acceleration limit. Move the anchor on the physics tick. Apply gravity once and let the constraint transfer momentum to the load.'],
   ['Make the motion readable','Draw the hoist line and four slings between their actual attachment points. Add light damping so successive peaks shrink gradually. Show the angle from vertical and mark the point directly under the trolley in a debug view.']
  ],
  engine:[
   'Move a kinematic trolley with Rigidbody.MovePosition. Use a ConfigurableJoint with three limited linear axes, a 9 m radial limit and free rotation. Set the anchors explicitly and enable interpolation.',
   'Use a Chaos Physics Constraint with all linear axes limited to 900 cm, free angular motion and zero restitution. Drive the kinematic trolley in physics time. Start at 200 cm/s with 120 cm/s² acceleration.',
   'Connect an AnimatableBody3D trolley to a RigidBody3D assembly. In _integrate_forces, predict line stretch and apply an inward impulse at the hook only when the length limit would be exceeded. Include anchor velocity.',
   'Use the project’s physics solver or implement a fixed-step distance limit. For a lightweight prototype, integrate a point mass at the hook, project overlong lines back to 9 m and remove only outward radial velocity relative to the anchor.'
  ],
  test:'First substitute a point mass on the 9 m line. Release it from 5° with damping off. One full swing should take about 6 seconds. Restore the slab, drive for four seconds and brake. Record peak swing and maximum cable stretch at 30 and 120 render fps.'
 },
 {
  id:'landing',title:'Precision placement',type:'Build',summary:'Land a suspended slab on two supports without scraping the frame.',
  alt:'A concrete floor section approaches a pair of narrow support beams.',
  task:'Give the crane operator a reason to slow down for the final meter. Let them line up both ends of a suspended slab, settle it onto two beams and release the slings with one deliberate input.',
  steps:[
   ['Read both ends','Mark two bearing points 4 m apart on the underside. Transform each into its target beam’s local frame. Below 1 m, show a small arrow at each end with the remaining sideways error in centimeters. Show a separate height tick.'],
   ['Check the landing','Require both bearing points within 4 cm horizontally, both supports in contact, yaw error below 2° and speed at each point below 0.08 m/s relative to its support. Hold for 0.4 seconds continuously. Reset the timer as soon as any check fails.'],
   ['Release cleanly','Enable Release only while settled. Recheck on the physics tick, detach once and keep the slab’s current pose and velocity. Retract the hook only after the slings detach. Leave a missed landing recoverable.']
  ],
  engine:[
   'Use Transform.InverseTransformPoint for alignment, Rigidbody.GetPointVelocity for motion and collision contacts keyed by beam collider. Consume the release request in FixedUpdate.',
   'Place sockets at the bearing points. Compare inverse-transformed positions in centimeters and use Get Physics Linear Velocity at Point with an 8 cm/s threshold. Track support hits separately before breaking the lifting constraint.',
   'Use Marker3D nodes, to_local and contact data from PhysicsDirectBodyState3D. Enable enough reported contacts for both beams. Track the bearing speed from linear and angular velocity.',
   'Use Matrix4 transforms into each beam’s frame. Match physics contacts by body ID and compute point velocity as linear velocity plus angular velocity crossed with the offset from the center of mass.'
  ],
  test:'Touch one beam, bounce on both for 0.2 seconds, then settle with one end 5 cm out. Release should stay locked each time. Correct the last centimeter, hold for 0.4 seconds and verify that a double tap detaches the slab only once.'
 },
 {
  id:'pvp',title:'Corner peeking',type:'Fix',summary:'Keep the camera out of walls when players lean around a container.',
  alt:'A first-person view down a narrow lane between stacked shipping containers.',
  task:'Fix the frame where a player leaning around a container can see through its edge. The camera should stop just short of cover, then move smoothly into the open as space becomes available.',
  steps:[
   ['Protect the lens','Start from a clear head pivot. Request up to 32 cm of sideways lean. Sweep a sphere from the pivot to the desired lens position against world geometry. Size the radius to cover the distance from the lens to a near-plane corner at the current field of view. Exclude the player.'],
   ['Resolve the lean','Clamp travel to the first hit distance minus 1 cm. Retract immediately when clearance shrinks. Ease outward with a 90 ms time constant and clamp again. If the start overlaps a wall, use the character’s safe eye position and resolve the overlap before leaning.'],
   ['Keep aim honest','Scale view roll up to 4° with the actual lean. Trace from the resolved camera for the aim point, then check the path from the gameplay muzzle to that point. Keep existing server hit validation and show a blocked reticle when cover intervenes.']
  ],
  engine:[
   'Run after the character motor and before final camera output. Use Camera.CalculateFrustumCorners, Physics.CheckSphere and Physics.SphereCast with a world mask. Recalculate clearance after zoom changes.',
   'Resolve the view in the existing camera manager. Use a sphere sweep on the Camera channel, ignore the owning Pawn and handle initial penetration. Draw the requested and clamped offsets in centimeters.',
   'Use a SphereShape3D with intersect_shape and cast_motion on the world mask. Exclude the player RID. Use the safe fraction of the motion and check the final interpolated view.',
   'Derive the radius from PerspectiveCamera.near, aspect and vertical fov. Use a sphere sweep against the level collision mesh through the project’s collision library. Include initial overlap checks.'
  ],
  test:'Hold lean while strafing past a thin wall, then reverse into cover while zooming. Repeat at 30 and 120 fps. Check every near-plane corner for penetration and confirm that a clear camera with an obstructed muzzle still registers the obstruction.'
 },
 {
  id:'recoil',title:'Recoil recovery',type:'Build',summary:'Let the camera settle after each shot while the player keeps tracking a target.',
  alt:'A sight lifts against the outline of a container and returns to a moving target.',
  task:'Add a short camera kick that lets the player keep aiming through a burst. When the kick fades, the view should land exactly where the player has moved their aim.',
  steps:[
   ['Keep two angles','Accumulate player input into the base view. Keep a separate pitch and yaw offset with its own angular velocity. Apply it once after look input. Leave gameplay spread, shot direction and hit rules unchanged.'],
   ['Shape the kick','On each confirmed local shot, add 64°/s upward pitch velocity and a seeded yaw impulse within ±9°/s. Recover toward zero with a critically damped spring at 26 radians per second. Use an analytic spring step or a fixed tick with interpolation. Cap pitch offset at 3° and remove outward velocity at the limit.'],
   ['Respect player settings','Scale the impulses with a camera motion setting from zero to full strength. Clear offsets and velocity on respawn or spectator entry. Keep the effect local to the firing player.']
  ],
  engine:[
   'Use a child camera pivot after the look controller. For an existing Cinemachine setup, add the visual correction at the final camera stage. Keep the base rotation separate from the previous rendered pose.',
   'Apply a local camera modifier after control rotation. Keep its state in degrees. Route each predicted shot ID through the effect once so a server acknowledgment cannot kick the camera twice.',
   'Use a separate Node3D under the look pivot. Convert the degree impulses with deg_to_rad and write the absolute spring offset in _process after look input.',
   'Parent the camera under a dedicated Group below the input pivot. Store angles in radians, compose a fresh offset quaternion each frame and reuse the existing animation loop.'
  ],
  test:'A single shot should peak near 0.9° after 38 ms and settle below 0.05° by 250 ms. Fire six shots while turning 30° right. After recovery, compare the base view with an identical input replay at zero camera motion.'
 },

 {
  id:'range',title:'North Pass menu',type:'Build',summary:'Build a main menu that remembers the last button and works by touch, keyboard or controller.',
  alt:'A glowing fire lookout above a snowy valley, with the North Pass menu on the left.',
  task:'Open North Pass on a mountain lookout at dusk. Keep the cabin visible on the right while the player chooses New game, Settings or Credits on the left. Let the landscape keep moving between panels.',
  steps:[
   ['Wire the screens','Focus New game on entry. Open a Day 01 briefing at 06:12 with the objective to reach the lookout before the fog. Settings opens a Brightness slider. Credits shows the project credits. Give each panel a visible Back button and restore focus to the button that opened it.'],
   ['Share one focus path','Use arrow keys or the D-pad to move, Enter or the controller’s confirm button to select, and Escape or cancel to go back. Keep focus inside the active panel. Give each touch target at least 48 logical pixels. A tap should activate once. Mark focus with an underline and a change in weight.'],
   ['Preview brightness','Use a 70% to 150% range, default 100%, in 5% steps. Let left and right adjust the focused slider. Preview the change on the landscape only. Save the value on exit and restore it before the next opening frame.']
  ],
  engine:[
   'Use one Canvas and EventSystem with explicit Selectable navigation. After enabling each panel, select its first control. Apply brightness through a background material and store the slider value in PlayerPrefs.',
   'Use a UMG Widget Switcher. Set User Focus after each panel becomes visible. Handle Back in the active widget. Drive a dynamic background material parameter and persist the value in the existing settings save.',
   'Use Control nodes with focus neighbors and call grab_focus after showing a panel. Map ui_cancel to Back. Apply brightness to the background through a shader parameter and save with ConfigFile.',
   'Overlay native HTML buttons and a labeled range input. Hide inactive panels with hidden. Use focus() on panel changes and edge-detect Gamepad API buttons. Adjust only the canvas filter and persist the setting in localStorage when available.'
  ],
  test:'Open Settings with a controller, set brightness to 85% by touch and press Escape. Focus should return to Settings. Reopen the game, confirm 85%, then visit Credits and New game. Verify that hidden controls never receive input.'
 },
 {
  id:'fade',title:'Scene transitions',type:'Build',summary:'Scroll beneath the waves, then blend between live game scenes without a flash.',
  alt:'The camera slips beneath the sea surface as light rays and kelp appear below.',
  task:'Build a reversible scene gallery. Scrolling down from the buoy should carry the view through the waterline into the kelp. Let players jump to the crane, container yard or mountain menu at any point.',
  steps:[
   ['Drive the transition','Map wheel, touch drag and directional input to one continuous scene position. Clamp at the first and last scenes. During the dive, move a softly feathered wave edge from bottom to top. Distort only a narrow band around the edge and restore a clear view once submerged.'],
   ['Blend live frames','Keep the outgoing scene visible until the incoming scene has rendered a valid frame. Blend the two in linear color using smoothstep over the transition. Leave the interface outside the blend. For a direct selection, start a 550 ms dissolve from the current composite. Cancel stale loads when the player changes direction.'],
   ['Bound the work','Keep at most two live scenes. Freeze the current composite into a temporary texture if interrupted. Release the outgoing scene when the transition finishes. With reduced motion, switch on the first ready frame and skip camera travel.']
  ],
  engine:[
   'Use two cameras targeting reusable RenderTextures. Composite them with one full-screen material and draw the interface on a separate Canvas. Reallocate targets only when the viewport changes.',
   'Use two Scene Capture 2D components and reusable render targets in a single transition material. Match exposure on the captures. Disable automatic capture for inactive scenes and place the UMG controls above the composite.',
   'Use two SubViewport nodes with matching resolution and a CanvasItem shader on a full-screen ColorRect. Wait for frame_post_draw before sampling a newly enabled viewport. Stop updates on the outgoing viewport after the blend.',
   'Render into two WebGLRenderTargets in one requestAnimationFrame loop. Mix linear samples in a full-screen shader and apply output conversion once. Listen for wheel and pointer input only inside the gallery. Release page scrolling at the ends.'
  ],
  test:'Stop halfway through the dive, reverse by a quarter, then switch to the crane and immediately select the menu. Simulate an 800 ms load. Check for blank frames, stale scene swaps, duplicate input and more than two active scene renders.'
 },
 {
  id:'spotter',title:'The blind lift',type:'Game idea',summary:'Co-op · One player sees the roof. The other has the crane controls.',
  alt:'A concrete slab disappears behind the lip of a roof as a spotter guides the operator.',
  task:'Build a two-player crane puzzle for one screen. A parapet hides the landing pad from the operator. The spotter can see the slab from above and mark corrections, but only the operator can move it.',
  steps:[
   ['Divide the controls','Give the operator a side view, trolley travel and a hoist. Give the spotter an overhead view with four signal buttons for left, right, lower and hold. Show the last signal in the cab for 1.5 seconds. Keep the overhead view free of controls that move the load.'],
   ['Design three lifts','Start with a visible pad. Hide the second behind a parapet. On the third, narrow the opening and add a steady crosswind. Carry swing through every stop. Mark a landing when the slab rests within 10 cm of the pad center for one second.'],
   ['Swap roles','After each landing, swap control assignments. Count wall touches and total time across the three lifts. Let either player restart the current lift without erasing completed lifts.']
  ],
  engine:[
   'Use two cameras with separate viewport rectangles. Pair input devices through the existing local multiplayer setup. Route both views to one physics scene and swap action maps between rounds.',
   'Create two local players with split screen. Give the second player a fixed overhead CameraActor and an input mapping context for the four signals. Keep the crane simulation on one shared Actor.',
   'Use two SubViewports sharing a World3D and a Camera3D for each view. Separate InputMap actions by device and exchange their roles between lifts.',
   'Use one shared scene with a perspective camera and an orthographic camera. Draw each view with setViewport and setScissor. Use separate keyboard bindings or two gamepads and one fixed simulation loop.'
  ],
  test:'Complete all three lifts, switch roles twice and restart during the final swing. Verify that the early scores survive, both views show the same slab and the spotter’s inputs never move it.'
 }
]

