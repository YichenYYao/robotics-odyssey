(() => {
  'use strict';
  const labs = [
    {id:'gazebo',name:'ROS 2 & Gazebo',color:'#5c9180',radius:19,side:'robotics',kind:'navigation',tech:'ROS 2, Gazebo, MoveIt 2, Nav2, SLAM, URDF, TF2',projects:['ROS 2 autonomous navigation','MoveIt 2 robotic manipulation','SLAM & mapping'],description:'An open test yard for navigation, mapping and planning around obstacles.'},
    {id:'mujoco',name:'MuJoCo',color:'#aa7c58',radius:16,side:'robotics',kind:'dynamics',tech:'MuJoCo, inverse kinematics, PD control, robot dynamics',projects:['Inverted pendulum control','IK-based robotic manipulation','Quadruped locomotion'],description:'A mechanics bench for comparing contact, stability and robot motion.'},
    {id:'isaac',name:'Isaac Sim & Lab',color:'#72905a',radius:19,side:'robotics',kind:'training',tech:'Isaac Sim, Isaac Lab, PhysX, PPO, sim-to-real',projects:['Parallel reinforcement learning','PPO robotic manipulation','Sim-to-real transfer'],description:'Parallel simulation cells illustrate how a policy can be trained across several environments.'},
    {id:'carla',name:'CARLA',color:'#567a97',radius:20,side:'robotics',kind:'driving',tech:'CARLA, autonomous driving, sensor fusion, path planning',projects:['Autonomous driving perception','Lane following','Vehicle path planning'],description:'A miniature junction shows vehicle motion, signals and a planned trajectory.'},
    {id:'matlab',name:'MATLAB & Control',color:'#a16d50',radius:16,side:'robotics',kind:'control',tech:'MATLAB, Simulink, PID, LQR, MPC, system dynamics',projects:['PID controller design','Model predictive control','Robot dynamics modeling'],description:'A controls bench pairs an existing formation demonstration with a stylized transient response.'},
    {id:'vision',name:'Computer Vision',color:'#4a8a92',radius:16,side:'robotics',kind:'vision',tech:'OpenCV, YOLO, SAM, RGB-D, point clouds, VLM',projects:['Real-time object detection','6D pose estimation','Vision-guided grasping'],description:'An RGB-D inspection line follows an object with a detection frame and sample depth points.'},
    {id:'deep',name:'Deep Learning & RL',color:'#826b9c',radius:16,side:'ai',kind:'deep',tech:'PyTorch, CNN, Transformer, PPO, SAC, DQN',projects:['Neural network from scratch','Transformer implementation','Reinforcement learning'],description:'A network sculpture activates layer by layer beside an illustrative training curve.'},
    {id:'learning',name:'LLM Lab',color:'#886fa4',radius:17,side:'ai',kind:'llm',tech:'Hugging Face, Transformers, PEFT, LoRA, QLoRA, SFT, DPO, GRPO',projects:['GPT pretraining from scratch','Qwen LoRA fine-tuning','LLM alignment & reasoning','Model evaluation'],description:'Token packets travel between training terminals and GPU racks. The existing LoRA comparison remains interactive.'},
    {id:'agents',name:'AI Agents & RAG',color:'#517f79',radius:16,side:'ai',kind:'agents',tech:'LangGraph, LangChain, MCP, function calling, RAG, vector databases',projects:['Advanced RAG system','Multi-agent collaboration','MCP tool integration','Autonomous agent workflow'],description:'A coordinator relays visual packets between retrieval, tool and knowledge nodes. This is a simulated workflow.'},
    {id:'vla',name:'Robot Learning & VLA',color:'#c18c54',radius:18,side:'bridge',kind:'vla',tech:'LeRobot, ACT, Diffusion Policy, OpenVLA, vision-language-action, imitation learning',projects:['Robot teleoperation','ACT imitation learning','Diffusion Policy manipulation','Vision-language-action control'],description:'Twin arms illustrate leader–follower teleoperation and a language-to-action handoff.'},
    {id:'infra',name:'AI Infrastructure',color:'#4c697d',radius:17,side:'ai',kind:'infra',tech:'CUDA, vLLM, TensorRT, Docker, FastAPI, model quantization',projects:['High-throughput LLM serving','Model quantization','GPU inference optimization'],description:'A GPU hall fans incoming requests out from a network switch to inference racks.'},
    {id:'skills',name:'Skills Workshop',color:'#788663',radius:16,side:'bridge',kind:'workshop',tech:'Control theory, distributed optimization, Bayesian inference, multi-agent systems, SLAM, Python, C++, ROS 2',projects:[],description:'Browse and operate the original Skills Workshop demonstrations.'}
  ];

  const legacyIds = new Set(['gazebo','mujoco','isaac','carla','matlab','learning']);
  const paused = new Set();

  function place({center, routes, districts, pointIn}) {
    const [cx,cz]=center;
    const spine=routes.flatMap(r=>r.points.map(([x,z])=>[x,z,r.width/2]));
    const candidates=Array.from({length:1800},(_,i)=>{
      const f=(i+.5)/1800,theta=i*2.399963,stretch=Math.sqrt(f);
      return [cx+127*stretch*Math.cos(theta),cz-16+87*stretch*Math.sin(theta)];
    });
    const clearance=([x,z])=>{
      let gap=Infinity;
      for(const [a,b,w] of spine)gap=Math.min(gap,Math.hypot(a-x,b-z)-w);
      return gap;
    };
    const sites=candidates.map(p=>({p,gap:clearance(p)}));
    const plots=new Map();
    const priorities=['carla','gazebo','isaac','vla','skills','learning','infra','mujoco','matlab','vision','deep','agents'];
    for(const id of priorities){
      const lab=labs.find(l=>l.id===id);
      const preferredX=cx+(lab.side==='robotics'?-39:lab.side==='ai'?38:4);
      let best=null,score=Infinity;
      for(const {p,gap} of sites){
        const [x,z]=p,r=lab.radius;
        if(gap<r+3||z+r>-151||Array.from({length:12},(_,k)=>k*Math.PI/6).some(a=>districts.some(d=>pointIn(x+Math.cos(a)*(r+7),z+Math.sin(a)*(r+7),d.poly))))continue;
        if([...plots.values()].some(v=>Math.hypot(v.x-x,v.z-z)<v.lab.radius+r+4))continue;
        const spread=Math.min(...[...plots.values()].map(v=>Math.hypot(v.x-x,v.z-z)));
        const cost=.47*Math.abs(x-preferredX)+.27*Math.abs(z-cz)+.30*Math.abs(gap-r-13)+(Number.isFinite(spread)?Math.abs(spread-r-24)*.23:0)+(id==='carla'?.32*(z-cz):0);
        if(cost<score){best=p;score=cost}
      }
      if(!best)throw Error('No available experiment plot for '+id);
      const [x,z]=best;
      const near=spine.reduce((a,b)=>Math.hypot(x-a[0],z-a[1])<Math.hypot(x-b[0],z-b[1])?a:b);
      const yaw=Math.atan2(near[0]-x,near[1]-z);
      plots.set(id,{lab,x,z,yaw,entry:[x+Math.sin(yaw)*(lab.radius+2),z+Math.cos(yaw)*(lab.radius+2)]});
    }
    return plots;
  }

  function render(container,lab,legacy){
    const panel=document.createElement('div');
    const append=(tag,content,parent=panel)=>{
      const el=document.createElement(tag);
      el.textContent=content;
      parent.append(el);
      return el;
    };
    append('p',lab.description);
    const stack=append('section','');stack.className='card';
    append('h3','Technology stack',stack);append('p',lab.tech,stack);
    const projects=append('section','');projects.className='card';
    append('h3','Project ideas',projects);
    const list=append('ul','',projects);
    for(const project of lab.projects)append('li',project+' · To be documented',list);
    if(!lab.projects.length)append('li','Existing workshop demonstrations · Available',list);
    const resources=append('section','');resources.className='card';
    append('h3','Project resources',resources);
    append('p','GitHub · Pending a verified project link',resources);
    append('p','Technical documentation · To be added',resources);
    append('p',legacy?'Live demo · Existing browser demonstration below':'Live demo · Interactive 3D illustration on this page',resources);
    if(!legacy){
      const toggle=append('button','',resources);
      const status=append('p','',resources);status.setAttribute('role','status');
      const update=()=>{const stopped=paused.has(lab.id);toggle.textContent=stopped?'Resume scene':'Pause scene';status.textContent=stopped?'Scene paused.':'Scene running. Illustrative animation.';};
      toggle.onclick=()=>{if(paused.has(lab.id))paused.delete(lab.id);else paused.add(lab.id);update()};
      update();
    } else {
      const demo=append('div','');
      legacy.render(demo,lab.id==='skills'?'gazebo':lab.id);
    }
    container.replaceChildren(panel);
  }
  function buildPlot(plot, api) {
    const {group,scene,box,ball,cyl,rod,arm,agv,dog,animated}=api;
    const {lab,x,z,yaw}=plot;
    const g=group(scene,x,0,z);
    g.rotation.y=yaw;
    const color=lab.color, dark='#35444b', pale='#e1dbca', light='#89d9bb';
    const legacy=legacyIds.has(lab.id);
    const watch=fn=>{
      let last=0,elapsed=0;
      animated.push(t=>{if(t-last<.045)return;const dt=last?Math.min(.12,t-last):0;last=t;if(!paused.has(lab.id)){elapsed+=dt;fn(elapsed)}});
    };
    const machine=(a,b,w=5,d=3)=>{box(g,a,.44,b,w,.78,d,pale);box(g,a,1.02,b-d*.28,w*.78,.36,.48,dark)};
    const pulse=(a,b,c,paint=light)=>ball(g,a,b,c,.24,.24,.24,paint);
    const rack=(x,z)=>{
      box(g,x,2.7,z,2.8,5.1,2.65,dark);
      return Array.from({length:5},(_,i)=>{box(g,x,.9+i*.86,z+1.36,2.45,.48,.13,'#596a73');return pulse(x+.8,.9+i*.86,z+1.49)});
    };
    const trace=(x,z,w,paint)=>{
      box(g,x,2.75,z,w,3.2,.35,dark);
      const bars=Array.from({length:10},(_,i)=>box(g,x+(i-4.5)*w*.085,2.6,z+.195,w*.043,1,.12,paint));
      watch(t=>bars.forEach((bar,i)=>{bar.scale.y=.26+.85*Math.abs(Math.sin(i*.6-t)*Math.exp(-i*.13));bar.position.y=1.65+bar.scale.y*.5}));
    };
    const stream=(a,b,paint=light)=>{
      rod(g,a,b,.09,'#758f89');
      const dot=pulse(...a,paint);
      watch(t=>{const f=(t*.55)%1;dot.position.set(...a.map((n,i)=>n+(b[i]-n)*f))});
    };
    const openPad=(w,d)=>box(g,0,.14,0,w,.26,d,pale);
    switch(lab.kind){
      case 'navigation': {
        const a=arm(g,12,-3);a.scale.setScalar(1.7);
        const mast=group(g,-12,1.6,2);
        cyl(g,-12,.68,2,.17,1.35,dark);
        rod(mast,[0,0,0],[3.3,0,0],.065,'#63cbb5');
        watch(t=>mast.rotation.y=t*2.2);
        break;
      }
      case 'dynamics': {
        const pin=group(g,9,1.2,-4);
        box(g,9,.57,-4,3,1.1,3,pale);
        rod(pin,[0,0,0],[0,3.8,0],.13,color);
        pulse(9,1.1,-2.4);
        const quad=dog(g,-9,-4);
        watch(t=>{pin.rotation.z=.65*Math.sin(t*2);quad.position.z=-4+1.4*Math.sin(t)});
        break;
      }
      case 'training':
        for(const x of [-10,0,10]){
          box(g,x,.1,-8,6,.14,3.3,'#a4b39b');
          const a=arm(g,x,-8);a.scale.setScalar(.75);
        }
        trace(0,-10,5,light);break;
      case 'driving':
        for(let i=0;i<6;i++)box(g,-11+i*4,.15,7,1.7,.03,.24,'#ddaf65');
        break;
      case 'control':
        machine(9,-3);cyl(g,9,1.5,-3,.7,1.5,color);
        trace(-9,-4,5,'#9acb8a');break;
      case 'vision': {
        openPad(18,10);
        box(g,0,.68,0,14,.55,3,dark);
        const target=box(g,0,1.35,0,1.5,.7,1.5,'#ce8953');
        const cage=group(g);
        for(const i of [-1,1])for(const k of [-1,1])rod(cage,[i,1,k],[i,2,k],.06,light);
        for(const i of [-1,1]){rod(cage,[-1,2,i],[1,2,i],.05,light);rod(cage,[i,2,-1],[i,2,1],.05,light)}
        rod(g,[2,.2,-3],[2,5,-3],.14,dark);
        box(g,2,5,-2.4,1.4,.8,1.5,color);
        for(let i=0;i<14;i++)pulse(4+(i%4)*.29,1.5+(i%3)*.18,-2+Math.floor(i/4)*.34);
        const a=arm(g,7,-4);a.scale.setScalar(1.4);
        watch(t=>{target.position.x=5.4*Math.sin(t*.75);cage.position.x=target.position.x});
        break;
      }
      case 'deep': {
        cyl(g,0,.16,0,9,.27,'#d5cfdb');
        const nodes=Array.from({length:4},(_,i)=>Array.from({length:3+i%2},(_,k)=>[i*3.4-5,1+k*1.08,-2]));
        nodes.forEach((layer,i)=>layer.forEach((a,k)=>{
          const n=pulse(...a,color);
          if(i<nodes.length-1)for(const b of nodes[i+1].slice(k%2,k%2+2))rod(g,a,b,.04,'#77778f');
          watch(t=>n.scale.setScalar(1+1.7*Math.max(0,Math.cos(t*2.2-i))));
        }));
        trace(1,4,6,light);
        break;
      }
      case 'llm':
        rack(-10,-3);rack(10,-3);
        stream([-8,2.5,-4],[8,2.5,-4]);
        trace(0,-7,6,'#c1a0e2');break;
      case 'agents': {
        cyl(g,0,.18,0,9.4,.29,'#c7d9cb');
        cyl(g,0,1,0,1.25,1.8,color);
        [[-6,-3],[5.4,-2.4],[2.4,5.5],[-4,4.7]].forEach(([a,b],i)=>{
          cyl(g,a,.85,b,1.25,1.45,i===2?'#a9a078':color);
          cyl(g,a,1.65,b,1.32,.19,dark);
          stream([0,2,0],[a,1.9,b],i%2?'#f1c77e':light);
        });
        break;
      }
      case 'vla': {
        openPad(23,12);
        machine(-6,0,8,5);machine(6,0,8,5);
        for(const a of [-6,6]){
          const pair=group(g,a,.82,0),turn=group(pair,0,0,0);
          cyl(pair,0,.25,0,.85,.46,color);
          rod(turn,[0,.5,0],[0,2.8,0],.22,color);
          rod(turn,[0,2.8,0],[0,2,2.3],.18,color);
          const cube=box(pair,0,1.4,2.4,.65,.65,.65,'#6db7bb');
          watch(t=>{turn.rotation.y=.7*Math.sin(t+a*.02);cube.position.set(2.3*Math.sin(turn.rotation.y),1.4+.6*Math.max(0,Math.sin(t*2)),2.3*Math.cos(turn.rotation.y))});
        }
        stream([-5,1.7,-3],[5,1.7,-3]);
        trace(0,-4,4,light);break;
      }
      case 'infra': {
        openPad(20,13);
        const leds=[...rack(-5,-3),...rack(0,-3),...rack(5,-3),...rack(-2,3),...rack(3,3)];
        box(g,-7,1.15,3,2.5,1.7,2,color);
        for(const x of [-5,0,5])stream([-7,2.2,3],[x,2.8,-1]);
        watch(t=>leds.forEach((led,i)=>led.visible=(Math.floor(t*6+i*2)%7)<5));
        break;
      }
      case 'workshop': {
        openPad(20,13);
        machine(-5,-2,6,4);machine(5,-2,6,4);
        const a=arm(g,-5,0);a.scale.setScalar(1.25);
        const rover=agv(g,2,3,color);rover.scale.setScalar(1.4);
        watch(t=>{rover.position.x=3.5*Math.sin(t*.65);rover.rotation.y=Math.cos(t*.65)>0?Math.PI/2:-Math.PI/2});
        break;
      }
    }
    // The open plots share landscaping. Small instruments do not need individual shadows.
    g.traverse(o=>{if(o.isMesh)o.castShadow=false});
    return g;
  }

  window.technicalCampus={labs,place,render,buildPlot,legacyIds};
})();