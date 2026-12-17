'use strict';
(() => {
  const scene = document.querySelector('#studio-scene');
  const workspace = document.querySelector('.workspace');
  const byId = (id) => document.getElementById(id);
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const narrowScreen = matchMedia('(max-width: 600px)');
  const CYCLE_MS = 12000;
  const TAU = Math.PI * 2;
  let paused = false;
  let forcedMobile = false;
  let phase = 0;
  let lastTime = null;
  let frameId = null;
  let armAmplitude = 1;
  let isMobile = false;
  let lastPose;
  let arrangeObjects=()=>{};
  let visitor=null,visitorCooldown=0,rabbitResting=false,skipNextVisit=false;
  const rabbitScale=()=>isMobile?.62:.76;
  const nodes = Object.fromEntries(['upper-arm', 'forearm', 'hand', 'brush', 'breathing', 'head', 'eyes', 'lamp-light', 'screen-glow', 'screen-caret', 'steam', 'left-hand'].map(id => [id, byId(id)]));
  const degrees = r => r * 180 / Math.PI;
  const rotate = (angle, x=0, y=0) => `rotate(${angle.toFixed(5)} ${x} ${y})`;
  const ink=byId('ink-space');
  const traces=Array.from({length:8},(_,i)=>byId(`xue-trace-${i}`));
  const traceLengths=traces.map(path=>path.getTotalLength());
  const restShoulder={x:881.3,y:525},restElbow={x:931.25,y:580.5},restTip={x:1071.48,y:601.22};
  const upperLength=Math.hypot(restElbow.x-restShoulder.x,restElbow.y-restShoulder.y);
  const lowerLength=Math.hypot(restTip.x-restElbow.x,restTip.y-restElbow.y);
  const upperRestAngle=Math.atan2(restElbow.y-restShoulder.y,restElbow.x-restShoulder.x);
  const lowerRestAngle=Math.atan2(restTip.y-restElbow.y,restTip.x-restElbow.x);
  let inkToStudio=null;
  const clamp=x=>Math.max(0,Math.min(1,x));
  const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
  const vertices=new Map();
  function sharedVertex(point){
    const key=point.x+','+point.y;
    if(!vertices.has(key))vertices.set(key,{point});
    return vertices.get(key);
  }
  let sleevePose;
  const sleeveCells=Array.from(document.querySelectorAll('[data-sleeve-cell]'),node=>({node,points:JSON.parse(node.dataset.sleeveCell).map(sharedVertex)}));
  function moveSleeve(upperAngle,lowerAngle,elbow,breath){
    // During a chase the pen stays on the same stroke.
    if(sleevePose && sleevePose.upper===upperAngle && sleevePose.lower===lowerAngle && sleevePose.breath===breath)return;
    sleevePose={upper:upperAngle,lower:lowerAngle,breath};
    const rotatePoint=(p,c,a)=>({x:c.x+(p.x-c.x)*Math.cos(a)-(p.y-c.y)*Math.sin(a),y:c.y+(p.x-c.x)*Math.sin(a)+(p.y-c.y)*Math.cos(a)});
    const skin=p=>{
      const x=(p.x-700)/.37,y=(p.y-340)/.37;
      const shoulderWeight=smooth((x-390)/155)*smooth((y-435)/140);
      const elbowWeight=smooth((x-585)/125);
      const upper=rotatePoint(p,restShoulder,upperAngle);upper.y+=breath;
      const fore=rotatePoint(p,restElbow,lowerAngle);fore.x+=elbow.x-restElbow.x;fore.y+=elbow.y-restElbow.y;
      const bent={x:upper.x+(fore.x-upper.x)*elbowWeight,y:upper.y+(fore.y-upper.y)*elbowWeight};
      return {x:p.x+(bent.x-p.x)*shoulderWeight,y:p.y+breath+(bent.y-p.y-breath)*shoulderWeight};
    };
    // Adjacent triangles use identical skinned vertices. There is no rotating
    // cut edge at the shoulder or elbow, and the resting left hand is excluded.
    for(const v of vertices.values())v.pos=skin(v.point);
    for(const {node,points} of sleeveCells){
      const p=points.map(v=>v.point),q=points.map(v=>v.pos),ux=p[1].x-p[0].x,uy=p[1].y-p[0].y,vx=p[2].x-p[0].x,vy=p[2].y-p[0].y,det=ux*vy-uy*vx;
      const dx1=q[1].x-q[0].x,dy1=q[1].y-q[0].y,dx2=q[2].x-q[0].x,dy2=q[2].y-q[0].y;
      const a=(dx1*vy-dx2*uy)/det,b=(dy1*vy-dy2*uy)/det,c=(dx2*ux-dx1*vx)/det,d=(dy2*ux-dy1*vx)/det;
      const e=q[0].x-a*p[0].x-c*p[0].y,f=q[0].y-b*p[0].x-d*p[0].y;
      node.setAttribute('transform',`matrix(${a} ${b} ${c} ${d} ${e} ${f})`);
    }
  }
  const lerp=(a,b,t)=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});
  // Sample the eight short strokes once to avoid forcing SVG layout on each frame.
  const strokes=traces.map((path,i)=>Array.from({length:129},(_,j)=>path.getPointAtLength(traceLengths[i]*j/128)));
  function strokePoint(i,p){
    const x=clamp(p)*128,j=Math.min(127,Math.floor(x));
    return lerp(strokes[i][j],strokes[i][j+1],x-j);
  }
  let lastWriting;
  function writingFrame(ms) {
    if(lastWriting && lastWriting.ms===ms && inkToStudio && lastWriting.reduced===reducedMotion.matches && lastWriting.amplitude===armAmplitude)return {...lastWriting.frame};
    if(!inkToStudio)inkToStudio=byId('studio').getCTM().inverse().multiply(ink.getCTM());
    const progress=Array(8).fill(0);let index=0,pen=strokePoint(0,0),writing=false,lift=0,opacity=1;
    if(reducedMotion.matches){progress.fill(1);index=7;pen=strokePoint(7,1);}
    else if(ms>=250&&ms<4650){
      const local=ms-250;index=Math.min(7,Math.floor(local/550));const step=local-index*550;
      for(let i=0;i<index;i++)progress[i]=1;
      progress[index]=clamp(step/460);pen=strokePoint(index,progress[index]);writing=step<=460;
      if(step>460&&index<7){const u=(step-460)/90;pen=lerp(strokePoint(index,1),strokePoint(index+1,0),smooth(u));lift=Math.sin(Math.PI*u)*4*armAmplitude;}
    } else if(ms>=4650&&ms<5100){progress.fill(1);index=7;pen=strokePoint(7,1);lift=2;}
    else if(ms>=5100){
      index=7;pen=lerp(strokePoint(7,1),strokePoint(0,0),smooth((ms-5100)/750));lift=Math.sin(Math.PI*clamp((ms-5100)/750))*8*armAmplitude;
      if(ms<5700){progress.fill(1);opacity=1-smooth((ms-5100)/550);}else opacity=smooth((ms-5700)/200);
    }
    traces.forEach((path,i)=>{path.setAttribute('stroke-dashoffset',(1-progress[i]).toFixed(6));path.setAttribute('opacity',progress[i]>0?'1':'0');});
    ink.setAttribute('opacity',opacity.toFixed(6));
    const target=new DOMPoint(pen.x,pen.y).matrixTransform(inkToStudio);target.y-=lift;
    const frame={index,progress,writing,lift,opacity,target:{x:target.x,y:target.y}};
    lastWriting={ms,reduced:reducedMotion.matches,amplitude:armAmplitude,frame};
    return {...frame};
  }
  const rabbitRoutes=[
    'M1040 888H1200C1320 888 1380 875 1380 820C1380 754 1170 750 900 750H480C435 750 410 750 410 790V850C410 900 470 888 550 888H1040Z',
    'M1040 888H1060C1140 888 1175 870 1175 820C1175 760 1100 750 900 750H655C620 750 605 760 605 790V850C605 880 650 888 730 888H1040Z'
  ].map(d=>{const path=document.createElementNS('http://www.w3.org/2000/svg','path');path.setAttribute('d',d);return {path,length:path.getTotalLength()};});
  function aroundTree(point){
    const tree=byId('floor-plant'),tx=Number(tree.dataset.roomX||(isMobile?687:512)),ty=Number(tree.dataset.roomY||824);let {x,y}=point;
    if(Math.abs(y-ty)<65&&Math.abs(x-tx)<95){const strength=smooth((95-Math.abs(x-tx))/35)*smooth((65-Math.abs(y-ty))/25);x+=(tx-94-x)*strength;}
    const scale=rabbitScale(),rx=42+48*scale+8,ry=12+8*scale+7,dx=x-tx,dy=y-ty,r=Math.hypot(dx/rx,dy/ry);
    if(r<1.05){const safe=Math.max(r,.001);x=tx+(dx||-1)/safe*1.05;y=ty+dy/safe*1.05;
      if(y>888){y=888;x=tx+Math.sign(dx||-1)*rx*Math.sqrt(Math.max(0,1.05**2-((y-ty)/ry)**2));}
    }
    return {x,y};
  }
  function moveRabbit(ms) {
    const route=rabbitRoutes[isMobile?1:0],ground=aroundTree({x:1040,y:888}),lap={x:936,y:669};
    const visiting=!visitor||visitor.stage==='visit';
    let p=ground,face=1,scale=rabbitScale(),onLap=false,running=false,pet=false;
    if(visitor&&visitor.stage==='chase'){
      p=visitor.position;face=visitor.face;running=visitor.moving;
    }else if(visitor&&visitor.stage==='return'){
      p=aroundTree(lerp(visitor.from,ground,smooth(visitor.elapsed/visitor.returnDuration)));face=ground.x<visitor.from.x?-1:1;running=true;
    }else if(ms<4000&&!reducedMotion.matches&&!rabbitResting&&!(visitor&&visitor.stage==='visit')){
      const d=ms/4000*route.length;p=aroundTree(route.path.getPointAtLength(d));const ahead=aroundTree(route.path.getPointAtLength(Math.min(d+1,route.length)));
      face=Math.abs(ahead.x-p.x)>.001?Math.sign(ahead.x-p.x):(p.x<900?-1:1);running=true;
    }else if(ms>=4200&&ms<5100){
      const u=(ms-4200)/900;
      p=lerp(ground,lap,smooth(u));p.y=ground.y+(lap.y-ground.y)*u-4*91*u*(1-u);
      scale+=(.86-scale)*u;onLap=true;face=-1;
    }else if(ms>=5100&&ms<7600){p=lap;scale=.86;onLap=true;pet=true;}
    else if(ms>=7600&&ms<8500){
      const u=(ms-7600)/900;p=lerp(lap,ground,smooth(u));p.y=lap.y+(ground.y-lap.y)*u-4*83*u*(1-u);
      scale=.86+(rabbitScale()-.86)*u;onLap=true;
    }
    if(visiting && ms>=4050 && ms<4200)face=-1;
    if(pet && ms<5210)face=-1;
    const {x,y}=p;
    const hopClock=!visiting?visitor.gaitClock:ms;
    const stride=hopClock/4000*TAU*13;
    const gait=running?Math.sin(stride):0;
    const front=y>=820, hop=running?Math.max(0,gait)*8:0;
    const airborne=onLap&&!pet, ascent=ms<5100;
    const flight=airborne?Math.sin(Math.PI*(ms-(ascent?4200:7600))/900):0;
    const pitch=airborne?(ascent?-22:22)*flight:gait*4;
    const settle=visiting?[4050,5210,8500].reduce((v,t)=>Math.max(v,Math.max(0,1-Math.abs(t-ms)/110)),0):0;
    for(const [id,visible] of [['rabbit-back',!front&&!onLap],['rabbit-front',front&&!onLap],['rabbit-lap',onLap]]){
      const rabbit=byId(id);
      rabbit.setAttribute('visibility',visible?'visible':'hidden');
      if(visible)rabbit.setAttribute('transform',`translate(${x} ${y}) scale(${face*scale} ${scale})`);
    }
    const petWave=pet?Math.sin((ms-5100)/2500*Math.PI*6):0;
    const crouch=settle*.1+Math.max(0,-gait)*.065;
    const idle=running||airborne?0:Math.sin(ms*.005)*.5;
    byId('bunny-shadow').setAttribute('opacity',airborne?0:pet?.15:.31-hop*.015);
    byId('bunny-body').setAttribute('transform',`translate(0 ${-hop+idle+petWave*.6}) scale(1 ${1-crouch}) ${rotate(pitch,0,-12)}`);
    byId('bunny-ears').setAttribute('transform',rotate(pet?-21+petWave*3:running?-28+Math.sin(stride-.8)*10:-18*flight+idle*4,23,-32));
    const stretch=running?Math.cos(stride):0;
    byId('rear-paw').setAttribute('transform',rotate(22*stretch+28*flight,-17,-12));
    byId('fore-paw').setAttribute('transform',rotate(-26*stretch-20*flight,19,-12));
    const shut=pet||(ms+400)%2850<88;
    byId('bunny-eye-open').setAttribute('opacity',shut?'0':'1');byId('bunny-eye-closed').setAttribute('opacity',shut?'1':'0');
    nodes['left-hand'].setAttribute('opacity',pet?'1':'0');nodes['left-hand'].setAttribute('transform',rotate(pet?(1-Math.cos((ms-5100)/2500*Math.PI*6))*.8:0,903,625));
    return {x,y,face,front,scale,onLap,pet,running,mode:visitor?visitor.stage:'loop'};
  }
  let floorBounds;
  function measureFloor(){
    const room=workspace.getBoundingClientRect(),inverse=byId('studio').getScreenCTM().inverse(),left=new DOMPoint(room.left,0).matrixTransform(inverse).x,right=new DOMPoint(room.right,0).matrixTransform(inverse).x;
    floorBounds={left,right};
  }
  function floorPoint(point){
    const {left,right}=floorBounds;
    return {x:Math.max(left+44,Math.min(right-44,point.x)),y:Math.max(775,Math.min(888,point.y))};
  }
  function advanceClock(delta){
    visitorCooldown=Math.max(0,visitorCooldown-delta);
    if(!visitor){
      let next=phase+delta;
      if(skipNextVisit&&phase<3600&&next>=3600){next+=6000;skipNextVisit=false;}
      if(next>=CYCLE_MS){rabbitResting=false;skipNextVisit=false;}
      phase=next%CYCLE_MS;return;
    }
    const episode=visitor;
    if(episode.stage==='chase'){
      const spent=Math.min(delta,5000-episode.elapsed),dx=episode.target.x-episode.position.x,dy=episode.target.y-episode.position.y,distance=Math.hypot(dx,dy);
      const step=Math.min(Math.max(0,distance-14),spent*.46*Math.min(1,Math.max(0,distance-14)/60));
      episode.moving=step>.03;if(step>0){episode.position=floorPoint(aroundTree({x:episode.position.x+dx/distance*step,y:episode.position.y+dy/distance*step}));if(Math.abs(dx)>1)episode.face=Math.sign(dx);}
      episode.elapsed+=spent;episode.gaitClock+=spent;
      if(episode.elapsed>=5000){const home=aroundTree({x:1040,y:888});episode.stage='return';episode.elapsed=0;episode.from={...episode.position};episode.returnDuration=Math.max(650,Math.min(1800,Math.hypot(home.x-episode.from.x,home.y-episode.from.y)/.55));if(delta>spent)advanceClock(delta-spent);}
    }else{
      const duration=episode.stage==='return'?episode.returnDuration:6000,spent=Math.min(delta,duration-episode.elapsed);episode.elapsed+=spent;if(episode.stage==='return')episode.gaitClock+=spent;
      if(episode.elapsed>=duration){
        if(episode.stage==='return'){episode.stage='visit';episode.elapsed=0;}
        else{phase=episode.resumePhase;visitor=null;rabbitResting=true;skipNextVisit=phase<3600;visitorCooldown=1200;}
        if(delta>spent)advanceClock(delta-spent);
      }
    }
  }

  // The visitor episode reuses the existing lay-brush / pet / pickup sequence.
  function renderAt(milliseconds) {
    const t = ((milliseconds % CYCLE_MS) + CYCLE_MS) % CYCLE_MS / CYCLE_MS;
    const a = TAU * t;
    const breath = Math.sin(a) * .3;
    const ms=visitor&&visitor.stage==='visit'?3600+visitor.elapsed:t*CYCLE_MS,petPause=Boolean(visitor)||(ms>=3600&&ms<9600);
    const writingClock=visitor?visitor.writingClock:ms<3600?ms:ms<9600?3600:ms-6000;
    const headAngle = Math.sin(a)*.2+(petPause?Math.sin(Math.PI*clamp((ms-4200)/5100))*2:0);
    const writing=writingFrame(writingClock);if(petPause)writing.writing=false;
    const shoulder={x:restShoulder.x,y:restShoulder.y+breath};
    const dx=writing.target.x-shoulder.x,dy=writing.target.y-shoulder.y;
    const distance=Math.hypot(dx,dy),reach=Math.min(upperLength+lowerLength-.01,Math.max(Math.abs(upperLength-lowerLength)+.01,distance));
    const cosine=Math.max(-1,Math.min(1,(upperLength*upperLength+reach*reach-lowerLength*lowerLength)/(2*upperLength*reach)));
    let angle1=Math.atan2(dy,dx)+Math.acos(cosine);
    let elbow={x:shoulder.x+upperLength*Math.cos(angle1),y:shoulder.y+upperLength*Math.sin(angle1)};
    let angle2=Math.atan2(writing.target.y-elbow.y,writing.target.x-elbow.x);
    let reachForBrush=0;
    if(ms>=3600&&ms<4200)reachForBrush=smooth((ms-3600)/600);
    else if(ms>=4200&&ms<4500)reachForBrush=1;
    else if(ms>=4500&&ms<5000)reachForBrush=1-smooth((ms-4500)/500);
    else if(ms>=8500&&ms<8900)reachForBrush=smooth((ms-8500)/400);
    else if(ms>=8900&&ms<9500)reachForBrush=1-smooth((ms-8900)/600);
    if(reachForBrush>0){
      const wristRest={x:1027,y:565},wristLength=Math.hypot(wristRest.x-restElbow.x,wristRest.y-restElbow.y),wristRestAngle=Math.atan2(wristRest.y-restElbow.y,wristRest.x-restElbow.x),rotation=angle2-lowerRestAngle;
      const wrist={x:elbow.x+wristLength*Math.cos(wristRestAngle+rotation),y:elbow.y+wristLength*Math.sin(wristRestAngle+rotation)},goal=lerp(wrist,{x:1017,y:590},reachForBrush);
      const wx=goal.x-shoulder.x,wy=goal.y-shoulder.y,wd=Math.hypot(wx,wy),wc=Math.max(-1,Math.min(1,(upperLength**2+wd**2-wristLength**2)/(2*upperLength*wd)));
      angle1=Math.atan2(wy,wx)+Math.acos(wc);elbow={x:shoulder.x+upperLength*Math.cos(angle1),y:shoulder.y+upperLength*Math.sin(angle1)};
      angle2=Math.atan2(goal.y-elbow.y,goal.x-elbow.x)-wristRestAngle+lowerRestAngle;
    }
    const forearmAngle=degrees(angle2-lowerRestAngle);
    nodes['upper-arm'].setAttribute('transform',`translate(0 ${breath.toFixed(5)}) ${rotate(degrees(angle1-upperRestAngle),restShoulder.x,restShoulder.y)}`);
    nodes.forearm.setAttribute('transform',`translate(${elbow.x.toFixed(6)} ${elbow.y.toFixed(6)}) ${rotate(forearmAngle)} translate(${-restElbow.x} ${-restElbow.y})`);
    moveSleeve(angle1-upperRestAngle,angle2-lowerRestAngle,elbow,breath);

    nodes.breathing.setAttribute('transform', `translate(0 ${breath.toFixed(5)})`);
    const brushLaid=ms<3600?0:ms<4200?smooth((ms-3600)/600):ms<8900?1:ms<9500?1-smooth((ms-8900)/600):0;
    const armMatrix=new DOMMatrix().translate(elbow.x,elbow.y).rotate(forearmAngle).translate(-restElbow.x,-restElbow.y),grip=new DOMPoint(1065,552).matrixTransform(armMatrix);
    const toolIsResting=ms>=4200&&ms<8900;
    const brushPosition=toolIsResting?{x:1057,y:583}:grip,brushAngle=forearmAngle+(-84.3-forearmAngle)*brushLaid;
    const worldBrush=new DOMMatrix().translate(brushPosition.x,brushPosition.y).rotate(brushAngle).translate(-1065,-552);
    const localBrush=armMatrix.inverse().multiply(worldBrush);
    byId('brush-tool').setAttribute('transform',`matrix(${localBrush.a} ${localBrush.b} ${localBrush.c} ${localBrush.d} ${localBrush.e} ${localBrush.f})`);
    // The wrist changes pose as it turns. One opaque hand is visible at any
    // instant; blending two finger silhouettes produced a double hand.
    const handRelease=brushLaid>=.2?1:0;byId('original-hand-cut').setAttribute('opacity',String(handRelease));byId('empty-right-hand').setAttribute('opacity',String(handRelease));
    nodes.head.setAttribute('transform', rotate(headAngle,829.5,473.2));
    // Smooth eyelid closure over 180 ms, centered at 4.65 s.
    const blinkDistance = Math.abs(t-.775);
    const blink = blinkDistance < .015 ? (1-Math.cos(Math.PI*blinkDistance/.015))/2 : 1;
    // Only local eyelid crops fade in; no scaling of the head or face.
    nodes.eyes.setAttribute('opacity',(1-blink).toFixed(5));
    nodes['lamp-light'].setAttribute('opacity', (.32+.025*Math.sin(a)).toFixed(5));
    nodes['screen-glow'].setAttribute('opacity', (.22+.015*Math.sin(a)).toFixed(5));
    nodes['screen-caret'].setAttribute('opacity', (.48+.4*Math.cos(a)).toFixed(5));
    nodes.steam.setAttribute('transform', `translate(${Math.sin(a)*1.4} ${-Math.sin(a)*2.3})`);
    const rabbit=moveRabbit(ms);
    const brushTip={x:elbow.x+lowerLength*Math.cos(angle2),y:elbow.y+lowerLength*Math.sin(angle2)};
    lastPose = {t, elbow, shoulder, upperLength, forearmLength:lowerLength, breath, handAngle:forearmAngle, forearmAngle, headAngle, brushTip, blink, writing, writingClock,petPause,brushLaid,reachForBrush,rabbit, reachable:Math.abs(distance-reach)<.1};
    scene.dataset.phase = t.toFixed(6);
    return lastPose;
  }

  function tick(now) {
    frameId = null;
    if(pendingPointer){followPointer(pendingPointer);pendingPointer=null;}
    updateView(now);
    if (lastTime !== null) advanceClock(now-lastTime);
    lastTime = now;
    renderAt(phase);
    if (!paused && !reducedMotion.matches && !document.hidden) frameId = requestAnimationFrame(tick);
  }
  function syncPlayback() {
    if (frameId !== null) cancelAnimationFrame(frameId);
    frameId = null;
    lastTime = null;
    if (reducedMotion.matches) { phase=0; renderAt(0); }
    byId('toggle-motion').setAttribute('aria-pressed', String(paused || reducedMotion.matches));
    byId('toggle-motion').disabled = reducedMotion.matches;
    byId('toggle-motion').setAttribute('aria-label', window.maximInterface?.text(paused ? 'play' : 'pause') || (paused ? 'Продолжить анимацию' : 'Приостановить анимацию'));
    byId('pause-icon').style.display = paused || reducedMotion.matches ? 'none' : '';
    byId('play-icon').style.display = paused || reducedMotion.matches ? '' : 'none';
    if (!paused && !reducedMotion.matches && !document.hidden) frameId = requestAnimationFrame(tick);
  }
  function compose() {
    isMobile = forcedMobile || innerWidth<=600;
    scene.setAttribute('viewBox', isMobile ? '0 0 900 1600' : '0 0 1600 900');
    // Mobile is recomposed into portrait space, with a lower floor and wall props
    // above the subject. The desk, face, brush and hat stay inside the safe area.
    byId('studio').setAttribute('transform', isMobile ? 'translate(-830 68) scale(1.43)' : 'translate(0 0)');
    // Actual portrait art direction: narrower desk, relocated computer, tea,
    // books, plants and wall frames. These are not a cropped desktop bitmap.
    const arrangements = {
      computer: 'translate(45 0)', keyboard:'translate(45 0)', mouse:'translate(0 0)',
      books:'translate(-65 0)', 'desk-lamp':'translate(-85 0)',
      'writing-tools':'translate(-80 0)', tea:'translate(122 28)',
      'floor-plant':'translate(175 0)', tote:'translate(70 8)',
      'ground-shadow':'translate(260 0) scale(.72 1)',
      'lamp-light':'translate(-35 0)'
    };
    for(const [id, mobileTransform] of Object.entries(arrangements)) {
      byId(id).setAttribute('transform', isMobile ? mobileTransform : id==='tea'?'translate(55 0)':id==='tote'?'translate(85 8)':'translate(0 0)');
    }
    byId('furniture').style.transform = isMobile ? 'translate(259px,0) scale(.72,1)' : '';
    byId('wall-props').setAttribute('transform', isMobile ? 'translate(-573 70) scale(1.16)' : 'translate(0 0)');
    byId('wall-calligraphy').setAttribute('transform', isMobile ? 'translate(-830 75) scale(1.28)' : 'translate(0 0)');
    byId('floor').setAttribute('y', isMobile ? 1133 : 744);
    byId('floor-line').setAttribute('d', isMobile ? 'M0 1133H1600' : 'M0 744H1600');
    byId('wall-bottom-shade').setAttribute('y', isMobile ? 1133 : 744);
    workspace.classList.toggle('preview-mobile', forcedMobile);
    byId('mobile-preview').setAttribute('aria-pressed', String(forcedMobile));
    scene.dataset.layout = isMobile ? 'mobile' : 'desktop';
    const height=workspace.clientHeight, width=workspace.clientWidth;
    const artHeight=isMobile?1600:900;
    const reserve=width<640?204:146;
    const unit=Math.min(width/(isMobile?900:Math.max(1120,Math.min(1600,artHeight*width/height))),height/artHeight,
      Math.max(.21,(height-reserve-(isMobile?64:32))/(isMobile?1136:724)));
    const top=(height-artHeight*unit)/2;
    // Let portrait tablets see more of the drawing without cropping the desk.
    const left=((isMobile?900:1600)-width/unit)/2;
    scene.setAttribute('viewBox',`${left} ${-top/unit} ${width/unit} ${height/unit}`);
    // Reserve room below the front paws for the keys, including on short screens.
    const lift=Math.max(0,Math.min(top+(isMobile?204:166)*unit-(isMobile?64:32),top+(isMobile?1340:890)*unit+reserve-height));
    scene.style.translate=`0 ${-lift}px`;
    workspace.style.setProperty('--floor-edge',Math.round(top+(isMobile?1133:744)*unit-lift)+'px');
    inkToStudio=null;
    arrangeObjects();
    measureFloor();
    if(visitor){visitor.position=floorPoint(visitor.position);visitor.target=floorPoint(visitor.target);if(visitor.from)visitor.from=floorPoint(visitor.from);}
    scene.dataset.viewport=`${innerWidth}x${innerHeight}`;
  }
  // Paper and the potted tree share pointer capture, keyboard movement and
  // per-layout saved positions. A drag never follows the link underneath it.
  const objectPositions=(()=>{try{return JSON.parse(localStorage.getItem('maxim-room-objects-v1')||'{}');}catch{return {};}})();
  const movable=Array.from(document.querySelectorAll('[data-draggable]'));
  const paperEffects=new Map(),tossGestures=new Map(),blockedPaperClicks=new WeakMap();
  let dragging=null,suppressClick=null;
  const saveObjects=()=>{try{localStorage.setItem('maxim-room-objects-v1',JSON.stringify(objectPositions));}catch{}};
  const floorTop=()=>new DOMPoint(0,isMobile?1133:744).matrixTransform(byId('floor').getScreenCTM()).y-workspace.getBoundingClientRect().top;
  const objectKey=node=>(isMobile?'mobile:':'desktop:')+node.dataset.draggable;
  const paperPositions=node=>Object.fromEntries(Object.entries(objectPositions).filter(([key])=>key.endsWith(':'+node.dataset.draggable)));
  function binOpening(){const r=document.querySelector('.wastebasket').getBoundingClientRect();return {x:r.left+r.width*.5,y:r.top+r.height*.24,width:r.width,height:r.height};}
  function nearBin(node){const r=node.getBoundingClientRect(),bin=binOpening();return Math.hypot((r.left+r.width/2-bin.x)/(bin.width*.55+10),(r.top+r.height/2-bin.y)/(bin.height*.28+10))<1;}
  function discardPaper(node,home,pointerId){
    if(paperEffects.has(node)||!node.matches('.dock-item'))return;
    const bin=binOpening(),r=node.getBoundingClientRect(),dx=bin.x-r.left-r.width/2,dy=bin.y-r.top-r.height/2,icon=node.querySelector('.dock-icon'),wad=node.querySelector('.paper-wad');
    const effect={animations:[],timers:[],tabindex:node.getAttribute('tabindex')};paperEffects.set(node,effect);
    for(const key of Object.keys(paperPositions(node)))delete objectPositions[key];Object.assign(objectPositions,home);saveObjects();
    if(pointerId!==undefined){tossGestures.set(pointerId,node);blockedPaperClicks.set(node,Infinity);}
    node.classList.remove('is-dragging');node.classList.add('is-discarding');node.dataset.discardState='crumpling';node.dataset.discardStarted=String(performance.now());node.inert=true;node.setAttribute('aria-hidden','true');
    const animate=(target,frames,options)=>{const animation=target.animate(frames,options);animation.finished.catch(()=>{});effect.animations.push(animation);};
    if(reducedMotion.matches)animate(node,[{opacity:1},{opacity:0}],{duration:110,fill:'forwards'});
    else{
      const angle=parseFloat(getComputedStyle(node).getPropertyValue('--paper-angle'))||0;
      animate(icon,[{transform:`rotate(${angle}deg) scale(1)`,opacity:1},{transform:`rotate(${angle+65}deg) scale(.3,.5)`,opacity:.65,offset:.7},{transform:`rotate(${angle+110}deg) scale(.2)`,opacity:0}],{duration:220,easing:'ease-in',fill:'forwards'});
      animate(wad,[{opacity:0,transform:'translate(-50%,-50%) scale(.3)'},{opacity:1,transform:'translate(-50%,-50%) scale(1)'}],{delay:90,duration:140,fill:'both'});
      animate(node,[{transform:'translate(-50%,-50%)',opacity:1},{transform:`translate(calc(-50% + ${dx*.5}px),calc(-50% + ${Math.min(-25,dy*.5-25)}px)) scale(.8)`,opacity:1,offset:.5},{transform:`translate(calc(-50% + ${dx}px),calc(-50% + ${dy+10}px)) scale(.12)`,opacity:0}],{delay:200,duration:320,easing:'cubic-bezier(.4,0,.8,.6)',fill:'forwards'});
    }
    effect.timers.push(setTimeout(()=>{node.style.visibility='hidden';node.dataset.discardState='hidden';},reducedMotion.matches?110:520));
    effect.timers.push(setTimeout(()=>{
      for(const animation of effect.animations)animation.cancel();paperEffects.delete(node);node.classList.remove('is-discarding');node.style.visibility='';node.inert=false;node.removeAttribute('aria-hidden');delete node.dataset.discardState;delete node.dataset.discardStarted;
      if(effect.tabindex===null)node.removeAttribute('tabindex');else node.setAttribute('tabindex',effect.tabindex);
      arrangeObjects();const reappear=node.animate([{opacity:0},{opacity:1}],{duration:reducedMotion.matches?100:180});reappear.finished.catch(()=>{});
    },2800));
  }
  function positionPaper(node,x,y,remember=true){
    const width=node.offsetWidth,height=node.offsetHeight,top=floorTop(),room=workspace.getBoundingClientRect();
    x=Math.max(width/2+12,Math.min(room.width-width/2-12,x));y=Math.max(top+height/2+12,Math.min(room.height-height/2-12,y));
    node.style.left=x+'px';node.style.top=y+'px';node.style.bottom='auto';
    if(remember)objectPositions[objectKey(node)]={x:x/room.width,y:(y-top)/Math.max(1,room.height-top)};
  }
  function positionTree(x,y){
    const m=byId('studio').getScreenCTM().inverse(),room=workspace.getBoundingClientRect(),left=new DOMPoint(room.left,0).matrixTransform(m).x,right=new DOMPoint(room.right,0).matrixTransform(m).x;
    x=Math.max(left+95,Math.min(right-95,x));y=Math.max(785,Math.min(875,y));
    const node=byId('floor-plant');node.setAttribute('transform',`translate(${x-512} ${y-824})`);node.dataset.roomX=x;node.dataset.roomY=y;
    objectPositions[objectKey(node)]={x:(x-left)/(right-left),y:(y-785)/90};
  }
  arrangeObjects=()=>{
    const papers=movable.filter(n=>n.dataset.draggable!=='tree'),top=floorTop(),room=workspace.getBoundingClientRect();
    const compact=room.width<640, step=compact?Math.min(96,(room.width-20)/4):Math.min(120,(room.width-180)/5);
    workspace.style.setProperty('--key-width',Math.round(step*.89)+'px');
    workspace.classList.toggle('compact-keys',compact);
    papers.forEach((node,i)=>{
      if(paperEffects.has(node))return;
      const stored=objectPositions[objectKey(node)];
      const offsets=compact?[-1.5,-.5,.5,1.5,0,-.97,1.04,1.65]:[-2,-1,0,1,2,-3.65,2.88,3.54];
      const bottoms=compact?[67,56,60,67,151,151,147,155]:[68,63,69,62,70,41,57,38];
      const center=room.width/2+(compact?0:Math.max(0,840-room.width)*.095);
      const x=!compact&&room.width<930&&i>=5?[42,room.width-55,room.width-32][i-5]:center+offsets[i]*step;
      if(!compact&&room.width<930&&i>=5)bottoms[i]=[135,118,48][i-5];
      positionPaper(node,stored?stored.x*room.width:x,stored?top+stored.y*(room.height-top):room.height-bottoms[i],false);
    });
    const node=byId('floor-plant'),stored=objectPositions[objectKey(node)];
    if(stored){const m=byId('studio').getScreenCTM().inverse(),left=new DOMPoint(room.left,0).matrixTransform(m).x,right=new DOMPoint(room.right,0).matrixTransform(m).x;positionTree(left+stored.x*(right-left),785+stored.y*90);}
    else positionTree(isMobile?687:512,824);
  };
  for(const node of movable){
    node.addEventListener('pointerdown',event=>{
      if(event.button!==0||paperEffects.has(node))return;
      const r=node.getBoundingClientRect(),room=workspace.getBoundingClientRect(),tree=node.dataset.draggable==='tree';
      dragging={node,pointer:event.pointerId,startX:event.clientX,startY:event.clientY,x:tree?+node.dataset.roomX:r.left+r.width/2-room.left,y:tree?+node.dataset.roomY:r.top+r.height/2-room.top,tree,moved:false,home:paperPositions(node)};
      node.setPointerCapture(event.pointerId);
    });
    node.addEventListener('pointermove',event=>{
      if(!dragging||dragging.node!==node||dragging.pointer!==event.pointerId)return;
      const dx=event.clientX-dragging.startX,dy=event.clientY-dragging.startY;
      if(!dragging.moved&&Math.hypot(dx,dy)<6)return;
      dragging.moved=true;node.classList.add('is-dragging');event.preventDefault();
      if(dragging.tree){const m=byId('studio').getScreenCTM().inverse(),a=new DOMPoint(dragging.startX,dragging.startY).matrixTransform(m),b=new DOMPoint(event.clientX,event.clientY).matrixTransform(m);positionTree(dragging.x+b.x-a.x,dragging.y+b.y-a.y);}
      else {positionPaper(node,dragging.x+dx,dragging.y+dy);if(node.matches('.dock-item')&&nearBin(node)){const home=dragging.home;dragging=null;discardPaper(node,home,event.pointerId);}}
    });
    const finish=event=>{
      if(!dragging||dragging.node!==node)return;
      if(dragging.moved){suppressClick=node;setTimeout(()=>{if(suppressClick===node)suppressClick=null;},250);saveObjects();}
      node.classList.remove('is-dragging');dragging=null;
      if(node.hasPointerCapture(event.pointerId))node.releasePointerCapture(event.pointerId);
    };
    node.addEventListener('pointerup',finish);node.addEventListener('pointercancel',finish);
    node.addEventListener('click',event=>{if(suppressClick===node||paperEffects.has(node)||performance.now()<(blockedPaperClicks.get(node)||0)){event.preventDefault();event.stopImmediatePropagation();} },true);
    node.addEventListener('keydown',event=>{
      if(event.key==='Delete'&&node.matches('.dock-item')){event.preventDefault();discardPaper(node,paperPositions(node));return;}
      const directions={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]},direction=directions[event.key];if(!direction)return;
      event.preventDefault();const step=event.shiftKey?20:5;
      if(node.dataset.draggable==='tree')positionTree(+node.dataset.roomX+direction[0]*step,+node.dataset.roomY+direction[1]*step);
      else {const r=node.getBoundingClientRect(),room=workspace.getBoundingClientRect();positionPaper(node,r.left+r.width/2-room.left+direction[0]*step,r.top+r.height/2-room.top+direction[1]*step);}
      saveObjects();
    });
  }
  const endToss=event=>{const node=tossGestures.get(event.pointerId);if(node){blockedPaperClicks.set(node,performance.now()+350);tossGestures.delete(event.pointerId);}};
  document.addEventListener('pointerup',endToss);document.addEventListener('pointercancel',endToss);
  window.addEventListener('blur',()=>{for(const node of tossGestures.values())blockedPaperClicks.set(node,performance.now()+350);tossGestures.clear();});
  let mouseAnchor=null,pendingPointer=null;
  function followPointer(event){
    if(!event.isPrimary||dragging||tossGestures.has(event.pointerId)||event.target.closest('[data-draggable],dialog,.preview-tools,.settings-panel,.room-controls'))return;
    if(paused||activeWindow||reducedMotion.matches||visitorCooldown>0||(visitor&&visitor.stage!=='chase'))return;
    const target=floorPoint(new DOMPoint(event.clientX,event.clientY).matrixTransform(byId('studio').getScreenCTM().inverse()));
    if(visitor){if(visitor.stage==='chase')visitor.target=target;return;}
    if(paused||reducedMotion.matches||activeWindow||visitorCooldown>0||!lastPose||lastPose.rabbit.onLap||lastPose.petPause)return;
    if(event.type==='pointermove'&&event.pointerType==='mouse'){
      if(!mouseAnchor){mouseAnchor={x:event.clientX,y:event.clientY};return;}
      if(Math.hypot(event.clientX-mouseAnchor.x,event.clientY-mouseAnchor.y)<6)return;
    }
    mouseAnchor={x:event.clientX,y:event.clientY};
    visitor={stage:'chase',elapsed:0,gaitClock:phase,resumePhase:phase,writingClock:lastPose.writingClock,position:{x:lastPose.rabbit.x,y:lastPose.rabbit.y},target,face:lastPose.rabbit.face,moving:false};
  }
  workspace.addEventListener('pointermove',event=>{if(event.isPrimary&&!dragging)pendingPointer=event;},{passive:true});
  workspace.addEventListener('pointerdown',event=>{if(event.pointerType!=='mouse')followPointer(event);});
  window.addEventListener('resize',compose);
  new ResizeObserver(()=>compose()).observe(workspace);
  byId('toggle-motion').addEventListener('click', () => { paused=!paused; syncPlayback(); });
  byId('mobile-preview').addEventListener('click', () => { forcedMobile=!forcedMobile; compose(); });
  byId('toggle-settings').addEventListener('click', () => {
    const panel=byId('settings'); panel.hidden=!panel.hidden;
    byId('toggle-settings').setAttribute('aria-expanded', String(!panel.hidden));
  });
  document.addEventListener('keydown', event => {
    if(event.key==='Escape') { byId('settings').hidden=true; byId('toggle-settings').setAttribute('aria-expanded','false'); }
  });
  for (const [id,variable] of [['wall-color','--wall'],['light-color','--light']]) {
    byId(id).addEventListener('input', event => document.documentElement.style.setProperty(variable,event.target.value));
  }
  byId('motion-range').addEventListener('input', event => { armAmplitude=Number(event.target.value); renderAt(phase); });
  byId('reset-settings').addEventListener('click', () => {
    document.documentElement.style.removeProperty('--wall');
    document.documentElement.style.removeProperty('--light');
    byId('wall-color').value='#d92d2a'; byId('light-color').value='#f5c96f';
    armAmplitude=1; byId('motion-range').value='1'; renderAt(phase);
    for(const key of Object.keys(objectPositions))delete objectPositions[key];arrangeObjects();saveObjects();
  });
  reducedMotion.addEventListener('change',syncPlayback);
  narrowScreen.addEventListener('change',compose);
  document.addEventListener('visibilitychange',syncPlayback);
  let activeWindow=null,wasPlaying=false;
  const dockLinks=Array.from(document.querySelectorAll('.dock-item'));
  const windows=Array.from(document.querySelectorAll('.studio-window'));
  const frame=workspace.querySelector('.scene-frame');
  const view={x:0,y:0,tx:0,ty:0,now:0};
  const foreground=workspace.querySelectorAll('.studio-dock,.paper-litter');
  function aim(event){
    if(dragging || paused || activeWindow || reducedMotion.matches || !event.isPrimary)return;
    view.tx=clamp(event.clientX/innerWidth)*2-1;
    view.ty=clamp(event.clientY/innerHeight)*2-1;
  }
  function centerView(){view.tx=view.ty=0;}
  workspace.addEventListener('pointermove',aim,{passive:true});
  workspace.addEventListener('pointerleave',centerView);
  workspace.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')centerView();});
  window.addEventListener('blur',centerView);
  function updateView(now,reset=false){
    const blend=1-Math.exp(-Math.min(now-view.now,50)/165);
    view.now=now;
    if(!reset&&(dragging||Math.abs(view.x-view.tx)+Math.abs(view.y-view.ty)<.0008))return;
    if(reset){centerView();view.x=view.y=0;}
    view.x+=(view.tx-view.x)*blend;view.y+=(view.ty-view.y)*blend;
    const x=view.x*(isMobile?.38:1),y=view.y*(isMobile?.52:1);
    // Keep the entire writing rig and the paper in the same focal plane.
    scene.style.transform=`perspective(1450px) translate3d(${x*15}px,${y*10}px,0) rotateX(${-y*1.35}deg) rotateY(${x*2.35}deg)`;
    for(const layer of foreground)layer.style.translate=x*14+'px '+y*9+'px';
  }
  reducedMotion.addEventListener('change',()=>updateView(performance.now(),true));

  let flight=[],flightId=0,turn;
  function stopFlight(){
    ++flightId;
    for(const animation of flight)animation.cancel();
    flight=[];
    frame.style.removeProperty('transform-origin');
  }
  // The lens is aimed at the glass in the live drawing, including portrait layout.
  function lens(){return {r:byId('monitor-glass').getBoundingClientRect(),box:frame.getBoundingClientRect()};}
  function fly(dialog,back,finish,geometry){
    stopFlight();
    const token=flightId;
    if(reducedMotion.matches||!wasPlaying){finish();return;}
    const {r,box}=geometry||lens();
    const cx=r.x+r.width/2,cy=r.y+r.height/2,dx=innerWidth/2-cx,dy=innerHeight/2-cy;
    frame.style.transformOrigin=`${cx-box.left}px ${cy-box.top}px`;
    const duration=back?650:940;
    const animate=(target,frames)=>flight.push(target.animate(frames,{duration,fill:'both',direction:back?'reverse':'normal'}));
    const magnification=Math.min(22,Math.max(innerWidth/r.width,innerHeight/r.height)*1.2);
    const camera=[],portal=[];
    const width=innerWidth,height=innerHeight;
    for(let i=0;i<=72;i++){
      const t=i/72, zoom=Math.pow(magnification,smooth((t-.05)/.95));
      const track=smooth((t-.04)/.69);
      camera.push({offset:t,transform:`translate3d(${dx*track}px,${dy*track-24*Math.sin(track*Math.PI)}px,0) perspective(1200px) translateZ(${1200*(1-1/zoom)}px) rotateY(${-3*Math.sin(track*Math.PI)}deg)`});
      const w=Math.min(1,r.width*zoom*.89/width),h=Math.min(1,r.height*zoom*.89/height);
      const fill=smooth((t-.7)/.3);
      portal.push({offset:t,opacity:smooth((t-.48)/.12),
        transform:`translate3d(${dx*(track-1)}px,${dy*(track-1)-24*Math.sin(track*Math.PI)}px,0) scale(${w+(1-w)*fill},${h+(1-h)*fill})`});
    }
    animate(frame,camera);
    for(const node of workspace.querySelectorAll('.studio-dock,.paper-litter,.room-controls,.preview-tools')){
      animate(node,[{opacity:1,transform:'translateY(0)'},{opacity:0,transform:'translateY(28px)',offset:.28},{opacity:0,transform:'translateY(28px)'}]);
    }
    // The destination grows from the glass with the same projected centre.
    // Fade the tiny screen lettering first to avoid two overlapping texts.
    animate(byId('monitor-mark'),[{opacity:1},{opacity:1,offset:.34},{opacity:0,offset:.52},{opacity:0}]);
    animate(dialog,portal);
    animate(dialog.querySelector('.window-content'),[
      {opacity:0,transform:'translateY(25px)'},{opacity:0,transform:'translateY(25px)',offset:.71},
      {opacity:1,transform:'translateY(0)'}
    ]);
    Promise.all(flight.map(a=>a.finished)).then(()=>{
      if(token!==flightId)return;
      finish();stopFlight();
    }).catch(()=>{});
  }
  function show(next){
    const previous=activeWindow;
    activeWindow=next;

    if(previous&&previous!==next)previous.close();
    if(!next.open){next.showModal();window.maximInterface?.open(next);}
    window.maximInterface?.screenMark(next.id.split('-')[0]);
  }
  function leave(dialog){
    if(activeWindow!==dialog||dialog.dataset.leaving)return;
    dialog.dataset.leaving='1';
    turn?.skipTransition();
    const interrupted=flight.length>0;
    const done=()=>{
      delete dialog.dataset.leaving;
      activeWindow=null;
      if(dialog.open)dialog.close();
      if(location.hash==='#'+dialog.id.split('-')[0])history.replaceState(null,'',location.pathname+location.search);
      dockLinks.forEach(link=>link.setAttribute('aria-expanded','false'));
      centerView();if(wasPlaying){paused=false;syncPlayback();}
    };
    if(interrupted){stopFlight();done();}else fly(dialog,true,done);
  }
  function routeWindow(){
    const name=location.hash.slice(1),next=byId(name+'-window');
    if(next&&windows.includes(next)){
      const previous=activeWindow;
      turn?.skipTransition();stopFlight();
      if(previous)delete previous.dataset.leaving;
      if(!previous){
        const geometry=lens();
        wasPlaying=!paused;paused=true;syncPlayback();
        show(next);fly(next,false,()=>{},geometry);
      }else if(previous!==next){
        const change=()=>{if(location.hash==='#'+name&&activeWindow&&!activeWindow.dataset.leaving)show(next);};
        if(document.startViewTransition&&wasPlaying&&!reducedMotion.matches)turn=document.startViewTransition(change);
        else change();
      }
    }else if(activeWindow)leave(activeWindow);
    dockLinks.forEach(link=>link.setAttribute('aria-expanded',String(link.dataset.section===name&&Boolean(activeWindow))));
  }
  for(const dialog of windows){
    const requestClose=()=>leave(dialog);
    dialog.querySelector('.window-close').addEventListener('click',requestClose);
    dialog.addEventListener('cancel',event=>{event.preventDefault();requestClose();});
    dialog.addEventListener('click',event=>{if(event.target!==dialog)return;const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)requestClose();});
    dialog.addEventListener('close',()=>{if(activeWindow===dialog&&!dialog.open)leave(dialog);});
  }
  window.addEventListener('hashchange',routeWindow);
  const presses=new WeakMap();
  function spring(target){
    if(reducedMotion.matches)return;
    const surface=target.querySelector('.dock-icon')||target;
    presses.get(surface)?.cancel();
    const impact=surface.animate([
      {scale:'1',offset:0},{scale:'.935 .88',offset:.19},
      {scale:'1.045 1.075',offset:.46},{scale:'.986 .978',offset:.68},
      {scale:'1.008 1.012',offset:.84},{scale:'1'}
    ],{duration:480,easing:'cubic-bezier(.22,.62,.34,1)'});
    presses.set(surface,impact);
  }
  document.addEventListener('click',event=>{
    const key=event.target.closest('.dock-item,button:not(.paper-scrap),summary,.contact-button,.student-trainer,.example-actions a');
    if(key&&!event.defaultPrevented)spring(key);
  });
  const query=new URLSearchParams(location.search);
  if(query.has('clean')) workspace.classList.add('clean');
  if(query.get('layout')==='mobile') forcedMobile=true;
  compose(); renderAt(0); syncPlayback();
  // Prepare the reading face before the first contact with a paper key.
  document.fonts.load('700 18px Manrope','Занятия HSK').catch(()=>{});
  routeWindow();
  // Deterministic clock for offline export and repeatable QA. No production deps.
  window.maximAnimation = {
    duration:CYCLE_MS,
    seek(ms) { paused=true;visitor=null;visitorCooldown=0;rabbitResting=false;skipNextVisit=false;syncPlayback(); phase=((ms%CYCLE_MS)+CYCLE_MS)%CYCLE_MS; return renderAt(ms); },
    advance(ms) { paused=true;syncPlayback();advanceClock(Number.isFinite(ms)?Math.max(0,ms):0);return renderAt(phase); },
    play() { paused=false; syncPlayback(); },
    pause() { paused=true; syncPlayback(); },
    getState() { return {paused, reducedMotion:reducedMotion.matches, layout:isMobile?'mobile':'desktop', pose:lastPose,follow:visitor?{stage:visitor.stage,elapsed:visitor.elapsed,duration:visitor.stage==='chase'?5000:visitor.stage==='return'?visitor.returnDuration:6000,remaining:visitor.stage==='chase'?Math.max(0,5000-visitor.elapsed):0}:null}; },
    setLayout(mobile) { forcedMobile=Boolean(mobile); compose(); }
  };
})();
