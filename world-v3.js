import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {ASSETS} from './assets.js';
import {SoftwareRenderer} from './software-v3.js';
const $=id=>document.getElementById(id), scene=new T.Scene();
scene.background=new T.Color('#b8d8e9');scene.fog=new T.Fog('#b8d8e9',165,310);
let renderer;try{renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08}catch(e){renderer=new SoftwareRenderer();console.info('WebGL unavailable; using CPU 3D renderer.')}renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));$('game').append(renderer.domElement);
const camera=new T.OrthographicCamera(-25,25,20,-20,.1,350), focus=new T.Vector3(0,0,79);let angle=Math.PI/4,zoom=21,playing=false;
scene.add(new T.HemisphereLight('#d8eeff','#73815b',1.9));const sun=new T.DirectionalLight('#fff5df',2.6);sun.position.set(-65,105,48);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-118;sun.shadow.camera.right=118;sun.shadow.camera.top=118;sun.shadow.camera.bottom=-118;sun.shadow.bias=-.0005;scene.add(sun);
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
const blockers=[],animated=[],stations=[],bounds={xmin:-87,xmax:87,zmin:-89,zmax:91};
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
function npc(p,x,z,path){let g=group(p,x,.22,z);ball(g,0,1.56,0,.27,.31,.27,C.skin);ball(g,0,1.72,-.035,.29,.22,.28,C.dark);for(let i of[-1,1])ball(g,i*.09,1.58,.249,.023,.035,.017,C.dark);box(g,0,1.05,0,.58,.63,.36,C.sage);const legs=[],arms=[];for(let i of[-1,1]){let l=group(g,i*.14,.72,0);box(l,0,-.23,0,.21,.48,.22,C.blue);box(l,0,-.48,.065,.24,.13,.32,C.dark);legs.push(l);let a=group(g,i*.37,1.24,0);box(a,0,-.21,0,.16,.44,.19,C.sage);ball(a,0,-.46,0,.09,.12,.09,C.skin);arms.push(a)}if(path){animated.push(t=>{let n=path.length,cycle=t%((n)*9),i=Math.floor(cycle/9),u=cycle%9,a=path[i],b=path[(i+1)%n],v=Math.min(1,u/4);g.position.x=a[0]+(b[0]-a[0])*v;g.position.z=a[1]+(b[1]-a[1])*v;g.rotation.y=Math.atan2(b[0]-a[0],b[1]-a[1]);if(u>=4&&(i+1)%n===0)g.rotation.y=Math.PI;let swing=u<4?Math.sin(t*8)*.43:Math.sin(t*2)*.08;let seated=u>=4&&(i+1)%n===0;g.position.y=seated?-.08:.22;legs.forEach((l,j)=>l.rotation.x=seated?-Math.PI/2:swing*(j?1:-1));arms.forEach((a,j)=>a.rotation.x=u<4?-swing*(j?1:-1):-.65+Math.sin(t*3+j)*.12)})}return g}
function rack(p,x,z){let g=group(p,x,.22,z);for(let y of[.3,1.5,2.7]){box(g,0,y,0,2.8,.12,1.2,C.blue);for(let i=0;i<3;i++){box(g,-.88+i*.87,y+.34,0,.68,.55,.85,i%2?C.yellow:'#c4b9a1');box(g,-.88+i*.87,y+.34,.435,.3,.1,.015,C.white)}}for(let a of[-1.39,1.39])for(let b of[-.59,.59])box(g,a,1.6,b,.1,3.1,.1,C.dark);return g}
function terminal(p,x,z){let g=group(p,x,.22,z);box(g,0,.65,0,.8,1.3,.62,C.teal);let display=box(g,0,1.42,.12,1.1,.65,.25,C.dark);display.rotation.x=-.3;box(g,0,1.47,.25,.89,.36,.025,C.white);return g}
function modelSlot(id,placeholder){let conf=ASSETS[id];if(!conf?.url)return;new GLTFLoader().load(conf.url,gltf=>{let model=gltf.scene;model.scale.setScalar(conf.scale||1);model.position.set(...(conf.offset||[0,0,0]));model.rotation.y=conf.rotation||0;model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});for(let child of placeholder.children)child.visible=false;placeholder.add(model)},undefined,e=>console.warn('Using procedural fallback for',id,e))}
function station(id,label,x,z,color,desc,entries,anchorX=x,anchorZ=z){const s={id,label,x,z,color,desc,entries,anchorX,anchorZ};stations.push(s);let b=document.createElement('button');b.className='sign';b.textContent=label;b.onclick=()=>{fastTravel(s);open(s)};$('signs').append(b);s.marker=b;terminal(scene,x+.75,z-.45);ring(scene,x,.12,z,1.1,color,.055);return s}
function building(p,x,z,w,d,h,c,style){let g=group(p,x,0,z);box(g,0,h/2,0,w,h,d,c);box(g,0,h+.13,0,w+.35,.25,d+.35,C.roof);for(let i=0;i<Math.floor(w/1.7);i++)for(let j=0;j<Math.floor(h/1.6);j++){box(g,-w/2+.85+i*1.7,.95+j*1.6,d/2+.016,1.05,.9,.035,C.glass)}for(let i=0;i<Math.floor(d/1.7);i++)for(let j=0;j<Math.floor(h/1.6);j++)box(g,w/2+.02,.95+j*1.6,-d/2+.85+i*1.7,.035,.9,1.05,C.glass);box(g,0,.9,d/2+.05,1.5,1.8,.13,C.dark);if(style==='tower'){box(g,0,h+1,0,w*.45,1.8,d*.45,C.white);cyl(g,0,h+2.2,0,.09,1.2,C.dark)}return g}
// An expansive, irregular campus. Coordinates use metres on an X/Z plane.
const campus=[[-79,65],[-86,23],[-77,-22],[-85,-48],[-68,-79],[-29,-86],[7,-82],[44,-88],[73,-70],[85,-30],[79,0],[86,40],[65,73],[25,84],[5,90],[-31,83],[-60,87]];
const districts=[
 {name:'ACADEMIC',color:'#a8bfa1',map:'#779960',poly:[[-70,51],[-68,69],[-34,77],[-8,66],[5,48],[-6,24],[-33,20],[-61,28]]},
 {name:'RESEARCH',color:'#a5b7bb',map:'#4c8799',poly:[[8,42],[27,53],[58,43],[73,23],[73,-12],[58,-29],[23,-21],[12,-2]]},
 {name:'INDUSTRY',color:'#baafa0',map:'#a87a47',poly:[[-73,6],[-47,13],[-23,-3],[-8,-23],[-3,-49],[-22,-65],[-56,-65],[-75,-42]]},
 {name:'PROJECT ARENA',color:'#b0ba95',map:'#a75c46',poly:[[18,-36],[42,-31],[68,-39],[76,-60],[56,-79],[24,-78],[11,-59]]},
 {name:'SKILLS',color:'#aac09d',map:'#617f50',poly:[[-16,-66],[6,-76],[17,-64],[12,-46],[-1,-42],[-17,-51]]}
];
function pointIn(x,z,poly){let inside=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){let [a,b]=poly[i],[c,d]=poly[j];if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)inside=!inside}return inside}
function terrainPoly(poly,y,color,layer=0){let shape=new T.Shape();poly.forEach(([x,z],i)=>i?shape.lineTo(x,-z):shape.moveTo(x,-z));shape.closePath();const g=new T.ShapeGeometry(shape);g.rotateX(-Math.PI/2);let m=new T.Mesh(g,mat(color));m.position.y=y;m.receiveShadow=true;m.userData.groundLayer=layer;scene.add(m);return m}
terrainPoly([[-160,-160],[160,-160],[160,160],[-160,160]],-.06,'#8ba679',-1);
terrainPoly(campus,-.025,C.grass,0);
for(const d of districts)terrainPoly(d.poly,.002,d.color,1);
const pond=[[-4,20],[2,24],[12,20],[16,12],[12,2],[4,-2],[-7,1],[-11,10],[-9,17]];
terrainPoly(pond,.016,'#527f95',2);
const water=pond.map(([x,z])=>[4+(x-4)*.88,11+(z-11)*.88]);terrainPoly(water,.029,'#4089a6',3);
const routes=[];
function curvedRoad(points,width=4,kind='road'){
 let curve=new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(x,0,z)));let count=Math.max(12,Math.ceil(curve.getLength()/2.3)),sample=curve.getPoints(count).map(v=>[v.x,v.z]);routes.push({points:sample,width,kind});
 function strip(w,color,y,layer){let vertices=[],indices=[];for(let i=0;i<sample.length;i++){let p=sample[i],a=sample[Math.max(0,i-1)],b=sample[Math.min(sample.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1;vertices.push(p[0]-dz/l*w/2,y,p[1]+dx/l*w/2,p[0]+dz/l*w/2,y,p[1]-dx/l*w/2);if(i){let a=(i-1)*2,b=i*2;indices.push(a,b,a+1,a+1,b,b+1)}}let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.setIndex(indices);geo.computeVertexNormals();let m=new T.Mesh(geo,new T.MeshStandardMaterial({color,roughness:.95,side:T.DoubleSide}));m.receiveShadow=true;m.userData.groundLayer=layer;scene.add(m)}
 strip(width+1,kind==='road'?'#b9b6a6':'#d0cbbb',.038,4);strip(width,kind==='road'?C.path:'#d6c8aa',.051,5);
 if(kind==='road'){for(let i=2;i<sample.length-2;i+=3){let [x,z]=sample[i],p=sample[i+1],m=box(scene,x,.075,z,.09,.016,1.25,'#eee6ce');m.rotation.y=Math.atan2(p[0]-x,p[1]-z);m.userData.groundLayer=6}}
}
function beginDistrict(){return {objects:scene.children.length,blockers:blockers.length,stations:stations.length}}
function moveDistrict(begin,ox,oz,x,z,angle=0){
 const items=scene.children.slice(begin.objects),root=group(scene,x,0,z),inner=group(root,-ox,0,-oz);root.rotation.y=angle;for(let item of items)inner.add(item);
 const convert=(px,pz)=>[x+Math.cos(angle)*(px-ox)+Math.sin(angle)*(pz-oz),z-Math.sin(angle)*(px-ox)+Math.cos(angle)*(pz-oz)];
 for(let b of blockers.slice(begin.blockers)){[b.x,b.z]=convert(b.x,b.z);b.angle=angle}
 for(let s of stations.slice(begin.stations)){[s.x,s.z]=convert(s.x,s.z);[s.anchorX,s.anchorZ]=convert(s.anchorX,s.anchorZ)}
}
// Entry gate and welcome plaza
let chunk=beginDistrict();
solid(-4,30,1.1,1.1);solid(4,30,1.1,1.1);box(scene,-4,1.6,30,1.1,3.2,1.1,C.white);box(scene,4,1.6,30,1.1,3.2,1.1,C.white);box(scene,0,3.25,30,9.5,.65,1,C.sage);signText(scene,'YICHEN’S ROBOTICS BASE',0,3.39,30.55,8.6,.75);ring(scene,0,.10,27,2.2,C.teal,.10);bench(-5.8,27);bench(5.8,26,Math.PI);flower(-5,29);flower(5,29);tree(-9,28,1.25);tree(9,28,1.25);
const companion=roverModel(scene,6,27);modelSlot('companion',companion);animated.push(t=>companion.rotation.y=Math.sin(t*.6)*.3);
station('gate','Welcome Gate',0,26,C.teal,'Welcome to my robotics research base. Explore the campus from education to research, internships and engineering skills.',[['Yichen Yao','Ph.D. student in Electrical and Computer Engineering at George Mason University. My work focuses on autonomous decision-making, distributed control and multi-agent systems.']]);
moveDistrict(chunk,0,30,3,76,-.10);
// Twin academic campuses, modular building placeholders and authentic school asset slots.
chunk=beginDistrict();
const dmu=group(scene,-15,0,13);plinth(dmu,0,0,17,10,C.floor);const db=building(dmu,-2,-.8,10,6,4.3,'#bc8766','tower');modelSlot('dmuBuilding',db);solid(-17,12.2,10,6);let dsign=signText(dmu,'DALIAN MARITIME UNIVERSITY|本科 · Bachelor’s degree',0,1.35,4.6,12,1.55);modelSlot('dmuLogo',group(dmu,-6,3.8,2.4));for(let x of[-6,6]){flower(-15+x,17);tree(-15+x,9,.9)}station('dmu','Dalian Maritime University',-15,19,C.blue,'My undergraduate years in Dalian, China. Campus model and university crest are reserved for custom Blender assets.',[['Bachelor’s degree · 2023','Dalian Maritime University. Undergraduate study completed in 2023. The exact major and campus landmark will be added after confirmation.']],-15,15);
moveDistrict(chunk,-15,13,-47,43,.23);
chunk=beginDistrict();
const gmu=group(scene,15,0,12);plinth(gmu,0,0,19,12,C.floor);const gb=building(gmu,0,-1.3,12,6.5,5.5,'#b99a78');modelSlot('gmuBuilding',gb);solid(15,10.7,12,6.5);box(gmu,0,5.9,-1.3,7,.3,4,C.sage);signText(gmu,'GEORGE MASON UNIVERSITY|Ph.D. · Electrical & Computer Engineering',0,1.35,5.5,15,1.6);modelSlot('gmuLogo',group(gmu,0,4.6,2.1));station('gmu','George Mason University',15,19,C.sage,'Doctoral study and teaching. Campus architecture and school crest will be supplied as custom assets.',[['Ph.D. · ECE','George Mason University. Advisor: Dr. Xuan Wang. Research in multi-agent systems, decision-making under uncertainty, control and distributed optimization.'],['Teaching','Graduate Teaching Assistant for electrical and computer engineering courses and laboratory instruction.']],15,14);
moveDistrict(chunk,15,12,-17,54,-.26);
// Research district: open-front, cutaway labs, each genuinely modeled in 3D.
chunk=beginDistrict();
const lab=facility('lab',-16,-2,23,16,C.teal,'RESEARCH LAB','Autonomy · Intelligence · Robotics');
const comp=desk(lab,-7,-4);chair(lab,-7,-2.7);solid(-23,-6,2.5,1);
const comp2=desk(lab,-3.8,-4);chair(lab,-3.8,-2.7);solid(-19.8,-6,2.5,1);
const dog1=dog(lab,-7,2);modelSlot('quadruped',dog1);const man=humanoid(lab,-2,2.4);modelSlot('humanoid',man);modelSlot('arm',arm(lab,6,-4));modelSlot('drone',drone(lab,7,1));const agv1=agv(lab,3,3);modelSlot('agv',agv1);
box(lab,3,.27,-2,5,.12,3.5,C.violet);for(let i=0;i<4;i++)box(lab,1.4+i*.95,.35,-2,0.55,.12,.6,C.white);const researcher=npc(lab,-7,-2.2,[[-7,-2.2],[-7,1],[-2,2], [5,-3],[3,3]]);modelSlot('yichen',researcher);
for(let i=0;i<3;i++){box(lab,-1+i*2.2,.43,-5.7,1.3,.5,.7,C.sage);ball(lab,-1+i*2.2,.83,-5.7,.18,.2,.18,C.yellow)}
// A separate pursuit-evasion tabletop in the research lab; 3 animated agents and goal zone.
box(lab,1,.26,5.65,6,.12,3,C.blue);for(let i=0;i<=6;i++)box(lab,-2+i,.34,5.65,.035,.02,3,C.white);for(let j=0;j<=3;j++)box(lab,1,.34,4.15+j,6,.02,.035,C.white);
const labPursuers=[agv(lab,-.8,5.1,C.red),agv(lab,1,6,C.red)],labDefender=agv(lab,2.8,5.4,C.sage);[...labPursuers,labDefender].forEach(r=>r.scale.setScalar(.53));ring(lab,3,.36,6,.47,C.sage,.06);animated.push(t=>{labPursuers[0].position.x=-.8+Math.sin(t*.72)*.6;labPursuers[1].position.z=5.7+Math.cos(t*.82)*.65;labDefender.position.x=2.15+Math.cos(t*.73)*.75});
station('research-pursuit','Pursuit–Evasion Research',-10,7,C.red,'An independent three-robot tabletop shows a two-attacker, one-defender reach–avoid scenario. This is an illustrative animation, not a computed policy.',[['Multi-agent pursuit–evasion','Incomplete-information strategic planning using Bayesian beliefs, Monte Carlo CFR and information-set tree search.']],-15,3.7);
station('lab','Robotics & AI Lab',-16,7,C.teal,'An open robotics laboratory with workstations, a quadruped, humanoid, manipulator, drone and AGV. The animated researcher and equipment are original prototype meshes.',[['AI and intelligent systems','A workstation area for AI modeling and future large-model experiments.'],['Physical robotics','Robot testing, sensor integration and control research. The character moves between debugging equipment and computer work.']],-16,-1);
moveDistrict(chunk,-16,-2,35,28,-.20);
// Resource allocation and human autonomy teaming, visible scenes not generic boxes.
chunk=beginDistrict();
const team=facility('team',16,-2,23,16,C.violet,'HUMAN–AUTONOMY LAB','Coupled resources · Preference uncertainty');
const op=npc(team,-5,-2,[[-5,-2],[-5,1],[-1,0],[3,0]]);modelSlot('yichen',op);desk(team,-5,-4);chair(team,-5,-2.8);solid(11,-6,2.5,1);
box(team,2,.26,1,12,.13,7.3,'#bbcbc5');for(let i=0;i<=6;i++)box(team,-4+i*2,.345,1,.045,.025,7,'#6e9395');for(let i=0;i<=4;i++)box(team,2,.345,-2.5+i*1.75,12,.025,.045,'#6e9395');
const ma=[];for(let i=0;i<5;i++){const r=agv(team,-2+i*2,1,i%2?C.violet:C.teal);ma.push(r);animated.push(t=>{r.position.x=-2+i*2+Math.sin(t*.67+i)*.58;r.position.z=1+Math.cos(t*.6+i)*2;r.rotation.y=t*.19+i})}
for(let i=0;i<3;i++){cyl(team,7,.63,-3+i*1.4,.42,.75,C.yellow);ring(team,7,.27,-3+i*1.4,.65,C.dark,.045)}
station('coupled','Coupled Resource Allocation',10,7,C.violet,'A shared-resource floor: several mobile robots coordinate tasks under coupled limits. The moving agents are a stylized illustration rather than a live solver result.',[['Distributed Resource Allocation for Human-Autonomy Teaming under Coupled Constraints','IEEE CDC 2025. Distributed coordination for shared constraints and feasible resource allocation.']],12,0);
station('preference','Human Preference Uncertainty',22,7,C.red,'A human operator works alongside autonomous robots. The terminal represents estimation and preference-aware decisions.',[['Distributed Resource Allocation for Human–Autonomy Teaming with Human Preference Uncertainty','IEEE L-CSS 2025. Preference modeling, parameter estimation, and human-in-the-loop experiments for uncertainty-aware allocation.']],19,-1);
moveDistrict(chunk,16,-2,53,-7,.39);
// Industrial district.
chunk=beginDistrict();
const ware=facility('wellwit',-16,-20,23,14,C.yellow,'WELLWIT ROBOTICS','Automated logistics · AMR / AGV');
for(let i=0;i<3;i++)for(let j=0;j<2;j++){rack(ware,-7+i*3.8,-4+j*3.2);solid(-23+i*3.8,-24+j*3.2,2.8,1.2)}
let fleet=[];for(let i=0;i<4;i++){let r=agv(ware,-8+i*5,4,C.teal);fleet.push(r);modelSlot('wellwitAgv',r);animated.push(t=>{r.position.x=-8+i*5+Math.sin(t*.45+i)*1.35;r.rotation.y=Math.cos(t*.45+i)>0?Math.PI/2:-Math.PI/2})}
desk(ware,8,-3);solid(-8,-23,2.5,1.05);chair(ware,8,-1.7);const tech=npc(ware,6,2,[[6,2],[3,4],[0,4],[7,-1.7]]);modelSlot('yichen',tech);
station('wellwit','WellWit Robotics USA',-16,-12,C.yellow,'Warehouse automation environment with storage racks, AMR fleet, and a field engineer debugging robots.',[['Field Robotics Engineer Intern · 2026','Supported AMR/AGV deployment, SLAM mapping, localization and fleet testing, troubleshooting and real-world system integration.']],-16,-18);
moveDistrict(chunk,-16,-20,-45,-15,-.18);
chunk=beginDistrict();
const ai=facility('askmae',16,-20,23,14,C.blue,'ASKMAE.AI','Intelligence systems · Human-centered AI');for(let i=0;i<3;i++){desk(ai,-6+i*4,-4);chair(ai,-6+i*4,-2.7);solid(10+i*4,-24,2.5,1)}
for(let i=0;i<3;i++){box(ai,7,1.6,-4+i*2.2,1.3,2.8,1.3,C.dark);for(let j=0;j<5;j++){box(ai,7,0.65+j*.35,-3.32+i*2.2,1.05,.2,.05,C.teal);ball(ai,7.4,0.65+j*.35,-3.28+i*2.2,.05,.05,.05,C.yellow,true)}solid(23,-24+i*2.2,1.3,1.3)}
const analyst=npc(ai,-6,-2.3,[[-6,-2.3],[-2,-2.3],[2,-2.3],[5,1.4]]);modelSlot('yichen',analyst);box(ai,0,.28,3,8,.14,3,C.violet);ring(ai,0,.41,3,1.4,C.blue,.06);for(let j=0;j<5;j++){ball(ai,-2+j,1.4+Math.sin(j)*.2,3,.26,.26,.26,j%2?C.teal:C.violet);if(j<4)rod(ai,[-2+j,1.4+Math.sin(j)*.2,3],[-1+j,1.4+Math.sin(j+1)*.2,3],.045,C.sage)}
station('askmae','AskMAE.ai AI Center',16,-12,C.blue,'A virtual AI development center with computer workstations, servers, and a neural-network visualization.',[['Intelligence Systems Engineer Intern · 2026','Human personality modeling and intelligent systems work, translating human-centered AI research into practical development.']],16,-18);
moveDistrict(chunk,16,-20,-28,-45,.31);
// Project arena and skills workshop.
chunk=beginDistrict();
const arena=facility('arena',-16,-39,23,15,C.red,'PROJECT ARENA','Multi-agent pursuit–evasion · Algorithm tests');
box(arena,-2,.27,0,12,.1,11,'#9fae9a');for(let i=0;i<=11;i++)box(arena,-8+i*1.09,.335,0,.035,.015,11,'#ebeee5');for(let i=0;i<=10;i++)box(arena,-2,.335,-5.5+i*1.1,12,.015,.035,'#ebeee5');
for(let q of [[-5,-1],[1,2],[-1,-3]])box(arena,q[0],.64,q[1],.95,.63,.95,C.edge);
const attackers=[agv(arena,-6,3,C.red),agv(arena,1,4,C.red)],defender=agv(arena,-1,-3,C.blue);animated.push(t=>{let u=t*.38;attackers[0].position.set(-5+Math.cos(u)*2,.24,1+Math.sin(u)*3);attackers[1].position.set(1+Math.cos(u+1)*2,.24,3+Math.sin(u+1)*2);defender.position.set(-1+Math.cos(u+2)*2,.24,-2+Math.sin(u+2)*2);attackers.forEach((r,i)=>r.rotation.y=-u+i);defender.rotation.y=u});desk(arena,7,2);chair(arena,7,3);modelSlot('yichen',npc(arena,7,3));
station('pursuit','Multi-Agent Pursuit–Evasion',-16,-30,C.red,'A three-robot arena with two attackers and one defender. The animation is an illustrative reach–avoid scenario, not actual MCCFR output.',[['Multi-agent pursuit–evasion · Ongoing research','Bayesian belief updates, MCCFR, neural policy approximation and information-set tree search for a two-attacker, one-defender game with hidden opponent types.'],['Future interactive experiments','The arena provides a physical setting for algorithm comparisons and later live solver visualizations.']],-16,-38);
moveDistrict(chunk,-16,-39,46,-55,-.37);
chunk=beginDistrict();
const workshop=facility('skills',16,-39,23,15,C.sage,'SKILLS WORKSHOP','Control · Optimization · Software');
const robot=humanoid(workshop,0,0);robot.scale.setScalar(2.1);modelSlot('humanoid',robot);ring(workshop,0,.27,0,2.6,C.teal,.1);
const skillItems=[['Control',-7,-3,C.blue],['Decision',-2,-4,C.violet],['Optimization',5,-3,C.yellow],['Software',-7,3,C.teal],['Localization',6,3,C.red]];
for(const [txt,x,z,c] of skillItems){box(workshop,x,.55,z,3,1,2,c);signText(workshop,txt,x,1.24,z+1.03,2.8,.7);solid(16+x,-39+z,3,2);cyl(workshop,x,1.26,z,.48,.45,C.dark);ball(workshop,x,1.65,z,.47,.26,.47,C.white)}
station('skills','Skills Workshop',16,-30,C.sage,'A robot assembly station where each physical module represents a technical competency.',[['Decision Core','Game theory, Bayesian inference, decision-making under uncertainty, and multi-agent systems.'],['Control Unit & Optimization Engine','Control theory, optimal control, distributed optimization and resource allocation.'],['Localization & Software','SLAM, localization, Python, C++, MATLAB, ROS 2, simulation and AMR deployment.']],16,-38);
moveDistrict(chunk,16,-39,0,-59,.18);
// Winding main loop with branches into each district. No straight grid across the park.
curvedRoad([[3,78],[2,65],[-7,48],[-12,31],[-23,11],[-23,-10],[-12,-28],[-8,-41],[5,-49],[22,-43],[36,-40],[61,-28],[66,-10],[58,7],[49,18],[29,38],[17,52],[2,65]],5);
curvedRoad([[-12,31],[-33,34],[-46,48],[-54,60]],3.2,'walk');
curvedRoad([[-7,48],[-17,61],[-31,63],[-46,48]],3.0,'walk');
curvedRoad([[29,38],[37,38],[49,24],[58,7]],3.1,'walk');
curvedRoad([[-23,-10],[-39,-6],[-56,-3],[-62,-17],[-57,-32],[-38,-35],[-26,-36],[-12,-28]],4.6);
curvedRoad([[-23,-10],[-14,-4],[-9,-8],[4,-13],[19,-8],[31,2],[58,7]],3.6);
curvedRoad([[5,-49],[1,-51],[0,-49]],3,'walk');
curvedRoad([[36,-40],[41,-45],[48,-46],[61,-28]],3.4,'walk');
// Spur paths end at the actual transformed station coordinates.
for(const st of stations){if(st.id==='gate')continue;let best=null,dist=Infinity;for(const r of routes)for(const [x,z] of r.points){let d=Math.hypot(x-st.x,z-st.z);if(d<dist){dist=d;best=[x,z]}}if(best&&dist>2)curvedRoad([best,[(best[0]+st.x)/2,(best[1]+st.z)/2],[st.x,st.z]],2.3,'walk')}
// Nature in the inter-district spaces, not a uniform border. Keep all paths and facilities clear.
let seed=815;const random=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
function clearLandscape(x,z,r=2.1){return pointIn(x,z,campus)&&!pointIn(x,z,pond)&&!routes.some(p=>p.points.some(([a,b])=>Math.hypot(x-a,z-b)<p.width/2+r))&&!stations.some(t=>Math.hypot(t.x-x,t.z-z)<12)&&!districts.some(d=>pointIn(x,z,d.poly))}
for(const [cx,cz,n,sx,sz] of [[-63,73,13,15,9],[19,70,15,27,12],[65,46,12,13,17],[-68,15,10,11,19],[-62,-72,13,17,10],[13,-24,12,12,12],[72,-48,10,10,17],[-9,-80,9,11,7],[-8,6,9,9,16]]){
 for(let i=0;i<n;i++){let x=cx+(random()-.5)*sx*2,z=cz+(random()-.5)*sz*2;if(clearLandscape(x,z)){tree(x,z,1.15+random()*1.1);solid(x,z,.55,.55);if(random()>.55)ball(scene,x+1.7,.32,z+.9,.65,.36,.6,'#638d42')}}
}
for(const r of routes.slice(0,8)){for(let i=5;i<r.points.length;i+=12){let a=r.points[i],b=r.points[i-1],dx=a[0]-b[0],dz=a[1]-b[1],n=Math.hypot(dx,dz)||1,x=a[0]-dz/n*(r.width/2+1.1),z=a[1]+dx/n*(r.width/2+1.1);if(!stations.some(s=>Math.hypot(s.x-x,s.z-z)<8)){lamp(x,z);if(i%3===2)bench(x-dz/n,z+dx/n,Math.atan2(dx,dz))}}}
for(const [x,z] of [[-12,14],[-10,4],[5,-3],[16,8],[12,23],[-4,26]]){tree(x,z,1.1);solid(x,z,.55,.55);ball(scene,x+1,.25,z-1,.6,.3,.5,'#a39b83')}
// District wayfinding signs on free-standing posts; separate from exhibit stations.
for(const [label,x,z,color] of [['ACADEMIC DISTRICT',-21,34,C.sage],['RESEARCH DISTRICT',24,45,C.teal],['INDUSTRIAL DISTRICT',-30,4,C.yellow],['PROJECT ARENA',31,-38,C.red],['SKILLS WORKSHOP',6,-49,C.blue]]){
 const g=group(scene,x,0,z);for(let dx of [-2.6,2.6])cyl(g,dx,1.2,0,.11,2.4,C.dark);box(g,0,2.3,0,5.9,1.12,.2,color);signText(g,label,0,2.3,.12,5.7,.85)
}
// Avatar and pathfinding. All world coordinates use x/z; movement is camera-relative.
const rover=roverModel(scene,3.2,78.5);modelSlot('player',rover);const player=rover.position;
const keys=new Set(), visited=new Set();let route=[],routeTarget=null,nearest=null,visible=false;
const cell=1.25;const nx=Math.floor((bounds.xmax-bounds.xmin)/cell)+1,nz=Math.floor((bounds.zmax-bounds.zmin)/cell)+1;
function walkable(x,z){return x>=bounds.xmin+.5&&x<=bounds.xmax-.5&&z>=bounds.zmin+.5&&z<=bounds.zmax-.5&&pointIn(x,z,campus)&&!pointIn(x,z,pond)&&!blockers.some(b=>{let a=b.angle||0,dx=x-b.x,dz=z-b.z;return Math.abs(Math.cos(a)*dx-Math.sin(a)*dz)<b.w/2+.55&&Math.abs(Math.sin(a)*dx+Math.cos(a)*dz)<b.d/2+.55})}
function grid(x,z){return [Math.round((x-bounds.xmin)/cell),Math.round((z-bounds.zmin)/cell)]}
function worldPos(i,j){return [bounds.xmin+i*cell,bounds.zmin+j*cell]}
function index(i,j){return j*nx+i}
function nearestGrid(x,z){let [i,j]=grid(x,z);let best=null,dist=Infinity;for(let di=-4;di<=4;di++)for(let dj=-4;dj<=4;dj++){let ii=i+di,jj=j+dj;if(ii<0||ii>=nx||jj<0||jj>=nz)continue;let [wx,wz]=worldPos(ii,jj),d=(wx-x)**2+(wz-z)**2;if(d<dist&&walkable(wx,wz)){best=[ii,jj];dist=d}}return best}
const navCache=new Uint8Array(nx*nz);
function gridWalkable(i,j){let k=index(i,j);if(!navCache[k])navCache[k]=walkable(...worldPos(i,j))?1:2;return navCache[k]===1}
function findPath(x,z){let start=nearestGrid(player.x,player.z),end=nearestGrid(x,z);if(!start||!end)return [];let si=index(...start),ei=index(...end),open=new Set([si]),prev=new Map(),g=new Map([[si,0]]);const point=k=>[k%nx,Math.floor(k/nx)],heur=k=>{let [i,j]=point(k);return Math.hypot(i-end[0],j-end[1])};let it=0;while(open.size&&it++<nx*nz){let cur=null,score=Infinity;for(const k of open){let f=g.get(k)+heur(k);if(f<score){score=f;cur=k}}if(cur===ei){let p=[];for(let k=cur;k!==si;k=prev.get(k)){p.push(worldPos(...point(k)));if(!prev.has(k))return []}return p.reverse()}open.delete(cur);let [i,j]=point(cur);for(let [di,dj] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){let ii=i+di,jj=j+dj;if(ii<0||ii>=nx||jj<0||jj>=nz)continue;if(!gridWalkable(ii,jj))continue;if(di&&dj&&(!gridWalkable(i+di,j)||!gridWalkable(i,j+dj)))continue;let k=index(ii,jj),cost=g.get(cur)+Math.hypot(di,dj);if(cost<(g.get(k)??Infinity)){g.set(k,cost);prev.set(k,cur);open.add(k)}}}return []}
let routeLine=null;
function drawRoute(){if(routeLine){scene.remove(routeLine);routeLine.geometry.dispose();routeLine.material.dispose();routeLine=null}if(route.length){routeLine=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(player.x,.15,player.z),...route.map(([x,z])=>new T.Vector3(x,.15,z))]),new T.LineDashedMaterial({color:'#526e65',dashSize:.45,gapSize:.22}));routeLine.computeLineDistances();scene.add(routeLine)}}
function go(x,z){route=findPath(x,z);routeTarget=route.length?route.at(-1):null;drawRoute()}
function fastTravel(s){route=[];drawRoute();let pos=nearestGrid(s.x,s.z+.8);if(pos){let [x,z]=worldPos(...pos);player.x=x;player.z=z}else{player.x=s.x;player.z=s.z}focus.set(player.x,0,player.z);$('travelList').classList.remove('open');updateCamera()}
function open(s){if(!s)return;visited.add(s.id);$('kicker').textContent='CAMPUS EXPLORATION / '+s.id.toUpperCase();$('title').textContent=s.label;$('details').innerHTML='<p>'+s.desc+'</p>'+s.entries.map(([h,p])=>'<article class="card"><h3>'+h+'</h3><p>'+p+'</p></article>').join('');$('dialog').classList.add('open');$('count').textContent=visited.size+' / '+stations.length;s.marker.classList.add('visited');document.querySelector('[data-station="'+s.id+'"]')?.classList.add('active');}
function close(){$('dialog').classList.remove('open')}
$('close').onclick=close;for(let s of stations){const b=document.createElement('button');b.dataset.station=s.id;b.textContent=s.label;b.onclick=()=>{fastTravel(s);open(s)};$('travelList').append(b)}$('travel').onclick=()=>$('travelList').classList.toggle('open');
$('start').onclick=()=>{playing=true;document.body.classList.add('playing');close();focus.set(player.x,0,player.z);updateCamera()};$('home').onclick=()=>{playing=false;document.body.classList.remove('playing');close();keys.clear();route=[];drawRoute()};$('interact').onclick=()=>open(nearest);
const dirs={w:'w',a:'a',s:'s',d:'d',arrowup:'w',arrowleft:'a',arrowdown:'s',arrowright:'d'};
window.addEventListener('keydown',e=>{if(e.key==='Escape'){close();$('travelList').classList.remove('open');return}if(!playing||$('dialog').classList.contains('open'))return;let k=e.key.toLowerCase();if(dirs[k]){e.preventDefault();keys.add(dirs[k]);route=[];drawRoute()}if(k==='e'){e.preventDefault();open(nearest)}if(k==='q')angle-=Math.PI/8;if(k==='r')angle+=Math.PI/8});window.addEventListener('keyup',e=>keys.delete(dirs[e.key.toLowerCase()]));window.addEventListener('blur',()=>keys.clear());
document.querySelectorAll('[data-dir]').forEach(b=>{const k=b.dataset.dir;b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys.add(k);route=[];drawRoute()});['pointerup','pointercancel','lostpointercapture'].forEach(n=>b.addEventListener(n,()=>keys.delete(k)))});
$('rotateL').onclick=()=>angle-=Math.PI/4;$('rotateR').onclick=()=>angle+=Math.PI/4;$('zoomIn').onclick=()=>{zoom=Math.max(11,zoom-4);resize()};$('zoomOut').onclick=()=>{zoom=Math.min(100,zoom+7);resize()};$('resetCam').onclick=()=>{angle=Math.PI/4;zoom=21;resize()};
function resize(){let w=innerWidth,h=innerHeight,aspect=w/h;camera.left=-zoom*aspect;camera.right=zoom*aspect;camera.top=zoom;camera.bottom=-zoom;camera.updateProjectionMatrix();renderer.setSize(w,h);updateCamera()}window.addEventListener('resize',resize);
function updateCamera(){camera.position.set(focus.x+Math.sin(angle)*90,96,focus.z+Math.cos(angle)*90);camera.lookAt(focus.x,0,focus.z);camera.updateMatrixWorld()}
let ray=new T.Raycaster(),mouse=new T.Vector2(),plane=new T.Plane(new T.Vector3(0,1,0),0),hit=new T.Vector3(),pointer=null;renderer.domElement.addEventListener('pointerdown',e=>pointer={x:e.clientX,y:e.clientY,a:angle,rotate:e.button===2});renderer.domElement.addEventListener('pointermove',e=>{if(pointer?.rotate)angle=pointer.a+(pointer.x-e.clientX)*.009});renderer.domElement.addEventListener('pointerup',e=>{if(!playing||!pointer)return;if(!pointer.rotate&&Math.hypot(e.clientX-pointer.x,e.clientY-pointer.y)<9){mouse.set(e.clientX/innerWidth*2-1,-e.clientY/innerHeight*2+1);ray.setFromCamera(mouse,camera);if(ray.ray.intersectPlane(plane,hit))go(hit.x,hit.z)}pointer=null});renderer.domElement.addEventListener('contextmenu',e=>e.preventDefault());renderer.domElement.addEventListener('wheel',e=>{if(playing){e.preventDefault();zoom=Math.max(11,Math.min(100,zoom+Math.sign(e.deltaY)*3));resize()}},{passive:false});
const map=$('map'),mc=map.getContext('2d'),mx=x=>10+(x-bounds.xmin)/(bounds.xmax-bounds.xmin)*(map.width-20),mz=z=>10+(z-bounds.zmin)/(bounds.zmax-bounds.zmin)*(map.height-20);map.addEventListener('pointerdown',e=>{const r=map.getBoundingClientRect();let x=bounds.xmin+((e.clientX-r.left)/r.width*map.width-10)/(map.width-20)*(bounds.xmax-bounds.xmin),z=bounds.zmin+((e.clientY-r.top)/r.height*map.height-10)/(map.height-20)*(bounds.zmax-bounds.zmin);go(x,z)});
function drawMap(){
 mc.fillStyle='#dce8e8';mc.fillRect(0,0,map.width,map.height);
 function poly(p,fill,stroke){mc.beginPath();p.forEach(([x,z],i)=>i?mc.lineTo(mx(x),mz(z)):mc.moveTo(mx(x),mz(z)));mc.closePath();mc.fillStyle=fill;mc.fill();if(stroke){mc.strokeStyle=stroke;mc.lineWidth=1.5;mc.stroke()}}
 poly(campus,'#b7cc9d','#8ba47c');for(const d of districts)poly(d.poly,d.map+'55',d.map);poly(pond,'#70a9bf','#4e8ca3');
 for(const r of routes){mc.beginPath();r.points.forEach(([x,z],i)=>i?mc.lineTo(mx(x),mz(z)):mc.moveTo(mx(x),mz(z)));mc.lineWidth=r.kind==='road'?5:2;mc.lineCap='round';mc.lineJoin='round';mc.strokeStyle=r.kind==='road'?'#f4efe3':'#e6dcc7';mc.stroke()}
 if(route.length){mc.beginPath();mc.moveTo(mx(player.x),mz(player.z));for(const [x,z] of route)mc.lineTo(mx(x),mz(z));mc.strokeStyle='#197b96';mc.lineWidth=2.3;mc.stroke()}
 for(const [label,x,z] of [['EDUCATION',-40,26],['RESEARCH',51,-24],['INDUSTRY',-49,-57],['ARENA',49,-74],['SKILLS',-1,-72]]){mc.font='bold 15px sans-serif';mc.textAlign='center';mc.strokeStyle='#f7f9ef';mc.lineWidth=3;mc.strokeText(label,mx(x),mz(z));mc.fillStyle='#345344';mc.fillText(label,mx(x),mz(z))}
 for(const s of stations){mc.fillStyle=s.color;mc.beginPath();mc.arc(mx(s.x),mz(s.z),visited.has(s.id)?7:4.5,0,Math.PI*2);mc.fill();mc.strokeStyle='#fff';mc.lineWidth=1.5;mc.stroke()}
 mc.fillStyle='#126078';mc.beginPath();mc.arc(mx(player.x),mz(player.z),6,0,6.3);mc.fill();mc.strokeStyle='white';mc.lineWidth=2.5;mc.stroke()
}
function move(dx,dz){let x=player.x+dx,z=player.z+dz;if(walkable(x,player.z))player.x=x;if(walkable(player.x,z))player.z=z;if(Math.abs(dx)+Math.abs(dz)>.001){let a=Math.atan2(dx,dz);rover.rotation.y=a}}
let last=performance.now(),lastHUD=0;
function updateHUD(){let close=null,best=Infinity;for(const s of stations){let d=Math.hypot(player.x-s.x,player.z-s.z);if(d<best){close=s;best=d}let v=new T.Vector3(s.anchorX,4.5,s.anchorZ).project(camera),x=(v.x+1)*innerWidth/2,y=(-v.y+1)*innerHeight/2;let seen=v.z<1&&v.z>-1&&x>35&&x<innerWidth-35&&y>30&&y<innerHeight-50;s.marker.style.display=seen?'block':'none';s.marker.style.left=x+'px';s.marker.style.top=y+'px';s.marker.classList.toggle('active',s===close&&d<3.7)}nearest=best<4.5?close:null;$('interact').classList.toggle('show',!!nearest);$('interact').textContent=nearest?'E · '+nearest.label:'E · Interact';$('mission').textContent=nearest?nearest.label:'Explore the research base';$('status').textContent=nearest?'Press E to open the exhibit.':route.length?'Navigating to destination…':'Follow the roads or select a destination.';drawMap()}
function frame(now){let dt=Math.min(.05,(now-last)/1000);last=now;let t=now/1000;for(let fn of animated)fn(t);if(playing&&!$('dialog').classList.contains('open')){let dx=(keys.has('d')?1:0)-(keys.has('a')?1:0),dz=(keys.has('s')?1:0)-(keys.has('w')?1:0);if(dx||dz){let n=Math.hypot(dx,dz);let vx=(dx*Math.cos(angle)+dz*Math.sin(angle))/n,vz=(-dx*Math.sin(angle)+dz*Math.cos(angle))/n;move(vx*dt*8,vz*dt*8)}else if(route.length){let [x,z]=route[0],a=x-player.x,b=z-player.z,d=Math.hypot(a,b);if(d<.15){route.shift();drawRoute()}else{let step=Math.min(d,dt*8);move(a/d*step,b/d*step)}}}rover.userData.bob.position.y=.045*Math.sin(t*6);let target=new T.Vector3(player.x,0,player.z);focus.lerp(target,playing?Math.min(1,dt*5):.02);updateCamera();renderer.render(scene,camera);if(now-lastHUD>75){updateHUD();lastHUD=now}requestAnimationFrame(frame)}
$('count').textContent='0 / '+stations.length;resize();window.worldReady=true;$('loader').hidden=true;requestAnimationFrame(frame);
