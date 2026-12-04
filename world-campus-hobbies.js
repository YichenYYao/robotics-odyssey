import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {ASSETS} from './assets-campus-refit.js';
import {buildResearch} from './research-exhibits.js?v=personal-campus-1';
import {characterParts} from './yichen-character-data.js?v=personal-campus-2';
import {SoftwareRenderer} from './software-campus-perspective.js';
const $=id=>document.getElementById(id), scene=new T.Scene();
scene.background=new T.Color('#b8d8e9');scene.fog=new T.Fog('#b8d8e9',520,900);
let renderer;try{renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08}catch(e){renderer=new SoftwareRenderer();console.info('WebGL unavailable; using CPU 3D renderer.')}renderer.setPixelRatio(Math.min(devicePixelRatio,renderer instanceof SoftwareRenderer?1:2,matchMedia('(pointer:coarse)').matches?1.25:1.6));$('game').append(renderer.domElement);
const mapCamera=new T.OrthographicCamera(-25,25,20,-20,.1,950), campusCamera=new T.PerspectiveCamera(42,1,1,950), focus=new T.Vector3(4,0,103);let camera=mapCamera;const defaultAngle=.24;let angle=defaultAngle,cameraHeight=112,cameraDistance=165,cameraTargetY=0,viewHalfHeight=35,zoom=35,playing=false,stage=3;const pan=new T.Vector3();const S=1.90;
scene.add(new T.HemisphereLight('#d8eeff','#73815b',1.9));const sun=new T.DirectionalLight('#fff5df',2.6);sun.position.set(-110,215,-15);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-430;sun.shadow.camera.right=430;sun.shadow.camera.top=430;sun.shadow.camera.bottom=-430;sun.shadow.bias=-.0005;scene.add(sun);
const C={grass:'#79a65b',grass2:'#477b3c',path:'#777f81',floor:'#c8c9c2',edge:'#93958b',wall:'#e4e3dc',white:'#fcfcf5',sage:'#4d8b63',teal:'#247f85',violet:'#6775aa',skin:'#ce9b75',blue:'#3979a4',red:'#bc5841',yellow:'#e5ad38',dark:'#26343c',black:'#1e292e',glass:'#668ea4',roof:'#515d69'};
const mats=new Map();const mat=(c,em=false)=>{const k=c+em;if(!mats.has(k))mats.set(k,new T.MeshStandardMaterial({color:c,roughness:.83,metalness:.04,emissive:em?c:'#000000',emissiveIntensity:em?.22:0}));return mats.get(k)};
const gs={box:new T.BoxGeometry(1,1,1),sphere:new T.SphereGeometry(1,14,10),cyl:new T.CylinderGeometry(1,1,1,16),cone:new T.ConeGeometry(1,1,8)};
function mesh(parent,geo,c,x,y,z,sx=1,sy=1,sz=1,em=false){let m=new T.Mesh(gs[geo]||geo,mat(c,em));m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
const box=(p,x,y,z,a,b,d,c)=>mesh(p,'box',c,x,y,z,a,b,d);
const ball=(p,x,y,z,a,b,d,c,em=false)=>mesh(p,'sphere',c,x,y,z,a,b,d,em);
const cyl=(p,x,y,z,r,h,c)=>mesh(p,'cyl',c,x,y,z,r,h,r);
function group(p,x=0,y=0,z=0){let g=new T.Group();g.position.set(x,y,z);p.add(g);return g}
function ring(p,x,y,z,r,c,width=.07){let m=new T.Mesh(new T.TorusGeometry(r,width,8,36),mat(c));m.rotation.x=-Math.PI/2;m.position.set(x,y,z);p.add(m);return m}
function rod(p,a,b,r,c){let va=new T.Vector3(...a),vb=new T.Vector3(...b),d=vb.clone().sub(va);let m=cyl(p,...va.clone().add(vb).multiplyScalar(.5).toArray(),r,d.length(),c);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return m}
const blockers=[],animated=[],stations=[],bounds={xmin:-222,xmax:225,zmin:-321,zmax:195};
function solid(x,z,w,d){blockers.push({x,z,w,d})}
function plinth(p,x,z,w,d,color=C.floor){box(p,x,.05,z,w,.18,d,C.edge);box(p,x,.16,z,w-.15,.12,d-.15,color)}
function signText(parent,text,x,y,z,w=5,h=1.2){const ca=document.createElement('canvas');ca.width=768;ca.height=192;let c=ca.getContext('2d');c.fillStyle='#f5f1e5';c.fillRect(0,0,768,192);c.strokeStyle='#99ad9e';c.lineWidth=7;c.strokeRect(8,8,752,176);c.fillStyle='#51685d';c.textAlign='center';c.textBaseline='middle';c.font='bold 43px sans-serif';let lines=text.split('|');lines.forEach((t,i)=>c.fillText(t,384,96+(i-(lines.length-1)/2)*54,720));let tex=new T.CanvasTexture(ca);tex.colorSpace=T.SRGBColorSpace;let m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,side:T.DoubleSide}));m.position.set(x,y,z);parent.add(m);return m}
function tree(x,z,s=1){let g=group(scene,x,0,z);cyl(g,0,.75*s,0,.17*s,1.5*s,'#715239');ball(g,0,1.85*s,0,.95*s,1.15*s,.9*s,C.grass2);ball(g,.42*s,1.65*s,.1*s,.7*s,.72*s,.75*s,'#6d9a42');ball(g,-.48*s,1.7*s,-.05*s,.65*s,.8*s,.65*s,'#3f743d')}
function lamp(x,z){let g=group(scene,x,0,z);cyl(g,0,1.45,0,.07,2.9,C.dark);ball(g,0,2.9,0,.22,.25,.22,C.white,true);cyl(g,0,.12,0,.3,.24,C.edge)}
function bench(x,z,a=0){let g=group(scene,x,0,z);g.rotation.y=a;box(g,0,.55,0,2,.16,.62,C.yellow);box(g,0,.91,-.26,2,.48,.12,C.yellow);for(let q of[-.7,.7])box(g,q,.28,0,.12,.55,.5,C.dark)}
function flower(x,z){let g=group(scene,x,0,z);cyl(g,0,.17,0,.22,.34,C.red);for(let i=0;i<5;i++){let t=i*1.26;ball(g,Math.cos(t)*.2,.45,Math.sin(t)*.2,.17,.19,.17,i%2?C.violet:C.white)}}
function road(x,z,w,d){box(scene,x,.025,z,w,.05,d,C.path);for(let i=0;i<d/4;i++){box(scene,x,.06,z-d/2+2+i*4,.13,.025,1.4,'#faf4e5')}}
function facility(id,x,z,w,d,color,title,subtitle){let g=group(scene,x,0,z);plinth(g,0,0,w,d);box(g,0,1.75,-d/2+.16,w,3.2,.32,C.wall);box(g,-w/2+.16,1.35,0,.32,2.4,d,C.wall);for(let i=0;i<Math.floor(w/3);i++)box(g,-w/2+1.5+i*3,1.95,-d/2+.35,2.1,1.35,.1,C.glass);for(let i=0;i<Math.floor(d/3);i++)box(g,-w/2+.34,1.65,-d/2+1.5+i*3,.1,1.15,2.1,C.glass);box(g,0,.26,d/2-.24,w,.15,.42,color);box(g,0,3.48,-d/2+.22,w+.3,.2,.65,color);signText(g,title+'|'+subtitle,0,3.95,-d/2+.55,Math.min(w-1,11),1.65);solid(x,z-d/2+.16,w,.5);solid(x-w/2+.15,z,.5,d);return g}
function desk(p,x,z,rot=0){let g=group(p,x,.22,z);g.rotation.y=rot;box(g,0,1,0,2.5,.14,1.05,C.white);for(let dx of[-1,1])for(let dz of[-.4,.4])box(g,dx,.5,dz,.12,.9,.12,C.dark);box(g,0,1.52,-.24,1.55,.92,.14,C.dark);box(g,0,1.52,-.157,1.41,.75,.03,C.teal);for(let i=0;i<3;i++)box(g,-.39+i*.33,1.52,-.13,.23,.05,.02,C.white);box(g,0,1.15,.34,.88,.06,.29,C.blue);box(g,.75,1.16,.32,.19,.07,.25,C.violet);return g}
function chair(p,x,z){let g=group(p,x,.22,z);cyl(g,0,.32,0,.13,.65,C.dark);cyl(g,0,.07,0,.5,.12,C.dark);ball(g,0,.69,0,.47,.13,.45,C.violet);box(g,0,1.03,.39,.75,.7,.12,C.violet);return g}
function agv(p,x,z,color=C.teal){let g=group(p,x,.24,z);box(g,0,.2,0,1.55,.4,1.05,color);box(g,0,.43,0,1.25,.12,.85,C.white);for(let i of[-1,1]){let m=cyl(g,i*.77,.17,0,.19,.12,C.dark);m.rotation.z=Math.PI/2;ball(g,i*.54,.36,.51,.1,.07,.04,C.yellow,true)}cyl(g,0,.57,-.15,.19,.18,C.dark);ball(g,0,.68,-.15,.13,.065,.13,C.glass);return g}
function roverModel(p,x,z){let g=group(p,x,.13,z),body=group(g);ball(body,0,.65,0,.59,.62,.5,C.white);ball(body,0,1.25,-.05,.63,.52,.5,C.white);ball(body,0,1.23,.36,.5,.31,.13,C.dark);for(let t of[-1,1]){ball(body,t*.19,1.26,.477,.085,.11,.026,'#b9f3ec',true);ball(body,t*.37,1.12,.43,.076,.04,.025,C.red);let wheel=cyl(g,t*.48,.2,0,.27,.19,C.dark);wheel.rotation.z=Math.PI/2;ball(body,t*.6,.73,0,.16,.22,.21,C.sage)}ball(body,0,1.75,-.08,.11,.09,.11,C.yellow);rod(body,[0,1.55,-.08],[0,1.72,-.08],.033,C.dark);cyl(body,0,.34,0,.4,.15,C.sage);g.userData.bob=body;return g}
function dog(p,x,z){let g=group(p,x,.22,z);box(g,0,.95,0,1.65,.38,.76,C.white);box(g,0,1.07,-.1,1.35,.15,.78,C.blue);box(g,.88,.94,0,.35,.39,.54,C.dark);ball(g,1.08,.96,.17,.12,.11,.08,C.glass);for(let xx of[-.64,.64])for(let zz of[-.38,.38]){let hip=group(g,xx,.9,zz);ball(hip,0,0,0,.17,.17,.17,C.dark);rod(hip,[0,0,0],[.16,-.35,0],.105,C.sage);rod(hip,[.16,-.35,0],[-.07,-.77,0],.08,C.dark);ball(hip,-.07,-.77,0,.13,.075,.12,C.black)}return g}
function humanoid(p,x,z){let g=group(p,x,.22,z);box(g,0,1.65,0,.48,.65,.32,C.white);ball(g,0,2.14,0,.28,.32,.27,C.white);ball(g,0,2.12,.22,.21,.13,.07,C.dark);for(let t of[-1,1]){rod(g,[t*.14,1.3,0],[t*.17,.73,0],.12,C.dark);rod(g,[t*.17,.73,0],[t*.19,.15,.05],.105,C.white);box(g,t*.19,.1,.12,.23,.17,.4,C.dark);rod(g,[t*.34,1.86,0],[t*.48,1.34,.07],.095,C.white);rod(g,[t*.48,1.34,.07],[t*.52,1.01,.22],.08,C.blue);ball(g,t*.52,1,.23,.1,.11,.09,C.dark)}return g}
function arm(p,x,z){let g=group(p,x,.22,z);cyl(g,0,.18,0,.48,.36,C.dark);let base=group(g,0,.36,0);cyl(base,0,.18,0,.37,.36,C.yellow);rod(base,[0,.3,0],[.1,1.55,0],.18,C.yellow);ball(base,.1,1.55,0,.25,.25,.25,C.dark);rod(base,[.1,1.55,0],[.96,1.8,0],.15,C.yellow);ball(base,.96,1.8,0,.2,.2,.2,C.dark);rod(base,[.96,1.8,0],[1.2,1.35,0],.1,C.white);box(base,1.2,1.25,0,.34,.12,.24,C.dark);animated.push(t=>base.rotation.y=Math.sin(t*.75)*.75);return g}
function drone(p,x,z){let g=group(p,x,2.8,z);ball(g,0,0,0,.43,.22,.28,C.white);box(g,0,-.16,.17,.22,.18,.22,C.dark);const blades=[];for(let i of[-1,1])for(let j of[-1,1]){rod(g,[0,0,0],[i*.77,.04,j*.6],.075,C.dark);cyl(g,i*.77,.08,j*.6,.14,.15,C.blue);let prop=group(g,i*.77,.18,j*.6);box(prop,0,0,0,.76,.045,.1,C.dark);box(prop,0,0,0,.1,.045,.76,C.dark);ring(g,i*.77,.16,j*.6,.37,C.blue,.025);blades.push(prop)}animated.push(t=>{g.position.y=2.8+Math.sin(t*1.3)*.22;g.rotation.y=t*.2;blades.forEach(b=>b.rotation.y=t*24)});return g}
// A single portrait identity shared by every Yichen exhibit.
const YICHEN={skin:'#e4b99a',hair:'#252126',shirt:'#347e84',pants:'#26384d',shoes:'#eeeae2'};
const wardrobes={
 lab:{shirt:'#40838b',pants:'#283e53',shoe:'#f0eee7'},
 factory:{shirt:'#315c83',pants:'#324455',shoe:'#313b42'},
 business:{shirt:'#343b49',pants:'#343b49',shoe:'#282c33',collar:true},
 maritime:{shirt:'#f4f1e8',pants:'#263449',shoe:'#242a33',uniform:true},
 mason:{shirt:'#1e644f',pants:'#344454',shoe:'#eae9e0',collar:true},
 casual:{shirt:'#adc0cc',pants:'#3c4f61',shoe:'#f0eee7'}
};
// Blender-authored geometry shared between all instances, with outfit recoloring only.
const avatarGeometry={};
for(const [slot,parts] of Object.entries(characterParts)){
 const buckets={};for(const part of parts){let a=buckets[part.role]??={v:[],i:[],color:part.color};let n=a.v.length/3;for(let x of part.v)a.v.push(x);for(let x of part.i)a.i.push(x+n)}
 avatarGeometry[slot]=Object.entries(buckets).map(([role,a])=>{let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(a.v,3));geo.setIndex(a.i);geo.computeVertexNormals();geo.computeBoundingSphere();return {role,geo,color:'#'+a.color}});
}
function avatarPart(parent,slot,outfit={}){for(const p of avatarGeometry[slot]){let m=new T.Mesh(p.geo,mat(outfit[p.role]||p.color));m.castShadow=true;m.receiveShadow=true;m.userData.authoredMesh=true;parent.add(m)}}
function yichenHead(parent,x,y,z,cap=null){const g=group(parent,x,y,z);avatarPart(g,'head');if(!cap)avatarPart(g,'glasses');else{ball(g,0,.155,-.02,.238,.155,.224,cap);box(g,0,.038,.207,.35,.075,.07,'#2e414d')}return g}
function npc(p,x,z,path,standing=false,style='lab'){
 let g=group(p,x,.22,z),outfit=wardrobes[style]||wardrobes.lab;g.name='Yichen Yao · '+style;g.scale.setScalar(3.05);
 yichenHead(g,0,1.56,0);let torso=group(g,0,1.05,0);avatarPart(torso,'torso',outfit);
 if(outfit.collar||outfit.uniform){
  for(let q of [-1,1]){let c=box(torso,q*.087,.215,.15,.13,.13,.042,'#f4f1e8');c.rotation.z=q*.46}
  if(outfit.uniform){box(torso,0,.005,.164,.055,.37,.035,'#27394f');for(let q of [-1,1]){let m=box(torso,q*.188,.26,0,.12,.038,.24,'#263449');box(m,0,.51,0,.65,.16,.78,'#d1b263')}}
  else if(style==='business'){let shirt=box(torso,0,.05,.155,.12,.34,.035,'#eae3d5');box(torso,0,.08,.178,.038,.26,.02,'#53667e')}
 }
 if(style==='factory'){for(let q of [-1,1])box(torso,q*.15,.02,.155,.072,.23,.02,'#d4b462')}
 const legs=[],arms=[];for(let i of [-1,1]){
 let l=group(g,i*.14,.72,0);avatarPart(l,'leg',outfit);legs.push(l);
 let a=group(g,i*.34,1.24,0);avatarPart(a,'arm',outfit);arms.push(a);
 }
 if(path)animated.push(t=>{let n=path.length,cycle=t%(n*9),i=Math.floor(cycle/9),u=cycle%9,a=path[i],b=path[(i+1)%n],v=Math.min(1,u/4);g.position.x=a[0]+(b[0]-a[0])*v;g.position.z=a[1]+(b[1]-a[1])*v;g.rotation.y=Math.atan2(b[0]-a[0],b[1]-a[1]);if(u>=4&&(i+1)%n===0)g.rotation.y=Math.PI;let swing=u<4?Math.sin(t*8)*.43:Math.sin(t*2)*.08;let seated=!standing&&u>=4&&(i+1)%n===0;g.position.y=seated?-.08:.22;legs.forEach((l,j)=>l.rotation.x=seated?-Math.PI/2:swing*(j?1:-1));arms.forEach((a,j)=>a.rotation.x=u<4?-swing*(j?1:-1):-.65+Math.sin(t*3+j)*.12)});
 g.userData.arms=arms;return g
}
function rack(p,x,z){let g=group(p,x,.22,z);for(let y of[.3,1.5,2.7]){box(g,0,y,0,2.8,.12,1.2,C.blue);for(let i=0;i<3;i++){box(g,-.88+i*.87,y+.34,0,.68,.55,.85,i%2?C.yellow:'#c4b9a1');box(g,-.88+i*.87,y+.34,.435,.3,.1,.015,C.white)}}for(let a of[-1.39,1.39])for(let b of[-.59,.59])box(g,a,1.6,b,.1,3.1,.1,C.dark);return g}
function terminal(p,x,z){let g=group(p,x,.22,z);box(g,0,.65,0,.8,1.3,.62,C.teal);let display=box(g,0,1.42,.12,1.1,.65,.25,C.dark);display.rotation.x=-.3;box(g,0,1.47,.25,.89,.36,.025,C.white);return g}
// Optional authored assets never block campus startup. Keep procedural models visible
// and fetch only one heavy model at a time after the visitor enters the map.
const assetQueue=[];let assetActive=false;
function enqueueAsset(id,job){assetQueue.push({id,job})}
function scheduleAssets(){
 if(assetActive||!playing||!assetQueue.length)return;
 assetActive=true;const {id,job}=assetQueue.shift();
 Promise.resolve().then(job).catch(e=>console.warn('Using procedural fallback for',id,e)).finally(()=>{assetActive=false;setTimeout(scheduleAssets,180)});
}
async function compressedModel(url){
 const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),18000);
 try{const r=await fetch(url,{signal:ctrl.signal});if(!r.ok)throw Error('Model download '+r.status);
 let bytes=await r.arrayBuffer(),head=new Uint8Array(bytes,0,2);
 if(head[0]===31&&head[1]===139){if(!globalThis.DecompressionStream)throw Error('Gzip decompression unavailable');bytes=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()}
 return bytes;
 }finally{clearTimeout(timer)}
}
function modelSlot(id,placeholder){const conf=ASSETS[id];if(!conf?.url)return;const loader=new GLTFLoader(),apply=gltf=>{let model=gltf.scene;model.scale.setScalar(conf.scale||1);model.position.set(...(conf.offset||[0,0,0]));model.rotation.y=conf.rotation||0;
 // Keep the large nameboard above the highest warehouse truss, with two visible steel mounts.
 if(id==='wellwitWarehouse'){
   model.traverse(o=>{const name=o.name.replace(/_/g,' ');if(name==='WELLWIT ROBOTICS'||name.startsWith('AUTOMATED WAREHOUSE')||name==='Steel frame and loading docks blue2'){o.position.y+=2.55;o.position.z+=.18}});
   for(const x of [-10,10])box(model,x,10.35,-11.0,.17,2.8,.20,'#596c75');
 }
 // A darker brushed gold finish gives the original raised Chinese inscription
 // much better contrast against the pale granite without changing the monument.
 if(id==='dmuGate'){model.traverse(o=>{if(o.isMesh&&o.material?.name==='Raised brushed gold letters'){o.material.color.set('#b07812');o.material.metalness=.12;o.material.roughness=.48}})}
 model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;o.userData.authoredMesh=true;o.userData.authoredAsset=id;const n=o.name.replace(/_/g,' ');if(/Circular campus foundation/.test(n))o.userData.cpuGround=6.15;else if(/Entrance apron/.test(n))o.userData.cpuGround=6.2;else if(/Curved radial paving/.test(n))o.userData.cpuGround=6.25;else if(/Courtyard lawn/.test(n))o.userData.cpuGround=6.3;else if(/Lawn.*kerbs|Courtyard center roundel/.test(n))o.userData.cpuGround=6.4;else if(/paving joints|paving seams/.test(n))o.userData.cpuGround=6.5;else if(id==='gmuBuilding'&&/Courtyard paving and landscape.*paving$/.test(n))o.userData.cpuGround=6.15;else if(id==='gmuBuilding'&&/Courtyard paving and landscape.*joint$/.test(n))o.userData.cpuGround=6.2;else if(id==='gmuBuilding'&&/Courtyard paving and landscape.*lawn/.test(n))o.userData.cpuGround=6.25;else if(id==='askmaeCenter'&&/AskMAE floor/.test(n))o.userData.cpuGround=6.15;else if(id==='askmaeCenter'&&/AskMAE marking/.test(n))o.userData.cpuGround=6.23;else if(id==='askmaeCenter'){let root=o.parent;while(root&&root.name!=='AI_Core')root=root.parent;o.userData.authoredAsset=root?'askmae_core':'askmaeCenter'}else if(id==='wellwitWarehouse'&&/Warehouse floor/.test(n))o.userData.cpuGround=6.16;else if(id==='wellwitWarehouse'&&/Warehouse marking/.test(n))o.userData.cpuGround=6.22;else if(id==='wellwitWarehouse'){let root=o.parent;while(root&&(!/^Robot_\d+_/.test(root.name)||root.isMesh))root=root.parent;o.userData.authoredAsset=root?root.name:'wellwitWarehouse';}}});if(id==='dmuBuilding'){
 const monument=model.children.find(o=>/DMU.Main.Gate.*asset.root/i.test(o.name))||model.getObjectByName('DMU_Main_Gate__asset_root');
 if(monument)monument.visible=false;
}
if(id==='gmuBuilding'){
 const gateParts=[];model.traverse(o=>{const n=gltf.parser.associations.get(o)?.nodes;if(n!==undefined&&n>=60&&n<=80)gateParts.push(o)});
 if(gateParts.length){
  for(const child of gmuGateSite.children)child.visible=false;
  const holder=group(gmuGateSite);holder.scale.setScalar(.95);const origin=group(holder,-29,0,-26.5);
  for(const part of gateParts){part.traverse(o=>{if(o.isMesh)o.userData.authoredAsset="gmuGate"});origin.add(part);}
 }
}
for(let child of placeholder.children)child.visible=false;placeholder.add(model);if(id==='wellwitWarehouse')animateWarehouseFleet(model);if(id==='askmaeCenter'){const core=model.getObjectByName('AI_Core');if(core)animated.push(t=>{core.rotation.y=t*.13;core.position.y=3.2+Math.sin(t*1.4)*.12})}console.info('Loaded custom model:',id)},fail=e=>console.warn('Using procedural fallback for',id,e);
 enqueueAsset(id,async()=>{const gltf=conf.url.endsWith('.gz')?await loader.parseAsync(await compressedModel(conf.url),''):await loader.loadAsync(conf.url);apply(gltf)})}

