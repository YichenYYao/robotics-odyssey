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
 const sim=shell('lab','Multi-Robot Systems & Large Models',115,50,43,34,'#428d78','MULTI-ROBOT SYSTEMS & LARGE MODELS','01  ·  ISAAC SIM / VISION-LANGUAGE REASONING','A multi-robot and large-model simulation research center inspired by my NVIDIA Isaac Sim / Infinigen environments. The 3D campus scenes and monitor visuals are explanatory recreations, not actual simulator footage.',[
 ['Simulation pipeline','Residential interiors, hospital and outdoor disaster environments; heterogeneous Go2, Spot, H1 and Nova Carter robots, with RGB and depth sensor observations.'],
 ['Distributed causal memory','Compare each robot’s local belief against world truth after changes such as a blocked area or moved object. A robot that has not observed an event can retain stale information.'],
 ['Large-model research','Scenario generation, multimodal episode collection, GPU-aware scheduling, and ongoing vision-language model / event-memory experiments. A single researcher operates the simulation control station.'],
 ['Interactive model','The apartment, hospital and outdoor scenes are simplified web 3D interpretations; Isaac Sim software itself is not running in the browser.']]);
 const sg=sim.g;
 // Original schematic visualizations: no uploaded or unpublished imagery is included.
 monitor(sg,-12,5.6,-15.9,13,4.8,'RGB / DEPTH  ·  SENSOR CONCEPT',(c,W,H)=>{c.fillStyle='#7e9998';c.fillRect(24,57,340,H-74);c.fillStyle='#a3ae9e';c.fillRect(40,75,310,(H-82)*.65);c.fillStyle='#c4c7bd';c.fillRect(102,108,110,45);c.fillStyle='#536f89';c.fillRect(108,112,95,24);c.fillStyle='#344a62';c.fillRect(284,75,37,85);let gr=c.createLinearGradient(390,55,730,H-15);gr.addColorStop(0,'#3154a1');gr.addColorStop(.5,'#62d0be');gr.addColorStop(1,'#e6a44a');c.fillStyle=gr;c.fillRect(390,57,348,H-74);c.fillStyle='#688eba';c.fillRect(465,104,112,53);c.fillStyle='#f1ba59';c.fillRect(639,76,37,85);c.fillStyle='#e0eeee';c.font='17px sans-serif';c.fillText('RGB SCHEMATIC',31,H-9);c.fillText('DEPTH SCHEMATIC',396,H-9)});
 let memory=monitor(sg,3,5.6,-15.9,13,4.8,'WORLD TRUTH / ROBOT BELIEFS');let last=-1;
 animated.push(t=>{let phase=Math.floor((t%22)/8);if(phase===last)return;last=phase;memory.paint((c,W,H)=>{let cols=['TRUTH','GO2','SPOT','H1'];c.font='bold 20px sans-serif';cols.forEach((v,i)=>{c.fillStyle='#bcd7d5';c.fillText(v,190+i*139,65)});['ROOM A','ROOM B','ITEM'].forEach((r,j)=>{c.fillStyle='#c7d9da';c.fillText(r,20,106+j*48);cols.forEach((_,i)=>{let blocked=j===0&&phase>0&&i<2,stale=j===0&&phase>0&&i===2;c.fillStyle=blocked?'#a85f56':stale?'#ad8843':'#448477';c.fillRect(189+i*139,81+j*48,128,37);c.fillStyle='#f1f2e8';c.font='17px sans-serif';c.fillText(blocked?'BLOCKED':stale?'STALE':'KNOWN',202+i*139,105+j*48)})});c.fillStyle='#9fb8ba';c.fillText('CONCEPT VIEW / SYNTHETIC STATES',20,H-8)})});
 monitor(sg,15,5.6,-15.9,8,4.8,'VLM / LLM REASONING',(c,W,H)=>{let rows=['MULTI-ROBOT OBSERVATIONS','EVENT MEMORY / EVIDENCE','WORLD STATE REASONING','LANGUAGE RESPONSE'];c.font='bold 24px sans-serif';rows.forEach((label,i)=>{let y=65+i*(H-86)/4;c.fillStyle=['#386376','#456d6a','#526b89','#6a668c'][i];c.fillRect(49,y,W-98,Math.min(52,(H-86)/4-10));c.fillStyle='#e2eeef';c.fillText(label,71,y+31);if(i<3){c.fillStyle='#9acdc3';c.fillText('↓',W/2,y+65)}})});
 // One seated researcher, facing a central multi-screen control console.
 const control=group(sg,0,.22,-11.7);
 b(control,0,1.15,0,7.6,.19,1.65,'#e7e9e5');
 for(let xx of [-3.5,3.5])for(let zz of [-.6,.6])b(control,xx,.57,zz,.15,1.13,.15,steel);
 for(let i=0;i<3;i++){let xx=(i-1)*2.3;b(control,xx,1.43,-.35,.23,.5,.3,dark);b(control,xx,1.95,-.43,2.1,1.22,.16,dark);b(control,xx,1.95,-.335,1.9,1.06,.035,['#447a88','#3c637a','#5b7289'][i]);for(let j=0;j<3;j++)b(control,xx-.4+j*.4,1.91,-.31,.24,.055,.025,'#b7d7d3')}
 b(control,0,1.28,.51,1.35,.07,.4,'#455a65');b(control,1.1,1.29,.48,.24,.08,.3,dark);
 const opChair=chair(sg,0,-10.18);opChair.scale.setScalar(1.55);
 const op=npc(sg,0,-10.24,null,true);op.scale.setScalar(2.7);op.rotation.y=Math.PI-.16;op.position.z=-9.4;control.scale.y=1.5;opChair.scale.setScalar(2.15);opChair.position.z=-9.4;
 const opLegs=op.children.filter(o=>o.isGroup&&Math.abs(o.position.y-.72)<.01),opArms=op.children.filter(o=>o.isGroup&&Math.abs(o.position.y-1.24)<.01);
 opLegs.forEach(o=>o.rotation.x=-1.22);animated.push(t=>opArms.forEach((o,i)=>o.rotation.x=-.92+.10*Math.sin(t*5+i*.8)));
 b(sg,-10.5,.65,-12.2,3,1.05,1.25,'#71838b');b(sg,10.5,.65,-12.2,3,1.05,1.25,'#71838b');
 plate(sg,'SIMULATION CONTROL',0,-8.75,7.7);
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
 plate(sg,'FLOOD / FIRE SCENARIOS',11,14.1,16);

 // 02: an original, stylized humanoid reach–avoid arena.
 const pe=shell('research-pursuit','Game Theory & Reinforcement Learning',127,-2,40,32,'#bd6856','GAME THEORY & REINFORCEMENT LEARNING','02  ·  PURSUIT–EVASION / REACH–AVOID','Two red sword-bearing humanoid attackers and one blue shield-bearing humanoid defender contest access to a protected energy core. The neutral arena outside the blue defensive zone is open to attackers. The shield-bearing defender intercepts them outside the blue zone, protecting the core behind it. This is a stylized explanatory animation, not a computed policy.',[
 ['Hidden types and beliefs','One attacker has the hidden key; the defender reasons about its identity while protecting the objective.'],
 ['Research methods','Bayesian belief updates, Monte Carlo counterfactual regret minimization (MCCFR), neural policy approximation, and information-set tree search (PUCT/UCB).'],
 ['Research data','Training samples are used in the policy approximation workflow.']]);
 const pg=pe.g;plot(pg,-9,2,-14.9,15,2.8,'DEFENDER / BELIEF',['ATTACKER A','ATTACKER B'],(i,p)=>i?1-(.25+p*.075):.25+p*.075,['#d97958','#639bbc']);
 plot(pg,8,2,-14.9,15,2.8,'POLICY / TREE SEARCH',['ACTIONS','VALUE','EXPLORATION'],(i,p)=>.26+((i*3+p)%8)*.085,['#79c7b5','#e5b76a']);
 floor(pg,0,0,36,23,'#566b77');for(let x=-16;x<=16;x+=4)stripe(pg,x,0,.035,23,'#81939d');for(let z=-10;z<=10;z+=4)stripe(pg,0,z,36,.035,'#81939d');
 // Neutral open attack floor; blue defensive zone remains clearly marked.
 stripe(pg,12,0,10,21,'#3b718b');
 // A protected physical objective, not an empty circle. Guard posts leave the approach open;
 // the blue defender's entire patrol stays on the exterior side (x < 8).
 const goalX=13;floor(pg,goalX,0,8,9,'#739aa9',.26);
 for(let z of [-4.5,4.5]){b(pg,goalX,.55,z,8,.6,.25,'#7697a8');for(let x of [9,13,17])b(pg,x,.87,z,.45,1.45,.45,'#d6c395')}
 b(pg,17,.55,0,.25,.6,9,'#7697a8');for(let z of [-2.7,2.7])b(pg,17,.87,z,.45,1.45,.45,'#d6c395');
 cyl(pg,goalX,.4,0,2,.35,'#293c4c');cyl(pg,goalX,.79,0,1.65,.46,'#96bbc5');cyl(pg,goalX,1.1,0,1.2,.24,'#344a59');cyl(pg,goalX,1.38,0,1.1,.55,'#42596a');
 let core=ball(pg,goalX,2.7,0,.78,1.03,.78,'#efc765',true);for(let k=0;k<3;k++){let r=ring(pg,goalX,1.55+k*.65,0,1.24,'#f2d58c',.10);r.rotation.x=-Math.PI/2}
 for(let i=0;i<4;i++){let v=i*Math.PI/2;rod(pg,[goalX+1.35*Math.cos(v),1.05,1.35*Math.sin(v)],[goalX+.8*Math.cos(v),3.65,.8*Math.sin(v)],.12,'#acbdc5')}
 cyl(pg,goalX,3.65,0,1.15,.22,'#253a4e');plate(pg,'PROTECTED CORE',13,6.1,8.6);
 animated.push(t=>{core.scale.set(.78*(1+.07*Math.sin(t*2)),1.03*(1+.07*Math.sin(t*2)),.78*(1+.07*Math.sin(t*2)))});
 // Articulated armored biped: helmet/visor, torso, shoulders, hands, and knee joints.
 function mech(x,z,color,weapon){
   let r=group(pg,x,.22,z);r.scale.setScalar(2.15);let armor=color,trim='#d3dbe0',joint='#26333f';
   b(r,0,1.48,0,.60,.29,.35,joint);b(r,0,1.92,0,.88,.66,.45,armor);b(r,0,2.01,.25,.53,.32,.11,trim);b(r,0,1.7,.25,.44,.10,.1,joint);
   ball(r,0,2.51,0,.36,.36,.30,armor);b(r,0,2.51,.271,.49,.16,.07,joint);b(r,0,2.51,.314,.36,.055,.025,'#b8eff2');
   const legs=[],arms=[];
   for(let q of [-1,1]){
     const l=group(r,q*.22,1.4,0);ball(l,0,0,0,.17,.17,.17,joint);b(l,0,-.34,0,.29,.55,.30,armor);
     const k=group(l,0,-.65,0);ball(k,0,0,0,.16,.15,.16,joint);b(k,0,-.31,0,.28,.49,.28,armor);b(k,0,-.57,.12,.34,.15,.48,trim);legs.push([l,k]);
     const u=group(r,q*.58,2.13,0);ball(u,0,0,0,.22,.22,.22,armor);rod(u,[0,-.08,0],[0,-.46,0],.13,joint);b(u,0,-.27,0,.27,.30,.29,armor);
     const f=group(u,0,-.48,0);ball(f,0,0,0,.14,.14,.14,joint);b(f,0,-.22,0,.25,.34,.27,armor);ball(f,0,-.44,0,.145,.16,.14,joint);arms.push([u,f]);
   }
   // sword grip and broad stylized double-edged blade, or broad oval defensive shield.
   const hand=group(arms[weapon==='sword'?1:0][1],0,-.43,.08);
   if(weapon==='sword'){
     const sword=group(hand,0,0,.06);sword.rotation.x=Math.PI/2;
     b(sword,0,.03,0,.12,.28,.13,joint);b(sword,0,.21,0,.55,.10,.14,'#ba9a60');b(sword,0,.82,0,.23,1.12,.083,'#e5e9e9');b(sword,0,.82,.049,.052,1.10,.02,'#8fa6b4');let tip=b(sword,0,1.39,0,.163,.163,.083,'#e5e9e9');tip.rotation.z=Math.PI/4;
   }else{const shield=group(hand,0,-.15,.20);shield.rotation.x=Math.PI/2;
     ball(shield,0,0,0,.60,.81,.16,'#b5d1db');ball(shield,0,0,.10,.51,.73,.13,'#367fae');ball(shield,0,0,.22,.23,.23,.10,'#d0dfdf');b(shield,0,0,.18,.07,1.02,.05,'#96bed5');}
   return {r,legs,arms};
 }
 const A=mech(-10,-5,'#c4443d','sword'),B=mech(-10,5,'#d95649','sword'),D=mech(4,0,'#327bb0','shield');
 let key=group(A.r,0,1.49,.24);cyl(key,0,0,.12,.09,.07,'#f2c553');b(key,.14,0,.12,.25,.07,.07,'#f2c553');
 function face(r,x,z){r.rotation.y=Math.atan2(x-r.position.x,z-r.position.z)}
 animated.push(t=>{
   let guardZ=2.8*Math.sin(t*.53);
   D.r.position.set(4.5-.6*Math.sin(t*.65),.22,guardZ);
   [A,B].forEach((m,i)=>{let q=i===0?-1:1,u=(1-Math.cos((t+i*2.8)*.83))/2;let x=-11+11.3*u,z=q*(5.9-2.25*u);m.r.position.set(x,.22,z);face(m.r,D.r.position.x,D.r.position.z);
     let walk=Math.sin(t*5+i),swing=Math.sin(t*3.2+i*1.4);
     m.legs.forEach(([l,k],j)=>{l.rotation.x=walk*.26*(j?1:-1);k.rotation.x=.18+Math.max(0,-walk*(j?1:-1))*.24});
     m.arms[0][0].rotation.x=.14*walk;m.arms[0][1].rotation.x=-.38;
     m.arms[1][0].rotation.x=-.72-(.62*u*swing);m.arms[1][0].rotation.z=-.20-.19*Math.cos(t*3.2+i);m.arms[1][1].rotation.x=-.55-.23*swing;
   });
   let target=A.r.position.distanceTo(D.r.position)<B.r.position.distanceTo(D.r.position)?A.r:B.r;face(D.r,target.position.x,target.position.z);
   D.legs.forEach(([l,k],j)=>{l.rotation.x=Math.sin(t*4)*(j?1:-1)*.14;k.rotation.x=.13});
   D.arms[0][0].rotation.x=-.77-.16*Math.sin(t*2.2);D.arms[0][1].rotation.x=-.7;D.arms[1][0].rotation.x=-.32;D.arms[1][1].rotation.x=-.55;
 });
 plate(pg,'OPEN ARENA',-6,10,12);
 // 03: one combined human–multi-agent exhibit, with both publications independently accessible.
 const ht=shell('coupled','Human–Autonomy Teaming',161,26,40,32,'#776b9c','HUMAN–AUTONOMY TEAMING','03  ·  DISTRIBUTED MULTI-AGENT SYSTEMS','A collaborative manufacturing workshop illustrating how human workers and robotic arms allocate limited shared resources to produce parts. Human preferences and uncertain decisions affect the allocation of materials, energy, and production capacity. The two published projects remain separate research contributions.',[
 ['Coupled constraints · IEEE CDC 2025','Local neighbor communication and human response functions; globally coupled chance constraints are reformulated into local constraints for distributed resource allocation.'],
 ['Human preference uncertainty · IEEE L-CSS 2025','Decision field theory and maximum likelihood estimation; preference uncertainty is incorporated using a polyhedral inner approximation and decentralized saddle-point approach.'],
 ['Human-subject study','Eight participants performed 40 trials each (320 total). The five evaluated attributes were energy, safety, intelligence, reliability and pace. Peak individual prediction accuracy was 79.3%.'],
 ['Manufacturing case study','Two human-operated benches and three autonomous robotic-arm cells manufacture components from one central raw-material pool. Material, energy, and time constraints couple their decisions; the system balances task allocation, safety, pace, and reliability. The workshop and charts are illustrative, not experimental participant data.']]);
 ht.st.papers=[{text:'Read CDC 2025 paper (arXiv)',url:'https://arxiv.org/abs/2504.02088'},{text:'Read IEEE L-CSS 2025 paper (PDF)',url:'https://mason.gmu.edu/~xwang64/papers/DRA_HAT.pdf'}];
 const hg=ht.g;
 plot(hg,-9.3,2,-14.9,16.6,2.8,'PREFERENCE / FIVE ATTRIBUTES',['ENERGY','SAFETY','INTELLIGENCE','RELIABILITY','PACE'],(i,p)=>.24+((i*2+p)%8)*.085,['#b898d6','#79b6cc','#e2b46c']);
 plot(hg,9.3,2,-14.9,16.6,2.8,'SHARED RESOURCE / CAPACITY',['MATERIAL STOCK','ENERGY','TIME CAPACITY'],(i,p)=>.47+((p+i*2)%5)*.08,['#68b3bf','#e2b768','#75b58c']);
 // Original collaborative production floor: humans on the left, arms on the right,
 // with one visibly shared material pool feeding five independent workstations.
 floor(hg,0,0,36,24,'#d5d8d6');
 for(const z of [-5.6,5.6]){stripe(hg,-12.3,z,11,9,'#c4d4c9');for(let x of [-17.5,-7.1])floor(hg,x,z,.12,9,'#d4b76d',.27);}
 for(const z of [-8,0,8]){stripe(hg,12.3,z,11,7,'#c2d0dc');for(let x of [7.1,17.5])floor(hg,x,z,.12,7,'#d4b76d',.27);}
 floor(hg,0,0,6.8,21,'#9aaeb0',.23);
 // Pooled inventory shelving and three replenishable bins. Yellow guards and open aisle.
 const blanks=[];
 for(let i=0;i<3;i++){
   let z=-7.6+i*7.6;
   b(hg,0,.48,z,5.4,.55,4.4,'#546e79');b(hg,0,.83,z,5.15,.16,4.12,'#8fa4ad');
   for(let q of [-1,1]){b(hg,q*2.5,1.13,z,.22,.85,4.18,'#65818c');b(hg,0,1.13,z+q*1.99,4.8,.85,.22,'#65818c')}
   for(let j=0;j<6;j++){let x=-1.55+(j%3)*1.55,zz=z-.83+Math.floor(j/3)*1.65;let part=cyl(hg,x,1.05,zz,.49,.42,'#d3b47a');blanks.push(part)}
 }
 for(let x of [-3.35,3.35])for(let z of [-10,10]){cyl(hg,x,.45,z,.14,.8,'#e5b84a');b(hg,x,.86,z,.32,.14,.32,'#334956')}
 plate(hg,'SHARED RESOURCE POOL',0,11.25,10);
 // Five conveyor branches deliver the same blank stock to the two types of workcells.
 const feeds=[];
 for(let [q,z] of [[-1,-5.6],[-1,5.6],[1,-8],[1,0],[1,8]]){
   let xx=q*5.3;b(hg,xx,.54,z,4.5,.38,1.45,'#3b515e');for(let j=0;j<9;j++){let x=q*(3.4+j*.46);let r=cyl(hg,x,.8,z,.16,1.18,'#b4c6ca');r.rotation.x=Math.PI/2}
   for(let k of [-1,1])b(hg,xx,.91,z+k*.68,4.5,.18,.11,'#687f89');
   let part=cyl(hg,q*3.6,1.03,z,.41,.30,'#d7bc83');feeds.push({part,q,z});
 }
 animated.push(t=>{let p=Math.floor(t/2.5);blanks.forEach((m,i)=>{m.visible=(i+p)%7!==0&&(i+p)%11!==0});feeds.forEach(({part,q,z},i)=>{let u=(t*.18+i*.27)%1;part.position.x=q*(3.3+u*4.1)})});
 // Metal blanks and finished machined parts have recognizably different geometry.
 function gear(parent,x,y,z,r=.55){
   let g=group(parent,x,y,z);cyl(g,0,0,0,r,.22,'#b9c8ce');
   for(let i=0;i<10;i++){let a=i*Math.PI/5,m=b(g,(r+.04)*Math.cos(a),0,(r+.04)*Math.sin(a),.25,.24,.20,'#b9c8ce');m.rotation.y=-a}
   cyl(g,0,.12,0,r*.28,.035,'#526876');return g
 }
 function workbench(x,z,color){
   const g=group(hg,x,0,z);b(g,0,1.46,0,5.7,.22,2.5,'#d6d9d8');
   b(g,0,1.21,0,5.5,.17,2.35,color);for(let u of [-2.5,2.5])for(let v of [-.96,.96])b(g,u,.71,v,.18,1.3,.18,'#536b76');
   b(g,0,.48,0,5.35,.15,2.1,'#77909a');
   b(g,-1.75,1.68,0,1.3,.23,1.34,'#7c949c');b(g,1.72,1.67,.04,1.35,.18,1.4,'#638b80');
   return g
 }
 for(const [i,z] of [-5.6,5.6].entries()){
   let x=-12.25,table=workbench(x,z,'#77988f');table.scale.y=1.55;
   // manual vise, steel blank, hand tool and finished gear in separate tray
   b(table,0,1.65,0,1.22,.20,1.12,'#536d78');for(let q of [-1,1])b(table,q*.52,1.83,0,.18,.34,.88,'#738994');
   let raw=cyl(table,0,1.87,0,.40,.30,'#d6bc86'),finished=gear(table,0,1.87,0,.43);finished.visible=false;
   cyl(table,-1.75,1.96,0,.38,.28,'#d6bc86');gear(table,1.72,1.90,.12,.44);gear(table,1.72,1.90,-.59,.35);
   let tool=b(table,.86,1.77,.68,.82,.13,.17,'#334c58');tool.rotation.y=.23;
   let human=npc(hg,x,z+2.5,null,true,'factory');human.scale.setScalar(3.05);human.rotation.y=Math.PI-.22;
   if(i===1)human.traverse(o=>{if(o.isMesh&&o.material?.color?.getHexString()==='307d82'){o.material=o.material.clone();o.material.color.set('#b58a52')}});
   const arms=human.children.filter(o=>o.isGroup&&Math.abs(o.position.y-1.24)<.01);
   animated.push(t=>{let p=(t*.19+i*.4)%1;arms.forEach((arm,j)=>{arm.rotation.x=-.91-.20*Math.sin(t*4+i+j*.7);arm.rotation.z=.08*Math.sin(t*3+j)});raw.visible=p<.65;finished.visible=p>=.65});
   plate(hg,'HUMAN WORKCELL '+(i+1),x,z+4.1,9);
 }
 // Robotic-arm cells with moving elbow and forearm, tool head, raw blank and finished gear.
 function segment(parent,width,depth,color){return b(parent,0,0,0,width,1,depth,color)}
 function stretch(m,x1,y1,x2,y2,z){m.position.set((x1+x2)/2,(y1+y2)/2,z);m.scale.y=Math.hypot(x2-x1,y2-y1);m.rotation.z=Math.atan2(-(x2-x1),y2-y1)}
 for(const [i,z] of [-8,0,8].entries()){
   let table=workbench(11.4,z,'#758fa3');b(table,0,1.72,0,1.48,.24,1.34,'#566e7b');cyl(table,-1.75,1.96,0,.38,.28,'#d6bc86');gear(table,1.72,1.90,.12,.44);gear(table,1.72,1.90,-.55,.32);
   let fixture=cyl(table,0,1.89,0,.52,.22,'#879eaa'),raw=cyl(table,0,2.12,0,.39,.24,'#d6bc86'),finished=gear(table,0,2.06,0,.42);finished.visible=false;
   let g=group(hg,0,0,z);
   // Bolted base, two articulated links and wrist/tool. High-contrast robot paint.
   b(g,15.8,.4,0,2.7,.38,2.5,'#4b6373');cyl(g,15.8,.77,0,.96,.42,'#adbfc7');cyl(g,15.8,1.19,0,.72,.65,'#c38d42');let shoulder=ball(g,15.8,1.75,0,.57,.57,.57,'#dda14b');
   const upper=segment(g,.78,.78,'#dfa34d'),lower=segment(g,.63,.61,'#e6b368'),elbow=ball(g,0,0,0,.52,.52,.52,'#536b77'),wrist=ball(g,0,0,0,.37,.37,.37,'#516c79');
   const head=group(g,0,0,0);cyl(head,0,-.18,0,.24,.34,'#ced9db');cyl(head,0,-.52,0,.11,.40,'#465e6d');
   for(let q of [-1,1])b(head,q*.25,-.40,0,.12,.38,.22,'#758b94');
   // The tool sweeps over raw stock, processing fixture and finished parts.
   animated.push(t=>{let phase=(t*.16+i*.5)%1,xx=11.4+1.65*Math.cos(phase*2*Math.PI),yy=2.95+.7*Math.sin(phase*2*Math.PI)**2,ex=14.0+.35*Math.sin(t*.8+i),ey=4.45+.25*Math.cos(t*.8+i);
     stretch(upper,15.8,1.75,ex,ey,0);stretch(lower,ex,ey,xx,yy,0);elbow.position.set(ex,ey,0);wrist.position.set(xx,yy,0);head.position.set(xx,yy,0);raw.visible=phase<.62;finished.visible=phase>=.62
   });
   plate(hg,'ROBOTIC WORKCELL '+(i+1),12.1,z+3.1,9);
 }
 // 04: wide underwater cutaway with six distinct autonomous underwater vehicles.
 const fl=shell('flocking','Multi-Robot Systems',209,71,40,44,'#3b819b','MULTI-ROBOT SYSTEMS','04  ·  UNDERWATER ACOUSTIC COORDINATION','An underwater interpretation of decentralized acoustic flocking. Autonomous underwater vehicles use acoustic/Doppler-based cues rather than explicitly sharing their states. Wavefronts illustrate sonar sensing and distributed coordination.',[
 ['Acoustic sensing','Doppler-based relative motion cues for decentralized collective motion, alignment and separation.'],
 ['Underwater demonstration','Six AUVs swim in formation over a cutaway seabed. Expanding sonar wave rings illustrate acoustic signals and distinct sensing ranges, not a numerical simulation of underwater propagation.']]);
 const fg=fl.g;plot(fg,0,2,-20.9,30,2.8,'ACOUSTIC / RELATIVE MOTION',['ALIGNMENT','SEPARATION','COHESION'],(i,p)=>.4+((i+p)%6)*.08,['#77c5b7','#d9bc7c','#90b4db']);
 // Open-top blue test tank avoids an opaque surface covering the vehicles.
 floor(fg,0,-.5,36,35,'#326a80',.21);floor(fg,0,-.5,32,31,'#477e8b',.25);
 for(let i=0;i<8;i++){let z=-14+i*4;floor(fg,0,z,33,.07,'#689cac',.28)}
 for(let x of [-18,18]){b(fg,x,.63,-.5,.55,1.06,35,'#356981');b(fg,x,1.22,-.5,.8,.16,35,'#81bacb')}
 b(fg,0,.63,-18,36,1.06,.55,'#356981');b(fg,0,1.22,-18,36,.16,.8,'#81bacb');b(fg,0,.63,17,36,1.06,.55,'#356981');b(fg,0,1.22,17,36,.16,.8,'#81bacb');
 // Undersea terrain details and rocky outcrops framing the active sonar region.
 for(const [x,z,sc] of [[-15,-13,1.5],[-12,-12,.8],[15,-12,1.3],[14,13,1.1],[-15,12,1.4],[-12,14,.8]]){ball(fg,x,.5,z,sc,.55,sc*.6,'#738a83');for(let i=0;i<3;i++){let vine=rod(fg,[x+i*.35-.35,.36,z+.4],[x+i*.34-.3,.95+.25*i,z+.55],.065,'#6a9e83');ball(fg,x+i*.34-.3,.94+.25*i,z+.55,.13,.26,.13,'#6fa190')}}
 const auvs=[];
 function auv(color){
   const r=group(fg,0,2.1,0); // +z is forward; streamlined hull, sonar nose, fins and rear propulsor.
   ball(r,0,0,0,.72,.66,2.08,color);ball(r,0,0,1.56,.58,.55,.72,'#a1c3ce');ball(r,0,-.14,1.95,.39,.32,.31,'#25485d');
   b(r,0,.57,-.32,.72,.25,.96,'#203c4d');b(r,0,.72,-.30,.55,.09,.55,'#a7d3d7');
   for(let q of [-1,1]){b(r,q*.9,.02,-.67,.78,.13,.72,color);let fin=b(r,q*.53,.03,-1.56,.88,.16,.53,'#bdd4d8');fin.rotation.y=q*.25;ball(r,q*.52,.10,1.1,.13,.11,.12,'#a4f1d8',true)}
   b(r,0,.49,-1.62,.17,.78,.6,color);b(r,0,-.43,-1.62,.15,.59,.57,color);
   const prop=group(r,0,0,-2.02);let collar=cyl(prop,0,0,0,.30,.45,'#203c4d');collar.rotation.x=Math.PI/2;let fan=group(prop,0,0,-.27);b(fan,0,0,0,.84,.11,.12,'#d3d9d5');b(fan,0,0,0,.11,.84,.12,'#d3d9d5');
   return {r,fan};
 }
 for(let i=0;i<6;i++){let u=auv(i%3===0?'#d8ae66':'#9bc4c9'),waves=[ring(fg,0,0,0,1,'#8bd4d2',.045),ring(fg,0,0,0,1,'#bddcd5',.04)];auvs.push(u);animated.push(t=>{
   let theta=t*.17+i*Math.PI/3,rx=10.5,rz=10;
   u.r.position.set(rx*Math.sin(theta),2.0+.6*Math.sin(t*.65+i*1.7),rz*Math.cos(theta));u.r.rotation.y=Math.atan2(rx*Math.cos(theta),-rz*Math.sin(theta));u.r.rotation.x=.05*Math.sin(t*.65+i);u.fan.rotation.z=t*8+i;
   waves.forEach((wave,j)=>{let phase=(t*.52+i*.14+j*.5)%1;wave.position.set(u.r.position.x,u.r.position.y-.45,u.r.position.z);wave.scale.setScalar(.7+3.4*phase);wave.visible=phase<.92});
 })}
 plate(fg,'UNDERWATER SONAR TEST FIELD',0,19,20);
 // A single dry-side research operator, outside the water.
 kiosk(fg,-13,19.8,3.05);
}
