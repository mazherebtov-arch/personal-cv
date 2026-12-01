const {chromium}=require('C:/Users/Пользователь/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const sharp=require('C:/Users/Пользователь/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/sharp');
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),folder=path.join(root,'assets/character');
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
const baseline=JSON.parse(fs.readFileSync(path.join(folder,'replacement-baseline.json'),'utf8'));
function group(text,id){const start=text.indexOf(`<g id="${id}"`);if(start<0)throw Error(id);const re=/<\/?g\b[^>]*>/g;re.lastIndex=start;let depth=0,m;while(m=re.exec(text)){depth+=m[0].startsWith('</')?-1:1;if(!depth)return text.slice(start,re.lastIndex);}throw Error(id);}
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const stage=baseline.animationStage;
const protectedGroups=Object.fromEntries(Object.entries(stage.groups).filter(([id])=>id!=='computer').map(([id,h])=>[id,hash(group(html,id))===h]));
const protectedAssets=Object.fromEntries(Object.entries(stage.assets).map(([f,h])=>[f,hash(fs.readFileSync(path.join(root,f)))===h]));
const styleUnchanged=hash(fs.readFileSync(path.join(root,'style.css')))===stage.styleHash;
(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true});
 const p=await b.newPage({viewport:{width:1920,height:1080}}),errors=[],requests=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('request',r=>requests.push(r.url()));
 const url='file:///'+root.replaceAll('\\','/')+'/index.html';
 await p.goto(url,{waitUntil:'load'});
 await p.evaluate(async()=>{await Promise.all(Array.from(document.querySelectorAll('image')).map(el=>new Promise(r=>{const i=new Image();i.onload=i.onerror=r;i.src=el.getAttribute('href');})));window.maximAnimation.seek(0);});
 await p.screenshot({path:path.join(root,'preview/desktop.png')});
 const textRemoved=await p.evaluate(()=>!document.querySelector('.masthead,.edition,.scene-caption')&&document.getElementById('wall-calligraphy').children.length===0);
 const poses=await p.evaluate(()=>{
  const at=id=>document.getElementById(id),rigid=m=>Math.abs(Math.hypot(m.a,m.b)-1)<1e-7&&Math.abs(Math.hypot(m.c,m.d)-1)<1e-7&&Math.abs(m.a*m.c+m.b*m.d)<1e-7;
  const relative=(id,parent)=>at(parent).getCTM().inverse().multiply(at(id).getCTM());
  return Array.from({length:121},(_,i)=>{
   const pose=window.maximAnimation.seek(i*50);
   const brush=at('brush'),tip=new DOMPoint(Number(brush.dataset.tipX),Number(brush.dataset.tipY)).matrixTransform(brush.getCTM()).matrixTransform(at('calligraphy-paper').getCTM().inverse());
   const hand=at('hand').getCTM(),matrix=brush.getCTM();
   return {phase:i*50,faceRigid:rigid(relative('head','breathing')),armRigid:rigid(relative('forearm','writing-arm')),gripFixed:['a','b','c','d','e','f'].every(k=>Math.abs(matrix[k]-hand[k])<1e-8),legs:JSON.stringify(at('legs').getAttribute('transform')),brushOnPaper:tip.x>=0&&tip.x<=143&&tip.y>=0&&tip.y<=112,tip:{x:tip.x,y:tip.y},forearmLength:Math.hypot(pose.wrist.x-pose.elbow.x,pose.wrist.y-pose.elbow.y)};
  });
 });
 const invariants={faceRigid:poses.every(x=>x.faceRigid),armRigid:poses.every(x=>x.armRigid),gripFixed:poses.every(x=>x.gripFixed),legsStationary:new Set(poses.map(x=>x.legs)).size===1,brushOnPaper:poses.every(x=>x.brushOnPaper),constantForearmLength:Math.max(...poses.map(x=>x.forearmLength))-Math.min(...poses.map(x=>x.forearmLength))<1e-7};
 await p.goto(url+'?clean',{waitUntil:'load'});
 for(const ms of [0,1500,3000,4500,4650,6000]){await p.evaluate(t=>window.maximAnimation.seek(t),ms);await p.screenshot({path:path.join(root,'preview',`frame-${String(ms).padStart(4,'0')}.png`)});}
 const loopPixelsEqual=fs.readFileSync(path.join(root,'preview/frame-0000.png')).equals(fs.readFileSync(path.join(root,'preview/frame-6000.png')));
 await p.evaluate(()=>window.maximAnimation.seek(1500));
 await p.screenshot({path:path.join(root,'preview/desktop-scene.png')});
 const blink=await p.evaluate(()=>{window.maximAnimation.seek(4650);const closed=document.getElementById('eyes').getAttribute('opacity');window.maximAnimation.seek(0);return {closed,open:document.getElementById('eyes').getAttribute('opacity')};});
 await p.evaluate(()=>window.maximAnimation.play());const movingA=await p.screenshot();await p.waitForTimeout(250);const movingB=await p.screenshot();
 const liveAnimationChangesPixels=!movingA.equals(movingB);
 const mobile=[];
 for(const size of [{width:390,height:844},{width:360,height:640},{width:430,height:932}]){
  await p.setViewportSize(size);await p.waitForFunction(()=>document.getElementById('studio-scene').dataset.layout==='mobile');await p.evaluate(()=>window.maximAnimation.seek(0));
  mobile.push(await p.evaluate(()=>({width:innerWidth,layout:window.maximAnimation.getState().layout,overflow:document.documentElement.scrollWidth>innerWidth,characterVisible:['head','writing-arm','legs'].every(id=>{const r=document.getElementById(id).getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight;})})));
  if(size.width===390)await p.screenshot({path:path.join(root,'preview/mobile.png')});
 }
 await p.emulateMedia({reducedMotion:'reduce'});await p.reload({waitUntil:'load'});
 const reduceA=await p.locator('#studio-scene').evaluate(el=>el.outerHTML);await p.waitForTimeout(150);const reduceB=await p.locator('#studio-scene').evaluate(el=>el.outerHTML);
 const reducedMotionStatic=reduceA===reduceB;
 const report={stage:'Clean background with approved-pixel rigid animation',textRemoved,protectedGroups,protectedAssets,styleUnchanged,posesChecked:poses.length,invariants,loopPixelsEqual,blink,liveAnimationChangesPixels,reducedMotionStatic,mobile,browserErrors:errors,externalRequests:requests.filter(u=>!u.startsWith('file:'))};
 fs.writeFileSync(path.join(root,'preview/character-check.json'),JSON.stringify(report,null,2));
 console.log(JSON.stringify(report,null,2));await b.close();
 if(errors.length||!textRemoved||Object.values(protectedGroups).includes(false)||Object.values(protectedAssets).includes(false)||Object.values(invariants).includes(false)||!styleUnchanged||!loopPixelsEqual||!liveAnimationChangesPixels||!reducedMotionStatic||mobile.some(m=>m.layout!=='mobile'||m.overflow||!m.characterVisible))process.exitCode=1;
})().catch(e=>{console.error(e);process.exit(1);});
