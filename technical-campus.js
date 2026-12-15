(() => {
  'use strict';
  const labs = [
    {id:'gazebo',name:'ROS 2 & Gazebo',color:'#5c9180',radius:22,side:'robotics',kind:'navigation',tech:'ROS 2, Gazebo, MoveIt 2, Nav2, SLAM, URDF, TF2',projects:['ROS 2 autonomous navigation','MoveIt 2 robotic manipulation','SLAM & mapping'],description:'An open test yard for navigation, mapping and planning around obstacles.',evidence:['Autonomous navigation','02-ros2-gazebo/autonomous-navigation','gazebo','Successful Nav2 goal approach']},
    {id:'mujoco',name:'MuJoCo',color:'#aa7c58',radius:19,side:'robotics',kind:'dynamics',tech:'MuJoCo, inverse kinematics, PD control, robot dynamics',projects:['Inverted pendulum control','IK-based robotic manipulation','Quadruped locomotion'],description:'A mechanics bench for comparing contact, stability and robot motion.',evidence:['Franka Panda IK Pick & Place','01-mujoco/franka-panda-ik','mujoco','Successful object placement']},
    {id:'isaac',name:'Isaac Sim & Lab',color:'#72905a',radius:22,side:'robotics',kind:'training',tech:'Isaac Sim, Isaac Lab, PhysX, PPO, sim-to-real',projects:['Parallel reinforcement learning','PPO robotic manipulation','Sim-to-real transfer'],description:'Parallel simulation cells illustrate how a policy can be trained across several environments.',evidence:['Isaac Sim Go2 Policy Rollout','03-isaac-sim-lab/parallel-quadruped-rl','isaac','Recorded Go2 simulation policy rollout']},
    {id:'carla',name:'CARLA',color:'#567a97',radius:23,side:'robotics',kind:'driving',tech:'CARLA, autonomous driving, sensor fusion, path planning',projects:['Autonomous driving perception','Lane following','Vehicle path planning'],description:'A miniature junction shows vehicle motion, signals and a planned trajectory.',evidence:['CARLA Lane Tracking','04-carla/lane-tracking','carla','CARLA lane tracking frame']},
    {id:'matlab',name:'MATLAB & Control',color:'#a16d50',radius:19,side:'robotics',kind:'control',tech:'SciPy, PID, LQR, system dynamics',projects:['PID vs LQR controller comparison'],description:'A controller bench visualizes measured PID and LQR step responses.',evidence:['PID vs LQR Control','05-matlab-control/pid-vs-lqr','matlab','PID and LQR experiment overview']},
    {id:'vision',name:'Computer Vision',color:'#4a8a92',radius:19,side:'robotics',kind:'vision',tech:'OpenCV, YOLO, SAM, RGB-D, point clouds, VLM',projects:['Real-time object detection','6D pose estimation','Vision-guided grasping'],description:'An RGB-D inspection line follows an object with a detection frame and sample depth points.',evidence:['YOLO + ByteTrack','06-computer-vision/yolo-bytetrack','vision','Tracked frame from the YOLO and ByteTrack run']},
    {id:'deep',name:'Deep Learning & RL',color:'#826b9c',radius:19,side:'ai',kind:'deep',tech:'PyTorch, CNN, Transformer, PPO, SAC, DQN',projects:['Neural network from scratch','Transformer implementation','Reinforcement learning'],description:'A network sculpture activates layer by layer beside an illustrative training curve.',evidence:['PPO CartPole','07-deep-learning-rl/ppo-cartpole','deep','Trained PPO policy rollout']},
    {id:'learning',name:'LLM Lab',color:'#886fa4',radius:20,side:'ai',kind:'llm',tech:'Hugging Face, Transformers, PEFT, LoRA, QLoRA, SFT, DPO, GRPO',projects:['GPT pretraining from scratch','Qwen LoRA fine-tuning','LLM alignment & reasoning','Model evaluation'],description:'Token packets travel between training terminals and GPU racks. The existing LoRA comparison remains interactive.',evidence:['Qwen LoRA Fine-tuning','08-llm-lab/qwen-lora','learning','Measured fine-tuning loss']},
    {id:'agents',name:'AI Agents & RAG',color:'#517f79',radius:19,side:'ai',kind:'agents',tech:'LangGraph, LangChain, MCP, function calling, RAG, vector databases',projects:['Advanced RAG system','Multi-agent collaboration','MCP tool integration','Autonomous agent workflow'],description:'A coordinator relays visual packets between retrieval, tool and knowledge nodes. This is a simulated workflow.',evidence:['Engineering Document RAG','09-ai-agents-rag/engineering-document-rag','agents','RAG evaluation results']},
    {id:'vla',name:'Robot Learning & VLA',color:'#c18c54',radius:21,side:'bridge',kind:'vla',tech:'LeRobot, ACT, Diffusion Policy, OpenVLA, vision-language-action, imitation learning',projects:['Robot teleoperation','ACT imitation learning','Diffusion Policy manipulation','Vision-language-action control'],description:'Twin arms illustrate leader–follower teleoperation and a language-to-action handoff.',evidence:['Diffusion Policy PushT','10-robot-learning-vla/pusht-diffusion','vla','PushT policy rollout']},
    {id:'infra',name:'AI Infrastructure',color:'#4c697d',radius:20,side:'ai',kind:'infra',tech:'CUDA, vLLM, TensorRT, Docker, FastAPI, model quantization',projects:['High-throughput LLM serving','Model quantization','GPU inference optimization'],description:'A GPU hall fans incoming requests out from a network switch to inference racks.',evidence:['Qwen Dynamic INT8 Benchmark','11-ai-infrastructure/llm-quantization','infra','Measured tokens per second comparison']},
  ];

  const legacyIds = new Set(['gazebo','mujoco','isaac','carla','matlab','learning']);
  const sceneModes = new Map();
  const sceneControls = {
    vision:{initial:0.50},
    deep:{initial:0,label:v=>`Advance policy pass · layer ${v+1}/4`,status:v=>`PPO policy inference pass: layer ${v+1} of 4.`},
    agents:{initial:0,label:v=>`Advance RAG stage · ${['Retrieve','Rerank','Generate','Validate'][v]}`,status:v=>`Engineering RAG stage: ${['Retrieve evidence','Rerank passages','Generate answer','Validate citations'][v]}.`},
    vla:{initial:0,label:v=>['Advance action · lift','Advance action · place','Restart action · approach'][v],status:v=>['PushT rollout phase: approach.','PushT rollout phase: lift.','PushT rollout phase: place.'][v]},
    infra:{initial:1,label:v=>`Concurrent requests · ${v}`,status:v=>`Interactive load parameter: ${v} concurrent requests. No benchmark result is inferred from this control.`}
  };
  const sceneMode=id=>sceneModes.has(id)?sceneModes.get(id):sceneControls[id]?.initial;
  const expertise = {
    gazebo:'I build ROS 2 and Nav2 navigation workflows for mapping, obstacle avoidance and goal reaching. I inspect the planned route, laser data and final goal error.',
    mujoco:'I implement inverse kinematics and trajectory control for the Franka Panda, then verify physical pick-and-place in MuJoCo. Two target placements finished with 7.3 mm and 4.8 mm landing error.',
    isaac:'I use Isaac Sim and Isaac Lab for GPU-accelerated robot simulation, policy rollouts and structured experiment exports.',
    carla:'I build camera-based lane tracking and vehicle control in CARLA, and analyze lane error and vehicle motion from recorded simulation runs.',
    matlab:'I implement and compare PID and LQR controllers with SciPy. I measure overshoot, settling time, disturbance error and RMS response instead of treating one controller as best on every metric.',
    vision:'I run YOLO object detection with ByteTrack IDs on video, and inspect the real bounding boxes, confidence scores and frame-by-frame tracks.',
    deep:'I train and evaluate PPO on CartPole. Across 20 paired seeds, mean return was 446.95 for PPO and 21.10 for a random policy.',
    learning:'I fine-tune cached Qwen2.5-0.5B-Instruct with PEFT LoRA on a small engineering QA set: 36 training examples, 24 optimization steps and 6 independent tests. Exact matches improved from 4/6 to 6/6.',
    agents:'I build and evaluate engineering-document RAG with retrieval, reranking and answer generation. The current baseline retrieves a relevant top-3 passage in 5/5 tests and matches the expected answer in 3/5; inline citation validation is still in progress.',
    vla:'I train and evaluate a Diffusion Policy for PushT in simulation using public demonstrations, then inspect the predicted action sequence and rollout frames.',
    infra:'I benchmark the same Qwen model in FP32 and dynamic INT8 on CPU with a fixed 16-token generation. Serialized state size was 1,885 vs 861 MiB and generation speed was 11.60 vs 21.15 tokens/s.'
  };

  function place({center, routes, districts, pointIn}) {
    const [cx,cz]=center;
    const spine=routes.flatMap(r=>r.points.map(([x,z])=>[x,z,r.width/2]));
    const candidates=Array.from({length:1800},(_,i)=>{
      const f=(i+.5)/1800,theta=i*2.399963,stretch=Math.sqrt(f);
      return [cx+138*stretch*Math.cos(theta),cz-18+93*stretch*Math.sin(theta)];
    });
    const clearance=([x,z])=>{
      let gap=Infinity;
      for(const [a,b,w] of spine)gap=Math.min(gap,Math.hypot(a-x,b-z)-w);
      return gap;
    };
    const sites=candidates.map(p=>({p,gap:clearance(p)}));
    const plots=new Map();
    const priorities=['carla','gazebo','isaac','vla','learning','infra','mujoco','matlab','vision','deep','agents'];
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
    append('p',expertise[lab.id]||lab.description);
    if(lab.evidence){
      const [title,project,key,caption]=lab.evidence;
      const evidence=append('section','');evidence.className='card project-evidence';
      const projectUrl=`https://github.com/YichenYYao/robotics-ai-project-showcase/tree/main/${project}`;
      const heading=append('h3','',evidence),headingLink=append('a',`Demo · ${title}`,heading);headingLink.href=projectUrl;headingLink.target='_blank';headingLink.rel='noopener noreferrer';headingLink.className='project-heading-link';
      const link=append('a','',evidence);link.href=projectUrl;link.target='_blank';link.rel='noopener noreferrer';link.className='evidence-image-link';link.setAttribute('aria-label',`Open ${title} project report and source on GitHub`);
      const image=document.createElement('img');image.src=`./assets/project-evidence/${key}.png`;image.alt=caption;image.loading='lazy';link.append(image);
      append('p',caption,evidence);
      const source=append('a','Open project, results and code ↗',evidence);source.href=projectUrl;source.target='_blank';source.rel='noopener noreferrer';source.className='evidence-project-link';
    }
    if(legacy){
      const demo=append('div','');demo.className='skills-demo-host';
      legacy.render(demo,lab.id,{hideTabs:true});
    } else if(sceneControls[lab.id]){
      const control=sceneControls[lab.id],status=append('p','',panel);status.setAttribute('role','status');
      const button=lab.id==='vision'?null:append('button','',panel);
      if(button)button.className='scene-action';
      const update=()=>{const value=sceneMode(lab.id);if(button)button.textContent=control.label(value);status.textContent=control.status?control.status(value):`Recorded frame 220 · Track 34 · confidence 0.813 · ${value<=0.813?'retained':'filtered'} at this threshold.`};
      if(lab.id==='vision'){const label=append('label','',panel);label.textContent=`Confidence threshold · ${sceneMode('vision').toFixed(2)}`;const slider=append('input','',panel);slider.type='range';slider.min='0.30';slider.max='0.95';slider.step='0.01';slider.value=String(sceneMode('vision'));slider.setAttribute('aria-label','Detection confidence threshold');slider.oninput=()=>{sceneModes.set('vision',Number(slider.value));label.textContent=`Confidence threshold · ${Number(slider.value).toFixed(2)}`;update()};}
      if(button)button.onclick=()=>{const value=sceneMode(lab.id);sceneModes.set(lab.id,lab.id==='vla'?(value+1)%3:lab.id==='agents'?(value+1)%4:lab.id==='deep'?(value+1)%4:lab.id==='infra'?value%8+1:!value);update()};
      update();
    }
    container.replaceChildren(panel);
  }
  function buildPlot(plot, api) {
    const {group,scene,box,ball,cyl,rod,arm,agv,dog,animated,modelSlot}=api;
    const {lab,x,z,yaw}=plot;
    const g=group(scene,x,0,z);
    g.rotation.y=yaw;
    g.scale.setScalar(1.18);
    // A compact evidence kiosk sits near the edge of each existing plot. It does not
    // change the plot radius, spacing, or procedural exhibit footprints.
    if(modelSlot){const kiosk=group(g,0,0,lab.radius-4.2);modelSlot('labEvidence'+lab.id[0].toUpperCase()+lab.id.slice(1),kiosk)}
    const color=lab.color, dark='#35444b', pale='#e1dbca', light='#89d9bb';
    const legacy=legacyIds.has(lab.id);
    const watch=fn=>{
      let last=0,elapsed=0;
      animated.push(t=>{if(t-last<.045)return;const dt=last?Math.min(.12,t-last):0;last=t;elapsed+=dt;fn(elapsed)});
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
      return dot;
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
        watch(t=>{target.position.x=5.4*Math.sin(t*.75);cage.position.x=target.position.x;cage.visible=sceneMode('vision')<=0.813});
        break;
      }
      case 'deep': {
        cyl(g,0,.16,0,9,.27,'#d5cfdb');
        const nodes=Array.from({length:4},(_,i)=>Array.from({length:3+i%2},(_,k)=>[i*3.4-5,1+k*1.08,-2]));
        nodes.forEach((layer,i)=>layer.forEach((a,k)=>{
          const n=pulse(...a,color);
          if(i<nodes.length-1)for(const b of nodes[i+1].slice(k%2,k%2+2))rod(g,a,b,.04,'#77778f');
          watch(t=>n.scale.setScalar(1+(Math.floor(sceneMode('deep'))===i?1.6:0)*(.72+.28*Math.max(0,Math.cos(t*2.2)))));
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
        const routes=[];
        [[-6,-3],[5.4,-2.4],[2.4,5.5],[-4,4.7]].forEach(([a,b],i)=>{
          cyl(g,a,.85,b,1.25,1.45,i===2?'#a9a078':color);
          cyl(g,a,1.65,b,1.32,.19,dark);
          routes.push({dot:stream([0,2,0],[a,1.9,b],i%2?'#f1c77e':light),tool:i%2===1});
        });
        watch(()=>routes.forEach((route,i)=>{route.dot.visible=i===sceneMode('agents');route.dot.scale.setScalar(i===sceneMode('agents')?1.8:1)}));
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
          watch(t=>{const phase=sceneMode('vla'),cycle=t+a*.02;turn.rotation.y=[.35*Math.sin(cycle),.45,-.45][phase];cube.position.set([2.3*Math.sin(.35*Math.sin(cycle)),.4,1.25][phase],phase===1?2.25:phase===2?1.4:1.4+.6*Math.max(0,Math.sin(t*2)),phase===2?.75:2.3*Math.cos(turn.rotation.y))});
        }
        stream([-5,1.7,-3],[5,1.7,-3]);
        trace(0,-4,4,light);break;
      }
      case 'infra': {
        openPad(20,13);
        const leds=[...rack(-5,-3),...rack(0,-3),...rack(5,-3),...rack(-2,3),...rack(3,3)];
        box(g,-7,1.15,3,2.5,1.7,2,color);
        for(const x of [-5,0,5])stream([-7,2.2,3],[x,2.8,-1]);
        watch(t=>leds.forEach((led,i)=>led.visible=(Math.floor(t*(2+sceneMode('infra'))+i*2)%9)<Math.min(8,sceneMode('infra'))));
        break;
      }
    }
    // The open plots share landscaping. Small instruments do not need individual shadows.
    g.traverse(o=>{if(o.isMesh)o.castShadow=false});
    return g;
  }

  window.technicalCampus={labs,place,render,buildPlot,legacyIds};
})();