function station(id,label,x,z,color,desc,entries,anchorX=x,anchorZ=z){const s={id,label,x,z,color,desc,entries,anchorX,anchorZ};stations.push(s);let b=document.createElement('button');b.className='sign';b.textContent=label;b.onclick=()=>{if(Math.hypot(player.x-s.x,player.z-s.z)<4.5)open(s);else{go(s.x,s.z);pendingStation=route.length?s:null}};$('signs').append(b);s.marker=b;if(id!=='gate'){terminal(scene,x+.75,z-.45);ring(scene,x,.12,z,1.1,color,.055)}return s}
function building(p,x,z,w,d,h,c,style){let g=group(p,x,0,z);box(g,0,h/2,0,w,h,d,c);box(g,0,h+.13,0,w+.35,.25,d+.35,C.roof);for(let i=0;i<Math.floor(w/1.7);i++)for(let j=0;j<Math.floor(h/1.6);j++){box(g,-w/2+.85+i*1.7,.95+j*1.6,d/2+.016,1.05,.9,.035,C.glass)}for(let i=0;i<Math.floor(d/1.7);i++)for(let j=0;j<Math.floor(h/1.6);j++)box(g,w/2+.02,.95+j*1.6,-d/2+.85+i*1.7,.035,.9,1.05,C.glass);box(g,0,.9,d/2+.05,1.5,1.8,.13,C.dark);if(style==='tower'){box(g,0,h+1,0,w*.45,1.8,d*.45,C.white);cyl(g,0,h+2.2,0,.09,1.2,C.dark)}return g}
// An expansive, irregular campus. Coordinates use metres on an X/Z plane.
// An asymmetric terrain coordinate system keeps roads and facility entrances coherent
// while staggering eastern and western districts. The recreation park remains rigid.
function geoWarp(x,z){const k=T.MathUtils.smoothstep(z,-125,-90),xx=x+19*(1-k)+k*(12*Math.sin((z+27)/38)+.14*z+8*Math.sin(x/36)*Math.cos(z/64)),zz=z-4*(1-k)+k*(.21*x+10*Math.sin((x+23)/47)+5*Math.sin(z/35)*Math.sin(x/58));return [xx,zz]}
function sitePoint(x,z){return geoWarp(x,z).map(v=>v*S)}
const scaled=p=>p.map(([x,z])=>sitePoint(x,z));
const campus=scaled([[-118,77],[-131,47],[-124,13],[-132,-23],[-130,-58],[-137,-91],[-107,-120],[-79,-128],[-85,-167],[-74,-193],[-49,-207],[-5,-212],[39,-207],[73,-199],[82,-168],[91,-143],[114,-128],[136,-98],[133,-67],[125,-34],[137,5],[132,39],[118,73],[90,91],[57,94],[29,109],[-13,105],[-41,101],[-81,90]]);
Object.assign(bounds,{xmin:Math.floor(Math.min(...campus.map(p=>p[0]))-12),xmax:Math.ceil(Math.max(...campus.map(p=>p[0]))+12),zmin:Math.floor(Math.min(...campus.map(p=>p[1]))-12),zmax:Math.ceil(Math.max(...campus.map(p=>p[1]))+12)});
const districts=[
 {name:'EDUCATION',subtitle:'UNIVERSITY CAMPUS',stage:0,color:'#a8bfa1',map:'#779960',poly:scaled([[-76,31],[-82,66],[-59,89],[-37,98],[-8,104],[29,105],[75,95],[86,62],[79,46],[52,33],[5,34],[-36,28]]),label:[-6,89]},
 {name:'RESEARCH',subtitle:'AUTONOMOUS SYSTEMS',stage:1,color:'#a5b7bb',map:'#4c8799',poly:scaled([[32,28],[55,38],[98,31],[116,9],[109,-24],[87,-36],[44,-29],[30,-8]]),label:[93,23]},
 {name:'INDUSTRY',subtitle:'ROBOTICS & AI',stage:1,color:'#baafa0',map:'#a87a47',poly:scaled([[-120,23],[-101,37],[-86,33],[-47,25],[-24,25],[-21,-12],[-20,-41],[-42,-53],[-59,-60],[-80,-57],[-114,-41],[-123,-3]]),label:[-102,27]},
 {name:'PROJECT ARENA',subtitle:'ALGORITHM TEST FIELD',stage:2,color:'#b0ba95',map:'#a75c46',poly:scaled([[30,-55],[54,-48],[102,-52],[115,-76],[105,-103],[81,-116],[43,-110],[29,-88]]),label:[80,-92]},
 {name:'SKILLS',subtitle:'ENGINEERING WORKSHOP',stage:2,color:'#aac09d',map:'#617f50',poly:scaled([[-115,-57],[-89,-62],[-38,-64],[-29,-78],[-42,-106],[-80,-116],[-111,-101],[-122,-78]]),label:[-86,-96]},
 {name:'HOBBIES',subtitle:'HIKING · SKIING · FITNESS · SWIMMING',stage:2,color:'#abc3a8',map:'#497b91',poly:scaled([[-60,-137],[-36,-126],[21,-126],[60,-137],[71,-166],[58,-193],[23,-204],[-28,-203],[-65,-185],[-72,-157]]),label:[23,-137]}
];
function pointIn(x,z,poly){let inside=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){let [a,b]=poly[i],[c,d]=poly[j];if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)inside=!inside}return inside}
function terrainPoly(poly,y,color,layer=0){let shape=new T.Shape();poly.forEach(([x,z],i)=>i?shape.lineTo(x,-z):shape.moveTo(x,-z));shape.closePath();const g=new T.ShapeGeometry(shape);g.rotateX(-Math.PI/2);let m=new T.Mesh(g,mat(color));m.position.y=y;m.receiveShadow=true;m.userData.groundLayer=layer;scene.add(m);return m}
terrainPoly([[-650,-650],[650,-650],[650,650],[-650,650]],-.06,'#8ba679',-1);
terrainPoly(campus,-.025,C.grass,0);
for(const d of districts){const m=terrainPoly(d.poly,.002,d.color,1);m.userData.stage=d.stage;}
const pond=scaled([[-5,23],[3,26],[11,23],[19,20],[23,11],[19,4],[23,-4],[14,-11],[5,-12],[-2,-8],[-10,-4],[-12,5],[-10,15]]);
terrainPoly(pond,.016,'#527f95',2);
const [lakeX,lakeZ]=sitePoint(5,7);const water=pond.map(([x,z])=>[lakeX+(x-lakeX)*.91,lakeZ+(z-lakeZ)*.91]);terrainPoly(water,.029,'#4089a6',3);
const routes=[];
function curvedRoad(points,width=4,kind='road'){
 let curve=new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(x,0,z)));let count=Math.max(12,Math.ceil(curve.getLength()/1.55)),sample=curve.getPoints(count).map(v=>[v.x,v.z]);routes.push({points:sample,width:Math.max(width,3.3),kind});
}
// Both branch and main roads use continuous asphalt. All shoulders are drawn before any road surface.
function paintRoads(){
 const asphalt='#727c82',shoulder='#b9bcb8';
 function strip(r,w,color,y,layer,i){let sample=r.points,vertices=[],indices=[];for(let j=0;j<sample.length;j++){let p=sample[j],a=sample[Math.max(0,j-1)],b=sample[Math.min(sample.length-1,j+1)],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;vertices.push(p[0]-dz/l*w/2,y,p[1]+dx/l*w/2,p[0]+dz/l*w/2,y,p[1]-dx/l*w/2);if(j){let a=(j-1)*2,b=j*2;indices.push(a,b,a+1,a+1,b,b+1)}}let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.setIndex(indices);geo.computeVertexNormals();let m=new T.Mesh(geo,new T.MeshStandardMaterial({color,roughness:1,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2-i}));m.receiveShadow=true;m.renderOrder=layer*100+i;m.userData.groundLayer=layer+i*.001;scene.add(m);
 for(const [x,z] of [sample[0],sample.at(-1)]){let cap=new T.Mesh(new T.CircleGeometry(w/2,20),new T.MeshStandardMaterial({color,roughness:1,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2-i}));cap.rotation.x=-Math.PI/2;cap.position.set(x,y+.0002,z);cap.userData.groundLayer=layer+i*.001;cap.renderOrder=layer*100+i;cap.receiveShadow=true;scene.add(cap)}
 }
 routes.forEach((r,i)=>strip(r,r.width+.64,shoulder,.045+i*.0004,4,i));
 routes.forEach((r,i)=>strip(r,r.width,asphalt,.09+i*.0004,5,i));
 function segmentDistance(x,z,a,b){let dx=b[0]-a[0],dz=b[1]-a[1],f=T.MathUtils.clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1),0,1);return Math.hypot(x-a[0]-f*dx,z-a[1]-f*dz)}
 routes.forEach((r,i)=>{if(r.width<4)return;for(let j=3;j<r.points.length-3;j+=3){let [x,z]=r.points[j],p=r.points[j+1];
 if(routes.some(other=>other!==r&&other.points.slice(1).some((b,k)=>segmentDistance(x,z,other.points[k],b)<other.width/2+1.5)))continue;
 let m=box(scene,x,.145,z,.10,.012,1.5,'#faf7ed');m.rotation.y=Math.atan2(p[0]-x,p[1]-z);m.castShadow=false;m.receiveShadow=false;m.userData.groundLayer=6;
 }});
}
function beginDistrict(){return {objects:scene.children.length,blockers:blockers.length,stations:stations.length}}
function moveDistrict(begin,ox,oz,x,z,angle=0,level=0,scale=1){
 const [wx,wz]=sitePoint(x,z),[tx,tz]=sitePoint(x+Math.sin(angle),z+Math.cos(angle));angle=Math.atan2(tx-wx,tz-wz);x=wx;z=wz;const items=scene.children.slice(begin.objects),root=group(scene,x,0,z),inner=group(root,-ox,0,-oz);root.rotation.y=angle;root.scale.setScalar(scale);root.userData.stage=level;for(let item of items)inner.add(item);
 const convert=(px,pz)=>[x+scale*(Math.cos(angle)*(px-ox)+Math.sin(angle)*(pz-oz)),z+scale*(-Math.sin(angle)*(px-ox)+Math.cos(angle)*(pz-oz))];
 for(let b of blockers.slice(begin.blockers)){[b.x,b.z]=convert(b.x,b.z);b.angle=(b.angle||0)+angle;b.w*=scale;b.d*=scale}
 for(let s of stations.slice(begin.stations)){[s.x,s.z]=convert(s.x,s.z);[s.anchorX,s.anchorZ]=convert(s.anchorX,s.anchorZ);s.stage=level}
}
// Entry gate and welcome plaza
let chunk=beginDistrict();
// Landmark-scale, open gateway with clear road passage, stone piers and a readable front sign.
const entry=group(scene,0,0,30);const gateScale=1.55;entry.scale.set(gateScale,1.22,gateScale);
for(const q of [-1,1]){
 const x=q*8.35;solid(x*gateScale,30,2.5*gateScale,2.9*gateScale);box(entry,x,.30,0,3.25,.55,3.45,'#b1b9b2');box(entry,x,3.5,0,2.25,6.6,2.55,'#e5e3d9');
 box(entry,x,6.75,0,2.65,.35,2.9,'#536e71');box(entry,x,2.8,1.30,.52,3.8,.10,'#397d83');box(entry,x,1.05,1.38,1.72,.27,.12,'#d4b66b');
 for(let i=0;i<3;i++)box(entry,x,4.6+i*.52,1.32,1.5,.05,.05,'#a9b8b5');
}
box(entry,0,7.18,0,19.4,1.65,2.0,'#365f61');box(entry,0,8.12,0,20.1,.32,2.3,'#e8e5da');box(entry,0,6.29,0,19.0,.23,1.85,'#d2b879');
const doorSign=document.createElement('canvas');doorSign.width=1024;doorSign.height=160;const dc=doorSign.getContext('2d');dc.fillStyle='#365f61';dc.fillRect(0,0,1024,160);dc.strokeStyle='#ccae72';dc.lineWidth=4;dc.strokeRect(6,6,1012,148);dc.textAlign='center';dc.textBaseline='middle';dc.fillStyle='#fff3d6';dc.font='bold 90px sans-serif';dc.fillText('ROBOTICS ODYSSEY',512,62,978);dc.font='bold 33px sans-serif';dc.fillText('WELCOME  ·  YICHEN YAO',512,127,960);
const doorTex=new T.CanvasTexture(doorSign);doorTex.colorSpace=T.SRGBColorSpace;let board=new T.Mesh(new T.PlaneGeometry(18.65,1.58),new T.MeshBasicMaterial({map:doorTex,side:T.DoubleSide}));board.position.set(0,7.18,1.045);entry.add(board);
for(const x of [-6.0,6.0]){let m=box(entry,x,.06,-.6,3.0,.10,5.4,'#d3d3c9');m.userData.groundLayer=4;flower(x*gateScale,30); }
const greeter=npc(scene,9.5,39.6,null,true,'business');greeter.scale.setScalar(4.65);greeter.rotation.y=0;
const waveArm=greeter.userData.arms[0];waveArm.rotation.z=-2.45;animated.push(t=>{waveArm.rotation.z=-2.37+.24*Math.sin(t*3.5);waveArm.rotation.x=.15*Math.sin(t*2.3)});
ring(scene,0,.10,27,2.2,C.teal,.10);bench(-15.8,27);bench(15.8,26,Math.PI);tree(-17.5,28,1.45);tree(17.5,28,1.45);
const companion=roverModel(scene,-7.7,37.5);companion.scale.setScalar(1.25);companion.position.y=.19;modelSlot('companion',companion);animated.push(t=>companion.rotation.y=Math.sin(t*.6)*.3);
const gateStation=station('gate','Meet Yichen',4.9,39.4,C.teal,'Welcome to my robotics research base. Explore the campus from education to research, internships and engineering skills.',[['Yichen Yao','Ph.D. student in Electrical and Computer Engineering at George Mason University. My work focuses on autonomous decision-making, distributed control and multi-agent systems.']],greeter.position.x,greeter.position.z);
gateStation.anchorHeight=greeter.position.y+greeter.scale.y*1.89+.6;gateStation.marker.classList.add('welcome-speech');gateStation.marker.textContent='Hi, I’m Yichen! Welcome to my robotics base.';gateStation.marker.setAttribute('aria-label','Yichen: Hi, I’m Yichen! Welcome to my robotics base.');
moveDistrict(chunk,0,30,.4,79,.24);
// Two generously sized academic campuses. Landmark sign, paved approach and courtyard form one cohesive DMU site.
chunk=beginDistrict();
const dmu=group(scene,-15,0,13),dmuAsset=group(dmu),dmuScale=.56;
const dmuFallback=group(dmuAsset);dmuFallback.scale.setScalar(1.55);plinth(dmuFallback,0,0,17,10,C.floor);building(dmuFallback,-2,-.8,10,6,4.3,'#bc8766','tower');modelSlot('dmuBuilding',dmuAsset);
for(let t=-113;t<=113;t+=12){const a=t*Math.PI/180;solid(-15+32.7*dmuScale*Math.sin(a),13-32.7*dmuScale*Math.cos(a),3.2*dmuScale/.36,4.4*dmuScale/.36);blockers.at(-1).angle=-a}
for(const side of [-1,1])solid(-15+side*10.2*dmuScale,13-24.7*dmuScale,7.5*dmuScale,6.6*dmuScale);
solid(-15,13-4.3*dmuScale,2.4*dmuScale,2.2*dmuScale);
for(let i=0;i<10;i++){const a=(133+94*i/9)*Math.PI/180;solid(-15+22.3*dmuScale*Math.sin(a),13-22.3*dmuScale*Math.cos(a),1.56*dmuScale,1.56*dmuScale)}
// Gate is part of the combined campus GLB, centered on the original front apron.

