/* Robotics Odyssey · Skills Workshop exhibits */
window.skillsCampus = (() => {
  const labs = [
    { id:'gazebo', name:'Gazebo', subtitle:'ROS 2 navigation', color:'#567d72', x:-44, z:-17,
      action:'Place obstacle', reset:'Clear obstacle', note:'Move a crate into the aisle and watch the rover take a different route.',
      states:['The direct aisle is clear.','The rover follows a detour around the crate.'] },
    { id:'mujoco', name:'MuJoCo', subtitle:'Contact dynamics', color:'#927250', x:0, z:-17,
      action:'Increase grip', reset:'Reduce grip', note:'Change the contact grip and watch what happens to the block.',
      states:['Low grip: the block slips.','High grip: the gripper holds the block.'] },
    { id:'isaac', name:'Isaac Sim', subtitle:'Synthetic vision', color:'#617e54', x:44, z:-17,
      action:'Show segmentation', reset:'Show camera view', note:'Switch between a camera-style view and semantic masks of the same objects.',
      states:['Camera view of the workcell.','Semantic masks label the objects with distinct colors.'] },
    { id:'carla', name:'CARLA', subtitle:'Driving simulation', color:'#556e8b', x:-44, z:17,
      action:'Add fog', reset:'Clear fog', note:'Change the weather and compare visibility at the crosswalk.',
      states:['Clear weather.','Fog reduces contrast and obscures the far side of the crossing.'] },
    { id:'matlab', name:'MATLAB', subtitle:'Multi-robot formation control', color:'#a26746', x:0, z:17,
      action:'Switch to line', reset:'Switch to triangle', note:'Three robots use neighbor positions to converge to a triangle or a line. The plot tracks RMS error in the two target neighbor offsets.',
      states:['Triangle formation','Line formation'] },
    { id:'learning', name:'PyTorch + LoRA', subtitle:'Model adaptation', color:'#78668d', x:44, z:17,
      action:'Show adapted output', reset:'Show base output', note:'Compare illustrative outputs for “Move the blue box to Zone B.”',
      states:['Base example: natural-language response.','Adapted example: structured action, object and destination.'] },
  ];
  const states = new Map();
  const initialFormation=[[-1.25,.7],[.33,-.75],[1.19,.7]];
  const targetFormations=[
    [[-1.42,.72],[0,-.75],[1.42,.72]],
    [[-1.58,0],[0,0],[1.58,0]],
  ];
  const neighbors=[[1],[0,2],[1]];
  const robotColors=['#437eac','#cb9b48','#936494'];
  const formationStep=.05;
  const formationDuration=6;
  let formation=runFormation(initialFormation,0);

  function runFormation(initial,targetIndex){
    const target=targetFormations[targetIndex], frames=[];
    let positions=initial.map(p=>p.slice());
    for(let i=0;i<=formationDuration/formationStep;i++){
      let squared=0;
      for(const [a,b] of [[0,1],[1,2]])for(const axis of [0,1]){
        squared+=(positions[b][axis]-positions[a][axis]-(target[b][axis]-target[a][axis]))**2;
      }
      frames.push({positions,error:Math.sqrt(squared/2)});
      positions=positions.map((p,a)=>p.map((value,axis)=>{
        const correction=neighbors[a].reduce((sum,b)=>sum+
          (positions[b][axis]-value)-(target[b][axis]-target[a][axis]),0);
        const anchor=a===1?target[a][axis]-value:0;
        return value+formationStep*(1.6*correction+1.4*anchor);
      }));
    }
    return {target,frames,start:performance.now()};
  }

  function formationFrame(){
    const index=Math.min(formation.frames.length-1,Math.floor((performance.now()-formation.start)/(1000*formationStep)));
    return {index,...formation.frames[index]};
  }
  function build({root,group,box,cyl,agv,animated,signText,loadModels,placements}) {
    const mounts=new Map();
    for (const lab of labs) {
      const plot=placements?.get(lab.id);
      const g=group(root,plot?.x??lab.x,0,plot?.z??lab.z), color=lab.color;
      g.rotation.y=plot?.yaw??0;
      g.scale.setScalar(plot?2.16:2.35);
      const fallback=group(g);
      mounts.set(lab.id,{host:g,fallback});
      const enabled=()=>states.get(lab.id)===true;
      box(fallback,0,.14,0,12,.28,9,'#d4d8ce');
      box(g,0,.33,4.3,12,.13,.24,color);
      box(g,0,.36,-4.2,11.8,.20,.24,color);
      if(lab.id==='gazebo'){
        for(const x of [-4.55,4.55]) for(const z of [-2.75,0,2.75]){
          for(const dx of [-.63,.63])for(const dz of [-.88,.88]) box(fallback,x+dx,1.23,z+dz,.12,1.9,.12,'#65716a');
          for(const y of [.52,1.19,1.82])box(fallback,x,y,z,1.37,.10,1.9,'#748279');
          for(const dz of [-.46,.42])box(fallback,x,.83,z+dz,.82,.54,.69,'#a18461');
          box(fallback,x,1.49,z-.3,.82,.50,.65,'#bf9e75');
        }
        const crate=box(g,0,.65,0,1.2,.75,1.2,'#a47b50');
        const rover=agv(g,0,3,color), second=agv(g,-2,-3,'#a09664');
        const markers=Array.from({length:13},()=>cyl(g,0,.31,0,.08,.025,'#4b897a'));
        function route(p,detour){return [detour?2.15*Math.sin(Math.PI*p)**2:0,3.55-7.1*p]}
        animated.push(t=>{
          const detour=enabled(), raw=(t*.18)%2, p=raw<1?raw:2-raw, [x,z]=route(p,detour);
          crate.position.x=detour?0:3.1;
          rover.position.set(x,.28,z);
          rover.rotation.y=Math.atan2(detour?2.15*Math.PI*Math.sin(2*Math.PI*p):0,-7.1)+(raw<1?0:Math.PI);
          second.position.z=2.95*Math.sin(t*.55);
          second.rotation.y=Math.cos(t*.55)>0?0:Math.PI;
          markers.forEach((marker,i)=>{const [mx,mz]=route(i/12,detour);marker.position.x=mx;marker.position.z=mz});
        });
      } else if(lab.id==='mujoco'){
        box(g,0,.61,0,8,.66,5,'#9ca8a0');
        for(const x of [-3,3]) box(g,x,.46,1.6,.26,.48,.26,'#53665c');
        const pedestal=group(g,-1.7,.96,0);
        cyl(pedestal,0,.14,0,.67,.28,color);
        const shoulder=group(pedestal,0,.42,0);
        box(shoulder,.74,0,0,1.55,.34,.40,'#e8eded');
        const elbow=group(shoulder,1.45,0,0);
        cyl(elbow,0,0,0,.28,.35,'#495c56');
        box(elbow,.71,0,0,1.45,.28,.32,'#e8eded');
        const tool=group(elbow,1.37,0,0);
        for(const z of [-.27,.27])box(tool,.05,-.25,z,.18,.52,.14,'#475951');
        const block=box(g,1.15,1.20,0,.42,.42,.42,'#54c83e');
        box(g,1.65,.953,1.15,1.25,.025,1.15,'#7da192');
        const point=block.position.clone();
        animated.push(t=>{
          const p=(t*.18)%1, lift=Math.sin(p*Math.PI)**2;
          pedestal.rotation.y=.85*(1-Math.cos(p*Math.PI*2))/2;
          shoulder.rotation.z=.25+.65*lift;
          elbow.rotation.z=-.38-.9*lift;
          tool.rotation.z=-shoulder.rotation.z-elbow.rotation.z;
          tool.getWorldPosition(point);g.worldToLocal(point);
          block.position.set(point.x,enabled()?point.y-.45:Math.max(1.18,point.y-.45-2.2*lift),point.z);
        });
      } else if(lab.id==='isaac'){
        box(fallback,0,.81,-3.45,10,1,.2,'#849888');
        for(const x of [-3.6,3.6]){
          cyl(fallback,x,1.2,-2,.12,2.2,color);
          box(fallback,x,2.45,-2,1.4,.55,.65,'#eff0c5');
          box(fallback,x,.45,-2,.8,.3,.8,'#586c62');
        }
        box(g,0,.5,0,6.5,.42,4,'#a9b9b3');
        const cube=box(g,-1,.99,.3,1.2,.55,1.2,'#5884a3');
        const cylinder=cyl(g,1,.97,-.3,.55,.5,'#b68a50');
        const mobileBase=agv(g,3.65,1.5,'#ecf0eb');
        animated.push(t=>{mobileBase.position.z=1.38+.72*Math.sin(t*.85);mobileBase.rotation.y=.24*Math.cos(t*.85)});
        const cameraRig=group(g,0,1.2,2.85);
        cyl(cameraRig,0,-.48,0,.13,.95,color);
        box(cameraRig,0,.1,0,1,.57,.60,'#405952');
        const mask=group(g,3.6,1.55,-2.53);
        box(mask,0,0,0,2.6,1.4,.18,'#354a44');
        box(mask,-.53,0,.11,.56,.56,.07,'#16b8c5');
        cyl(mask,.50,0,.11,.31,.30,'#ef7293');
        animated.push(t=>{cube.rotation.y=t*.65;cylinder.position.z=-.3+.48*Math.sin(t);cameraRig.rotation.y=.32*Math.sin(t*.7);mask.visible=enabled()});
      } else if(lab.id==='carla'){
        box(g,0,.31,0,11.4,.12,6.2,'#626e70');
        for(let x=-4.9;x<5;x+=1.4) box(g,x,.38,0,.74,.02,.07,'#e6cf8b');
        for(let z=-2.5;z<3;z+=.69)box(g,1.45,.39,z,1.65,.02,.33,'#ece9dc');
        for(const z of [-3.31,3.31])box(g,0,.42,z,11.5,.19,.39,'#b6b9ae');
        function sedan(z,paint){
          const car=group(g,0,.39,z);
          box(car,0,.23,0,.85,.31,1.67,paint);
          box(car,0,.43,-.07,.67,.24,.85,'#536575');
          box(car,0,.56,-.13,.65,.06,.67,paint);
          for(const x of [-.40,.40])for(const end of [-.50,.50]){
            const wheel=cyl(car,x,.16,end,.16,.12,'#30353b');
            wheel.rotation.z=Math.PI/2;
          }
          for(const x of [-.28,.28])box(car,x,.28,-.84,.19,.088,.045,'#ba423c');
          return car;
        }
        const cars=[sedan(-1.52,'#234a87'),sedan(1.57,'#a7463d')];
        const signal=group(g,2.6,0,-3.55);
        cyl(signal,0,1.1,0,.09,2.2,'#65766f');
        box(signal,0,2.2,0,.45,.83,.25,'#334340');
        const red=cyl(signal,0,2.43,.17,.13,.08,'#e47863'),green=cyl(signal,0,2.00,.17,.13,.08,'#70b681');
        red.rotation.x=green.rotation.x=Math.PI/2;
        animated.push(t=>{
          const phase=(t*.15)%1, travel=phase<.45?phase/.45*.63:phase<.65?.63:.63+(phase-.65)/.35*.37;
          red.visible=phase>=.45&&phase<.65;green.visible=!red.visible;
          cars.forEach((car,i)=>{car.position.x=(11*travel-5.5)*(i?-1:1);car.rotation.y=i?-Math.PI/2:Math.PI/2});
        });
      } else {
        for(const x of [-2.4,2.4]){
          box(fallback,x,.65,0,3.25,.75,2.2,color);
          box(fallback,x,1.7,-.55,2.55,1.14,.22,'#344c47');
          box(fallback,x,1.7,-.41,2.25,.92,.05,lab.id==='matlab'?'#b3c4a5':'#b8acd1');
          box(fallback,x,1.07,.52,1.15,.08,.39,'#4c5e57');
        }
        if(lab.id==='matlab'){
          box(g,0,.29,2.52,10,.06,3.34,'#a7b4a6');
          for(let x=-4;x<=4;x+=2)box(g,x,.327,2.52,.025,.015,3.31,'#dce6dc');
          const rovers=robotColors.map(color=>{
            const rover=agv(g,0,0,color);
            rover.scale.setScalar(.68);
            return rover;
          });
          animated.push(()=>{
            formationFrame().positions.forEach(([x,z],i)=>{
              rovers[i].position.set(x*2.05,.33,2.52+z*1.17);
            });
          });
        }else{
          const traces=Array.from({length:8},(_,i)=>box(fallback,2.4,1.42+i*.08,-.367,1.4-(i%3)*.3,.026,.028,'#695782'));
          animated.push(t=>{traces.forEach((trace,i)=>{trace.visible=i<(Math.floor(t*5)%11)&&(enabled()||i<4)})});
        }
      }
      signText(g,lab.name,0,1.00,4.32,5.2,.8);
    }
    loadModels(mounts);
  }

  function scene(id, active) {
    if(id==='gazebo')return `
      <path d="M42 25v88M278 25v88" stroke="#937b62" stroke-width="18" stroke-dasharray="21 8"/>
      <path d="${active?'M160 110Q250 76 198 48L160 23':'M160 110V23'}" fill="none" stroke="#467f70" stroke-width="4" stroke-dasharray="6 5"/>
      <rect x="${active?147:216}" y="55" width="26" height="24" rx="3" fill="#ad7954"/>
      <rect x="149" y="104" width="22" height="14" rx="4" fill="#456a60"/><circle cx="160" cy="22" r="6" fill="#456a60"/>`;
    if(id==='mujoco')return `
      <path d="M66 112L89 57L157 36L195 55" fill="none" stroke="#657e75" stroke-width="13" stroke-linecap="round"/>
      <path d="M178 57v23m34-23v23" stroke="#465e55" stroke-width="5"/>
      <path d="M40 113H278" stroke="#a5aa95" stroke-width="4"/>
      <rect x="185" y="${active?62:89}" width="20" height="20" rx="2" fill="#c77f4f"/>`;
    if(id==='isaac')return `
      <path d="M55 105L111 48H210L263 105Z" fill="${active?'#4b6558':'#c0c9bb'}"/>
      <rect x="120" y="57" width="36" height="32" rx="${active?0:3}" fill="${active?'#16b8c5':'#7692a2'}"/>
      <ellipse cx="192" cy="75" rx="18" ry="17" fill="${active?'#ef7293':'#bd935f'}"/>`;
    if(id==='carla')return `
      <path d="M61 120L137 31H183L259 120Z" fill="#607071"/>
      <path d="M160 34v84" stroke="#efdd9b" stroke-width="2" stroke-dasharray="7 7"/>
      <path d="M115 77h90" stroke="#f5f1da" stroke-width="9" stroke-dasharray="8 5"/>
      <rect x="177" y="55" width="16" height="10" rx="3" fill="#b97656"/>
      ${active?'<rect x="20" y="17" width="280" height="106" rx="8" fill="#dce3df" opacity=".78"/>':''}`;
    if(id==='matlab'){
      const {index,positions,error}=formationFrame();
      const point=([x,z])=>[81+x*36,68+z*38];
      const history=formation.frames;
      const peak=Math.max(.5,history[0].error);
      const x=i=>178+i*126/(history.length-1);
      const y=err=>111-72*err/peak;
      const line=history.slice(0,index+1).map((frame,i)=>x(i)+','+y(frame.error)).join(' ');
      return `<path d="M12 33h139v79H12z" fill="#d9e4d9"/>
        <text x="12" y="21" font-size="11" fill="#40584e">Robot positions</text>
        <text x="178" y="21" font-size="11" fill="#40584e">Formation error</text>
        <path d="M178 35v76h126M178 73h126" fill="none" stroke="#9aa99e" stroke-dasharray="4 3"/>
        <polyline points="${positions.map(p=>point(p).join(',')).join(' ')}" fill="none" stroke="#698478" stroke-width="1.4"/>
        ${formation.target.map(p=>{const [cx,cy]=point(p);return `<circle cx="${cx}" cy="${cy}" r="8" fill="none" stroke="#5a7065" stroke-dasharray="2 2"/>`}).join('')}
        ${positions.map((p,i)=>{const [cx,cy]=point(p);return `<circle cx="${cx}" cy="${cy}" r="5" fill="${robotColors[i]}" stroke="#fff"/>`}).join('')}
        <polyline points="${line}" fill="none" stroke="#a26746" stroke-width="2.4"/>
        <circle cx="${x(index)}" cy="${y(error)}" r="2.6" fill="#a26746"/>
        <text x="178" y="126" font-size="10" fill="#40584e">0 s</text>
        <text x="289" y="126" font-size="10" fill="#40584e">6 s</text>`;
    }
    return `<rect x="24" y="27" width="272" height="88" rx="9" fill="#334a43"/>
      <text x="39" y="52" fill="#ecf1e8" font-family="monospace" font-size="12">${active?'action: move':'I can move the blue box'}</text>
      <text x="39" y="73" fill="#ecf1e8" font-family="monospace" font-size="12">${active?'object: blue_box':'to Zone B.'}</text>
      ${active?'<text x="39" y="94" fill="#ecf1e8" font-family="monospace" font-size="12">destination: zone_b</text>':''}`;
  }

  function render(container, selected, options={}) {
    const lab=labs.find(item=>item.id===selected);
    if(!lab) return;
    const hideTabs=options.hideTabs===true;
    container.innerHTML=`
      <style>
        .skills-tabs{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin:0 0 14px}
        .skills-tabs button{font-size:13px;padding:8px 5px;min-height:40px}
        .skills-tabs button[aria-pressed="true"]{background:#dce9df;border-color:#779b86}
        .skills-demo{padding:14px;border:1px solid #d5ded2;border-radius:14px;background:#fffdf6}
        .skills-demo h3,.skills-demo p{margin:0 0 9px}
        .skills-demo svg{width:100%;height:auto;background:#e7ede2;border-radius:9px;display:block;margin-bottom:10px}
        .skills-demo [role="status"]{margin:10px 0 0}
      </style>
      ${hideTabs?'':`<div class="skills-tabs" role="group" aria-label="Test stations">${labs.map(item=>`<button data-lab="${item.id}" aria-pressed="${item.id===selected}">${item.name}</button>`).join('')}</div>`}
      <section class="skills-demo">
        <h3>${lab.subtitle}</h3><p>${lab.note}</p>
        <svg viewBox="0 0 320 135" role="img" aria-label="${lab.subtitle} illustration"></svg>
        <button type="button" data-run></button>
        <p role="status"></p>
      </section>`;
    const button=container.querySelector('[data-run]');
    const update=()=>{
      const active=states.get(selected)===true;
      container.querySelector('svg').innerHTML=scene(selected,active);
      container.querySelector('[role="status"]').textContent=lab.states[Number(active)];
      button.textContent=active?lab.reset:lab.action;
    };
    button.onclick=()=>{
      const active=!states.get(selected);
      states.set(selected,active);
      if(selected==='matlab')formation=runFormation(formationFrame().positions,Number(active));
      update();
    };
    for(const tab of container.querySelectorAll('[data-lab]')) tab.onclick=()=>{
      const id=tab.dataset.lab;
      render(container,id);
      container.querySelector('[data-lab="'+id+'"]').focus();
    };
    update();
    if(selected==='matlab'){
      const svg=container.querySelector('svg');
      let previousIndex=-1, previousRun=null;
      const draw=()=>{
        if(!svg.isConnected||!svg.closest('.dialog.open'))return;
        const {index}=formationFrame();
        if(index!==previousIndex||previousRun!==formation){
          svg.innerHTML=scene(selected,states.get(selected)===true);
          previousIndex=index;
          previousRun=formation;
        }
        requestAnimationFrame(draw);
      };
      requestAnimationFrame(draw);
    }
  }
  return { labs,build,render };
})();
