/* Robotics Odyssey · Skills Workshop exhibits */
window.skillsCampus = (() => {
  const labs = [
    { id:'gazebo', name:'Gazebo', subtitle:'ROS 2 navigation', color:'#567d72', x:-16, z:-8,
      action:'Place obstacle', reset:'Clear obstacle', note:'Move a crate into the aisle and watch the rover take a different route.',
      states:['The direct aisle is clear.','The rover follows a detour around the crate.'] },
    { id:'mujoco', name:'MuJoCo', subtitle:'Contact dynamics', color:'#927250', x:0, z:-8,
      action:'Increase grip', reset:'Reduce grip', note:'Change the contact grip and watch what happens to the block.',
      states:['Low grip: the block slips.','High grip: the gripper holds the block.'] },
    { id:'isaac', name:'Isaac Sim', subtitle:'Synthetic vision', color:'#617e54', x:16, z:-8,
      action:'Show segmentation', reset:'Show camera view', note:'Switch between a camera-style view and semantic masks of the same objects.',
      states:['Camera view of the workcell.','Semantic masks label the objects with distinct colors.'] },
    { id:'carla', name:'CARLA', subtitle:'Driving simulation', color:'#556e8b', x:-16, z:5,
      action:'Add fog', reset:'Clear fog', note:'Change the weather and compare visibility at the crosswalk.',
      states:['Clear weather.','Fog reduces contrast and obscures the far side of the crossing.'] },
    { id:'matlab', name:'MATLAB', subtitle:'Control tuning', color:'#a26746', x:0, z:5,
      action:'Increase damping', reset:'Reduce damping', note:'Compare two normalized step responses to the same setpoint.',
      states:['Lower damping: larger overshoot and more oscillation.','Higher damping: smaller overshoot and faster settling.'] },
    { id:'learning', name:'PyTorch + LoRA', subtitle:'Model adaptation', color:'#78668d', x:16, z:5,
      action:'Show adapted output', reset:'Show base output', note:'Compare illustrative outputs for “Move the blue box to Zone B.”',
      states:['Base example: natural-language response.','Adapted example: structured action, object and destination.'] },
  ];
  const states = new Map();
  function build({root,T,group,box,cyl,agv,animated}) {
    for (const lab of labs) {
      const g=group(root,lab.x,0,lab.z), color=lab.color;
      const enabled=()=>states.get(lab.id)===true;
      box(g,0,.14,0,12,.28,9,'#d4d8ce');
      box(g,0,.33,4.3,12,.13,.24,color);
      if(lab.id==='gazebo'){
        for(const x of [-4.5,4.5]) for(const z of [-2.6,0,2.6]) box(g,x,1,z,1.2,1.5,1.8,'#8d765b');
        const crate=box(g,0,.65,0,1.2,.75,1.2,'#a47b50'), rover=agv(g,0,2.5,color);
        animated.push(t=>{const p=(t*.42)%1;crate.position.x=enabled()?0:3.3;rover.position.set(enabled()?2.1*Math.sin(Math.PI*p):0,.28,3-6*p)});
      } else if(lab.id==='mujoco'){
        box(g,0,.57,0,5,.6,4,'#9ca8a0');
        cyl(g,-1.5,1.05,0,.66,.35,color);
        const arm=box(g,-1,1.95,0,.45,2,.5,color);
        arm.rotation.z=-.38;
        box(g,.25,2.8,0,2,.42,.4,color);
        for(const x of [.85,1.45]) box(g,x,2.28,0,.17,.58,.4,'#475951');
        const block=box(g,1.15,1.28,0,.46,.46,.46,'#c38354');
        animated.push(t=>{block.position.y=enabled()?2.05:1.13+.87*Math.max(0,1-((t*.7)%1)*3)});
      } else if(lab.id==='isaac'){
        for(const x of [-3.6,3.6]){
          cyl(g,x,1.2,-2,.12,2.2,color);
          box(g,x,2.45,-2,1.4,.55,.65,'#eff0c5');
        }
        box(g,0,.5,0,5,.42,4,'#a9b9b3');
        box(g,-1,.95,.3,1.2,.55,1.2,'#5884a3');
        cyl(g,1,.94,-.3,.55,.5,'#b68a50');
      } else if(lab.id==='carla'){
        box(g,0,.31,0,10,.12,5,'#626e70');
        for(let x=-3.5;x<=3.5;x+=1) box(g,x,.39,.9,.44,.02,1.5,'#ece9dc');
        const car=agv(g,0,-1.15,color);
        animated.push(t=>{car.position.x=((t*2)%8)-4});
        box(g,4.4,1,-2.6,.13,1.6,.13,'#65766f');
        box(g,4.4,1.9,-2.6,.4,.55,.28,'#b59e55');
      } else {
        for(const x of [-2,2]){
          box(g,x,.65,0,2.8,.75,2.2,color);
          box(g,x,1.7,-.55,2.2,1.05,.22,'#344c47');
          box(g,x,1.7,-.41,1.9,.8,.05,lab.id==='matlab'?'#b3c4a5':'#b8acd1');
        }
        if(lab.id==='matlab') agv(g,3,2.8,color);
      }
    }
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
      const points=Array.from({length:101},(_,i)=>{
        const t=i/13, damping=active?.68:.23, wd=Math.sqrt(1-damping*damping)*2.4;
        const y=1-Math.exp(-damping*2.4*t)*(Math.cos(wd*t)+damping*2.4/wd*Math.sin(wd*t));
        return (35+i*2.55)+','+(111-y*53);
      }).join(' ');
      return `<path d="M34 20v93h258M34 58h258" fill="none" stroke="#a1ad9e" stroke-dasharray="4 3"/>
        <polyline points="${points}" fill="none" stroke="#a26746" stroke-width="3"/>
        <text x="238" y="52" fill="#465e55" font-size="11">Setpoint</text>`;
    }
    return `<rect x="24" y="27" width="272" height="88" rx="9" fill="#334a43"/>
      <text x="39" y="52" fill="#ecf1e8" font-family="monospace" font-size="12">${active?'action: move':'I can move the blue box'}</text>
      <text x="39" y="73" fill="#ecf1e8" font-family="monospace" font-size="12">${active?'object: blue_box':'to Zone B.'}</text>
      ${active?'<text x="39" y="94" fill="#ecf1e8" font-family="monospace" font-size="12">destination: zone_b</text>':''}`;
  }

  function render(container, selected) {
    const lab=labs.find(item=>item.id===selected);
    if(!lab) return;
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
      <div class="skills-tabs" role="group" aria-label="Test stations">${labs.map(item=>`<button data-lab="${item.id}" aria-pressed="${item.id===selected}">${item.name}</button>`).join('')}</div>
      <section class="skills-demo">
        <h3>${lab.subtitle}</h3><p>${lab.note}</p>
        <svg viewBox="0 0 320 135" role="img" aria-label="${lab.subtitle} illustration"></svg>
        <button type="button" data-run></button>
        <p role="status"></p>
      </section>
      <p><small>Illustrative browser demo.</small></p>`;
    const button=container.querySelector('[data-run]');
    const update=()=>{
      const active=states.get(selected)===true;
      container.querySelector('svg').innerHTML=scene(selected,active);
      container.querySelector('[role="status"]').textContent=lab.states[Number(active)];
      button.textContent=active?lab.reset:lab.action;
    };
    button.onclick=()=>{states.set(selected,!states.get(selected));update()};
    for(const tab of container.querySelectorAll('[data-lab]')) tab.onclick=()=>{
      const id=tab.dataset.lab;
      render(container,id);
      container.querySelector('[data-lab="'+id+'"]').focus();
    };
    update();
  }
  return { labs,build,render };
})();