function campusPaving(g,x,z,w,d,y=.055){const p=box(g,x,y,z,w,.055,d,'#d4d0c2');p.castShadow=false;p.userData.groundLayer=3.7;return p}
// Paved forecourt and two side passages keep the solid monument navigable.
campusPaving(dmu,0,28.3,33.0,10.0);
for(const side of [-1,1])campusPaving(dmu,side*15.0,21.8,5.0,8.8);
for(const side of [-1,1]){for(let j=0;j<3;j++){let x=-15+side*(24.4+j*.3),z=13+4+j*5;tree(x,z,1.15);solid(x,z,.68,.68)}}
const dmuStation=station('dmu','Dalian Maritime University',-15+5.0,13+31.6,C.blue,'My undergraduate years in Dalian, China. Pass the gold-lettered stone monument and explore the landmark library, twin brick towers, colonnade and Confucius courtyard, recreated in Blender from campus photographs.',[['Bachelor’s degree · 2023','Dalian Maritime University. Undergraduate study completed in 2023.'],['Campus landmarks','The original ring-shaped library, the new library (2022), and the Maritime Education Museum / Exhibition Hall, recreated as compact 3D interpretations.']],-15+5,13+31.6);
dmuStation.anchorHeight=3.2;
const dmuYichen=npc(dmu,10.5,26.0,null,true,'maritime');dmuYichen.scale.setScalar(2.75);dmuYichen.rotation.y=.10;
moveDistrict(chunk,-15,13,-40,54,.199280059,0,1.45);
chunk=beginDistrict();
const gmu=group(scene,15,0,12),gmuAsset=group(gmu),gmuScale=.57;
// Model is a single editable campus: the left wedge tower, lower connected wing,
// rounded east wing, planted courtyard, and angled right-front brick monument.
const gf=group(gmuAsset);campusPaving(gf,0,0,49.6,27.5);
building(gf,-10,-2.3,21.1,12.5,11.6,'#c5d6d9');
building(gf,7.1,-4.8,14.3,9.8,8.1,'#dfdfd4');

modelSlot('gmuBuilding',gmuAsset);
function gmuSolid(x,z,w,d,a=0){solid(15+x*gmuScale,12+z*gmuScale,w*gmuScale,d*gmuScale);blockers.at(-1).angle=a}
gmuSolid(-18.5,-4,37,22);
gmuSolid(-17,8.92,36,4.16);
gmuSolid(12.5,-8.4,25,17.25);
gmuSolid(32.8,-9.6,21.2,14.5);
gmuSolid(32.8,-9.6,14.5,21.2);

