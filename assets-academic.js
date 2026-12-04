// Blender integration: use GLB exported in meters with Y-up; URLs are relative to index.html.
// null means use the original procedural preview model. Replace with "./assets/<name>.glb".
const slot=(url=null,scale=1,offset=[0,0,0],rotation=0)=>({url,scale,offset,rotation});
export const ASSETS={
 player:slot(),companion:slot(),yichen:slot(),
 dmuBuilding:slot('./assets/DMU_Library.glb.gz',.56,[0,.23,0],0),dmuGate:slot('./assets/DMU_Main_Gate.glb.gz',.72,[0,.06,0],0),gmuBuilding:slot(),dmuLogo:slot(),gmuLogo:slot(),
 quadruped:slot(),humanoid:slot(),agv:slot(),wellwitAgv:slot(),
 drone:slot(),arm:slot(),go2:slot(),spot:slot(),optimus:slot(),atlas:slot()
};

