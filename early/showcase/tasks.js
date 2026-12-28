export const tasks=[
 {
  id:'spray',title:'Breaking spray',type:'Build',summary:'Throw spray off the side of the buoy that takes the wave. Leave the foam behind.',
  alt:'A wave breaks against the red number seven buoy and throws a fan of white spray over its rim.',
  task:'Make the spray tell the player how hard a wave hit. A crest that carries the buoy upward should barely splash. The same crest meeting a falling buoy should throw a short sheet of water into the wind.',
  steps:[
   ['Find the impact','Sample 24 points around the buoy’s lower rim on each physics tick. Track signed distance to the moving water surface. At each dry-to-wet crossing, subtract the rim point velocity, including rotation, from the water velocity. Project the result onto the upward surface normal. Ignore closing speeds below 0.8 m/s.'],
   ['Break the sheet','Group adjacent wet crossings into a single fan. Scale droplet count with arc length and closing speed. Launch from the interpolated crossing, inherit the local water velocity and add an outward kick plus lift. Integrate gravity at 9.81 m/s². Let wind carry the fine mist farther than the heavy drops.'],
   ['Leave a wake','Retire each drop when it crosses back into the moving surface. Deposit foam there, carry it with the surface current and halve its opacity every 1.2 seconds. Reuse a pool of 800 droplets and 64 foam patches.']
  ],
  engine:[
   'Read Rigidbody.GetPointVelocity in FixedUpdate. Emit into a world-space ParticleSystem with explicit positions and velocities. Share the wave sampler between buoyancy and the splash code.',
   'Sample each rim socket with Get Physics Linear Velocity at Point. Pass contact position, arc direction and closing speed to Niagara in world space. Use an 80 cm/s threshold and 980 cm/s² gravity.',
   'In _integrate_forces, add angular velocity crossed with each world-space offset from the center of mass to linear velocity. Advance a pooled droplet array and draw it with MultiMeshInstance3D.',
   'Evaluate the water displacement and velocity with the same time uniform as the ocean shader. Keep previous and current heights in typed arrays. Reuse one InstancedMesh for droplets and a second for surface foam.'
  ],
  test:'Raise the buoy and water together at 1 m/s. Expect no burst. Drop the buoy at 1 m/s into the same rising surface. Log a 2 m/s closing speed, one fan per connected impact and no repeat emission while the rim stays submerged.'
 },
 {
  id:'chain',title:'Mooring chain',type:'Build',summary:'Let the buoy pull the chain off the seabed one link at a time as the tide turns.',
  alt:'A heavy chain hangs from a red buoy as bubbles rise toward the sunlit surface.',
  task:'Follow a mooring chain from a fixed anchor to the eye under a buoy. As the current builds, the length resting on the sand should shorten. When the current turns, the slack should settle back onto the bottom.',
  steps:[
   ['Set the slack','Start with 15 m of chain in 12 m of water. Divide it into 30 spans of 0.5 m. Pin one end to the seabed and attach the other to the buoy’s moving eye. Initialize the excess length along the bottom and let it settle before showing the scene.'],
   ['Solve the pull','At 120 Hz, integrate submerged weight and drag against the local current. Resolve overlong spans with inverse-mass weighting. Let slack spans fold freely. Alternate solve direction for 12 passes and project nodes above the seabed each pass. Transfer the top constraint impulse to the buoy at the eye.'],
   ['Draw the links','Resample the solved path at the mesh’s link pitch. Carry each link’s orientation forward with the smallest rotation between neighboring tangents, then turn alternate links by 90°. Keep the last stable orientation where two nodes coincide.']
  ],
  engine:[
   'Run the chain solver in fixed substeps under FixedUpdate. Accumulate the top reaction and apply it once with Rigidbody.AddForceAtPosition in impulse mode. Batch the link transforms for rendering.',
   'Store the nodes in a component and solve in physics substeps with 50 cm spans. Apply the accumulated reaction at the mooring eye through Chaos. Update an Instanced Static Mesh Component after physics.',
   'Solve in the buoy’s _integrate_forces callback. Use PhysicsDirectBodyState3D.apply_impulse with the eye offset from the body origin in world axes. Set the link transforms on a MultiMesh.',
   'Use a fixed accumulator and two reusable position buffers. Couple the last node to the buoy’s inverse mass and angular inertia in the same solver. Render links with InstancedMesh and interpolate between solved poses.'
  ],
  test:'Ramp the current from zero to 1 m/s over five seconds, then reverse it. Track the bottom contact count and longest span. Expect links to lift and resettle, the anchor to stay fixed and no span to exceed 0.51 m after solving.'
 },
 {
  id:'hook',title:'Hook twist',type:'Fix',summary:'Let the slab swing through a turn without winding the four slings around each other.',
  alt:'Braided steel cables run from a striped yellow pulley block through a curved hook above the roof.',
  task:'Fix the sudden half-turn in the rig when the trolley reverses over the landing. The block should follow the hoist line while the swivel lets the slab keep its heading and settle under its own weight.',
  steps:[
   ['Keep a stable frame','Use the line from trolley to block as the suspension axis. Rotate last tick’s reference frame onto the new axis by the shortest arc. Keep the previous frame for a near-zero line length. For a 180° reversal, turn around the previous transverse axis.'],
   ['Damp only twist','Separate the relative rotation at the swivel into swing and twist about the suspension axis. Choose the quaternion sign closest to last tick. Apply opposing torques proportional to relative angular speed about that axis. Cap the torque and leave the two swing axes free.'],
   ['Keep the slings paired','Give each sling a permanent pair of socket IDs on the lower fitting and slab. Update endpoints from the solved poses, including the swivel. Show a debug stripe down one side of each fitting so a sudden roll is easy to spot.']
  ],
  engine:[
   'Build the transport rotation with Quaternion.FromToRotation after handling the reversal case. Project the difference between Rigidbody angular velocities onto the line. Apply equal and opposite AddTorque calls in FixedUpdate.',
   'Align the Chaos constraint’s local X axis to the hoist line. Use the twist velocity drive with a zero target and capped force. Disable swing drives. Read both attachment transforms after the physics step.',
   'Use Quaternion and Basis to carry the frame between physics ticks. Project the two RigidBody3D angular velocities onto the shared world axis and apply opposite torques in _physics_process.',
   'Transport a reference quaternion with setFromUnitVectors. In a fixed-step solver, damp relative spin using both bodies’ inverse inertia about the line. Interpolate the resulting quaternions for drawing.'
  ],
  test:'Start with 30°/s of relative spin. Tune damping to bring it below 3°/s within three seconds. Swing through vertical twice and reverse the trolley. Verify that sling IDs stay paired, the stripe never flips and the first swing peak stays within 5% of the undamped run.'
 },
 {
  id:'flank',title:'Fair flank routes',type:'Build',summary:'Give both teams a short exposed lane and a slower way around the containers.',
  alt:'The camera rises above a wet container yard and reveals two players on opposite sides of the lane.',
  task:'Build a small two-team arena around a freight yard. A player should be able to read the risk of crossing the painted lane and spot a longer route through stacked containers before leaving spawn.',
  steps:[
   ['Block out two choices','Place a shared objective halfway between the two spawn exits. Start with a 24 m direct run and a 32 m side route from each end. Break the side route with two turns and keep every opening wide enough for two player capsules to pass.'],
   ['Measure exposure','Sample each route every 0.5 m. From each opposing cover position, check visibility to the standing and crouched player shapes using gameplay collision. Color the exposed stretches in a debug view. Flag any single position that sees both exits or looks into a spawn.'],
   ['Balance the crossing','Replay both teams at the same movement speed. Record first sight of the objective, time to reach it and longest continuous exposure. Shift cover or rotate a container until each route has a comparable risk from either end. Preserve the detour’s time cost.']
  ],
  engine:[
   'Measure NavMeshPath corners with the player’s agent radius. Use Physics.Linecast against solid cover from authored viewpoints and draw exposure intervals with Gizmos.',
   'Read the navigation path points for each Player Start. Use line traces with the game’s visibility channel and sweep the character capsule through turns. Draw debug segments in centimeters.',
   'Read paths from NavigationServer3D using the active navigation map. Query PhysicsDirectSpaceState3D with the cover mask and draw the samples with ImmediateMesh.',
   'Sample the route polylines by distance. Cast a Raycaster against a dedicated group of solid collision meshes, limit each ray to the target distance and draw colored LineSegments for exposed runs.'
  ],
  test:'Swap team spawns and replay at 5 m/s. Keep each route’s arrival times within 0.2 seconds across teams and the detour at least one second slower. Confirm zero direct views into either spawn and shorter uninterrupted exposure on the detour.'
 },
 {
  id:'dispatch',title:'Harbor dispatch',type:'Build',summary:'Plot two jobs on a harbor chart and let the player decide where to take the tug.',
  alt:'A red tug waits in the harbor as dock lights reflect across the dark water.',
  task:'Open a dispatch chart beside the tug. Offer a barge tow to Pier 4 and a run to mark three channel buoys. Let the player inspect either route, compare travel times and take one job without leaving the harbor view.',
  steps:[
   ['Plot the routes','Store each job’s ID, ordered waypoints, actions and speed limits. Route through navigable channel edges. Include the barge pickup and a slower towing leg. Number the three buoy stops. Calculate the estimate by summing each leg’s distance divided by its speed plus service time.'],
   ['Preview a job','Focus a job by touch, keyboard or controller. Fit the chart to its route with a margin. Draw the selected path as a solid line with numbered stops. Keep the other path dashed. Update distance, time and the first objective together. Back closes the preview.'],
   ['Accept the run','Commit a single job ID on confirmation. Start the tug with the same waypoints shown on the chart. Require an attached tow before delivery. For the buoy run, enable Mark inside 8 m below 1 m/s and count each buoy once in order.']
  ],
  engine:[
   'Keep job definitions in ScriptableObjects and progress in a separate runtime object. Project waypoints through an orthographic chart camera into a RectTransform. Connect the active job to the existing helm controller.',
   'Use a Primary Data Asset per job. Draw the selected route in a UMG chart widget from harbor coordinates. Store the accepted ID and stop index in a Game Instance Subsystem across level changes.',
   'Define job Resources with PackedVector3Array routes. Map the horizontal coordinates into a Control and draw lines in _draw. Emit a single job_accepted signal to the harbor scene.',
   'Project world X and Z into an SVG viewBox. Draw route polylines beneath native job buttons. Send the confirmed ID to the simulation and retain one waypoint array for both chart and gameplay.'
  ],
  test:'Preview both jobs, back out and confirm no job started. Double-tap Accept on the buoy run. Expect one active job, no progress at buoy two before buoy one and exactly three marks to finish. Check that the tow route’s chart and helm share the same pickup point.'
 },
 {
  id:'settings',title:'Display and motion',type:'Build',summary:'Preview brightness on the mountain scene and remember a quieter menu across launches.',
  alt:'A lit lookout tower stands against a snowy mountain range at dusk.',
  task:'Add Brightness and Reduce motion to the North Pass settings panel. Let players see the effect immediately, keep the controls readable and restore both choices before the next opening frame.',
  steps:[
   ['Preview the landscape','Give Brightness a labeled slider from 70% to 150% in 5% steps. Start at 100%. Show the current value beside the slider. Apply the multiplier to the landscape once and keep the menu text, focus indicator and icons at their original brightness.'],
   ['Quiet the scene','When Reduce motion turns on, stop camera drift, parallax and decorative particles at once. Finish any active panel move on its destination. Use instant panel changes while enabled. Keep focus on the current control. When available, use the system preference until the player chooses a setting.'],
   ['Remember both values','Support touch, arrow keys and the D-pad. Announce each control’s name and value through the available accessibility layer. Save changes locally on Back and restore focus to Settings. Validate each saved value separately and use defaults for missing or corrupt entries.']
  ],
  engine:[
   'Use a Canvas Slider and Toggle with explicit navigation. Drive a background material property and pause the menu camera’s animation component. Restore PlayerPrefs in Awake before enabling the opening view.',
   'Bind a UMG Slider and Check Box to the menu controller. Apply brightness through a dynamic material on the background. Load a SaveGame slot before revealing the menu and set user focus after panel changes.',
   'Use an HSlider and CheckButton with explicit focus neighbors. Adjust the background ShaderMaterial, pause the decorative AnimationPlayer and restore ConfigFile values before showing the menu root.',
   'Use native HTML range and checkbox inputs. Adjust only the canvas brightness filter. Read prefers-reduced-motion with matchMedia and let an explicit choice override it. Catch localStorage failures and keep an in-memory fallback.'
  ],
  test:'Set brightness to 85% and enable Reduce motion during a transition. Press Back and relaunch. Expect a still opening scene at 85%, unchanged text contrast and focus on the correct panel. Corrupt only brightness and verify that motion remains reduced.'
 }
]