for(const [x,y] of [[2,-11],[12,-10],[21,-12],[6,-19],[18,-20]])gmuSolid(x,-y,4.15,4.15);
// Mason Square is now a smaller side landmark; the engineering building takes center stage.
moveDistrict(chunk,15,12,13,49,.023,0,.75);
// Campus monuments are positioned inside their respective front courts, matching the annotated reference.
const gateD=[-42.7655048,109.08531623],dmuGateSite=group(scene,...[gateD[0],0,gateD[1]]);
dmuGateSite.rotation.y=.24;
campusPaving(dmuGateSite,0,0,30,3.5);
box(dmuGateSite,0,1.2,0,19.5,2.4,1.4,'#c1c0b4');
signText(dmuGateSite,'DALIAN MARITIME UNIVERSITY',0,1.3,.72,17,.9);
modelSlot('dmuGate',dmuGateSite);
solid(...gateD,29,2.5);blockers.at(-1).angle=.24;
const gateG=[119.11662445,176.22919723],gmuGateSite=group(scene,...[gateG[0],0,gateG[1]]);
// The authored sign has an intrinsic -0.314 rad yaw; compensate to face the default camera.
gmuGateSite.rotation.y=.554;
campusPaving(gmuGateSite,0,0,22,6.2);
box(gmuGateSite,0,1.52,0,11.6,3.04,1.25,'#a76548');signText(gmuGateSite,'GEORGE MASON UNIVERSITY',0,1.6,.66,10.5,1);
solid(...gateG,22,6.2);blockers.at(-1).angle=.24;
// The transfer terminal is beside the entrance monument instead of obstructing its lettering.
const gmuStation=station('gmu','George Mason University',106.46870331,183.44238590,C.sage,'Doctoral study and teaching at George Mason University. The Nguyen Engineering Building is the central landmark, with Mason Square and the Johnson Center forming the surrounding campus.',[['Ph.D. · ECE','George Mason University. Advisor: Dr. Xuan Wang. Research in multi-agent systems, decision-making under uncertainty, control and distributed optimization.'],['Teaching','Graduate Teaching Assistant for electrical and computer engineering courses and laboratory instruction.'],['Fairfax campus landmarks','Nguyen Engineering Building with its irregular floor-plan footprint, the Johnson Center and its George Mason statue, in addition to Mason Square.']],103.5,185);
gmuStation.stage=0;gmuStation.anchorHeight=2.2;
const masonYichen=npc(scene,101.4,180.2,null,true,'mason');masonYichen.scale.setScalar(3.35);masonYichen.rotation.y=.24;
// Research campus: six independently placed, interactive 3D exhibits.
buildResearch({T,scene,C,group,box,ball,cyl,rod,ring,signText,desk,chair,agv,dog,humanoid,npc,station,solid,blockers,animated});
// Industrial district.
chunk=beginDistrict();
// Dedicated warehouse site; 44 x 30 m, open front and structural roof cutaway.
const ware=group(scene,-16,0,-20);
const fallback=facility('wellwit',-16,-20,44,30,C.blue,'WELLWIT ROBOTICS','Automated warehouse');
for(let i=0;i<4;i++)for(let j=0;j<2;j++)rack(fallback,-15+i*9,-4-j*6);
for(let i=0;i<6;i++)agv(fallback,-15+i*6,7,'#237dc7');
ware.add(fallback);fallback.position.set(-6,0,0);
modelSlot('wellwitWarehouse',ware);
function animateWarehouseFleet(model){
  // Paths stay in marked aisles and loading apron, distinct from commissioning staff.
  const paths=[
    [[-13,2],[-13,5]], [[-3,2],[-3,5]], [[6,2],[6,6]],
    [[-11.5,-5],[-11.5,-8]], [[11,5],[11,7]], [[-4,7],[-7.5,7]],
    [[-11.5,-11],[-9.5,-11]], [[1,10],[4,10]], [[15,-11],[18,-11]], [[19,1],[19,3]], [[25.1,8],[25.1,1]], [[31.2,-4],[31.2,-1]], [[29.8,9],[29.8,5]]
  ];
  model.traverse(o=>{const match=/^Robot_(\d+)_/.exec(o.name);if(!match||o.isMesh)return;const i=Number(match[1])-1;if(!paths[i])return;const [a,b]=paths[i],dx=b[0]-a[0],dz=b[1]-a[1],heading=Math.atan2(dx,dz),cycle=11+i*.6;
    animated.push(t=>{const phase=((t+i*.43)%cycle)/cycle;const go=phase<.5;let u=go?phase*2:(1-phase)*2;u=T.MathUtils.smoothstep(u,0,1);o.position.x=a[0]+dx*u;o.position.z=a[1]+dz*u;o.rotation.y=i===10?0:heading+(go?0:Math.PI);});
  });
}
for(let x of [-16,-7,2,11])for(let z of [-2,-8.1])solid(-16+x,-20+z,5.9,2.7);
solid(-16,-34.65,44,.5);solid(-37.75,-26.3,.5,16.3);
solid(1,-15,3.9,1.5);solid(-33,-14,3.9,1.5);solid(0,-25.1,9,2);
for(const b of blockers.slice(chunk.blockers))b.x-=6;
solid(6.1,-34,12.1,.75);solid(6.1,-27.8,9,1.6);
const techRoot=group(scene,-22,0,-20);const tech=npc(techRoot,17,7.3,[[17,7.3],[14.2,8.7],[8,7.3],[14.2,10.7],[22,10.2],[26,11.7],[22,10.2]],true,'factory');
tech.scale.setScalar(2.45);
const wellwitStation=station('wellwit','WellWit Robotics',-16,-3.5,C.yellow,'A full-scale cutaway automation warehouse inspired by WellWit products, with high-bay racks, pallet storage, roller conveyors, commissioning consoles, a separate AMR navigation and charging test yard, and mobile robots.',[['Field Robotics Engineer Intern · 2026','Supported AMR/AGV deployment, SLAM mapping, localization, fleet testing, troubleshooting and real-world system integration.'],['WellWit robot fleet','Low-profile and lifting AMRs, two-tier picking robots, laser SLAM stacker, mobile manipulator and roller-transfer AMR.'],['Deployment test yard','Product-inspired towing AMR, heavy-load platform and humanoid composite AMR demonstrations, generalized QR and LiDAR localization fixtures, and automatic charging booths.']],-16,-20);
moveDistrict(chunk,-16,-20,-50.018,-8.753,-.191283,1,1.50);
chunk=beginDistrict();
// Original branded concept, inspired by AskMAE's publicly available website.
const ai=group(scene,16,0,-20);
const aiFallback=facility('askmae',16,-20,42,30,'#dddedd','AskMAE.ai™','Human-centered AI innovation center');
ai.add(aiFallback);aiFallback.position.set(0,0,0);
for(let i=0;i<3;i++){desk(aiFallback,-12+i*4,-8);chair(aiFallback,-12+i*4,-6.7)}
modelSlot('askmaeCenter',ai);
const aiStaff=group(scene,16,0,-20);
const analyst=npc(aiStaff,-12,5,[[-12,5],[-12,-1],[-10,-6],[-5,2],[-5,8],[4,8],[8,1],[10,-4],[7,8],[-5,8]],true,'business');
analyst.scale.setScalar(2.35);
solid(16,-20-12.8,42,.7);solid(16-20,-20-6.5,.6,12.5);solid(16+19.7,-20-7,.6,12.1);
solid(16,-20+.5,4.9,4.9);solid(16-13.1,-20+13.65,12.2,.65);
for(const [x,z] of [[-16.3,-9.1],[-9.5,-9.1],[-15,-3.2],[8.5,-9.5],[15.2,-9.5],[8.5,-4.1],[15.2,-4.1],[-16.2,8],[-10.7,8]])solid(16+x,-20+z,3.7,1.6);
const askmaeStation=station('askmae','AskMAE.ai™',16,-4,C.violet,'An original human-centered AI innovation center inspired by AskMAE.ai’s public brand and demos. Visual exhibits use illustrative, synthetic data rather than proprietary company systems.',[['Intelligence Systems Engineer Intern · 2026','Contributed to human personality modeling and intelligent systems research, translating human-centered AI ideas into practical development.'],['Personality modeling lab','An illustrative profile display visualizes feature relationships and individual differences using synthetic data.'],['AI development & validation','Software workstations, a central symbolic intelligence core, model-testing desks and interaction exhibits.']],16,-20);
moveDistrict(chunk,16,-20,-84.477,-31.193,-.234432,1,1.60);
// Project arena and skills workshop.
chunk=beginDistrict();
const arena=facility('arena',-16,-39,23,15,C.red,'PROJECT ARENA','Multi-agent pursuit–evasion · Algorithm tests');
box(arena,-2,.27,0,12,.1,11,'#9fae9a');for(let i=0;i<=11;i++)box(arena,-8+i*1.09,.335,0,.035,.015,11,'#ebeee5');for(let i=0;i<=10;i++)box(arena,-2,.335,-5.5+i*1.1,12,.015,.035,'#ebeee5');
for(let q of [[-5,-1],[1,2],[-1,-3]])box(arena,q[0],.64,q[1],.95,.63,.95,C.edge);
const attackers=[agv(arena,-6,3,C.red),agv(arena,1,4,C.red)],defender=agv(arena,-1,-3,C.blue);animated.push(t=>{let u=t*.38;attackers[0].position.set(-5+Math.cos(u)*2,.24,1+Math.sin(u)*3);attackers[1].position.set(1+Math.cos(u+1)*2,.24,3+Math.sin(u+1)*2);defender.position.set(-1+Math.cos(u+2)*2,.24,-2+Math.sin(u+2)*2);attackers.forEach((r,i)=>r.rotation.y=-u+i);defender.rotation.y=u});desk(arena,7,2);chair(arena,7,3);npc(arena,7,4.9,null,true,'lab').scale.setScalar(2.8);
station('pursuit','Pursuit–Evasion Test Arena',-16,-30,C.red,'A three-robot arena with two attackers and one defender. The animation is an illustrative reach–avoid scenario, not actual MCCFR output.',[['Multi-agent pursuit–evasion · Ongoing research','Bayesian belief updates, MCCFR, neural policy approximation and information-set tree search for a two-attacker, one-defender game with hidden opponent types.'],['Future interactive experiments','The arena provides a physical setting for algorithm comparisons and later live solver visualizations.']],-16,-38);
moveDistrict(chunk,-16,-39,65,-77,-.14,2);
chunk=beginDistrict();
const workshop=facility('skills',16,-39,23,15,C.sage,'SKILLS WORKSHOP','Control · Optimization · Software');
const robot=humanoid(workshop,0,0);robot.scale.setScalar(2.1);modelSlot('humanoid',robot);ring(workshop,0,.27,0,2.6,C.teal,.1);
const skillItems=[['Control',-7,-3,C.blue],['Decision',-2,-4,C.violet],['Optimization',5,-3,C.yellow],['Software',-7,3,C.teal],['Localization',6,3,C.red]];
for(const [txt,x,z,c] of skillItems){box(workshop,x,.55,z,3,1,2,c);signText(workshop,txt,x,1.24,z+1.03,2.8,.7);solid(16+x,-39+z,3,2);cyl(workshop,x,1.26,z,.48,.45,C.dark);ball(workshop,x,1.65,z,.47,.26,.47,C.white)}
station('skills','Skills Workshop',16,-30,C.sage,'A robot assembly station where each physical module represents a technical competency.',[['Decision Core','Game theory, Bayesian inference, decision-making under uncertainty, and multi-agent systems.'],['Control Unit & Optimization Engine','Control theory, optimal control, distributed optimization and resource allocation.'],['Localization & Software','SLAM, localization, Python, C++, MATLAB, ROS 2, simulation and AMR deployment.']],16,-38);
moveDistrict(chunk,16,-39,-71,-77,.10,2);
// Hobbies: four balanced, separately modeled miniature venues.
const recStart=beginDistrict();const rec=group(scene,0,0,-225);
const gym=group(rec,-34,0,23);gym.scale.setScalar(2.4);const metal='#899da8', rubber='#394650', pad='#203449', sport='#d9744e';
plinth(gym,0,0,17,14,'#376689');
box(gym,0,.27,0,16.6,.05,13.6,'#667175');
for(let i=-7;i<=7;i+=2)for(let j=-6;j<=6;j+=2)box(gym,i,.31,j,1.93,.045,1.93,(i<-2||j>2)?'#416f93':'#525c60');
// GMU gym: a two-level open cutaway, blue rubber floor, white mezzanine and dark guardrails.
box(gym,0,3.48,-6.8,17,6.65,.32,'#e9e9e1');box(gym,-8.35,2.0,0,.32,3.7,14,'#e9e9e1');
for(let x=-7.2;x<=7.3;x+=1.8){box(gym,x,4.88,-6.59,1.66,3.1,.08,'#8db4c5');box(gym,x,4.88,-6.53,.055,3.1,.06,'#f2f3ec');box(gym,x,4.88,-6.52,1.67,.06,.055,'#f2f3ec')}
box(gym,0,6.83,-6.76,17.3,.28,.55,'#d7ba46');box(gym,0,3.34,-5.24,16.7,.27,3.0,'#f0efe8');
box(gym,0,3.51,-5.24,16.65,.08,2.95,'#657481');
for(let x=-7.7;x<8.2;x+=.48){rod(gym,[x,3.52,-3.75],[x,4.30,-3.75],.023,'#384752')}
box(gym,0,4.31,-3.75,16.2,.055,.055,'#384752');
for(let i=0;i<12;i++){let z=4.8-i*.77,y=.34+i*.25;box(gym,-7.35,y,z,1.45,.23,.59,'#52616b');for(let q of [-1,1])rod(gym,[-7.35+q*.71,y+.12,z],[-7.35+q*.71,y+.82,z],.025,'#37454e')}
for(let q of [-1,1])rod(gym,[-7.35+q*.71,1.13,4.8],[-7.35+q*.71,3.91,-3.67],.045,'#37454e');
for(let x of [-5.2,0,5.2])cyl(gym,x,1.75,-3.71,.13,2.95,'#dfdfd6');
box(gym,0,.38,6.82,17,.13,.32,'#28634d');
signText(gym,'FITNESS CENTER',0,7.46,-6.46,14.8,1.18);
function dumbbell(p,x,y,z,r=.22,span=.54){rod(p,[x-span/2,y,z],[x+span/2,y,z],.045,metal);for(let q of [-1,1]){let w=cyl(p,x+q*(span/2-.07),y,z,r,.17,rubber);w.rotation.z=Math.PI/2;let cap=cyl(p,x+q*span/2,y,z,r*.55,.055,metal);cap.rotation.z=Math.PI/2}}
function treadmill(p,x,z){let g=group(p,x,.33,z);box(g,0,.13,0,1.55,.24,3.4,rubber);box(g,0,.30,.12,1.2,.08,2.8,C.black);for(let q of [-1,1]){box(g,q*.7,.35,0,.13,.11,3.35,metal);rod(g,[q*.62,.18,-1.42],[q*.62,1.60,-1.29],.08,metal);rod(g,[q*.62,1.35,-1.29],[q*.62,1.32,-.26],.075,C.dark)}box(g,0,1.65,-1.43,1.42,.22,.38,rubber);let d=box(g,0,1.77,-1.38,.86,.07,.23,'#5dc9ca');d.rotation.x=.15;return g}
function benchPress(p,x,z){let g=group(p,x,.34,z);for(let q of [-1,1]){box(g,q*.82,.10,-.85,.28,.18,2.2,metal);box(g,q*.82,1.27,-.85,.11,2.5,.11,metal);box(g,q*.82,1.8,-.75,.23,.10,.35,C.yellow)}box(g,0,.56,.33,.62,.18,2.28,pad);for(let k of [-.45,1.15])box(g,0,.27,k,.12,.52,.10,metal);return g}
function barbell(p,y,z,span=2.25){const g=group(p,0,y,z);rod(g,[-span/2,0,0],[span/2,0,0],.045,metal);for(let q of [-1,1])for(let i=0;i<3;i++){let w=cyl(g,q*(.82+i*.11),0,0,.34-i*.04,.10,rubber);w.rotation.z=Math.PI/2;}return g}
function squatRack(p,x,z){let g=group(p,x,.33,z);for(let q of [-1,1])for(let zz of [-.79,.79]){box(g,q*.92,1.38,zz,.13,2.76,.13,metal);box(g,q*.92,.11,zz,.52,.16,.48,rubber);for(let h=.6;h<2.4;h+=.30)box(g,q*.92,h,zz+.073,.065,.055,.02,C.black)}for(let q of [-1,1])box(g,0,2.74,q*.79,1.97,.12,.13,metal);box(g,0,.06,0,2.5,.08,2.5,'#907c67');return g}
function bike(p,x,z){let g=group(p,x,.34,z);for(let q of [-1,1])box(g,0,.1,q*.68,1.15,.16,.16,metal);let disk=cyl(g,0,.52,.34,.48,.20,rubber);disk.rotation.z=Math.PI/2;rod(g,[0,.19,-.55],[0,1.13,-.25],.10,metal);rod(g,[0,.19,.45],[0,1.39,.66],.09,metal);box(g,0,1.18,-.29,.63,.14,.47,pad);rod(g,[-.43,1.42,.66],[.43,1.42,.66],.075,rubber);box(g,0,1.48,.66,.4,.14,.31,C.blue);return g}
const upperGym=group(gym,0,3.21,0);
for(let x of [-5.7,-3.1,-.5]){let m=treadmill(upperGym,x,-4.55);m.scale.setScalar(.76)}
for(let x of [2,4.05,6.1]){let m=bike(upperGym,x,-4.7);m.scale.setScalar(.85)}
// Cable crossover, plate storage, exercise mats and a free-weight wall.
function cablePulley(p,x,z){let g=group(p,x,.33,z);for(let q of [-1,1]){box(g,q*.72,1.23,0,.17,2.45,.23,metal);box(g,q*.72,.7,-.19,.37,1.04,.36,rubber);rod(g,[q*.72,2.2,.05],[q*.36,.9,.52],.022,C.dark);box(g,q*.37,.9,.52,.19,.09,.12,C.dark)}box(g,0,2.43,0,1.62,.18,.24,metal);return g}
cablePulley(gym,6.4,4.5);
const tm1=treadmill(gym,-5.8,-3.75),tm2=treadmill(gym,-3,-3.75),tm3=treadmill(gym,-.25,-3.75);
bike(gym,2.5,-3.8);bike(gym,5.4,-3.8);
const bp=benchPress(gym,-5.4,1.15),bp2=benchPress(gym,-2.25,1.15);const bb=barbell(bp,1.8,-.85);barbell(bp2,1.8,-.85);
const sr=squatRack(gym,3.1,1.3),sb=barbell(sr,1.7,0);squatRack(gym,6.25,1.3);
for(let z of [4.1,5.55]){box(gym,.8,.59,z,5.1,.14,.72,metal);for(let x=-1.3;x<3;x+=.8)dumbbell(gym,x,.83,z,.21,.54);for(let q of [-1,1])box(gym,.8+q*2.35,.31,z,.12,.55,.68,C.dark)}
for(let x of [-6,-4])box(gym,x,.35,5.2,1.35,.055,2.4,'#39918e');
// Articulated athletes: limb segments follow exercise-specific joint poses.
// Outfit-specific geometry remains attached to articulated limb segments during every sport pose.
function athlete(p,x,y,z,shirt=sport,style='hiking'){
 const gymFit=style==='gym',skiFit=style==='ski',hikeFit=style==='hiking',g=group(p,x,y,z),torso=group(g,0,1.04,0),head=yichenHead(g,0,1.53,0),parts=[];
 const top=gymFit?'#202125':skiFit?'#1e2025':shirt,pants=gymFit?'#8e9da5':skiFit?'#476cbd':hikeFit?'#23272c':'#243f58';
 avatarPart(torso,'torso',{shirt:top,pants});
 if(gymFit){
  // White/cream cap, red bill, red stitched crown details, compression-shirt seams.
  ball(head,0,.16,-.015,.248,.168,.236,'#eee9e2');
  ball(head,0,.079,.212,.227,.035,.162,'#bc283e');ball(head,0,.327,-.01,.026,.020,.026,'#c53248');
  for(let q of [-1,1]){rod(head,[q*.15,.075,.151],[q*.12,.245,.168],.005,'#d7d1cf');rod(torso,[q*.19,.204,.106],[q*.17,-.23,.12],.010,'#a5a8aa')}
  box(head,0,.146,.216,.135,.032,.012,'#ba3046');
  rod(torso,[-.07,.125,.165],[.044,.15,.165],.015,'#efefed');
 }else if(hikeFit){
  // The supplied overlook portrait: gray sleeveless top, black cap and sunglasses.
  ball(head,0,.15,-.025,.246,.151,.23,'#202936');
  ball(head,0,.067,.215,.236,.034,.17,'#202936');
  rod(head,[-.16,.145,.155],[.16,.145,.155],.014,'#b8b9ad');
  for(let q of [-1,1])ball(head,q*.086,.153,.185,.08,.044,.02,'#151b25');
 }else if(skiFit){
  // Black padded outer layer and high collar, with a cat-ear silhouette and ski goggles.
  for(let i=0;i<3;i++)ball(torso,0,-.175+i*.165,.008,.295,.105,.198,i%2?'#282b31':'#222428');
  cyl(torso,0,.286,.015,.13,.11,'#17191e');box(torso,0,-.017,.205,.023,.45,.019,'#4b4d54');
  ball(head,0,.17,-.015,.255,.195,.238,'#1d2024');
  for(let q of [-1,1]){let ear=mesh(head,'cone','#1d2024',q*.167,.307,-.015,.098,.17,.085);ear.rotation.z=-q*.30}
  box(head,0,.043,.205,.35,.108,.071,'#313440');box(head,0,.044,.246,.305,.075,.019,'#477ca7');ball(head,0,-.111,.061,.208,.097,.194,'#1a1d22');
 }
 // Segment groups are centered between two animated joints. Local Y is normalized
 // to the current joint-to-joint length so decorative panels never detach.
 function limb(i){
  let a=group(g),upper=i%2===0,arm=i<4;let radius=arm?(skiFit?.105:gymFit?.084:upper?.082:.067):(gymFit?.128:skiFit?.135:.082);
  let color=arm?(gymFit||skiFit?top:YICHEN.skin):pants;
  cyl(a,0,0,0,radius,1.07,color);
  if(arm&&gymFit){for(let q of [-1,1])rod(a,[q*radius*.71,-.46,radius*.70],[q*radius*.71,.46,radius*.70],.007,'#a7a9ac')}
  if(!arm&&gymFit){
   const accents=['#bba1b2','#d9b6a4','#72949a','#dfd6c6','#748e75'];
   for(let j=0;j<5;j++){let aa=(j*2.18+i*.51),yy=-.34+(j%3)*.32;let m=ball(a,Math.cos(aa)*radius*.85,yy,Math.sin(aa)*radius*.85,.073,.175,.040,accents[(i+j)%accents.length]);m.rotation.y=Math.PI/2-aa;m.rotation.z=(j%2?.42:-.34)}
   for(let q of [-1,1])rod(a,[q*.089,-.45,.089],[q*.089,.45,.089],.007,'#d7d3c7');
  }
  if(!arm&&skiFit&&upper){box(a,0,.015,.13,.215,.56,.045,'#edece7');box(a,0,.30,.15,.225,.13,.047,'#436ab8');box(a,0,.27,.182,.105,.055,.017,'#6e7881')}
  if(!arm&&skiFit&&!upper)for(let j of [-.28,.06,.28]){let c=ball(a,0,j,0,.143,.072,.14,'#4367b4');c.rotation.z=.10}
  return a
 }
 for(let i=0;i<8;i++)parts.push(limb(i));
 const feet=[],hands=[];for(let q of [-1,1]){
  let f=group(g),shoe= gymFit?'#e9a1ae':skiFit?'#22252c':hikeFit?'#dfd0ac':'#f1f4ef';
  ball(f,0,.005,.03,.118,.068,.184,shoe);box(f,0,-.060,.034,.225,.035,.342,skiFit?'#17181c':'#f5f0e5');
  if(gymFit)for(let j=0;j<3;j++)box(f,0,.052,-.035+j*.046,.075,.014,.013,'#f6e8df');
  if(skiFit){box(f,0,.105,-.028,.204,.21,.19,'#25262c');for(let j=0;j<3;j++){box(f,0,.045+j*.058,.087-j*.029,.22,.026,.028,'#b8c2c5');box(f,q*.085,.045+j*.058,.105-j*.029,.039,.045,.035,'#d5d8d9')}}
  feet.push(f);hands.push(ball(g,0,0,0,.09,.095,.09,skiFit?'#202328':YICHEN.skin))
 }
 function seg(m,a,b){let va=new T.Vector3(...a),vb=new T.Vector3(...b),v=vb.clone().sub(va);m.position.copy(va.add(vb).multiplyScalar(.5));m.scale.y=v.length();m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize())}
 function pose(hip,shoulder,knees,ankles,elbows,wrists){const H=new T.Vector3(...hip),Q=new T.Vector3(...shoulder),d=Q.clone().sub(H).normalize();torso.position.copy(H.clone().lerp(Q,.54));torso.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d);head.position.copy(Q.clone().addScaledVector(d,.24));head.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d);for(let i=0;i<2;i++){let q=i?1:-1,h=[hip[0]+q*.13,hip[1],hip[2]],sh=[shoulder[0]+q*.25,shoulder[1],shoulder[2]];seg(parts[i*2],sh,elbows[i]);seg(parts[i*2+1],elbows[i],wrists[i]);seg(parts[4+i*2],h,knees[i]);seg(parts[5+i*2],knees[i],ankles[i]);feet[i].position.set(ankles[i][0],ankles[i][1]-.025,ankles[i][2]+.064);hands[i].position.set(...wrists[i])}}
 return {g,pose,head}
}
const gymYichen=athlete(gym,-5.8,.70,-3.37,'#202125','gym'),handheld=[group(gymYichen.g),group(gymYichen.g)];handheld.forEach(g=>dumbbell(g,0,0,0,.14,.38));
// One athlete walks down the aisles and uses each piece of equipment in sequence.
function walkingPose(person,t,k=.30){let w=Math.sin(t*6)*k,bob=.025*Math.abs(w);person.pose([0,.84+bob,0],[0,1.37+bob,.03],[[-.14,.44,w],[.14,.44,-w]],[[-.14,.10,w*1.45],[.14,.10,-w*1.45]],[[-.31,1.04,-w],[.31,1.04,w]],[[-.31,.84,-w*1.35],[.31,.84,w*1.35]])}
const workouts=[
 {at:[-5.8,.70,-3.37],facing:Math.PI,move:[[ -5.8,-1.65],[-5.4,-1.3],[-5.4,1.47]],run:t=>walkingPose(gymYichen,t,.46)},
 {at:[-5.4,.99,1.47],facing:0,move:[[-6.7,2.6],[-6.5,3.15],[.4,3.15],[3.1,2.85],[3.1,1.3]],run:t=>{let u=(1+Math.sin(t*2.3))/2,y=.40+.5*u;bb.position.y=.65+y;bb.position.z=-.47;gymYichen.pose([0,.09,.43],[0,.12,-.48],[[-.14,.0,.95],[.14,.0,.95]],[[-.2,-.50,1.12],[.2,-.50,1.12]],[[-.57,.12+y*.48,-.5],[.57,.12+y*.48,-.5]],[[-.54,y,-.79],[.54,y,-.79]])}},
 {at:[3.1,.46,1.3],facing:0,move:[[3.1,2.85],[.2,3.1],[-.6,3.2]],run:t=>{let k=(1+Math.sin(t*2))/2,h=.87-.30*k;sb.position.y=.13+h+.48;sb.position.z=-.13;gymYichen.pose([0,h,-.11*k],[0,h+.48,.06*k],[[-.17,.46,.28*k],[.17,.46,.28*k]],[[-.18,.09,0],[.18,.09,0]],[[-.45,h+.15,.10],[.45,h+.15,.10]],[[-.51,h+.48,-.13],[.51,h+.48,-.13]])}},
 {at:[-.6,.32,3.2],facing:Math.PI,move:[[.4,3.1],[1.3,1.3],[1.4,-1.1],[2.5,-2.0],[2.5,-4.09]],run:t=>{let k=(1+Math.sin(t*2.5))/2,w=[[-.34,.83+.50*k,.20+.15*k],[.34,.83+.50*k,.20+.15*k]];gymYichen.pose([0,.88,0],[0,1.39,0],[[-.14,.47,0],[.14,.47,0]],[[-.14,.09,0],[.14,.09,0]],[[-.30,1.03,.05],[.30,1.03,.05]],w);handheld.forEach((g,i)=>{g.visible=true;g.position.set(...w[i])})}},
 {at:[2.5,.75,-4.09],facing:0,move:[[2.5,-1.65],[-5.8,-1.65],[-5.8,-3.37]],run:t=>{let k=Math.sin(t*5),j=Math.cos(t*5);gymYichen.pose([0,.85,0],[0,1.27,.29],[[-.14,.54,.37+k*.16],[.14,.54,.37-k*.16]],[[-.14,.11+j*.14,.42+k*.17],[.14,.11-j*.14,.42-k*.17]],[[-.24,1.04,.52],[.24,1.04,.52]],[[-.36,1.08,.92],[.36,1.08,.92]])}}
];
animated.push(t=>{let q=(t+5)%65,i=Math.floor(q/13),u=q%13,w=workouts[i];handheld.forEach(g=>g.visible=false);bb.position.set(0,1.8,-.85);sb.position.set(0,1.7,0);if(u<8){gymYichen.g.position.set(...w.at);gymYichen.g.rotation.y=w.facing;w.run(t)}else{let pts=[[w.at[0],w.at[2]],...w.move],dist=[0];for(let j=1;j<pts.length;j++)dist.push(dist[j-1]+Math.hypot(pts[j][0]-pts[j-1][0],pts[j][1]-pts[j-1][1]));let d=(u-8)/5*dist.at(-1),j=1;while(j<dist.length-1&&dist[j]<d)j++;let f=(d-dist[j-1])/(dist[j]-dist[j-1]||1),a=pts[j-1],b=pts[j];gymYichen.g.position.set(a[0]+(b[0]-a[0])*f,.32,a[1]+(b[1]-a[1])*f);gymYichen.g.rotation.y=Math.atan2(b[0]-a[0],b[1]-a[1]);walkingPose(gymYichen,t)}});
solid(-34,-202,40.8,33.6);
// GMU Aquatic & Fitness Center: open-sided natatorium, eight lanes and starting blocks.
const pool=group(rec,24,0,23);pool.scale.setScalar(1.12);
plinth(pool,0,0,30,31,'#d7d3cb');
box(pool,0,.22,0,25.5,.14,27,'#277b99');
box(pool,0,.31,0,24.9,.055,26.5,'#54b1ca');
for(let j=0;j<8;j++){let x=-10.8675+j*3.105;
 box(pool,x,.365,0,.18,.025,25.4,'#247b97');
 for(let z of [-11.7,11.7])box(pool,x,.38,z,1.12,.022,.19,'#23718e');
 for(let z of [-14.1,14.1]){box(pool,x,.47,z,.95,.20,.92,'#a0acaa');box(pool,x,.87,z,1.15,.12,1,'#f3f2ed');rod(pool,[x,.48,z],[x,.87,z],.105,'#637d84')}
}
for(let i=0;i<=8;i++){let x=-12.42+i*3.105;for(let j=0;j<29;j++)box(pool,x,.42,-12.55+j*.90,.16,.07,.83,j%2?'#f3f5e8':'#26816f')}
for(let i=0;i<25;i++){let x=-11.9+(i%7)*3.8,z=-11+((i*7.13)%22);box(pool,x,.385,z,.65+(i%3)*.16,.018,.075,'#85d3dc')}
// Distinct cream masonry, burgundy tile bands, clerestory glazing and steel roof trusses.
box(pool,0,3.25,-15.25,30,6.15,.32,'#e7e3d6');
for(let y of [1.05,2.9,5.95])box(pool,0,y,-15.035,29.8,.13,.06,'#795c59');
for(let x=-12.2;x<=12.4;x+=4.03){box(pool,x,4.75,-15.015,3.73,2.18,.075,'#abcdd6');for(let q of [-1,1])box(pool,x+q*.93,4.75,-14.96,.07,2.2,.055,'#e5e7de')}
for(let x of [-11,11]){box(pool,x,.64,-14.55,5.3,.23,.83,'#a88764');box(pool,x,.91,-14.97,5.3,.58,.13,'#987758')}
for(let x of [-13.75,13.75]){rod(pool,[x,.3,-11.6],[x,1.9,-11.6],.09,'#71868b');for(let i=0;i<4;i++)box(pool,x,.6+i*.31,-11.45,.81,.07,.21,'#cbd2d0')}
for(let x of [-12,0,12]){rod(pool,[x,6.35,-15.2],[x,8.0,-10.5],.12,'#485661');rod(pool,[x,8.0,-10.5],[x,6.35,-5.8],.12,'#485661');rod(pool,[x,6.35,-15.2],[x,6.35,-5.8],.08,'#485661');rod(pool,[x,6.35,-10.5],[x,8.0,-10.5],.07,'#485661')}
rod(pool,[-14.4,8,-10.5],[14.4,8,-10.5],.09,'#485661');
signText(pool,'SWIMMING',0,6.5,-14.95,22,1.45);
// Green/white pennants across the far end, with a clear view into the pool.
for(let z of [-10.3,10.3]){let h=1.65;for(let q of [-1,1])rod(pool,[q*13.4,.3,z],[q*13.4,h,z],.046,'#71868b');rod(pool,[-13.4,h,z],[13.4,h,z],.018,'#60746d');for(let i=0;i<20;i++){let x=-12.8+i*1.32;let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute([x-.47,h,z,x+.47,h,z,x,h-.55,z],3));geo.computeVertexNormals();let m=new T.Mesh(geo,new T.MeshStandardMaterial({color:i%2?'#f1f0e5':'#207c69',side:T.DoubleSide}));pool.add(m)}}
// Freestyle laps with a pause at each wall, followed by a turn and the next lap.
let swimmer=group(pool,-1.5525,.43,9.7);swimmer.scale.setScalar(2.65);
let swimHead=yichenHead(swimmer,0,.065,0,'#d15848');swimHead.rotation.y=Math.PI;ball(swimmer,0,.04,.44,.27,.13,.48,'#2d657d');
let arms=[],legs=[];for(let q of [-1,1]){let a=group(swimmer,q*.21,.09,.35);rod(a,[0,0,0],[q*.19,.06,-.44],.075,C.skin);rod(a,[q*.19,.06,-.44],[q*.06,.02,-.78],.058,C.skin);arms.push(a);let l=group(swimmer,q*.12,.02,.79);rod(l,[0,0,0],[q*.03,0,.48],.08,C.skin);box(l,q*.03,.0,.52,.16,.09,.25,C.skin);legs.push(l)}
const splashes=[];for(let j=0;j<3;j++){let r=ring(pool,0,.43,0,.55+j*.38,'#b2e4e9',.025);splashes.push(r)}
animated.push(t=>{let u=t%24,leg=Math.floor(u/12),p=u%12,swim=p<9.2,v=Math.min(1,p/9.2),direction=leg?-1:1;swimmer.position.z=direction*(-9.7+19.4*v);swimmer.rotation.y=direction>0?Math.PI:0;swimmer.position.y=swim?.43:.53+Math.sin(t*2)*.035;arms.forEach((a,j)=>{a.rotation.x=swim?Math.sin(t*4+j*Math.PI)*1.05:-.16;a.rotation.z=swim?Math.cos(t*4+j*Math.PI)*.23:.16});legs.forEach((l,j)=>l.rotation.x=swim?Math.sin(t*8+j*Math.PI)*.24:0);splashes.forEach((r,i)=>{r.visible=swim;r.position.set(swimmer.position.x,.43,swimmer.position.z-direction*(1+i*.65));r.scale.setScalar(.65+((t*.7+i*.28)%1)*.5)})});
solid(24,-202,33.6,34.72);
// Physically separate alpine hiking mountain and groomed ski mountain.
// A shared mesh builder produces continuous faceted terrain and true surface elevations.
function mountainSurface(parent,spec,height,colorFor){const patches={};let nx=spec.nx||32,nz=spec.nz||34,dx=spec.w/nx,dz=spec.d/nz;for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){let x=-spec.w/2+i*dx,z=-spec.d/2+j*dz;for(let tri of [[[x,z],[x,z+dz],[x+dx,z]],[[x+dx,z],[x,z+dz],[x+dx,z+dz]]]){let cx=tri.reduce((a,b)=>a+b[0],0)/3,cz=tri.reduce((a,b)=>a+b[1],0)/3,h=height(cx,cz);if(h<.08)continue;let color=colorFor(cx,cz,h);(patches[color]??=[]).push(...tri.flatMap(([a,b])=>[a,height(a,b)+.025,b]))}}for(let [color,verts] of Object.entries(patches)){let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.computeVertexNormals();let m=new T.Mesh(geo,new T.MeshStandardMaterial({color,roughness:.93,side:T.DoubleSide}));m.castShadow=true;m.receiveShadow=true;m.userData.terrainSurface=true;parent.add(m)}}
function pineOn(parent,height,x,z,h,snow=false){let g=group(parent,x,height(x,z),z);cyl(g,0,h*.31,0,.11,h*.62,'#755742');for(let i=0;i<3;i++)mesh(g,'cone',snow&&i===2?'#c4d9d9':i===0?'#335948':'#476e50',0,h*(.42+i*.21),0,h*(.31-i*.055),h*.48,h*(.31-i*.055));}
const hiking=group(rec,-34,0,-26),ski=group(rec,24,0,-26);hiking.scale.setScalar(.70);ski.scale.setScalar(.70);
// Shenandoah / Skyline Drive: overlapping Blue Ridge ridgelines, woodland and exposed granite.
const hill=(x,z,cx,cz,rx,rz,h)=>h*Math.pow(Math.max(0,1-((x-cx)/rx)**2-((z-cz)/rz)**2),1.35);
const hikeHeight=(x,z)=>Math.max(hill(x,z,-9,-8,24,15,22),hill(x,z,9,-12,23,14,18),hill(x,z,3,5,25,19,18.6),hill(x,z,-16,9,16,15,12))*(.97+.035*Math.sin(x*.63+z*.37)+.035*Math.cos(z*.51-x*.19));
mountainSurface(hiking,{w:68,d:54,nx:43,nz:35},hikeHeight,(x,z,h)=>{let noise=Math.sin(x*.48+z*.29)+Math.cos(z*.57-x*.28);return h>17.5&&Math.abs(x+8)<8&&z>-2?(noise>.1?'#8e8f87':'#a6a49a'):h>13?(noise>.5?'#5c7657':'#637c62'):noise>.65?'#87955f':noise<-.55?'#536e53':'#6f875b'});
// Continuous scenic trail hugging the slope; its path terminates at the overlook.
const trailNodes=[[-22,18],[-24,10],[-20,4],[-11,3],[-4,9],[7,9],[13,4],[8,0],[-1,-1],[-7,-1]];
const trailCurve=new T.CatmullRomCurve3(trailNodes.map(([x,z])=>new T.Vector3(x,0,z))),trail=trailCurve.getPoints(100).map(v=>[v.x,v.z]);
function surfaceStrip(p,pts,height,width,color){let verts=[],inds=[];for(let i=0;i<pts.length;i++){let [x,z]=pts[i],a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],n=Math.hypot(dx,dz)||1;for(let q of [-1,1]){let px=x+q*dz/n*width/2,pz=z-q*dx/n*width/2;verts.push(px,height(px,pz)+.14,pz)}if(i){let j=(i-1)*2;inds.push(j,j+1,j+2,j+1,j+3,j+2)}}let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setIndex(inds);geo.computeVertexNormals();let m=new T.Mesh(geo,new T.MeshStandardMaterial({color,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2}));m.userData.terrainSurface=true;m.receiveShadow=true;p.add(m)}
surfaceStrip(hiking,trail,hikeHeight,1.45,'#bcad90');
let hobbySeed=311;const rng=()=>{hobbySeed=(hobbySeed*1664525+1013904223)>>>0;return hobbySeed/4294967296};
const forestColors=['#435f47','#587747','#788c50','#8f985d','#b59450','#9a754b','#628355'];
for(let i=0;i<170;i++){let x=-31+rng()*62,z=-25+rng()*50,h=hikeHeight(x,z);if(h<1.3||Math.hypot(x+7,z+1)<5.8||trail.some(([a,b])=>Math.hypot(x-a,z-b)<1.8))continue;let sz=1.1+rng()*1.15,c=forestColors[Math.floor(rng()*forestColors.length)];cyl(hiking,x,h+.39*sz,z,.10,.7*sz,'#6e6049');ball(hiking,x,h+.91*sz,z,.64*sz,.70*sz,.58*sz,c)}
function rock(p,x,z,h,rx,ry,rz,c){let m=mesh(p,new T.DodecahedronGeometry(1,0),c,x,h,z,rx,ry,rz);m.rotation.set(.22+rng()*.45,rng()*Math.PI,.17-rng()*.33);return m}
let lookoutX=-7,lookoutZ=-1,lookoutY=hikeHeight(lookoutX,lookoutZ);
for(let [x,z,rx,ry,rz] of [[-9,0,2.6,1.2,2.1],[-6.8,-1,3,1.0,2.4],[-4.6,-1.3,2.2,.7,1.9],[-8.6,2.4,1.6,.65,1.6],[-5.9,2,1.8,.7,1.45]])rock(hiking,x,z,hikeHeight(x,z)+.44,rx,ry,rz,'#a6a19a');
const hiker=athlete(hiking,lookoutX,lookoutY+1.27,lookoutZ,'#a7aaa9','hiking');hiker.g.scale.setScalar(3.6);hiker.g.rotation.y=defaultAngle; // Face outward toward the default campus camera.
hiker.pose([0,.13,-.11],[0,.72,-.05],[[-.16,.03,.36],[.16,-.04,.47]],[[-.23,-.38,.66],[.23,-.47,.72]],[[-.56,.92,.01],[.56,.94,.03]],[[-.78,1.08,.12],[.74,1.17,.09]]);
// Lift the chin so the front of the face and sunglasses remain visible from the raised viewpoint.
hiker.head.rotation.set(-.58,0,0);
signText(hiking,'SHENANDOAH | SKYLINE DRIVE',-9,2.3,25,21,2.2);
// Whitetail: three distinct groomed routes from a shared ridge, chairlift and lodge.
const runX=(i,z)=>[-13.6,0,13.6][i]+(i===0?2.4:i===1?2:1.2)*Math.sin((z+18)*.12+i*.8);
const skiHeight=(x,z)=>{let edge=Math.max(0,1-(Math.abs(x)/31)**3),rise=T.MathUtils.clamp((24-z)/45,0,1),rear=T.MathUtils.clamp((z+29)/7,0,1);return 18.3*edge*rise*rear*(.97+.06*Math.cos(x*.14)+.027*Math.sin(z*.45+x*.1))};
const slopeColor=(x,z,h)=>{let distance=Math.min(...[0,1,2].map(i=>Math.abs(x-runX(i,z))));return distance<3.7?'#f7fafb':h>2?(distance<5?'#d9e8ed':'#b5cbd5'):'#dce8e7'};
mountainSurface(ski,{w:62,d:59,nx:52,nz:43},skiHeight,slopeColor);
for(let i=0;i<3;i++){const pts=Array.from({length:58},(_,j)=>{let z=-22+j*45/57;return [runX(i,z),z]});surfaceStrip(ski,pts,skiHeight,7.0,'#f4f8fb')}
for(let i=0;i<100;i++){let x=-29+rng()*58,z=-24+rng()*46,h=skiHeight(x,z);if(h<.8||[0,1,2].some(i=>Math.abs(x-runX(i,z))<4.9)||Math.abs(x-7)<2.0)continue;pineOn(ski,skiHeight,x,z,1.55+rng()*1.35,true)}
const difficulty=['#448b62','#366eae','#303a46'],runNames=['SIDEWINDER','LIMELIGHT','EXHIBITION'];
for(let i=0;i<3;i++){let x=runX(i,-20),z=-20,y=skiHeight(x,z);rod(ski,[x-2,y,z],[x-2,y+1.8,z],.045,C.dark);box(ski,x-1.1,y+1.47,z,1.7,.65,.075,difficulty[i]);for(let zz=-13;zz<=17;zz+=7){let xx=runX(i,zz)+3.4,y=skiHeight(xx,zz);rod(ski,[xx,y,zz],[xx,y+1.15,zz],.035,C.dark);box(ski,xx+.21,y+1.02,zz,.4,.30,.06,difficulty[i])}
signText(ski,runNames[i],runX(i,23),1.14,24.8,10.0,1.3)}
const skier=athlete(ski,0,0,-16,'#202125','ski');skier.g.scale.setScalar(3.55);
for(let q of [-1,1]){
 box(skier.g,q*.16,.055,0,.145,.065,1.63,'#433052');ball(skier.g,q*.16,.065,.77,.075,.037,.14,'#433052');
 for(let j=0;j<5;j++){let m=box(skier.g,q*.16,.091,-.64+j*.12,.11,.014,.042,['#bea664','#9677a6','#cb7aa7','#6d9b9f','#ebd5b8'][j]);m.rotation.y=q*.45}
 box(skier.g,q*.16,.097,.04,.145,.055,.30,'#bc77a5');rod(skier.g,[q*.32,.08,-.43],[q*.36,.86,.22],.024,C.dark)
}
// A single skier cycles through every trail, returning uphill via the lift corridor.
const liftX=7;
animated.push(t=>{let cycle=t%84,i=Math.floor(cycle/28),u=cycle%28,down=u<14,returning=u>=18&&u<25;let z,x,y,turn=0;
 if(down){let f=u/14;z=-20+43*f;turn=Math.sin(f*17+i*.8);x=runX(i,z)+turn*1.9;y=skiHeight(x,z)+.06}
 else if(u<18){let f=(u-14)/4;z=23;x=T.MathUtils.lerp(runX(i,z)+Math.sin(17+i*.8)*1.9,liftX,f);y=skiHeight(x,z)+.06}
 else if(returning){let f=(u-18)/7;z=23-43*f;x=liftX;y=skiHeight(x,z)+.06+2.6*Math.sin(Math.PI*f)}
 else{let f=(u-25)/3;z=-20;x=T.MathUtils.lerp(liftX,runX((i+1)%3,z)+Math.sin(((i+1)%3)*.8)*1.9,f);y=skiHeight(x,z)+.06}
 skier.g.position.set(x,y,z);skier.g.rotation.y=down?turn*.42:returning?Math.PI:Math.sign((u<18?liftX-runX(i,z):runX((i+1)%3,z)-liftX))*Math.PI/2;skier.g.rotation.z=down?-turn*.11:0;skier.g.rotation.x=down?Math.atan2(skiHeight(x,z-1)-skiHeight(x,z+1),2):0;
 skier.pose([0,.65,-.10],[0,1.15,.07],[[-.14,.36,.16],[.14,.36,.16]],[[-.14,.1,0],[.14,.1,0]],[[-.32,.92,.08],[.32,.92,.08]],[[-.32,.80,.16],[.32,.80,.16]])});
