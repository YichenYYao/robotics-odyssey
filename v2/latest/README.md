# Robotics Odyssey — 3D campus, Open world campus

Live website: https://yichenyyao.github.io/robotics-odyssey/

The root landing page presents two distinct navigation modes. `resume.html` is deliberately reserved for a future conventional portfolio. Explore opens the true full-viewport Three.js orthographic 3D world.

## Campus layout
The expanded roughly 600 × 690 m navigable envelope has six interconnected districts: Education, Research, Industry, Arena, Skills and Recreation & Adventure Park. All districts load together. The map has ground-printed district names, asymmetric staggered districts, winding connected roads and a naturalized lake, plus original stylized robot patrols, detailed fitness studio with animated athletes, lap swimming pool, continuous alpine terrain with ski runs and chairlift, hiking trail, and 42 roaming delivery, AMR, inspection, quadruped, humanoid, wheeled-humanoid and aerial robots; all roads share continuous asphalt surfacing. The canonical website address remains https://yichenyyao.github.io/robotics-odyssey/. No version query is needed.

## Controls
WASD / arrows; left mouse drag pans the map, right mouse drag rotates (camera-relative), on-screen directional pad (desktop); phone: tap the ground or minimap to navigate, virtual analog joystick, single-finger map pan, two-finger pinch/twist, collapsible map and touchscreen exhibit button, E interaction, point-to-ground A* navigation on a 1m grid, minimap navigation, fast travel, zoom / rotate / reset. Right mouse drag also rotates the camera; mouse wheel zooms. Equipment and figures animate procedurally. Research demonstrations are illustrative and not measured/published algorithm outputs.

## Custom assets
Export Blender models to GLB with embedded textures, Y-up (glTF), meters. Place in `assets/`, then edit `assets.js` with the filename and scale/offset/rotation. A null URL keeps a procedural fallback. The slots are for player, companion, Yichen, DMU and GMU landmarks/crests, quadrupeds, humanoids, drone, manipulation arm, generic AGV and WellWit AGV. Preserve model pivot at ground level; avoid extremely high-poly geometry. Moving characters have placeholder procedural animation; imported character skeletal animation is not wired yet. Imported volumes may require updating the obstacle rectangles in world-campus-landscape.js, and third-party meshes should have appropriate redistributable licenses.

## Robot asset research
- Unitree ROS: https://github.com/unitreerobotics/unitree_ros — Go2 and G1 description meshes; convert from URDF/DAE/STL; check package-specific licenses and credit prior to redistributing.
- Spot ROS: https://github.com/UTNuclearRoboticsPublic/spot_ros — provides a simulation description; proprietary mesh usage is called out explicitly. Use only licensed/authorized geometry, or keep the original quadruped placeholder.
- DJI Matrice 100 simulation: https://github.com/dji-m100-ros/dji_m100_description — check model-specific licenses before conversion or redistribution.
- DJI primitive model alternative: https://github.com/omnilink-tech/omnisim — its notice distinguishes original primitive geometry from DJI CAD; check terms and attribution.
- WellWit: no authenticated redistributable production CAD confirmed. Use the existing generic fleet placeholder until a company-authorized model or original Blender asset is supplied.
- School buildings, crests, and Yichen's own likeness: supplied later by the owner. Bachelor major is not verified and intentionally marked for confirmation.

No third-party robot meshes or logos are included in this initial 3D version. All geometry is original procedural placeholder art. Three.js is loaded from a pinned CDN. WebGL is the primary renderer; if WebGL creation fails, software-campus-detail.js projects the same 3D scene onto a CPU-rendered canvas as a simplified fallback.

## Local run
Serve the repo directory using a static HTTP server (e.g. `python3 -m http.server 8000`) and open http://localhost:8000. GitHub Pages publishes from main/root.

Patrol model slots: go2, spot, optimus, atlas. These are stylized procedural stand-ins, not official manufacturer meshes.


### Campus plan and future expansion
The six districts have dedicated, separated footprints. The road graph uses deliberately shared junctions and connected sector loops; automatic spur generation was removed. Recreation contains two separate terrain meshes: a taller summit hiking trail and downhill ski mountain. All human exhibits use one shared stylized Yichen portrait (activity-specific clothing/equipment), with a single animated figure per sport; the gym figure walks between five stations. A future custom portrait/rig can replace the shared head and character factory.

### Robotics landscape
Eight new shared-space destinations: UAV flight range with animated drones, autonomous vehicle proving track with a moving lidar car, robot service/charging bays, quadruped terrain course, sensor calibration plaza, robotics commons with a manipulator sculpture, robot café, and a woodland lounge. Lake features include a boardwalk/viewing deck, shoreline habitat, lily pads and animated fountain. Landmark footprints are selected outside the six reserved district polygons, clear of roads and each other. These are illustrative campus amenities rather than claims of actual facilities. No power plant, wind generators or greenhouse.

### Dalian Maritime University landmark
The education district's DMU building is now an original photograph-based Blender model of the library: curved wings, red-brick twin towers, roof lattice, glass atrium, white colonnade and Confucius courtyard. The full embedded-material GLB is served as a gzip asset (about 821 KiB including the merged gate), decoded in the browser and parsed by GLTFLoader. Its scale is 0.56 relative to the estimated real dimensions (previously 0.36). The building shell and individual columns are navigation obstacles; the courtyard is accessible from the sides of the colonnade. Player rover scale is 1.55, patrol robots and drones scale 1.25; fleet count unchanged. The software-only renderer uses per-pixel depth testing for imported model surfaces.

