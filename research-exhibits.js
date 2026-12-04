// Original interactive research exhibits. All animations are explanatory, not replayed solver output.
export function buildResearch(ctx) {
 const {T,scene,C,group,box,ball,cyl,rod,ring,signText,desk,chair,agv,dog,humanoid,npc,station,solid,blockers,animated}=ctx;
 const a=.24, co=Math.cos(a),si=Math.sin(a), dark='#263c49', white='#f1f3ed', steel='#71828b';
 const b=(g,x,y,z,w,h,d,c)=>box(g,x,y,z,w,h,d,c);
 const floor=(g,x,z,w,d,c,y=.18)=>{let m=b(g,x,y,z,w,.07,d,c);m.userData.cpuGround=6.14+y/10;m.castShadow=false;return m};
 const stripe=(g,x,z,w,d,c)=>floor(g,x,z,w,d,c,.25);
 const txt=(g,t,x,y,z,w,h=1)=>signText(g,t,x,y,z,w,h);
 const plate=(g,t,x,z,w=10)=>{let m=txt(g,t,x,.29,z,w,1.25);m.rotation.x=-Math.PI/2;return m};
 const local=(x,z,u,v)=>[x+co*u+si*v,z-si*u+co*v];
 function collision(x,z,u,v,w,d){solid(...local(x,z,u,v),w,d);blockers.at(-1).angle=a}
 function kiosk(g,x,z,scale=1){let p=npc(g,x,z,[[x,z],[x+1.4,z],[x+1.4,z-1],[x,z]],true);p.scale.setScalar(scale);return p}
 function monitor(g,x,y,z,w,h,title,draw){
   b(g,x,y,z-.14,w+.32,h+.32,.24,dark);
   const cv=document.createElement('canvas');cv.width=768;cv.height=Math.max(300,Math.round(768*h/w));let c=cv.getContext('2d');
   const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;
   const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,side:T.DoubleSide}));m.position.set(x,y,z);g.add(m);
   const paint=(fn=draw)=>{c.fillStyle='#101c27';c.fillRect(0,0,cv.width,cv.height);c.fillStyle='#7dd6c7';c.font='bold 28px sans-serif';c.fillText(title,20,35);if(fn)fn(c,cv.width,cv.height);tex.needsUpdate=true};
   paint();return {paint,c,cv};
 }
 
 function plot(g,x,y,z,w,h,title,labels,values,colors){
   let m=monitor(g,x,y,z,w,h,title);let prev=-1;
   animated.push(t=>{let phase=Math.floor(t*1.1)%8;if(phase===prev)return;prev=phase;m.paint((c,W,H)=>{let row=(H-67)/labels.length;labels.forEach((l,i)=>{let yy=56+i*row;c.fillStyle='#d5e4e6';c.font='23px sans-serif';c.fillText(l,20,yy+20);c.fillStyle='#30404f';c.fillRect(265,yy, W-290,Math.min(row-7,19));c.fillStyle=colors[i%colors.length];c.fillRect(265,yy,(W-290)*Math.max(.04,Math.min(1,values(i,phase))),Math.min(row-7,19))});c.fillStyle='#849ca7';c.font='17px sans-serif';c.fillText('ILLUSTRATIVE / WEB DEMO',20,H-8)})});return m;
 }
 function shell(id,label,x,z,w,d,color,title,sub,desc,entries){
   const g=group(scene,x,0,z);g.rotation.y=a;g.userData.stage=1;
   floor(g,0,0,w,d,'#e5e7e2',.12);floor(g,0,0,w-.8,d-.8,'#c5cece',.19);
   // Distinct front apron, trim and rear laboratory facade. Open sides preserve exhibits.
   stripe(g,0,d/2-1.25,w-1,2.1,'#e8ebe4');stripe(g,0,d/2-2.45,w-1,.16,color);
   const wallH=id==='lab'?10.2:5.5; b(g,0,wallH/2,-d/2+.3,w,wallH,.55,'#dce4e2');b(g,0,wallH+.15,-d/2+.3,w+.2,.28,.82,color);
   for(let u of [-w/2+.35,w/2-.35]){b(g,u,2.3,-d/2+.5,.55,4.6,.8,steel);b(g,u,1.65,-d/2+3.5,.4,3.3,5.5,'#bdcbcd');b(g,u,3.4,-d/2+3.5,.55,.18,5.5,color)}
   txt(g,title,0,wallH-.55,-d/2+.64,Math.min(w-2,32),1);
   txt(g,sub,0,wallH-1.4,-d/2+.65,Math.min(w-3,28),.65);
   collision(x,z,0,-d/2+.3,w,.8);
   for(const s of [-1,1])collision(x,z,s*(w/2-.35),-d/2+3,.5,6);
   const [tx,tz]=local(x,z,0,d/2-1.2),[ax,az]=local(x,z,0,d/2-2.8);
   const st=station(id,label,tx,tz,color,desc,entries,ax,az);st.stage=1;st.anchorHeight=1.5;st.researchView={x,z,w,d};
   // Short pedestrian approach from the exhibit's own marked entrance.
   stripe(g,-w/2+1.5,d/2-1.25,.5,1.3,color);stripe(g,w/2-1.5,d/2-1.25,.5,1.3,color);
   return {g,st};
 }
 function loop(r,path,t,speed=1){let phase=(t*speed)%path.length,i=Math.floor(phase),u=phase-i,[x,z]=path[i],[xx,zz]=path[(i+1)%path.length];r.position.x=x+(xx-x)*u;r.position.z=z+(zz-z)*u;r.rotation.y=Math.atan2(xx-x,zz-z)}
 function robot(g,x,z,c,scale=1){let r=agv(g,x,z,c);r.scale.setScalar(scale);b(r,0,.45,.41,1.18,.13,.17,'#1b2730');for(let q of [-1,1])ball(r,q*.42,.45,.52,.095,.075,.025,'#64e1e5',true);return r}
 function line(g,x,z,x2,z2,c,y=.32){let m=b(g,(x+x2)/2,y,(z+z2)/2,Math.hypot(x2-x,z2-z),.045,.11,c);m.rotation.y=-Math.atan2(z2-z,x2-x);return m}
 function bed(g,x,z){b(g,x,.48,z,1.95,.46,3.2,'#b8c3c9');b(g,x,.78,z,1.72,.24,2.9,'#416992');b(g,x,.95,z-1,1.48,.22,.6,'#e7e9e3');for(let s of [-1,1])b(g,x+s*.95,.93,z,.07,.35,2.25,'#a4b2bb')}
 // 01: largest exhibit, real references from the user's experiments.
 const sim=shell('lab','Isaac Sim & Causal Memory',115,50,43,34,'#428d78','ISAAC SIM / MULTIMODAL PERCEPTION','01  ·  DISTRIBUTED CAUSAL MEMORY','A simulation research center inspired by my NVIDIA Isaac Sim / Infinigen environments. The 3D campus scenes and monitor visuals are explanatory recreations, not actual simulator footage.',[
 ['Simulation pipeline','Residential interiors, hospital and outdoor disaster environments; heterogeneous Go2, Spot, H1 and Nova Carter robots, with RGB and depth sensor observations.'],
 ['Distributed causal memory','Compare each robot’s local belief against world truth after changes such as a blocked area or moved object. A robot that has not observed an event can retain stale information.'],
 ['Research workflow','Scenario generation, multimodal episode collection, GPU-aware scheduling, and ongoing vision-language model / event-memory experiments.'],
 ['Interactive model','The apartment, hospital and outdoor scenes are simplified web 3D interpretations; Isaac Sim software itself is not running in the browser.']]);
 const sg=sim.g;
 // Original schematic visualizations: no uploaded or unpublished imagery is included.
 monitor(sg,-12,5.6,-15.9,13,4.8,'RGB / DEPTH  ·  SENSOR CONCEPT',(c,W,H)=>{c.fillStyle='#7e9998';c.fillRect(24,57,340,H-74);c.fillStyle='#a3ae9e';c.fillRect(40,75,310,(H-82)*.65);c.fillStyle='#c4c7bd';c.fillRect(102,108,110,45);c.fillStyle='#536f89';c.fillRect(108,112,95,24);c.fillStyle='#344a62';c.fillRect(284,75,37,85);let gr=c.createLinearGradient(390,55,730,H-15);gr.addColorStop(0,'#3154a1');gr.addColorStop(.5,'#62d0be');gr.addColorStop(1,'#e6a44a');c.fillStyle=gr;c.fillRect(390,57,348,H-74);c.fillStyle='#688eba';c.fillRect(465,104,112,53);c.fillStyle='#f1ba59';c.fillRect(639,76,37,85);c.fillStyle='#e0eeee';c.font='17px sans-serif';c.fillText('RGB SCHEMATIC',31,H-9);c.fillText('DEPTH SCHEMATIC',396,H-9)});
 let memory=monitor(sg,3,5.6,-15.9,13,4.8,'WORLD TRUTH / ROBOT BELIEFS');let last=-1;
 animated.push(t=>{let phase=Math.floor((t%22)/8);if(phase===last)return;last=phase;memory.paint((c,W,H)=>{let cols=['TRUTH','GO2','SPOT','H1'];c.font='bold 20px sans-serif';cols.forEach((v,i)=>{c.fillStyle='#bcd7d5';c.fillText(v,190+i*139,65)});['ROOM A','ROOM B','ITEM'].forEach((r,j)=>{c.fillStyle='#c7d9da';c.fillText(r,20,106+j*48);cols.forEach((_,i)=>{let blocked=j===0&&phase>0&&i<2,stale=j===0&&phase>0&&i===2;c.fillStyle=blocked?'#a85f56':stale?'#ad8843':'#448477';c.fillRect(189+i*139,81+j*48,128,37);c.fillStyle='#f1f2e8';c.font='17px sans-serif';c.fillText(blocked?'BLOCKED':stale?'STALE':'KNOWN',202+i*139,105+j*48)})});c.fillStyle='#9fb8ba';c.fillText('CONCEPT VIEW / SYNTHETIC STATES',20,H-8)})});
 monitor(sg,15,5.6,-15.9,8,4.8,'SCENE MAP / CONCEPT',(c,W,H)=>{c.strokeStyle='#b2cbc3';c.lineWidth=6;for(const [x,y,w,h] of [[100,85,220,155],[330,85,250,155],[100,250,160,115],[270,250,310,115]])c.strokeRect(x,y,w,h);for(const [x,y,col] of [[180,150,'#e0be6f'],[450,175,'#6cbed5'],[378,302,'#78c1a2']]){c.fillStyle=col;c.beginPath();c.arc(x,y,13,0,Math.PI*2);c.fill()}});
 for(let xx of [-15,-9,0,6,14]){desk(sg,xx,-12.8);chair(sg,xx,-11.5)}kiosk(sg,-9,-10.1,1.9);
 // Cutaway apartment: separate rooms, furniture, doors and sensor paths.
 floor(sg,-10,-1,19,15,'#3f5357');floor(sg,-14,-4.5,9,7,'#9db9a7',.22);floor(sg,-14,3,9,7,'#735b67',.22);floor(sg,-4,-2,8,13,'#b5c3b1',.22);
 for(const [x,z,w,d] of [[-10,-8.4,19,.25],[-19.4,-1,.25,15],[-.6,-1,.25,15],[-14,-.8,8.5,.24],[-9.5,-5,.25,6],[-9.5,4,.25,4]])b(sg,x,1.5,z,w,2.65,d,'#b8cbc7');
 b(sg,-15,.55,-6.7,5.2,.7,1.4,'#6e7b78');b(sg,-17,.55,3.6,2.3,.9,3.4,'#a9a19c');b(sg,-13,.52,1.8,3,1,1.5,'#51484f');
 b(sg,-4,.6,-5,2.7,.85,3,'#bac5c7');b(sg,-4,.77,3,2.1,.8,1.3,'#8d7770');plate(sg,'RESIDENTIAL / INFINIGEN',-10,7.3,15);
 let boxfall=b(sg,-6,.57,-.5,1.3,1.05,1.2,'#c7a26d'),block=b(sg,-5,.55,-1.6,1.0,.9,.9,'#e7bd4d');
 let go=dog(sg,-15,-3),spot=dog(sg,-5,4),h1=humanoid(sg,-5,-5);go.scale.setScalar(1.18);spot.scale.setScalar(1.35);h1.scale.setScalar(1.1);
 let event=ring(sg,-6,.27,-.5,1.6,'#ecad45',.08);
 animated.push(t=>{let phase=t%22;loop(go,[[-16,-5],[-12,-3],[-15,5],[-17,2]],t,.24);loop(spot,[[-4,4],[-3,0],[-6,-3],[-4,-4]],t,.22);loop(h1,[[-4,-5],[-5,-2],[-3,3],[-2,-4]],t,.18);boxfall.position.y=phase<8?1.8:.78;boxfall.rotation.z=phase<8?0:.33;block.visible=phase>=8;event.visible=phase>=8;event.scale.setScalar(1+.15*Math.sin(t*3))});
 // Hospital ward & visible street-based disaster mini scene on opposite side.
 floor(sg,11,-3,18,12,'#eef0e8');b(sg,11,1.35,-8.8,18,2.5,.32,'#b1b8ba');b(sg,19.85,1.35,-3,.3,2.5,11.8,'#b1b8ba');for(let xx of [4,9,14,17])bed(sg,xx,-6);const nova=robot(sg,7,1,'#3a6889',1.5);animated.push(t=>loop(nova,[[4,0],[16,0],[16,2],[4,2]],t,.22));plate(sg,'HOSPITAL / RGB-D',11,3.8,15);
 floor(sg,11,9,18,9,'#81918b');floor(sg,11,9,17,3.8,'#58666c',.23);
 for(let xx of [5,12,17]){b(sg,xx,1.35,12,4.2,2.3,3.2,'#d8d2b9');let roof=b(sg,xx,2.65,12,4.6,.27,3.7,'#82564a');roof.rotation.x=.12}
 stripe(sg,5,9,6,2.5,'#639cb9');stripe(sg,10,9,4,2.2,'#76b1c4');
 for(let i=0;i<3;i++){let f=ball(sg,16.1+i*.7,1.1,10.4,.35,.77,.37,i%2?'#ffb13d':'#e67a3b',true);animated.push(t=>{f.scale.y=.77*(1+.16*Math.sin(t*5+i));f.position.y=1.1+.12*Math.sin(t*5+i)})}
 plate(sg,'FLOOD / FIRE SCENARIOS',11,14.1,16);kiosk(sg,-9,12,1.8);

 // 02: autonomous reach-avoid game, purpose-designed mobile robots.
 const pe=shell('research-pursuit','Pursuit–Evasion',131,4,38,32,'#bd6856','PURSUIT–EVASION / REACH–AVOID','02  ·  INCOMPLETE INFORMATION','Two attacker robots (red) and one defender (blue) in a reach–avoid game. One attacker carries the hidden key. An illustrative animation demonstrates the strategic uncertainty, not a live computed policy.',[
 ['Hidden types and beliefs','The defender reasons about which attacker carries the key; the demonstration shows a moving belief indicator and a defended target.'],
 ['Research methods','Bayesian belief updates, Monte Carlo counterfactual regret minimization (MCCFR), neural policy approximation, and information-set tree search (PUCT/UCB).'],
 ['Research data','Training samples are used in the policy approximation workflow.']]);
 const pg=pe.g;plot(pg,-9,2.0,-14.9,15,2.8,'DEFENDER  /  BELIEF', ['ATTACKER A','ATTACKER B'],(i,p)=>i?1-(.25+p*.075):.25+p*.075,['#d97958','#639bbc']);
 plot(pg,8,2,-14.9,15,2.8,'POLICY / TREE SEARCH',['ACTIONS','VALUE','EXPLORATION'],(i,p)=>.26+((i*3+p)%8)*.085,['#79c7b5','#e5b76a']);
 floor(pg,0,0,32,22,'#596c76');for(let x=-16;x<=16;x+=4)stripe(pg,x,0,.035,22,'#91a4a6');for(let z=-11;z<=11;z+=4)stripe(pg,0,z,32,.035,'#91a4a6');stripe(pg,11,0,8,20,'#608a91');ring(pg,13,.29,0,3.2,'#eec87d',.13);plate(pg,'TARGET',13,0,6);
 for(const [x,z] of [[-1,-5],[4,5],[-9,2]])b(pg,x,.75,z,2,1.3,2.8,'#9daaa9');
 let A=robot(pg,-12,-7,'#bc5146',1.65),B=robot(pg,-13,7,'#d1774c',1.65),D=robot(pg,10,0,'#347eaf',1.75);const key=group(A,0,.9,0);cyl(key,0,0,0,.19,.16,'#f4c24d');b(key,.3,0,0,.6,.1,.12,'#f4c24d');
 const paths=[[[-12,-7],[-8,-7],[-3,-8],[3,-7],[9,-4],[12,-2]],[[-13,7],[-7,7],[-4,3],[1,2],[5,7],[10,7]],[[10,0],[7,-3],[8,-5],[10,-6],[10,-2],[10,4]]];
 animated.push(t=>{[A,B,D].forEach((r,i)=>loop(r,paths[i],t,.16));key.visible=(t%12)<8});kiosk(pg,-13,12.2,1.75);
 // 03: shared resource and decentralized collaboration.
 const cp=shell('coupled','Coupled Resource Allocation',173,10,34,28,'#437e99','COUPLED RESOURCE ALLOCATION','03  ·  IEEE CDC 2025','Independent research on distributed resource allocation for human–autonomy teaming under coupled constraints. Neighbors coordinate limited resources without a central decision maker.',[
 ['Method','Local neighbor communication and human response functions; globally coupled chance constraints are reformulated into local constraints.'],
 ['Visual demonstration','Each agent moves toward a task bay; links depict local information sharing, while the shared capacity gauge shows illustrative resource usage.'],
 ['Publication','IEEE Conference on Decision and Control (CDC), 2025.']]);
 cp.st.paper={text:'Read CDC paper (arXiv)',url:'https://arxiv.org/abs/2504.02088'};
 plot(cp.g,0,2,-12.9,22,2.9,'SHARED RESOURCE / CAPACITY',['ENERGY','TIME','TEAM CAPACITY'],(i,p)=>.47+((p+i*2)%5)*.08,['#68b3bf','#e2b768','#75b58c']);
 const cg=cp.g;floor(cg,0,0,30,19,'#d1d8d5');
 const tasks=[];for(let i=0;i<5;i++){let x=-12+i*6;stripe(cg,x,-5,4.7,5,'#a4c0c0');plate(cg,'TASK '+(i+1),x,-7.8,4.5);b(cg,x,.62,-5,1.6,.85,1.45,'#c2a16d');tasks.push(robot(cg,x,3,'#357c99',1.3))}
 const links=tasks.slice(1).map(()=>line(cg,0,0,1,0,'#5eacb9',.55));animated.push(t=>{tasks.forEach((r,i)=>{r.position.z=2+3.8*Math.sin(t*.28+i*.67);r.rotation.y=(Math.cos(t*.28+i*.67)>0?0:Math.PI)});links.forEach((m,i)=>{let p=tasks[i].position,q=tasks[i+1].position,dx=q.x-p.x,dz=q.z-p.z;m.position.set((p.x+q.x)/2,.58,(p.z+q.z)/2);m.scale.x=Math.hypot(dx,dz);m.rotation.y=-Math.atan2(dz,dx)})});
 for(let i=0;i<2;i++)kiosk(cg,-10+i*10,8.5,1.6);
 // 04: preference uncertainty experiment, five agents, two workers.
 const pf=shell('preference','Human Preference Uncertainty',157,48,33,27,'#776b9c','HUMAN PREFERENCE UNCERTAINTY','04  ·  IEEE L-CSS 2025','Human–autonomy teaming with uncertain preferences: a separate experiment floor with five autonomous agents, two humans and comparison of three working modes.',[
 ['Human-subject experiments','Eight participants performed 40 trials each (320 total). The study considered energy, safety, intelligence, reliability and pace.'],
 ['Model and optimization','Decision field theory and maximum likelihood estimation; preference uncertainty is incorporated into distributed resource allocation using a polyhedral inner approximation and decentralized saddle-point approach.'],
 ['Results','Peak individual prediction accuracy among the eight participants was 79.3%. The running campus bars are illustrative, not actual participant data.']]);
 pf.st.paper={text:'Read IEEE L-CSS paper (PDF)',url:'https://mason.gmu.edu/~xwang64/papers/DRA_HAT.pdf'};
 plot(pf.g,0,2,-12.5,24,3,'PREFERENCE / FIVE ATTRIBUTES',['ENERGY','SAFETY','INTELLIGENCE','RELIABILITY','PACE'],(i,p)=>.24+((i*2+p)%8)*.085,['#b898d6','#79b6cc','#e2b46c']);
 const hg=pf.g;floor(hg,0,0,29,18,'#d9d8d2');for(let i=0;i<3;i++){let x=-9+i*9;stripe(hg,x,-5,7,5,['#c4d5cc','#c3c6da','#dfc8a7'][i]);plate(hg,'MODE '+(i+1),x,-7.9,6);desk(hg,x,-5);chair(hg,x,-3.7)}
 for(let i=0;i<5;i++){let x=-11+i*5.5,r=robot(hg,x,2,'#687da4',1.25);animated.push(t=>{r.position.z=2+2.9*Math.sin(t*.36+i);r.rotation.y=Math.cos(t*.36+i)>0?0:Math.PI})}
 kiosk(hg,-8,6.5,1.7);let human=npc(hg,7,6.5,[[7,6.5],[8,5.5],[6,5.5],[7,6.5]],true);human.scale.setScalar(1.7);human.traverse(o=>{if(o.isMesh&&o.material?.color?.getHexString()==='307d82')o.material=o.material.clone(),o.material.color.set('#9b734b')});
 // 05: acoustic flocking, wavefronts instead of state communication.
 const fl=shell('flocking','Acoustic Doppler Flocking',205,92,32,28,'#4f9788','ACOUSTIC DOPPLER FLOCKING','05  ·  SIGNAL-BASED COLLECTIVE MOTION','An acoustic-based flocking experiment. Mobile robots respond to Doppler-based cues rather than explicitly exchanging state information; the expanding rings illustrate acoustic signals.',[
 ['Concept','Acoustic sensing for decentralized collective motion, alignment and separation.'],
 ['Demonstration','Six robots follow a curved formation, while periodic wavefronts expand around them. This is explanatory animation, not a numeric simulation of acoustic propagation.']]);
 const fg=fl.g;plot(fg,0,2,-12.9,22,2.8,'DOPPLER / RELATIVE MOTION',['ALIGNMENT','SEPARATION','COHESION'],(i,p)=>.4+((i+p)%6)*.08,['#77c5b7','#d9bc7c','#90b4db']);
 floor(fg,0,0,28,19,'#68817f');for(let x=-12;x<=12;x+=4)stripe(fg,x,0,.06,18,'#9aada8');for(let z=-8;z<=8;z+=4)stripe(fg,0,z,28,.06,'#9aada8');
 for(let i=0;i<6;i++){let r=robot(fg,0,0,'#417f82',1.25),wave=ring(fg,0,.29,0,1.1,'#afd8c7',.05);animated.push(t=>{let p=t*.17+i*.48;r.position.set(9*Math.sin(p),.24,5*Math.cos(p)+(i%2?1.1:-1.1));r.rotation.y=Math.atan2(9*Math.cos(p),-5*Math.sin(p));wave.position.x=r.position.x;wave.position.z=r.position.z;wave.scale.setScalar(.65+((t*.7+i*.21)%1)*1.8)})}kiosk(fg,-11,10.5,1.6);
 // 06: dynamic convex hull formed by three leaders and contained followers.
 const ct=shell('containment','Distributed Containment',213,58,30,26,'#bc9653','DISTRIBUTED CONTAINMENT','06  ·  UNKNOWN LEADER INPUTS','Distributed containment control for multi-agent systems with unknown leader inputs. Gold agents define a moving convex hull; blue followers move inside it despite an illustrative disturbance.',[
 ['Control design','State-feedback and output-feedback approaches, H∞ performance and linear matrix inequality (LMI) methods.'],
 ['Demonstration','Three leaders form the changing triangle. Followers remain inside the region as it moves; animation illustrates the objective rather than computing actual controller trajectories.']]);
 const tg=ct.g;plot(tg,0,2,-11.9,21,2.8,'CONTAINMENT / ROBUST CONTROL',['STATE FEEDBACK','OUTPUT FEEDBACK','DISTURBANCE'],(i,p)=>i===2?.25+((p+2)%5)*.1:.62+((p+i)%4)*.07,['#71b8ce','#80c3b0','#d6b55e']);
 floor(tg,0,0,26,17,'#d8d9d1');
 const leaders=Array.from({length:3},()=>robot(tg,0,0,'#d9a537',1.5)),followers=Array.from({length:4},()=>robot(tg,0,0,'#4a8bb2',1.2));
 const hull=leaders.map(()=>line(tg,0,0,1,0,'#b38e45',.29));
 animated.push(t=>{let v=t*.15;leaders.forEach((r,i)=>{let ang=i*Math.PI*2/3+v;r.position.set(9*Math.cos(ang),.24,7*Math.sin(ang));r.rotation.y=-ang});hull.forEach((m,i)=>{let p=leaders[i].position,q=leaders[(i+1)%3].position,dx=q.x-p.x,dz=q.z-p.z;m.position.set((p.x+q.x)/2,.3,(p.z+q.z)/2);m.scale.x=Math.hypot(dx,dz);m.rotation.y=-Math.atan2(dz,dx)});followers.forEach((r,i)=>{let ang=i*Math.PI/2+v;r.position.set(2.6*Math.cos(ang)+.25*Math.sin(t*2+i),.24,2.3*Math.sin(ang));r.rotation.y=ang})});kiosk(tg,-10,9.6,1.6);
}