let liftLine=[];for(let z=-20;z<=24;z+=8.6){let y=skiHeight(liftX,z);rod(ski,[liftX,y,z],[liftX,y+3.9,z],.13,metal);box(ski,liftX,y+3.9,z,1.8,.17,.27,C.dark);liftLine.push([liftX,y+3.85,z])}for(let i=1;i<liftLine.length;i++)rod(ski,liftLine[i-1],liftLine[i],.045,C.dark);
for(let i=0;i<4;i++){let ch=group(ski);rod(ch,[0,0,0],[0,-1.15,0],.05,metal);box(ch,0,-1.27,0,1.2,.14,.53,C.blue);box(ch,0,-1.02,-.25,1.2,.49,.10,C.blue);animated.push(t=>{let u=(t*.025+i/4)%1,z=22-u*41;ch.position.set(liftX,skiHeight(liftX,z)+3.65,z)})}
const lodge=group(ski,21,.0,24);box(lodge,0,1.25,0,10,2.5,5.1,'#987f63');for(let x of [-3.8,-1.9,0,1.9,3.8])box(lodge,x,1.36,2.58,1.3,1.35,.06,'#65858f');for(let q of [-1,1]){let r=box(lodge,0,2.91,q*1.39,10.6,.32,3.1,'#59656a');r.rotation.x=q*.34}signText(lodge,'WHITETAIL RESORT',0,3.4,2.8,9.5,1.3);
solid(-34,-251,47.6,37.8);solid(24,-251,43.4,41.3);
for(let [x,z] of [[-66,-225],[-68,-195],[-3,-253],[57,-244],[65,-210],[4,-196]])tree(x,z,1.7);
const hobbyStation=station('hobbies','Hobbies',-1,-181,C.blue,'Beyond robotics, these are four of my favorite ways to stay active and explore. The miniature venues are inspired by the places I regularly visit.',[
 ['Hiking · Shenandoah National Park / Skyline Drive','Rocky Blue Ridge overlooks, wooded ridgelines and a scenic summit trail. My avatar rests on a rock, wearing my gray sleeveless hiking top and black cap.'],
 ['Skiing · Whitetail Resort','A multi-run snow mountain inspired by Whitetail, with Sidewinder, Limelight and Exhibition runs, chairlift and base lodge. My skier cycles through the routes.'],
 ['Fitness','A two-level gym with treadmills, bikes, bench press, squat racks, dumbbells and cable equipment.'],
 ['Swimming','A cutaway indoor natatorium with lane ropes, starting blocks and freestyle swim–rest–swim laps.']
] ,0,-177);hobbyStation.stage=2;
// Independent world labels remain legible at campus scale and identify the real venues.
const hobbySigns=[
 ['Hiking · Skyline Drive',-34,17,-252],
 ['Skiing · Whitetail Resort',24,14,-265],
 ['Fitness',-34,4,-186],
 ['Swimming',24,3.4,-184]
].map(([name,x,y,z])=>{const el=document.createElement('button');el.className='sign hobby-sign';el.textContent=name;el.onclick=()=>open(hobbyStation);$('signs').append(el);return {el,x,y,z}});
// Translate the entire recreation park (including obstacles and station) as one rigid site.
const [parkX,parkZ]=sitePoint(0,-225/1.42);const recShift=group(scene,parkX,0,parkZ+225);
for(const obj of scene.children.slice(recStart.objects,-1))recShift.add(obj);
for(const b of blockers.slice(recStart.blockers)){b.x+=parkX;b.z+=parkZ+225}
for(const st of stations.slice(recStart.stations)){st.x+=parkX;st.anchorX+=parkX;st.z+=parkZ+225;st.anchorZ+=parkZ+225}
for(const st of hobbySigns){st.x+=parkX;st.z+=parkZ+225}
// Intentional connected road graph. Every junction has a shared named node;
// no automatic shortest-distance spurs, no parallel duplicates, no road behind a building.
const roadNodes={entry:[3,86.5],eduTop:[3,65],eduBottom:[0,43],westJ:[-17,30],center:[-4,-36],lower:[0,-47],south:[-7,-103],park:[0,-125.2],westFar:[-121.87,1.55],eastFar:[103,-12],parkRear:[-15,-198],westAcademic:[-40,27],eastAcademic:[26,35],eastJ:[102,-28]};
const path=(points,width=5)=>curvedRoad(scaled(points.map(p=>typeof p==='string'?roadNodes[p]:p)),width,'road');
path(['entry','eduTop','eduBottom','westJ',[-19,12],[-19,-9],[-14,-22],'center','lower',[10,-67],[-1,-85],'south','park'],6);
path(['eduTop',[-8,77],[-26,86],[-48,87],[-70,69],[-72,45],[-59,32],'westAcademic'],4.8);
path(['eduTop',[15,83],[42,90],[72,77],[75,50],[57,34],'eastAcademic'],4.8);
path(['eduBottom','eastAcademic',[47,26],[57,20],[66,20],[77,9],[84,-3],[91,-3],'eastFar'],5);
path(['westJ','westAcademic',[-40.70,15.62],[-47.99,10.25],[-84.43,32.39],[-101.63,33.89],[-114.87,21.50],'westFar'],5);
path(['westFar',[-99.12,-2.59],[-66.48,-18.65],[-46.93,-30.45],[-35.56,-40.26],[-28,-51]],5);
// Skills loop joins the industrial western perimeter instead of mirroring the arena.
path(['lower',[-28,-51],[-52,-64],[-71,-68],[-94,-68],[-110,-83],[-124,-70],[-122,-48],[-120.65,-25.61],'westFar'],4.8);
// The project district bends around the east edge into the research avenue.
path(['lower',[27,-53],[49,-65],[65,-68],[91,-68],[111,-76],[120,-60],[117,-42],'eastJ'],4.8);
path(['park',[-25,-130],[-51,-133],[-68,-151],[-66,-176],[-48,-194],'parkRear'],5);
path(['parkRear',[25,-200],[55,-192],[72,-172],[71,-145],[49,-132],[23,-129],'park'],5);
path(['eastFar','eastJ',[82,-40],[48,-38],[26,-37],'center'],5);
// Pedestrian approaches meet the curb of existing academic roads; never run through a building footprint.
for(const [st,routeId] of [[dmuStation,1],[gmuStation,2],[wellwitStation,4],[askmaeStation,5]]){
 const r=routes[routeId];const [nearX,nearZ]=r.points.reduce((best,p)=>Math.hypot(p[0]-st.x,p[1]-st.z)<Math.hypot(best[0]-st.x,best[1]-st.z)?p:best,r.points[0]);
 const dx=nearX-st.x,dz=nearZ-st.z,len=Math.hypot(dx,dz),end=Math.max(0,len-r.width/2);
 if(end>1){let p=box(scene,st.x+dx/len*end*.5,.08,st.z+dz/len*end*.5,5.1,.055,end+.4,'#d4d0c2');p.rotation.y=Math.atan2(dx,dz);p.castShadow=false;p.userData.groundLayer=3.75}
}
// Clear verge entrances are small paved plazas instead of additional road stubs.
for(const st of stations){if(st.id==='gate')continue;let plaza=new T.Mesh(new T.CircleGeometry(2.0,20),mat('#aeb9ba'));plaza.rotation.x=-Math.PI/2;plaza.position.set(st.x,.04,st.z);plaza.userData.groundLayer=3.9;scene.add(plaza)}
paintRoads();
// Additional real campus landmarks intentionally use the four former empty lots.
const eduLandmarks=[
 {name:'DMU_NewLibrary',at:[-10,62],size:[37,31],block:[33,25,0,0],yaw:-.24,scale:1.05},
 {name:'DMU_ExhibitionHall',at:[-60,46],size:[23,18],block:[21,15,0,0],yaw:.9,scale:1.35},
 {name:'GMU_NguyenEngineering',at:[37,57],size:[30,24],block:[28.5,21,0,0],blocks:[[15.2,7.1,-5.8,-5.3,0],[9.2,11.9,4.8,-3.0,-.52],[6.5,9.5,7.6,5.7,.49]],yaw:.24,scale:2.10},
 {name:'GMU_JohnsonCenter',at:[63,71],size:[17,14],block:[16.2,10.0,0,-1.0],yaw:.7,scale:1.5},
];
for(const lm of eduLandmarks){
 const [x,z]=sitePoint(...lm.at);lm.root=group(scene,x,0,z);lm.root.rotation.y=lm.yaw;lm.root.scale.setScalar(lm.scale);
 const f=group(lm.root);lm.fallback=f;plinth(f,0,0,...lm.size,'#c9ccc7');
 const [w,d,bx,bz]=lm.block,co=Math.cos(lm.yaw),si=Math.sin(lm.yaw),sc=lm.scale;
 for(const [bw,bd,px,pz,a=0] of lm.blocks||[lm.block]){solid(x+sc*(co*px+si*pz),z+sc*(-si*px+co*pz),bw*sc,bd*sc);blockers.at(-1).angle=lm.yaw+a;}
 building(f,bx,bz,w,d,lm.name.includes('Library')?9:6,lm.name.includes('GMU')?'#ad745a':'#d3d7d5');
}
// Load one compressed GLB; each named collection root can be independently
// attached to its map plot, retaining all mesh/text/material data.
enqueueAsset('campusLandmarks',async()=>{const gltf=await new GLTFLoader().parseAsync(await compressedModel('./assets/Campus_Landmarks_Reference.glb.gz'),'');
 for(const lm of eduLandmarks){
  const node=gltf.scene.getObjectByName(lm.name);if(!node)continue;
  node.position.set(0,0,0);node.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;o.userData.authoredMesh=true;o.userData.authoredAsset=lm.name;
   if(/_paving$/.test(o.name))o.userData.cpuGround=6.15;
   if(/_joint$/.test(o.name))o.userData.cpuGround=6.2;
   if(lm.name==="GMU_NguyenEngineering"&&/_lawn$/.test(o.name))o.userData.cpuGround=6.25;
  }});lm.fallback.visible=false;lm.root.add(node);
 }console.info('Loaded reference-based campus landmarks');
});
// Robotics-specific campus amenities are placed ONLY in shared open space, not
// on district expansion land. They have non-overlapping footprints and no extra road stubs.
const landmarkSites=[];
function plotClear(x,z,r){let samples=[[x,z]];for(let i=0;i<16;i++){let a=i*Math.PI/8;samples.push([x+Math.cos(a)*r,z+Math.sin(a)*r])}return samples.every(([a,b])=>pointIn(a,b,campus)&&!pointIn(a,b,pond)&&!districts.some(d=>pointIn(a,b,d.poly)))&&!routes.some(p=>p.points.some(([a,b])=>Math.hypot(x-a,z-b)<p.width/2+r+1.5))&&!stations.some(t=>Math.hypot(t.x-x,t.z-z)<r+12)&&!landmarkSites.some(f=>Math.hypot(f.x-x,f.z-z)<r+f.r+3)}
function placeLandmark(name,anchor,r,build){let [ax,az]=sitePoint(...anchor),options=[[ax,az]];for(let d=3;d<=66;d+=3)for(let n=0;n<24;n++){let a=n*Math.PI/12;options.push([ax+d*Math.cos(a),az+d*Math.sin(a)])}let pt=options.find(([x,z])=>plotClear(x,z,r));if(!pt){console.warn('No clear landmark plot:',name);return}let [x,z]=pt,g=group(scene,x,0,z);landmarkSites.push({name,x,z,r});build(g);if(['UAV Test Range','Autonomous Mobility Lab','Robot Service & Charging','Terrain Robotics Proving Ground','Sensor Calibration Plaza'].includes(name))solid(x,z,r*1.48,r*1.0);else if(name==='Robotics Commons')solid(x,z,5,5);else if(name==='Autonomous Café Pavilion')solid(x,z-2,9,3.8);return g}
const curb='#c0c6c1', paving='#abb5b8';
function disk(parent,x,z,r,color,y=.03){let m=new T.Mesh(new T.CircleGeometry(r,40),mat(color));m.rotation.x=-Math.PI/2;m.position.set(x,y,z);m.receiveShadow=true;if(y<.2)m.userData.groundLayer=4+y*10;parent.add(m);return m}
function localBench(parent,x,z,a){let g=group(parent,x,0,z);g.rotation.y=a;box(g,0,.48,0,1.9,.14,.55,'#ab8b68');box(g,0,.79,-.22,1.9,.38,.11,'#ab8b68');for(let q of [-.7,.7])box(g,q,.24,0,.12,.48,.45,C.dark)}
function localTree(parent,x,z,h=1.6){cyl(parent,x,.6*h,z,.13*h,h*1.2,'#715239');ball(parent,x,h*1.45,z,.83*h,1.02*h,.75*h,'#557d49');ball(parent,x+.45*h,h*1.38,z,.62*h,.7*h,.60*h,'#70984e')}
function siteLabel(g,label,x,z,w=8){box(g,x,1.18,z,w,.83,.15,C.dark);signText(g,label,x,1.18,z+.09,w-.15,.72);for(let q of [-1,1])cyl(g,x+q*(w/2-.3),.56,z,.06,1.1,C.dark)}
function helipad(g,x,z,r=3.0){disk(g,x,z,r,curb,.26);disk(g,x,z,r-.25,'#64727c',.275);ring(g,x,.33,z,r-.48,C.white,.055);box(g,x-.45,.33,z,.16,.035,1.7,C.white);box(g,x+.45,.33,z,.16,.035,1.7,C.white);box(g,x,.33,z,1,.035,.16,C.white)}
placeLandmark('UAV Test Range',[89,61],11,g=>{plinth(g,0,0,16,12,'#8d999f');for(let [x,z] of [[-4,-2],[4,-2]])helipad(g,x,z,3.2);box(g,0,1.1,4,4,2.1,2.6,C.wall);box(g,0,2.3,4,4.5,.25,3.0,C.roof);box(g,0,1.4,5.33,3.2,.65,.045,C.glass);rod(g,[1.4,2.4,4],[1.4,4.5,4],.08,C.dark);ball(g,1.4,4.55,4,.16,.16,.16,C.red,true);let d=drone(g,-4,-2);animated.push(t=>{d.position.y=1.0+1.8*(.5+.5*Math.sin(t*.7));d.rotation.y=t*.4});let d2=drone(g,4,-2);animated.push(t=>{d2.position.y=.55;d2.rotation.y=.35});siteLabel(g,'UAV FLIGHT TEST',0,6.8,9)});
placeLandmark('Autonomous Mobility Lab',[-99,64],12,g=>{plinth(g,0,0,19,13,'#a2abad');let loop=[[-7,-4],[5,-4],[7,-1],[7,3],[4,5],[-5,5],[-7,2],[-7,-4]];for(let i=1;i<loop.length;i++){let a=loop[i-1],b=loop[i],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);let m=box(g,(a[0]+b[0])/2,.29,(a[1]+b[1])/2,2.5,.065,len+.55,C.path);m.rotation.y=Math.atan2(dx,dz);let stripe=box(g,(a[0]+b[0])/2,.34,(a[1]+b[1])/2,.09,.02,len*.46,C.white);stripe.rotation.y=m.rotation.y}for(let i=-1;i<2;i++)box(g,i*.8,.31,0,.65,.3,1.15,'#d6af68');let car=group(g),ch=box(car,0,.54,0,1.75,.56,3.25,'#d6e1e2');box(car,0,1.02,-.2,1.57,.56,1.7,'#426a82');cyl(car,0,1.45,0,.23,.18,C.dark);for(let q of [-1,1])for(let z of [-1.01,1.01]){let w=cyl(car,q*.89,.37,z,.34,.19,C.dark);w.rotation.z=Math.PI/2}const curve=new T.CatmullRomCurve3(loop.slice(0,-1).map(([x,z])=>new T.Vector3(x,.26,z)),true);animated.push(t=>{let v=curve.getPointAt(t*.042%1),d=curve.getTangentAt(t*.042%1);car.position.copy(v);car.rotation.y=Math.atan2(d.x,d.z)});siteLabel(g,'AUTONOMOUS VEHICLE TEST',0,7,10)});
placeLandmark('Robot Service & Charging',[20,-62],9,g=>{plinth(g,0,0,14,9,'#a7b5b3');for(let x of [-4.7,0,4.7]){box(g,x,.35,0,3.8,.2,5,'#657f86');for(let q of [-1,1])box(g,x+q*1.72,.47,0,.11,.023,4.7,C.white);box(g,x,1.18,-2,1.2,2.1,.5,C.white);box(g,x,1.68,-1.72,.8,.54,.04,'#44babe');cyl(g,x,2.26,-2,.12,.15,C.sage);let rover=agv(g,x,0,C.teal);animated.push(t=>{rover.position.z=.2*Math.sin(t*.8+x)})}for(let x of [-6.7,6.7])for(let z of [-3.9,3.9])cyl(g,x,1.45,z,.11,2.9,C.dark);box(g,0,3.02,.1,13.9,.18,8.3,'#6b8b97');siteLabel(g,'ROBOT SERVICE · CHARGING',0,5,10)});
placeLandmark('Terrain Robotics Proving Ground',[-87,-127],11,g=>{plinth(g,0,0,17,12,'#b3afa0');for(let i=0;i<5;i++)box(g,-5+i*1.1,.31+i*.14,-1.8,1.1,.32+i*.28,2.6,'#b29c83');const r=box(g,3,.85,-1.7,4.6,.45,3.2,'#959c96');r.rotation.z=.20;for(let [x,z] of [[-5,2],[-2.8,3],[0,2.7],[3,3],[6,1.8]])ball(g,x,.44,z,.55,.40,.54,'#827e70');let d=dog(g,-5,0);animated.push(t=>{let q=(Math.sin(t*.45)+1)/2,x=-5+10*q;d.position.set(x,.27+(x<-.5?.6*Math.max(0,1-Math.abs(x+2)/3):.65*Math.max(0,1-Math.abs(x-3)/3)), -.8);d.rotation.y=Math.cos(t*.45)>0?Math.PI/2:-Math.PI/2});for(let x of [-7.7,7.7])for(let z of [-5.3,5.3])cyl(g,x,.6,z,.09,1.2,C.dark);siteLabel(g,'QUADRUPED TERRAIN TEST',0,6.6,10)});
placeLandmark('Sensor Calibration Plaza',[100,-119],8,g=>{disk(g,0,0,7.1,curb);disk(g,0,0,6.7,'#6b7d86',.055);for(let i=0;i<3;i++)ring(g,0,.11,0,1.65+i*1.6,C.white,.045);for(let i=0;i<8;i++){let a=i*Math.PI/4,x=5.35*Math.sin(a),z=5.35*Math.cos(a);let p=group(g,x,0,z);p.rotation.y=a+Math.PI;rod(p,[0,0,0],[0,2.1,0],.07,C.dark);for(let j=0;j<4;j++)for(let k=0;k<4;k++)box(p,(j-1.5)*.30,1.46+(k-1.5)*.30,.06,.30,.30,.09,(j+k)%2?C.black:C.white)}const rover=agv(g,0,0,C.blue);animated.push(t=>{rover.rotation.y=t*.25});siteLabel(g,'LIDAR CALIBRATION',0,7.25,9)});
placeLandmark('Robotics Commons',[11,-24],10,g=>{disk(g,0,0,8.8,curb);disk(g,0,0,8.2,'#d6d7cb',.045);disk(g,0,0,3.3,'#738d9d',.068);ring(g,0,.16,0,3.15,'#b9cbd1',.13);let sculpture=arm(g,0,0);sculpture.scale.setScalar(2.5);for(let i=0;i<5;i++){let a=i*2*Math.PI/5,x=5.8*Math.sin(a),z=5.8*Math.cos(a);localBench(g,x,z,a);let px=7.4*Math.sin(a+.3),pz=7.4*Math.cos(a+.3);ball(g,px,.27,pz,.62,.32,.62,'#6c9750');for(let j=0;j<3;j++)ball(g,px+.36*Math.cos(j*2.1),.6,pz+.36*Math.sin(j*2.1),.14,.17,.14,j%2?'#dca96e':'#eac3ae')}siteLabel(g,'ROBOTICS COMMONS',0,9.1,9)});
placeLandmark('Autonomous Café Pavilion',[-73,82],8,g=>{plinth(g,0,0,12,10,'#d1c5b3');box(g,0,1.2,-2,9,2.2,3.7,'#e4e4da');box(g,0,2.52,-2,9.5,.25,4.0,'#5d777e');box(g,0,1.6,-.11,8.2,.8,.065,C.glass);arm(g,-2,-1);box(g,2,1.05,.13,2.5,.4,.65,'#d1ba9d');for(let [x,z] of [[-3,2.8],[3,2.8]]){cyl(g,x,.5,z,.10,1.0,C.dark);cyl(g,x,1.0,z,.75,.14,'#a78b68');localBench(g,x-1.05,z,Math.PI/2);localBench(g,x+1.05,z,-Math.PI/2)}siteLabel(g,'ROBOT CAFÉ',0,5.6,7)});
placeLandmark('Woodland & Lounge',[55,-27],8,g=>{disk(g,0,0,6.7,'#a4bd92');for(let [x,z,h] of [[-3,-3,1.9],[4,-3,1.5],[-4,2,1.4],[4,3,1.8]])localTree(g,x,z,h);disk(g,0,0,3.5,'#cbc8b4',.045);for(let i=0;i<3;i++){let a=i*2.094;localBench(g,2.5*Math.sin(a),2.5*Math.cos(a),a)}siteLabel(g,'WOODLAND LOUNGE',0,6.1,8)});
// Low-profile lakeside dock, lily pads, shoreline stones and a moving fountain.
const [shoreX,shoreZ]=sitePoint(22,10),[deckX,deckZ]=sitePoint(25,10);
let shoreDeck=group(scene,deckX,.12,deckZ);shoreDeck.rotation.y=Math.atan2(shoreX-deckX,shoreZ-deckZ)-Math.PI/2;
box(shoreDeck,0,.2,0,6.5,.34,3.8,'#ab9375');for(let i=0;i<10;i++)box(shoreDeck,-2.95+i*.65,.39,0,.60,.05,3.6,'#c6ab84');for(let x of [-3,3])for(let z of [-1.7,1.7])rod(shoreDeck,[x,.37,z],[x,1.36,z],.07,C.dark);for(let z of [-1.7,1.7])rod(shoreDeck,[-3,1.25,z],[3,1.25,z],.04,C.dark);localBench(shoreDeck,0,.5,0);siteLabel(shoreDeck,'LAKE VIEW',0,2.4,5.5);
for(let i=0;i<pond.length;i++){let [x,z]=pond[i],dx=x-lakeX,dz=z-lakeZ,n=Math.hypot(dx,dz);for(let j=0;j<3;j++){let t=i*3+j,px=x+dx/n*(.40+j*.3)+Math.sin(t*3.1)*.8,pz=z+dz/n*(.40+j*.3)+Math.cos(t*2.6)*.8;ball(scene,px,.23,pz,.35+.17*(j%2),.26,.34,'#8a9084');for(let q=0;q<3;q++)rod(scene,[px+.13*q,.12,pz],[px+.2*q,.65+q*.13,pz+.03],.025,'#6d8652')}}
const fount=group(scene,lakeX,0,lakeZ);disk(fount,0,0,2.3,'#7c9bac',.07);cyl(fount,0,.38,0,.48,.66,'#92a6ab');let jets=[];for(let i=0;i<10;i++){let a=i*Math.PI*.2,g=group(fount);for(let j=0;j<7;j++){let u=j/6;ball(g,Math.cos(a)*u*1.7,.72+2.2*Math.sin(Math.PI*u),Math.sin(a)*u*1.7,.08,.11,.08,'#c8edf1')}jets.push(g)}animated.push(t=>{jets.forEach((g,i)=>g.scale.y=.85+.15*Math.sin(t*1.5+i));});
for(let i=0;i<9;i++){let a=i*2.4,r=4+i*.6,x=lakeX+Math.sin(a)*r,z=lakeZ+Math.cos(a)*r;if(pointIn(x,z,water)){disk(scene,x,z,.47,'#628e58',.061);if(i%3===0)ball(scene,x,.13,z,.13,.09,.13,'#f4c7c1')}}
console.info('Campus landmarks:',landmarkSites.map(f=>f.name).join(', '));
// Nature in the inter-district spaces, not a uniform border. Keep all paths and facilities clear.
let seed=815;const random=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
function clearLandscape(x,z,r=2.1){return pointIn(x,z,campus)&&!pointIn(x,z,pond)&&!routes.some(p=>p.points.some(([a,b])=>Math.hypot(x-a,z-b)<p.width/2+r))&&!stations.some(t=>Math.hypot(t.x-x,t.z-z)<12)&&!districts.some(d=>pointIn(x,z,d.poly))&&!landmarkSites.some(f=>Math.hypot(x-f.x,z-f.z)<f.r+2)}
for(const [cx,cz,n,sx,sz] of [[-63,73,13,15,9],[19,70,15,27,12],[65,46,12,13,17],[-68,15,10,11,19],[-62,-72,13,17,10],[13,-24,12,12,12],[72,-48,10,10,17],[-9,-80,9,11,7],[-8,6,9,9,16],[-110,61,19,17,23],[107,66,14,18,16],[-126,-42,15,9,32],[114,-111,17,14,14],[-59,-128,12,10,13],[71,-123,14,16,9],[3,-95,16,19,13]]){
 for(let i=0;i<n;i++){let [x,z]=sitePoint(cx+(random()-.5)*sx*2,cz+(random()-.5)*sz*2);if(clearLandscape(x,z)){tree(x,z,1.15+random()*1.1);solid(x,z,.55,.55);if(random()>.55)ball(scene,x+1.7,.32,z+.9,.65,.36,.6,'#638d42')}}
}
for(const r of routes.slice(0,8)){for(let i=5;i<r.points.length;i+=12){let a=r.points[i],b=r.points[i-1],dx=a[0]-b[0],dz=a[1]-b[1],n=Math.hypot(dx,dz)||1,x=a[0]-dz/n*(r.width/2+1.1),z=a[1]+dx/n*(r.width/2+1.1);if(!stations.some(s=>Math.hypot(s.x-x,s.z-z)<9)&&!routes.some(other=>other!==r&&other.points.some(([u,v])=>Math.hypot(x-u,z-v)<other.width/2+1.5))){lamp(x,z);if(i%3===2)bench(x-dz/n,z+dx/n,Math.atan2(dx,dz))}}}
for(const [x,z] of scaled([[-12,14],[-10,4],[5,-3],[16,8],[12,23],[-4,26]])){if(clearLandscape(x,z)){tree(x,z,1.1);solid(x,z,.55,.55);ball(scene,x+1,.25,z-1,.6,.3,.5,'#a39b83')}}
// District wayfinding signs on free-standing posts; separate from exhibit stations.
for(const [label,x,z,color,level] of [['ACADEMIC DISTRICT',-8,74,C.sage,0],['RESEARCH DISTRICT',34,30,C.teal,1],['INDUSTRIAL DISTRICT',-40,32,C.yellow,1],['PROJECT ARENA',32,-58,C.red,2],['SKILLS WORKSHOP',-32,-58,C.blue,2],['HOBBIES · ACTIVE LIFE',-10,-132,C.blue,2]]){
 const [sx,sz]=sitePoint(x,z);const g=group(scene,sx,0,sz);g.userData.stage=level;for(let dx of [-2.6,2.6])cyl(g,dx,1.2,0,.11,2.4,C.dark);box(g,0,2.3,0,5.9,1.12,.2,color);signText(g,label,0,2.3,.12,5.7,.85)
}
// Ground labels use a transparent texture: readable as printed landscape markings.
function districtMark(d){const [x,z]=sitePoint(...d.label);const c=document.createElement('canvas');c.width=1024;c.height=240;const ctx=c.getContext('2d');ctx.clearRect(0,0,c.width,c.height);ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='900 106px sans-serif';ctx.fillStyle='#f8fcf2d9';ctx.strokeStyle='#334c43a8';ctx.lineWidth=4;ctx.strokeText(d.name,512,87,955);ctx.fillText(d.name,512,87,955);ctx.font='bold 38px sans-serif';ctx.fillStyle='#36564bba';ctx.fillText(d.subtitle,512,177,950);const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;const m=new T.Mesh(new T.PlaneGeometry(23,5.4),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4,side:T.DoubleSide}));m.rotation.x=-Math.PI/2;m.position.set(x,.195,z);m.userData.groundLayer=7;m.renderOrder=800;scene.add(m)}
for(const d of districts)districtMark(d);
// Original stylized road-going robots, with replaceable GLB model slots.
function patrolDog(color,style){const g=group(scene);box(g,0,.99,0,.77,.45,1.85,color);box(g,0,1.24,0,.65,.12,1.52,C.dark);box(g,0,.93,.98,.55,.42,.43,C.dark);ball(g,0,.99,1.2,.17,.14,.09,C.glass);const legs=[];for(const x of [-.38,.38])for(const z of [-.67,.67]){let l=group(g,x,.91,z);ball(l,0,0,0,.16,.16,.16,C.dark);rod(l,[0,0,0],[0,-.35,.16],.11,color);rod(l,[0,-.35,.16],[0,-.78,-.03],.075,C.dark);ball(l,0,-.78,-.03,.14,.08,.13,C.black);legs.push(l)}return {g,animate:t=>legs.forEach((l,i)=>l.rotation.x=Math.sin(t*8+(i%2===Math.floor(i/2)?0:Math.PI))*.36)}}
function patrolHuman(color,accent){const g=group(scene);box(g,0,1.65,0,.63,.73,.36,color);ball(g,0,2.22,0,.30,.34,.28,color);ball(g,0,2.2,.24,.235,.17,.08,C.dark);box(g,0,1.23,0,.46,.28,.31,accent);let legs=[],arms=[];for(let q of [-1,1]){let l=group(g,q*.18,1.16,0);rod(l,[0,0,0],[0,-.55,0],.115,accent);rod(l,[0,-.55,0],[0,-1.03,.04],.095,color);box(l,0,-1.05,.12,.22,.14,.4,C.dark);legs.push(l);let a=group(g,q*.39,1.88,0);rod(a,[0,0,0],[q*.07,-.47,0],.115,color);rod(a,[q*.07,-.47,0],[q*.08,-.80,.08],.09,accent);ball(a,q*.08,-.80,.08,.09,.13,.09,C.dark);arms.push(a)}return {g,animate:t=>{legs.forEach((l,i)=>l.rotation.x=Math.sin(t*4+i*Math.PI)*.38);arms.forEach((a,i)=>a.rotation.x=-Math.sin(t*4+i*Math.PI)*.31)}}}
function patrol(obj,path,phase,speed,lane=0,alt=.18){const pts=path.points;let cumulative=[0];for(let i=1;i<pts.length;i++)cumulative.push(cumulative.at(-1)+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));let length=cumulative.at(-1);animated.push(t=>{let u=(t*speed+phase*length)%(2*length),reverse=u>length,d=reverse?2*length-u:u;let i=1;while(i<cumulative.length-1&&cumulative[i]<d)i++;let a=pts[i-1],b=pts[i],n=Math.max(.01,cumulative[i]-cumulative[i-1]),f=(d-cumulative[i-1])/n,dx=(b[0]-a[0])/n,dz=(b[1]-a[1])/n;obj.g.position.set(a[0]+(b[0]-a[0])*f-dz*lane,alt,a[1]+(b[1]-a[1])*f+dx*lane);obj.g.rotation.y=Math.atan2(reverse?-dx:dx,reverse?-dz:dz);obj.animate?.(t)})}
// Dense but distributed traffic, each robot following a road at its own speed and lane.
function wheelbase(color,w=1.15,d=1.85){const g=group(scene);box(g,0,.30,0,w,.44,d,color);box(g,0,.54,0,w*.90,.10,d*.87,C.white);for(let q of [-1,1])for(let z of [-d*.32,d*.32]){let wheel=cyl(g,q*(w/2+.02),.23,z,.25,.15,C.dark);wheel.rotation.z=Math.PI/2;let hub=cyl(g,q*(w/2+.11),.23,z,.12,.04,'#9faeb4');hub.rotation.z=Math.PI/2;}for(let q of [-1,1])ball(g,q*w*.32,.42,d/2,.12,.075,.045,'#e5f5f0',true);return g}
function deliveryRobot(color){let g=wheelbase(color,1.12,1.62);box(g,0,.82,-.15,1.10,.66,1.27,color);box(g,0,1.16,-.15,1.15,.12,1.32,C.white);box(g,0,.89,.496,.71,.43,.024,'#f4f1e6');box(g,0,.94,.525,.58,.06,.03,C.dark);cyl(g,0,1.30,-.42,.12,.15,C.dark);rod(g,[.42,.53,-.66],[.42,1.9,-.66],.025,C.dark);box(g,.52,1.90,-.66,.24,.18,.04,C.red);return {g}}
function cartRobot(color){let g=wheelbase(color,1.45,2.2);box(g,0,.65,0,1.28,.18,1.96,metal);for(let i=0;i<2;i++){box(g,0,.92+i*.35,-.23,1.14,.34,1.07,i? '#b69c75':'#d5b27e');box(g,0,.92+i*.35,.313,.48,.10,.02,C.white)}cyl(g,0,.86,.8,.20,.28,C.dark);return {g}}
function forkRobot(color){let g=wheelbase(color,1.25,1.8);box(g,0,.72,-.40,1.12,.48,.76,color);for(let q of [-1,1]){box(g,q*.38,1.15,.60,.10,1.8,.12,C.dark);box(g,q*.33,.22,1.18,.16,.13,1.25,metal);}box(g,0,1.96,.60,.9,.12,.15,C.dark);box(g,0,.52,.63,.86,.12,.11,metal);cyl(g,0,1.10,-.48,.17,.12,C.yellow);return {g}}
function wheeledHumanoid(color,accent){let g=wheelbase(accent,1.14,1.28),body=group(g,0,.58,0);box(body,0,.25,0,.55,.50,.42,accent);box(body,0,.80,0,.70,.66,.40,color);ball(body,0,1.39,0,.29,.29,.28,color);ball(body,0,1.39,.23,.24,.14,.07,C.dark);for(let q of [-1,1])ball(body,q*.092,1.41,.289,.04,.055,.019,'#8eecec',true);let arms=[];for(let q of [-1,1]){let a=group(body,q*.44,1.02,0);ball(a,0,0,0,.14,.14,.14,accent);rod(a,[0,0,0],[q*.10,-.42,0],.105,color);ball(a,q*.10,-.42,0,.11,.11,.11,accent);rod(a,[q*.10,-.42,0],[q*.09,-.60,.25],.085,color);box(a,q*.09,-.62,.28,.17,.13,.17,C.dark);arms.push(a)}return {g,animate:t=>arms.forEach((a,i)=>a.rotation.x=-.27+Math.sin(t*2+i*Math.PI)*.25)}}
function inspectionRobot(color){let g=wheelbase(color,1.23,1.45);cyl(g,0,.74,-.15,.41,.36,color);rod(g,[0,.85,-.15],[0,1.65,-.15],.075,metal);box(g,0,1.65,-.15,.51,.30,.39,C.dark);ball(g,0,1.66,.05,.19,.13,.05,C.glass,true);ring(g,0,.91,-.15,.32,C.teal,.035);return {g,animate:t=>{g.children.at(-2).rotation.y=Math.sin(t*.9)*.55}}}
function smallRover(){return {g:roverModel(scene,0,0)}}
function mobileManipulator(color){let g=wheelbase(color,1.38,1.7);arm(g,0,0);return {g}}
const go2=patrolDog('#a9b9c1','silver'),spot=patrolDog('#e5b33c','yellow'),optimus=patrolHuman('#f2f2ee','#303b43'),atlas=patrolHuman('#b6bcc9','#315c86');
modelSlot('go2',go2.g);modelSlot('spot',spot.g);modelSlot('optimus',optimus.g);modelSlot('atlas',atlas.g);
const roadFleet=[
 [go2,0,.022,3.1,-1.10],[optimus,0,.075,2.4,1.20],[deliveryRobot('#f4f3ea'),0,.145,3.5,-1.05],[cartRobot(C.yellow),0,.220,4.0,1.1],[inspectionRobot('#55aeb8'),0,.31,2.7,-1.1],[patrolHuman('#e8eae5','#40525e'),0,.40,2.35,1.1],[mobileManipulator(C.blue),0,.50,2.9,-1.1],[wheeledHumanoid('#ecf0ed','#486d85'),0,.59,3.0,1.15],[deliveryRobot('#d9aa45'),0,.68,3.6,-1.10],[patrolDog('#d0b64a'),0,.77,3.0,1.0],[cartRobot('#478d7f'),0,.86,3.6,-1.1],[smallRover(),0,.95,2.3,1.1],
 [patrolDog('#a8c5cd'),1,.18,2.8,-.75],[deliveryRobot('#e4c689'),1,.65,3.1,.75],[wheeledHumanoid('#e6ece9','#4b8890'),2,.22,2.8,-.7],[smallRover(),2,.76,2.5,.7],[inspectionRobot('#8c98a5'),3,.22,2.5,-.7],[patrolDog('#f0cf58'),3,.72,2.8,.7],
 [spot,4,.22,2.7,.85],[cartRobot('#e6b73f'),4,.10,3.5,-.9],[forkRobot('#cc9050'),4,.51,3.1,-.9],[deliveryRobot('#e4e8df'),4,.82,3.8,.9],[mobileManipulator('#528a9b'),4,.63,2.8,.9],
 [atlas,5,.43,2.4,-.75],[wheeledHumanoid('#f4f4e8','#b55c4b'),5,.18,3.0,.75],[inspectionRobot('#86a0bb'),5,.78,3.2,.75],
 [forkRobot(C.yellow),6,.36,2.6,-.65],[deliveryRobot('#5b987c'),6,.71,3.1,.65],[patrolDog('#b8c4cc'),7,.25,2.7,-.66],[mobileManipulator('#e5b23f'),7,.73,2.9,.66],
 [smallRover(),8,.38,2.5,-.9],[wheeledHumanoid('#e4e8e4','#436b7d'),8,.64,2.8,.9],[deliveryRobot('#efb854'),9,.18,3.6,-.72],[patrolDog('#d7e3e1'),9,.54,2.5,.72],[smallRover(),9,.80,2.2,-.72]
];
roadFleet.push([patrolDog('#ccd5d8'),10,.22,2.8,.8],[cartRobot('#69a2ab'),10,.65,3.5,-.9]);
for(let [obj,routeId,phase,speed,lane] of roadFleet){obj.g.scale.setScalar(1.25);patrol(obj,routes[routeId],phase,speed,lane*1.12,.22)}
for(let [id,phase,speed,alt] of [[0,.09,6.4,5.4],[0,.57,5.6,7.0],[4,.35,5.8,4.8],[5,.77,5.2,6.2],[9,.53,4.8,5.8]]){let fly=drone(scene,0,0);fly.scale.setScalar(1.25);patrol({g:fly},routes[id],phase,speed,0,alt+.4)}
// Avatar and pathfinding. All world coordinates use x/z; movement is camera-relative.
const spawnPoint=sitePoint(3.2,85.5);const rover=roverModel(scene,...spawnPoint);rover.scale.setScalar(1.55);rover.position.y=.24;focus.set(spawnPoint[0],0,spawnPoint[1]-10);modelSlot('player',rover);const player=rover.position;
const keys=new Set(), visited=new Set();const touchMode=()=>matchMedia('(pointer:coarse)').matches||innerWidth<=760;let joystick={x:0,z:0};let route=[],routeTarget=null,nearest=null,visible=false,pendingStation=null;
const cell=1.5;const nx=Math.floor((bounds.xmax-bounds.xmin)/cell)+1,nz=Math.floor((bounds.zmax-bounds.zmin)/cell)+1;
function walkable(x,z){return x>=bounds.xmin+.5&&x<=bounds.xmax-.5&&z>=bounds.zmin+.5&&z<=bounds.zmax-.5&&pointIn(x,z,campus)&&!pointIn(x,z,pond)&&!blockers.some(b=>{let a=b.angle||0,dx=x-b.x,dz=z-b.z;return Math.abs(Math.cos(a)*dx-Math.sin(a)*dz)<b.w/2+.82&&Math.abs(Math.sin(a)*dx+Math.cos(a)*dz)<b.d/2+.82})}
function grid(x,z){return [Math.round((x-bounds.xmin)/cell),Math.round((z-bounds.zmin)/cell)]}
function worldPos(i,j){return [bounds.xmin+i*cell,bounds.zmin+j*cell]}
function index(i,j){return j*nx+i}
function nearestGrid(x,z){let [i,j]=grid(x,z);let best=null,dist=Infinity;for(let di=-4;di<=4;di++)for(let dj=-4;dj<=4;dj++){let ii=i+di,jj=j+dj;if(ii<0||ii>=nx||jj<0||jj>=nz)continue;let [wx,wz]=worldPos(ii,jj),d=(wx-x)**2+(wz-z)**2;if(d<dist&&walkable(wx,wz)){best=[ii,jj];dist=d}}return best}
const navCache=new Uint8Array(nx*nz);
function gridWalkable(i,j){let k=index(i,j);if(!navCache[k])navCache[k]=walkable(...worldPos(i,j))?1:2;return navCache[k]===1}
function findPath(x,z){let start=nearestGrid(player.x,player.z),end=nearestGrid(x,z);if(!start||!end)return [];let si=index(...start),ei=index(...end),open=new Set([si]),prev=new Map(),g=new Map([[si,0]]);const point=k=>[k%nx,Math.floor(k/nx)],heur=k=>{let [i,j]=point(k);return Math.hypot(i-end[0],j-end[1])};let it=0;while(open.size&&it++<nx*nz){let cur=null,score=Infinity;for(const k of open){let f=g.get(k)+1.25*heur(k);if(f<score){score=f;cur=k}}if(cur===ei){let p=[];for(let k=cur;k!==si;k=prev.get(k)){p.push(worldPos(...point(k)));if(!prev.has(k))return []}return p.reverse()}open.delete(cur);let [i,j]=point(cur);for(let [di,dj] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){let ii=i+di,jj=j+dj;if(ii<0||ii>=nx||jj<0||jj>=nz)continue;if(!gridWalkable(ii,jj))continue;if(di&&dj&&(!gridWalkable(i+di,j)||!gridWalkable(i,j+dj)))continue;let k=index(ii,jj),cost=g.get(cur)+Math.hypot(di,dj);if(cost<(g.get(k)??Infinity)){g.set(k,cost);prev.set(k,cur);open.add(k)}}}return []}
let routeLine=null;const destination=ring(scene,0,.22,0,.72,'#258c99',.08);destination.visible=false;
function drawRoute(){destination.visible=route.length>0;if(route.length){let d=route.at(-1);destination.position.set(d[0],.22,d[1])}if(routeLine){scene.remove(routeLine);routeLine.geometry.dispose();routeLine.material.dispose();routeLine=null}if(route.length){routeLine=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(player.x,.15,player.z),...route.map(([x,z])=>new T.Vector3(x,.15,z))]),new T.LineDashedMaterial({color:'#526e65',dashSize:.45,gapSize:.22}));routeLine.computeLineDistances();scene.add(routeLine)}}
function clearRoute(){route=[];pendingStation=null;drawRoute()}
function smoothPath(path){let out=[],start=[player.x,player.z],i=0;function lineClear(a,b){let dist=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(dist/.32));for(let k=1;k<=n;k++)if(!walkable(a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n))return false;return true}while(i<path.length){let j=i;for(let k=i+1;k<path.length&&k<i+48;k++){if(!lineClear(start,path[k]))break;j=k}out.push(path[j]);start=path[j];i=j+1}return out}
function go(x,z){pan.set(0,0,0);pendingStation=null;route=smoothPath(findPath(x,z));routeTarget=route.length?route.at(-1):null;drawRoute()}
function overheadView(){if(camera!==mapCamera)angle=defaultAngle;camera=mapCamera;cameraHeight=112;cameraDistance=165;cameraTargetY=0}
function campusView(azimuth,height,distance,targetHeight){camera=campusCamera;angle=azimuth;cameraHeight=height;cameraDistance=distance;cameraTargetY=targetHeight}
function fastTravel(s){if(s.stage>stage)return;overheadView();pan.set(0,0,0);clearRoute();let pos=nearestGrid(s.x,s.z+.8);if(pos){let [x,z]=worldPos(...pos);player.x=x;player.z=z}else{player.x=s.x;player.z=s.z}focus.set(player.x,0,player.z);if(s.id==='hobbies'){pan.z=-43;pan.x=-5;setZoom(72)}else if(s.id==='dmu'){campusView(.24,56,134,8);pan.x=-10;pan.z=-19;setZoom(51)}else if(s.id==='wellwit'){campusView(.24,34,92,5);pan.x=-6;pan.z=-21;setZoom(40)}else if(s.id==='askmae'){campusView(.24,29,79,4);pan.x=-7;pan.z=-19;setZoom(33)}else if(s.researchView){const v=s.researchView;campusView(.24,Math.max(24,v.d*.92),Math.max(47,v.w*1.8),2.3);pan.x=v.x-player.x;pan.z=v.z-player.z;setZoom(32)}else if(s.id==='gmu'){campusView(.24,76,162,9);pan.x=11;pan.z=-28;setZoom(56)}else{setZoom(35)}$('travelList').classList.remove('open');updateCamera()}
function open(s){if(!s||s.stage>stage)return;keys.clear();resetStick();closeMap();$('travelList').classList.remove('open');visited.add(s.id);$('kicker').textContent='CAMPUS EXPLORATION / '+s.id.toUpperCase();$('title').textContent=s.label;$('details').innerHTML='<p>'+s.desc+'</p>'+s.entries.map(([h,p])=>'<article class="card"><h3>'+h+'</h3><p>'+p+'</p></article>').join('');for(const paper of (s.papers??(s.paper?[s.paper]:[]))){const p=document.createElement('p'),l=document.createElement('a');l.href=paper.url;l.textContent=paper.text+' ↗';l.target='_blank';l.rel='noopener';p.append(l);$('details').append(p)}$('dialog').classList.add('open');$('count').textContent=visited.size+' / '+stations.length;s.marker.classList.add('visited');document.querySelector('[data-station="'+s.id+'"]')?.classList.add('active');}
function close(){$('dialog').classList.remove('open')}
function closeMap(){document.body.classList.remove('map-open');$('mapToggle').setAttribute('aria-expanded','false')}
function refreshStage(){for(const obj of scene.children)if(obj.userData.stage!==undefined)obj.visible=true;for(const s of stations){let b=document.querySelector('[data-station="'+s.id+'"]');if(b)b.hidden=false}$('stage').textContent='OPEN WORLD · CAMPUS MAP';$('nextLeg').hidden=true;}
function advanceStage(){}
$('close').onclick=close;for(let s of stations){const b=document.createElement('button');b.dataset.station=s.id;b.textContent=s.label;b.onclick=()=>{fastTravel(s);open(s)};$('travelList').append(b)}
$('travel').onclick=()=>{let l=$('travelList');l.classList.toggle('open');if(touchMode())closeMap()};
$('mapToggle').onclick=()=>{document.body.classList.toggle('map-open');$('travelList').classList.remove('open');$('mapToggle').setAttribute('aria-expanded',document.body.classList.contains('map-open'))};
$('nextLeg').onclick=()=>{close();closeMap();$('travelList').classList.remove('open');if(stage===0)go(-17,28);else if(stage===1)go(-4,-39)};
$('start').onclick=()=>{overheadView();setZoom(35);playing=true;document.body.classList.add('playing');close();pan.set(0,0,0);focus.set(player.x,0,player.z-10);updateCamera();setTimeout(scheduleAssets,250)};
$('home').onclick=()=>{playing=false;document.body.classList.remove('playing','map-open');close();keys.clear();resetStick();clearRoute();$('travelList').classList.remove('open')};$('interact').onclick=()=>open(nearest);
refreshStage();
const dirs={w:'w',a:'a',s:'s',d:'d',arrowup:'w',arrowleft:'a',arrowdown:'s',arrowright:'d'};
window.addEventListener('keydown',e=>{if(e.key==='Escape'){close();$('travelList').classList.remove('open');return}if(!playing||$('dialog').classList.contains('open'))return;let k=e.key.toLowerCase();if(dirs[k]){e.preventDefault();keys.add(dirs[k]);clearRoute()}if(k==='e'){e.preventDefault();open(nearest)}if(k==='q')angle-=Math.PI/8;if(k==='r')angle+=Math.PI/8});window.addEventListener('keyup',e=>keys.delete(dirs[e.key.toLowerCase()]));window.addEventListener('blur',()=>{keys.clear();resetStick()});
document.querySelectorAll('[data-dir]').forEach(b=>{const k=b.dataset.dir;b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys.add(k);clearRoute()});['pointerup','pointercancel','lostpointercapture'].forEach(n=>b.addEventListener(n,()=>keys.delete(k)))});
const stick=$('joystick'),knob=$('knob');let stickId=null;
function resetStick(){joystick.x=joystick.z=0;stickId=null;knob.style.transform='translate(-50%,-50%)'}
function moveStick(e){let r=stick.getBoundingClientRect(),dx=(e.clientX-r.left-r.width/2)/(r.width*.33),dz=(e.clientY-r.top-r.height/2)/(r.height*.33),m=Math.max(1,Math.hypot(dx,dz));joystick.x=dx/m;joystick.z=dz/m;knob.style.transform='translate(calc(-50% + '+(joystick.x*r.width*.33)+'px),calc(-50% + '+(joystick.z*r.height*.33)+'px))'}
stick.addEventListener('pointerdown',e=>{if(stickId!==null)return;e.preventDefault();stickId=e.pointerId;stick.setPointerCapture(stickId);clearRoute();moveStick(e)});
stick.addEventListener('pointermove',e=>{if(stickId===e.pointerId)moveStick(e)});
for(const event of ['pointerup','pointercancel','lostpointercapture'])stick.addEventListener(event,e=>{if(stickId===e.pointerId)resetStick()});
$('rotateL').onclick=()=>angle-=Math.PI/4;$('rotateR').onclick=()=>angle+=Math.PI/4;
function setZoom(z){zoom=Math.max(10,Math.min(330,z));resize()}
$('zoomIn').onclick=()=>setZoom(zoom-4);$('zoomOut').onclick=()=>setZoom(zoom+7);$('resetCam').onclick=()=>{overheadView();angle=defaultAngle;pan.set(0,0,0);setZoom(35)};
function resize(){let w=innerWidth,h=innerHeight,aspect=w/h;let actual=zoom*(aspect<.85?Math.min(1.85,.85/aspect):1);viewHalfHeight=actual;if(camera.isPerspectiveCamera){camera.aspect=aspect;camera.fov=T.MathUtils.radToDeg(2*Math.atan(actual/Math.hypot(cameraDistance,cameraHeight-cameraTargetY)))}else{camera.left=-actual*aspect;camera.right=actual*aspect;camera.top=actual;camera.bottom=-actual}camera.updateProjectionMatrix();renderer.setSize(w,h);updateCamera()}window.addEventListener('resize',resize);window.visualViewport?.addEventListener('resize',resize);
function updateCamera(){let x=focus.x+pan.x,z=focus.z+pan.z;camera.position.set(x+Math.sin(angle)*cameraDistance,cameraHeight,z+Math.cos(angle)*cameraDistance);camera.lookAt(x,cameraTargetY,z);camera.updateMatrixWorld()}
let ray=new T.Raycaster(),mouse=new T.Vector2(),plane=new T.Plane(new T.Vector3(0,1,0),0),hit=new T.Vector3();
const canvas=renderer.domElement,pointers=new Map();let gesture=null,pinch=null;
function tapGround(x,y){mouse.set(x/innerWidth*2-1,-y/innerHeight*2+1);ray.setFromCamera(mouse,camera);if(ray.ray.intersectPlane(plane,hit))go(hit.x,hit.z)}
function pair(){let [a,b]=[...pointers.values()];return {distance:Math.max(12,Math.hypot(a.x-b.x,a.y-b.y)),rotation:Math.atan2(b.y-a.y,b.x-a.x)}}
canvas.addEventListener('pointerdown',e=>{if(!playing)return;e.preventDefault();canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.size===1){gesture={id:e.pointerId,x:e.clientX,y:e.clientY,a:angle,drag:e.button===2,rotate:e.button===2,panX:pan.x,panZ:pan.z,noTap:e.button!==0};pinch=null}else if(pointers.size===2){pinch={...pair(),zoom,angle};if(gesture)gesture.noTap=true}});
canvas.addEventListener('pointermove',e=>{if(!pointers.has(e.pointerId))return;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.size>=2&&pinch){let q=pair();angle=pinch.angle+(q.rotation-pinch.rotation);setZoom(pinch.zoom*pinch.distance/q.distance);return}if(!gesture||gesture.id!==e.pointerId)return;let d=Math.hypot(e.clientX-gesture.x,e.clientY-gesture.y);if(d>8){gesture.noTap=true;gesture.drag=true}if(gesture.drag){if(gesture.rotate)angle=gesture.a+(gesture.x-e.clientX)*.009;else{let k=2*viewHalfHeight/innerHeight,dx=(e.clientX-gesture.x)*k,dz=(e.clientY-gesture.y)*k*Math.min(3.8,Math.hypot(cameraDistance,cameraHeight-cameraTargetY)/Math.max(15,cameraHeight-cameraTargetY));pan.x=T.MathUtils.clamp(gesture.panX-dx*Math.cos(angle)-dz*Math.sin(angle),-440,440);pan.z=T.MathUtils.clamp(gesture.panZ+dx*Math.sin(angle)-dz*Math.cos(angle),-440,440)}}});
function endPointer(e,cancel=false){if(!pointers.has(e.pointerId))return;let g=gesture;if(!cancel&&pointers.size===1&&g?.id===e.pointerId&&!g.noTap&&!g.drag&&Math.hypot(e.clientX-g.x,e.clientY-g.y)<12)tapGround(e.clientX,e.clientY);pointers.delete(e.pointerId);if(pointers.size<2)pinch=null;if(!pointers.size)gesture=null;else if(!pinch){let [id,p]=[...pointers.entries()][0];gesture={id,x:p.x,y:p.y,a:angle,drag:false,rotate:false,panX:pan.x,panZ:pan.z,noTap:true}}}
canvas.addEventListener('pointerup',e=>endPointer(e));canvas.addEventListener('pointercancel',e=>endPointer(e,true));canvas.addEventListener('lostpointercapture',e=>endPointer(e,true));canvas.addEventListener('contextmenu',e=>e.preventDefault());canvas.addEventListener('wheel',e=>{if(playing){e.preventDefault();setZoom(zoom+Math.sign(e.deltaY)*3)}},{passive:false});
const map=$('map'),mc=map.getContext('2d'),mx=x=>10+(x-bounds.xmin)/(bounds.xmax-bounds.xmin)*(map.width-20),mz=z=>10+(z-bounds.zmin)/(bounds.zmax-bounds.zmin)*(map.height-20);let mapGesture=null;function mapWorld(e){const r=map.getBoundingClientRect();return [bounds.xmin+((e.clientX-r.left)/r.width*map.width-10)/(map.width-20)*(bounds.xmax-bounds.xmin),bounds.zmin+((e.clientY-r.top)/r.height*map.height-10)/(map.height-20)*(bounds.zmax-bounds.zmin)]}
map.addEventListener('pointerdown',e=>{e.preventDefault();map.setPointerCapture(e.pointerId);mapGesture={id:e.pointerId,x:e.clientX,y:e.clientY,drag:false}});
map.addEventListener('pointermove',e=>{if(mapGesture?.id!==e.pointerId)return;if(Math.hypot(e.clientX-mapGesture.x,e.clientY-mapGesture.y)>7)mapGesture.drag=true;if(mapGesture.drag){const [x,z]=mapWorld(e);pan.set(x-focus.x,0,z-focus.z);updateCamera()}});
map.addEventListener('pointerup',e=>{if(mapGesture?.id!==e.pointerId)return;if(!mapGesture.drag){go(...mapWorld(e));if(touchMode())closeMap()}mapGesture=null});
map.addEventListener('pointercancel',()=>mapGesture=null);
function drawMap(){
 mc.fillStyle='#dce8e8';mc.fillRect(0,0,map.width,map.height);
 function poly(p,fill,stroke){mc.beginPath();p.forEach(([x,z],i)=>i?mc.lineTo(mx(x),mz(z)):mc.moveTo(mx(x),mz(z)));mc.closePath();mc.fillStyle=fill;mc.fill();if(stroke){mc.strokeStyle=stroke;mc.lineWidth=1.5;mc.stroke()}}
 poly(campus,'#b7cc9d','#8ba47c');for(const d of districts)if(d.stage<=stage)poly(d.poly,d.map+'55',d.map);poly(pond,'#70a9bf','#4e8ca3');
 for(const r of routes){mc.beginPath();r.points.forEach(([x,z],i)=>i?mc.lineTo(mx(x),mz(z)):mc.moveTo(mx(x),mz(z)));mc.lineWidth=r.kind==='road'?5:2;mc.lineCap='round';mc.lineJoin='round';mc.strokeStyle='#f4efe3';mc.stroke()}
 if(route.length){mc.beginPath();mc.moveTo(mx(player.x),mz(player.z));for(const [x,z] of route)mc.lineTo(mx(x),mz(z));mc.strokeStyle='#197b96';mc.lineWidth=2.3;mc.stroke()}
 for(const d of districts){let [x,z]=sitePoint(...d.label);mc.font='bold 13px sans-serif';mc.textAlign='center';mc.strokeStyle='#f7f9ef';mc.lineWidth=3;mc.strokeText(d.name,mx(x),mz(z));mc.fillStyle='#345344';mc.fillText(d.name,mx(x),mz(z))}
 for(const f of landmarkSites){mc.beginPath();mc.arc(mx(f.x),mz(f.z),2.5,0,Math.PI*2);mc.fillStyle='#c1824f';mc.fill();mc.strokeStyle='#fff';mc.lineWidth=.7;mc.stroke()}
 for(const s of stations){if(s.stage>stage)continue;mc.fillStyle=s.color;mc.beginPath();mc.arc(mx(s.x),mz(s.z),visited.has(s.id)?7:4.5,0,Math.PI*2);mc.fill();mc.strokeStyle='#fff';mc.lineWidth=1.5;mc.stroke()}
 if(Math.hypot(pan.x,pan.z)>2){mc.strokeStyle='#567b8a';mc.lineWidth=2;mc.strokeRect(mx(focus.x+pan.x)-9,mz(focus.z+pan.z)-7,18,14)}
 mc.fillStyle='#126078';mc.beginPath();mc.arc(mx(player.x),mz(player.z),6,0,6.3);mc.fill();mc.strokeStyle='white';mc.lineWidth=2.5;mc.stroke()
}
function move(dx,dz){let x=player.x+dx,z=player.z+dz;if(walkable(x,z)){player.x=x;player.z=z}else{if(walkable(x,player.z))player.x=x;if(walkable(player.x,z))player.z=z;}if(Math.abs(dx)+Math.abs(dz)>.001){let a=Math.atan2(dx,dz);rover.rotation.y=a}}
let last=performance.now(),lastHUD=0;
function updateHUD(){for(const h of hobbySigns){let v=new T.Vector3(h.x,h.y,h.z).project(camera),x=(v.x+1)*innerWidth/2,y=(1-v.y)*innerHeight/2,d=Math.hypot(player.x-h.x,player.z-h.z);h.el.style.display=zoom<100&&(!camera.isPerspectiveCamera||d<65)&&v.z<1&&v.z>-1&&x>82&&x<innerWidth-82&&y>45&&y<innerHeight-65?'block':'none';h.el.style.left=x+'px';h.el.style.top=y+'px'}let close=null,best=Infinity;for(const s of stations){if(s.stage>stage){s.marker.style.display='none';continue}let d=Math.hypot(player.x-s.x,player.z-s.z);if(d<best){close=s;best=d}let v=new T.Vector3(s.anchorX,s.anchorHeight||4.5,s.anchorZ).project(camera),x=(v.x+1)*innerWidth/2,y=(-v.y+1)*innerHeight/2;let seen=(!camera.isPerspectiveCamera||d<28)&&v.z<1&&v.z>-1&&x>35&&x<innerWidth-35&&y>30&&y<innerHeight-50;s.marker.style.display=seen?'block':'none';s.marker.style.left=x+'px';s.marker.style.top=y+'px';s.marker.classList.toggle('active',s===close&&d<3.7)}nearest=best<4.5?close:null;$('interact').classList.toggle('show',!!nearest);$('interact').textContent=nearest?(touchMode()?'Explore ':'E · ')+nearest.label:'Interact';$('mission').textContent=nearest?nearest.label:'Explore the research base';$('status').textContent=nearest?(touchMode()?'Tap Explore to open the exhibit.':'Press E to open the exhibit.'):route.length?'Navigating to destination…':'Explore any district. Drag to view the map.';drawMap()}
function frame(now){if(!playing){last=now;requestAnimationFrame(frame);return}if(renderer instanceof SoftwareRenderer&&now-last<78){requestAnimationFrame(frame);return}let dt=Math.min(.12,(now-last)/1000);last=now;let t=now/1000;for(let fn of animated)fn(t);if(playing&&!$('dialog').classList.contains('open')){let dx=(keys.has('d')?1:0)-(keys.has('a')?1:0)+joystick.x,dz=(keys.has('s')?1:0)-(keys.has('w')?1:0)+joystick.z;if(Math.hypot(dx,dz)>.08){let n=Math.max(1,Math.hypot(dx,dz));let vx=(dx*Math.cos(angle)+dz*Math.sin(angle))/n,vz=(-dx*Math.sin(angle)+dz*Math.cos(angle))/n;move(vx*dt*8,vz*dt*8)}else if(route.length){let [x,z]=route[0],a=x-player.x,b=z-player.z,d=Math.hypot(a,b);if(d<.15){route.shift();drawRoute();if(!route.length&&pendingStation){let s=pendingStation;pendingStation=null;if(Math.hypot(player.x-s.x,player.z-s.z)<5)open(s)}}else{let step=Math.min(d,dt*8);move(a/d*step,b/d*step)}}}rover.userData.bob.position.y=.045*Math.sin(t*6);advanceStage();let lead=player.z>70?10:0;let target=new T.Vector3(player.x,0,player.z-lead);focus.lerp(target,playing?Math.min(1,dt*5):.02);updateCamera();renderer.render(scene,camera);if(now-lastHUD>75){updateHUD();lastHUD=now}requestAnimationFrame(frame)}
$('count').textContent='0 / '+stations.length;resize();window.worldReady=true;$('loader').hidden=true;requestAnimationFrame(frame);