### Expanded education district

The two campuses occupy distinct enlarged parcels within the education district. The DMU Main Gate and library are now merged into one editable Blender campus model and exported as DMU_Campus.glb.gz. The stone gate is centered directly on the original front apron, with pedestrian passages to both sides. The library is scaled to 0.56, and Mason is now a full custom architecture model; both parcels retain open space for future custom models. Campus approach paths connect to the existing perimeter road and fast travel frames the expanded campuses. Model configuration is in assets-education.js.

### Mason Square campus

The Mason placeholder is replaced with an original photo-referenced Blender campus model, including the sloped silver-panel tower, green Mason Square glazed podium, connected academic wing, rounded eastern building, landscaped courtyard and angled brick-and-stone entrance monument at the right front. One material-embedded GLB is loaded at 0.57 scale. Fast travel uses a deliberately front-left oblique view based on the fourth reference photo. The main footprints, planted tree beds and monument are registered as navigation obstacles. The campus is a visual approximation, not a survey-grade reconstruction.

### Campus photographic views and readable monuments

Fast travel to either university now uses a close, low, perspective camera instead of the overhead orthographic exploration camera. Mason's front-left perspective is based on the supplied fourth campus photo. Reset camera returns to the overhead map. The GMU monument is enlarged uniformly by 65%, centered toward the right-front edge; DMU's gate is enlarged by about 18%. The physical three-dimensional gate inscriptions use larger, contrasting letters with modeled outlines. The navigation footprints and approach paths are updated.

## WellWit warehouse expansion
A 44 × 30 m authored Blender cutaway warehouse features steel roof trusses, industrial racking, pallets, safety markings, conveyor transfers, commissioning desks and ten separately animated blue AMRs/AGVs from six product silhouettes. The technician uses the same Yichen avatar and walks between commissioning points. The entire campus layout was widened by 34%, retaining linked roads and the canonical URL. Fast Travel to WellWit offers a closer 3D view. The geometry is an illustrative reconstruction, not official manufacturing CAD.

## AskMAE AI Innovation Center
A 42 × 30 m original Blender scene inspired by AskMAE.ai public branding (purple, gold, blue-violet). Personality modeling, software studio, validation and interaction exhibits flank a rotating symbolic intelligence core. The current Yichen avatar moves between stations. Screens use fictional visualization data; no proprietary systems, source code or confirmed hardware product is depicted. The site is farther south within the industrial district for road clearance and space.

## Industry district re-layout
WellWit is now centrally placed with a roughly 56 × 30 m warehouse and deployment annex. Original warehouse models are retained. The annex includes charging stations, simulated QR localization targets, LiDAR fixtures, a towing train, a heavy-load AMR and a humanoid composite platform inspired by published product categories on wellwit.com and cn.wellwit.com.cn. AskMAE is farther into the central industrial plot rather than on the perimeter. The products are illustrative, not precise CAD or a claim of work on every platform.

## Industry branding and expansion
WellWit Robotics occupies a larger centrally placed 73 × 39 m campus, while AskMAE.ai™ occupies a 59 × 42 m site. The original AskMAE asset was recolored from the supplied wordmark and sunburst reference, with bright neutral walls and paving, charcoal signage details, and purple accents. Building signs and station labels use the requested name. The industry ground was extended into unused space, preserving roads, and navigation blockers and station approaches follow facility transforms.

## Campus frontage and density
The existing DMU and GMU models and their approaches are now 1.52× and 1.60× their previous linear sizes. WellWit and AskMAE use 1.50× and 1.60× the original asset size; each faces the default camera, as does GMU. Interior Yichen avatars at the two companies use a separate, more visible scale. Industrial roads are reconnected around the enlarged sites, retaining a single connected junction and clear entrances. Map extent is unchanged.

## Reference-based education landmarks
Additional original 3D interpretations of the DMU new library and Maritime Education Museum, and GMU Nguyen Engineering Building and Johnson Center / Wilkins Plaza clock occupy formerly vacant campus plots. Existing school name monuments are moved beside their entrance branch roads. The campus is an illustrative composite, not a geographically exact survey. References: https://bkzs.dlmu.edu.cn/xxfz/xxhj/tsg.htm ; https://alumni.dlmu.edu.cn/info/1028/4535.htm ; https://cec.gmu.edu/why-choose-cec ; https://studentcenters.gmu.edu/the-johnson-center/ ; https://www.gmu.edu/about/campuses/landmarks .

## Campus composition refinement
Lower 34° overview camera, aligned principal academic front elevations, varied auxiliary orientations, adjusted auxiliary proportions, enlarged school monuments at the two road crossings, and forward-mounted industrial signs. DMU New Library remodelled from three supplied reference photographs: twin brick drums, arched entry, stone portico, vertical window bays and glazed roof atrium.

## Photo-guided architecture refinement
Reference photographs supplied by Yichen informed the folded concrete Maritime Exhibition Hall with lawn terraces, the irregular polygon of the Nguyen Engineering Building traced from the floor plan, and the Johnson Center faceted entry tower and George Mason sculpture. The DMU new library is rotated further for a three-quarter view. Both university monuments now occupy the user-marked interior forecourts; Mason’s is diagonal.

## GMU Engineering-centered campus
Nguyen Engineering is now the primary building at the center of the Fairfax campus composition, enlarged and facing the default camera. Mason Square is a smaller western landmark and Johnson Center remains on the eastern side. The school monument faces the observer beside the GMU fast-travel terminal, with a clear pedestrian approach.
