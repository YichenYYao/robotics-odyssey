# Robotics Odyssey — 3D campus, Open world campus

Live website: https://yichenyyao.github.io/robotics-odyssey/

The root landing page presents two distinct navigation modes. `resume.html` is deliberately reserved for a future conventional portfolio. Explore opens the true full-viewport Three.js orthographic 3D world.

## Campus layout
The expanded roughly 447 × 516 m navigable envelope has six interconnected districts: Education, Research, Industry, Arena, Skills and Recreation & Adventure Park. All districts load together. The map has ground-printed district names, asymmetric staggered districts, winding connected roads and a naturalized lake, plus original stylized robot patrols, detailed fitness studio with animated athletes, lap swimming pool, continuous alpine terrain with ski runs and chairlift, hiking trail, and 42 roaming delivery, AMR, inspection, quadruped, humanoid, wheeled-humanoid and aerial robots; all roads share continuous asphalt surfacing. The canonical website address remains https://yichenyyao.github.io/robotics-odyssey/. No version query is needed.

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
