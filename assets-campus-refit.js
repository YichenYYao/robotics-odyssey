// Blender integration: use GLB exported in meters with Y-up; URLs are relative to index.html.
// null means use the original procedural preview model. Replace with "./assets/<name>.glb".
const slot=(url=null,scale=1,offset=[0,0,0],rotation=0)=>({url,scale,offset,rotation});
export const ASSETS={
 player:slot(),companion:slot(),yichen:slot(),
 labEvidenceGazebo:slot('./assets/project-displays/gazebo.glb',1,[0,0,0],0),
 labEvidenceMujoco:slot('./assets/project-displays/mujoco.glb',1,[0,0,0],0),
 labEvidenceIsaac:slot('./assets/project-displays/isaac.glb',1,[0,0,0],0),
 labEvidenceCarla:slot('./assets/project-displays/carla.glb',1,[0,0,0],0),
 labEvidenceMatlab:slot('./assets/project-displays/matlab.glb',1,[0,0,0],0),
 labEvidenceVision:slot('./assets/project-displays/vision.glb',1,[0,0,0],0),
 labEvidenceDeep:slot('./assets/project-displays/deep.glb',1,[0,0,0],0),
 labEvidenceLearning:slot('./assets/project-displays/learning.glb',1,[0,0,0],0),
 labEvidenceAgents:slot('./assets/project-displays/agents.glb',1,[0,0,0],0),
 labEvidenceVla:slot('./assets/project-displays/vla.glb',1,[0,0,0],0),
 labEvidenceInfra:slot('./assets/project-displays/infra.glb',1,[0,0,0],0),
 dmuBuilding:slot('./assets/DMU_Campus_Signage.glb.gz',.56,[0,.23,0],0),dmuGate:slot('./assets/DMU_Main_Gate.glb.gz',1.0,[0,.03,0],0),gmuBuilding:slot('./assets/GMU_Campus_Signage.glb.gz',.57,[0,.22,0],0),dmuLogo:slot(),gmuLogo:slot(),
 quadruped:slot(),humanoid:slot(),agv:slot(),wellwitAgv:slot(),wellwitWarehouse:slot('./assets/WellWit_Deployment_Refit.glb.gz',1,[-6,0,0],0),askmaeCenter:slot('./assets/AskMAE_Studio_Refit.glb.gz',1,[0,0,0],0),
 drone:slot(),arm:slot(),go2:slot(),spot:slot(),optimus:slot(),atlas:slot()
};

