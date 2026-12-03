const {chromium}=require('C:/Users/Пользователь/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const fs=require('node:fs'),path=require('node:path');
const sharp=require('C:/Users/Пользователь/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/sharp');
const root=path.resolve(__dirname,'..'),out=path.join(root,'preview');
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true,args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-features=CalculateNativeWinOcclusion']});
 const page=await browser.newPage({viewport:{width:1920,height:1080}}),errors=[],requests=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>requests.push(r.url()));
 await page.goto('http://127.0.0.1:8765/?clean',{waitUntil:'networkidle'});
 const uniqueIds=await page.evaluate(()=>{const ids=Array.from(document.querySelectorAll('[id]'),e=>e.id);return ids.length===new Set(ids).size;});
 await page.evaluate(()=>window.maximAnimation.seek(2300));await page.screenshot({path:path.join(out,'desktop.png')});
 const phases=await page.evaluate(()=>{
  const at=id=>document.getElementById(id),rigid=(id)=>{const parent=at(id).parentElement.getCTM(),m=parent.inverse().multiply(at(id).getCTM());return Math.abs(Math.hypot(m.a,m.b)-1)<1e-6&&Math.abs(Math.hypot(m.c,m.d)-1)<1e-6;};
  return Array.from({length:window.maximAnimation.duration/25+1},(_,i)=>{
   const p=window.maximAnimation.seek(i*25),brush=at('brush'),tip=new DOMPoint(+brush.dataset.tipX,+brush.dataset.tipY).matrixTransform(at('brush-tool').getCTM()).matrixTransform(at('studio').getCTM().inverse());
   const error=Math.hypot(tip.x-p.writing.target.x,tip.y-p.writing.target.y);
   const shared=new Map();let jointGap=0,minArea=Infinity;
   for(const cell of document.querySelectorAll('[data-sleeve-cell]')){
    const m=cell.transform.baseVal.consolidate().matrix;minArea=Math.min(minArea,m.a*m.d-m.b*m.c);
    for(const vertex of JSON.parse(cell.dataset.sleeveCell)){
     const key=vertex.x+','+vertex.y,q=new DOMPoint(vertex.x,vertex.y).matrixTransform(m),before=shared.get(key);
     if(before)jointGap=Math.max(jointGap,Math.hypot(q.x-before.x,q.y-before.y));else shared.set(key,q);
    }
   }
   const tool=at('brush-tool').getCTM(),studio=at('studio').getCTM().inverse(),m=studio.multiply(tool);
   return {ms:i*25,writing:p.writing.writing,index:p.writing.index,progress:p.writing.progress,contactError:error,reachable:p.reachable,faceRigid:rigid('head'),armRigid:rigid('forearm'),jointGap,minArea,rabbit:p.rabbit,petPause:p.petPause,brushLaid:p.brushLaid,brushAngle:Math.atan2(m.b,m.a)*180/Math.PI,emptyHandOpacity:+at('empty-right-hand').getAttribute('opacity')};
  });
 });
 for(const ms of [0,1500,2300,3000,4000,4500,5100,6000,7600,8500,9600,10000,12000]){await page.evaluate(ms=>window.maximAnimation.seek(ms),ms);await page.screenshot({path:path.join(out,`frame-${String(ms).padStart(4,'0')}.png`)});}
 const loopEqual=fs.readFileSync(path.join(out,'frame-0000.png')).equals(fs.readFileSync(path.join(out,'frame-12000.png')));
 const petWritingFrozen=phases.filter(p=>p.petPause).every(p=>!p.writing&&JSON.stringify(p.progress)===JSON.stringify(phases.find(p=>p.ms===3600).progress));
 const brushRestHorizontal=phases.filter(p=>p.rabbit.pet).every(p=>p.brushLaid===1&&Math.abs(p.brushAngle+84.3)<.01);
 const loadedPhotos=await page.evaluate(async()=>Promise.all([...document.querySelectorAll('image[id^="china-"]')].map(e=>new Promise(resolve=>{const img=new Image();img.onload=()=>resolve({id:e.id,loaded:img.naturalWidth>0});img.onerror=()=>resolve({id:e.id,loaded:false});img.src=e.getAttribute('href');}))));
 const layout=[];
 for(const size of [{width:1920,height:1080},{width:1440,height:900},{width:1024,height:768},{width:768,height:1024},{width:601,height:900},{width:390,height:844},{width:320,height:740}]){
  await page.setViewportSize(size);await page.waitForTimeout(70);await page.evaluate(()=>window.maximAnimation.seek(2300));
  layout.push(await page.evaluate(()=>{
   const at=id=>document.getElementById(id),toViewport=(id,x,y)=>new DOMPoint(x,y).matrixTransform(at(id).getCTM());
   const corners=[[611,599],[1229,602],[1292,667],[551,668]].map(p=>toViewport('desktop',...p));
   const inside=p=>{let sign=0;for(let i=0;i<4;i++){const a=corners[i],b=corners[(i+1)%4],v=(b.x-a.x)*(p.y-a.y)-(b.y-a.y)*(p.x-a.x);if(Math.abs(v)<1)continue;const s=Math.sign(v);if(sign&&s!==sign)return false;sign=s;}return true;};
   const cup=[[548,623],[598,623],[573,628]].map(p=>toViewport('tea',...p));
   const organizer=[[1233,590],[1256,590],[1244,594]].map(p=>toViewport('brush-organizer',...p));
   const dock=document.querySelector('.studio-dock').getBoundingClientRect();
   const buttons=[...document.querySelectorAll('.dock-item')].map(e=>e.getBoundingClientRect());
   const papers=[...document.querySelectorAll('.dock-icon,.paper-scrap')].map(e=>e.getBoundingClientRect());
   const linksHit=[...document.querySelectorAll('.dock-item')].every(e=>{const r=e.getBoundingClientRect();return document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)?.closest('.dock-item')===e;});
   return {width:innerWidth,height:innerHeight,layout:window.maximAnimation.getState().layout,overflow:document.documentElement.scrollWidth>innerWidth,cupOnDesk:cup.every(inside),organizerOnDesk:organizer.every(inside),dockInside:dock.left>=0&&dock.right<=innerWidth&&dock.bottom<=innerHeight,dockCentered:Math.abs((dock.left+dock.right)/2-innerWidth/2)<.1,tapTargets:buttons.every(r=>r.width>=44&&r.height>=44),papersInside:papers.every(r=>r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight),linksHit,intuitivePaperButtons:[...document.querySelectorAll('.dock-item')].every(e=>{const label=e.querySelector('.dock-label'),paper=e.querySelector('.dock-icon');return label&&label.textContent.trim()&&label.getBoundingClientRect().width>0&&parseFloat(getComputedStyle(paper).borderTopWidth)>=2&&getComputedStyle(e).cursor==='pointer';})};
  }));
  if(size.width===390){await page.screenshot({path:path.join(out,'mobile.png')});await page.evaluate(()=>maximAnimation.seek(6000));await page.screenshot({path:path.join(out,'mobile-petting.png')});}
 }
 const rabbitClearance=[];
 for(const mobile of [false,true]){
  await page.setViewportSize(mobile?{width:390,height:844}:{width:1920,height:1080});await page.waitForTimeout(70);
  rabbitClearance.push(await page.evaluate(()=>{
   const mobile=maximAnimation.getState().layout==='mobile',plantX=512+(mobile?175:0);let nearest=Infinity,overlaps=0,leftGap=Infinity,leftPhase=0;
   for(let ms=0;ms<6000;ms+=10){
    const r=maximAnimation.seek(ms).rabbit;nearest=Math.min(nearest,Math.hypot((r.x-plantX)/(42+48*r.scale),(r.y-824)/(12+8*r.scale)));
    const intersectsY=r.y+10*r.scale>794&&r.y-62*r.scale<833;
    const intersectsX=r.x+48*r.scale>plantX-42&&r.x-48*r.scale<plantX+42;
    if(intersectsY&&intersectsX)overlaps++;
    if(r.x<plantX&&r.y>800&&r.y<835){const gap=plantX-42-r.x-48*r.scale;if(gap<leftGap){leftGap=gap;leftPhase=ms;}}
   }
   maximAnimation.seek(leftPhase);
   return {mobile,footprintSeparation:nearest,leftGap,silhouetteOverlaps:overlaps};
  }));
  await page.screenshot({path:path.join(out,mobile?'rabbit-left-mobile.png':'rabbit-left-desktop.png')});
 }
 await page.setViewportSize({width:1920,height:1080});await page.waitForTimeout(80);await page.evaluate(()=>maximAnimation.seek(6000));
 const dragResults=[];
 for(const selector of ['[data-draggable="paper-about"]','[data-draggable="scrap-0"]','#floor-plant']){
  const node=page.locator(selector),before=await node.boundingBox();
  const point=selector==='#floor-plant'?await page.evaluate(()=>{const e=document.getElementById('floor-plant');const p=new DOMPoint(+e.dataset.roomX,+e.dataset.roomY-12).matrixTransform(document.getElementById('studio').getScreenCTM());return {x:p.x,y:p.y};}):{x:before.x+before.width/2,y:before.y+before.height/2};
  await page.mouse.move(point.x,point.y);await page.mouse.down();await page.mouse.move(point.x+90,point.y-35,{steps:8});await page.mouse.up();const after=await node.boundingBox();
  dragResults.push({selector,moved:Math.hypot(after.x-before.x,after.y-before.y)>15,noDialog:await page.locator('dialog[open]').count()===0});
 }
 const savedTree=await page.locator('#floor-plant').getAttribute('transform');await page.reload({waitUntil:'networkidle'});
 const positionsRestored=savedTree===await page.locator('#floor-plant').getAttribute('transform');
 await page.locator('#floor-plant').focus();const keyboardBefore=+(await page.locator('#floor-plant').getAttribute('data-room-x'));await page.keyboard.press('ArrowRight');const keyboardMoves=+(await page.locator('#floor-plant').getAttribute('data-room-x'))===keyboardBefore+5;
 await page.evaluate(()=>maximAnimation.setLayout(true));const forcedMobileInside=await page.evaluate(()=>{const r=document.querySelector('.workspace').getBoundingClientRect();return [...document.querySelectorAll('.dock-icon')].every(e=>{const p=e.getBoundingClientRect();return p.left>=r.left&&p.right<=r.right&&p.top>=r.top&&p.bottom<=r.bottom;});});await page.evaluate(()=>maximAnimation.setLayout(false));
 const touchContext=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true}),touchPage=await touchContext.newPage();await touchPage.goto('http://127.0.0.1:8765/?clean',{waitUntil:'networkidle'});
 const touchNode=touchPage.locator('[data-draggable="paper-about"]'),touchBefore=await touchNode.boundingBox(),cdp=await touchContext.newCDPSession(touchPage);
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:touchBefore.x+34,y:touchBefore.y+38}]});
 for(let i=1;i<=6;i++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:touchBefore.x+34+i*8,y:touchBefore.y+38-i*7}]});
 await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});const touchAfter=await touchNode.boundingBox(),touchDrag=Math.hypot(touchBefore.x-touchAfter.x,touchBefore.y-touchAfter.y)>20&&await touchPage.locator('dialog[open]').count()===0;
 const treeTouchBefore=await touchPage.locator('#floor-plant').getAttribute('transform'),treeTouchPoint=await touchPage.evaluate(()=>{const e=document.getElementById('floor-plant'),p=new DOMPoint(+e.dataset.roomX,+e.dataset.roomY-12).matrixTransform(document.getElementById('studio').getScreenCTM());return {x:p.x,y:p.y};});
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[treeTouchPoint]});for(let i=1;i<=6;i++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:treeTouchPoint.x+i*8,y:treeTouchPoint.y-i*2}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});const touchTree=treeTouchBefore!==await touchPage.locator('#floor-plant').getAttribute('transform');await touchContext.close();
 const navigation=[];
 for(const section of ['about','lessons','prices','progress']){
  await page.locator(`[data-section="${section}"]`).click();await page.locator(`#${section}-window`).waitFor({state:'visible'});
  navigation.push({section,open:await page.locator(`#${section}-window`).evaluate(d=>d.open),populated:await page.locator(`#${section}-window .window-content`).evaluate(d=>d.textContent.trim().length>200&&Boolean(d.querySelector('h1')))});
  if(section==='about')await page.screenshot({path:path.join(out,'about-window.png'),animations:'disabled'});
  await page.keyboard.press('Escape');await page.locator(`#${section}-window`).waitFor({state:'hidden'});
 }
 await page.goto('file:///'+root.replaceAll('\\','/')+'/index.html?clean',{waitUntil:'load'});
 await page.locator('[data-section="about"]').click();await page.locator('#about-window').waitFor({state:'visible'});await page.keyboard.press('Escape');await page.locator('#about-window').waitFor({state:'hidden'});
 const offlineWorks=await page.evaluate(()=>Boolean(window.maximAnimation&&document.querySelector('.studio-dock')));
 await page.emulateMedia({reducedMotion:'reduce'});await page.reload({waitUntil:'networkidle'});
 const frozenA=await page.locator('#studio-scene').evaluate(e=>e.outerHTML);await page.waitForTimeout(150);const frozenB=await page.locator('#studio-scene').evaluate(e=>e.outerHTML);
 const singleHand=phases.every(p=>p.emptyHandOpacity===0||p.emptyHandOpacity===1);
 const easterEggs=await checkEasterEggs(browser);
 const report={designChecks:'See .taste-skill/gate.json and preview/content/check.json. Impeccable engine unavailable; local captures used.',duration:12000,phases:phases.length,uniqueIds,offlineWorks,loopEqual,petWritingFrozen,brushRestHorizontal,singleHand,loadedPhotos,dragResults,touchDrag,touchTree,keyboardMoves,positionsRestored,forcedMobileInside,maxContactError:Math.max(...phases.filter(p=>p.writing).map(p=>p.contactError)),maxSleeveJointGap:Math.max(...phases.map(p=>p.jointGap)),minSleeveArea:Math.min(...phases.map(p=>p.minArea)),unreachable:phases.filter(p=>!p.reachable).map(p=>({ms:p.ms,index:p.index,error:p.contactError})),rigid:phases.every(p=>p.faceRigid&&p.armRigid),rabbitMoves:new Set(phases.map(p=>p.rabbit.x.toFixed(2))).size>20,rabbitClearance,layout,navigation,reducedMotionStatic:frozenA===frozenB,browserErrors:errors,externalRequests:requests.filter(u=>!u.startsWith('http://127.0.0.1:8765/')&&!u.startsWith('file:'))};
 report.easterEggs=easterEggs;fs.writeFileSync(path.join(out,'studio-check.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report,null,2));
 // The Impeccable engine could not start. Capture the same rendered region
 // with Playwright for a separate visual review, including reduced motion.
 const reviewTimes=[0,100,3500,3600,3800,4000,4200,4500,4800,5100,5800,6500,7600,8000,8500,8900,9300,9600,10800,11900,12000];
 for(const reduced of process.argv.includes('--no-captures')?[]:[false,true]){
  const dir=path.join(root,'.impeccable/review/motion',reduced?'reduced':'normal');fs.mkdirSync(dir,{recursive:true});
  const context=await browser.newContext({viewport:{width:1920,height:1080}}),capture=await context.newPage();
  await capture.emulateMedia({reducedMotion:reduced?'reduce':'no-preference'});await capture.goto('http://127.0.0.1:8765/?clean',{waitUntil:'networkidle'});
  const frames=[],full=[],detail=[];
  for(const [i,ms] of reviewTimes.entries()){
   const pose=await capture.evaluate(ms=>maximAnimation.seek(ms),reduced?0:ms),file=path.join(dir,`frame-${String(i).padStart(2,'0')}.png`);
   await capture.screenshot({path:file});frames.push({index:i,timeMs:ms,path:file,rabbit:pose.rabbit,brushLaid:pose.brushLaid,writing:pose.writing.writing});
   full.push({input:await sharp(file).resize(480,270).png().toBuffer(),left:i%4*480,top:Math.floor(i/4)*270});
   detail.push({input:await sharp(file).extract({left:1000,top:560,width:400,height:300}).png().toBuffer(),left:i%4*400,top:Math.floor(i/4)*300});
  }
  await sharp({create:{width:1920,height:Math.ceil(frames.length/4)*270,channels:3,background:'#522c27'}}).composite(full).png().toFile(path.join(dir,'filmstrip.png'));
  await sharp({create:{width:1600,height:Math.ceil(frames.length/4)*300,channels:3,background:'#522c27'}}).composite(detail).png().toFile(path.join(dir,'detail-filmstrip.png'));
  let timing=null;
  if(!reduced)timing=await capture.evaluate(async()=>{maximAnimation.play();const times=[];let last;await new Promise(resolve=>{const sample=now=>{if(last)times.push(now-last);last=now;if(times.length>=90)resolve();else requestAnimationFrame(sample);};requestAnimationFrame(sample);});maximAnimation.pause();const sorted=times.slice().sort((a,b)=>a-b);return {samples:times.length,medianMs:sorted[Math.floor(sorted.length/2)],p95Ms:sorted[Math.floor(sorted.length*.95)]};});
  const evidence={interaction:'12-second room loop: write, lay brush down, rabbit hops onto knee, left hand pets it, rabbit returns, recover brush and resume',region:'.workspace',reducedMotion:reduced,setup:[],capture:'Deterministic Playwright/Edge seeks, replacing unavailable Impeccable engine',durationMs:12000,frames,timing,findings:[],limitations:['Emulated desktop viewport; no physical phone or GPU profiling. Snapshots prove states, not every intervening painted frame.'],thesis:{focalMoment:'A small rabbit visits the Chinese teacher while handwriting pauses.',continuity:'The pen is placed on the desk before the bunny reaches the knee, then recovered before ink resumes. Original face/body and sleeve mesh remain.',feedback:'Paper and tree drag with pointer capture; a short click retains navigation. Keyboard arrows move objects.',budget:'Existing SVG and raster assets, no new animation library, one 12-second clock.'}};
  fs.writeFileSync(path.join(dir,'report.json'),JSON.stringify(evidence,null,2));
  fs.writeFileSync(path.join(dir,'index.html'),`<!doctype html><html lang="ru"><meta charset="utf-8"><title>Проверка цикла</title><style>body{margin:0;background:#34221e;color:#eedab0;font:16px sans-serif}img{display:block;width:100%;max-height:90vh;object-fit:contain}input{width:95%;margin:12px}output{margin:12px}</style><img id="frame" src="frame-00.png"><input id="time" type="range" min="0" max="${frames.length-1}" value="0"><output id="label">0 мс</output><script>const frames=${JSON.stringify(frames.map((f,i)=>({ms:f.timeMs,src:`frame-${String(i).padStart(2,'0')}.png`})))};time.oninput=()=>{frame.src=frames[time.value].src;label.textContent=frames[time.value].ms+' мс'};</script></html>`);
  await context.close();
 }
 await browser.close();
 if(!uniqueIds||!offlineWorks||!loopEqual||!petWritingFrozen||!brushRestHorizontal||!singleHand||loadedPhotos.some(p=>!p.loaded)||dragResults.some(r=>!r.moved||!r.noDialog)||!touchDrag||!touchTree||!keyboardMoves||!positionsRestored||!forcedMobileInside||report.maxContactError>1||report.maxSleeveJointGap>.001||report.minSleeveArea<=0||!report.rigid||report.unreachable.length||rabbitClearance.some(r=>r.footprintSeparation<=1||r.leftGap<=0||r.silhouetteOverlaps)||layout.some(x=>x.overflow||!x.cupOnDesk||!x.organizerOnDesk||!x.dockInside||!x.dockCentered||!x.tapTargets||!x.papersInside||!x.linksHit||!x.intuitivePaperButtons)||navigation.some(x=>!x.populated)||errors.length||!report.reducedMotionStatic)process.exitCode=1;
})().catch(e=>{console.error(e);process.exit(1);});
async function checkEasterEggs(browser){
 const checks={},errors=[],captureRoot=path.join(root,'.impeccable/review/easter-eggs');fs.mkdirSync(captureRoot,{recursive:true});
 const open=async(options={})=>{const context=await browser.newContext({viewport:{width:1920,height:1080},...options}),page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));await page.goto('http://127.0.0.1:8765/?clean',{waitUntil:'networkidle'});return {context,page};};
 const drop=async(page,section)=>{const e=page.locator(`[data-section="${section}"]`),r=await e.boundingBox(),b=await page.locator('.wastebasket').boundingBox();await page.mouse.move(r.x+r.width/2,r.y+r.height/2);await page.mouse.down();await page.mouse.move(b.x+b.width/2+(b.width*.55+10)*.8,b.y+b.height*.24);await page.mouse.up();await page.waitForFunction(id=>Boolean(document.querySelector(`[data-section="${id}"]`).dataset.discardState),section);};
 for(const reduced of [false,true]){
  const {context,page}=await open();await page.emulateMedia({reducedMotion:reduced?'reduce':'no-preference'});await page.evaluate(()=>maximAnimation.seek(0));
  const dir=path.join(captureRoot,reduced?'reduced':'normal');fs.mkdirSync(dir,{recursive:true});const node=page.locator('[data-section="about"]'),home=await node.boundingBox(),frames=[];
  await page.evaluate(()=>{window.__paperEvents=[];const e=document.querySelector('[data-section="about"]');let start=0;new MutationObserver(()=>{if(e.dataset.discardStarted)start=+e.dataset.discardStarted;window.__paperEvents.push({state:e.dataset.discardState||'ready',ms:performance.now()-start});}).observe(e,{attributes:true,attributeFilter:['data-discard-state']});});
  const shot=async(ms)=>{const file=path.join(dir,`frame-${String(frames.length).padStart(2,'0')}.png`);const before=await page.evaluate(()=>performance.now());await page.screenshot({path:file,clip:{x:600,y:920,width:500,height:160}});const after=await page.evaluate(()=>performance.now());frames.push({path:file,timeMs:ms<0?-1:ms+(after-before)/2,captureWindowMs:ms<0?null:[ms,ms+after-before],captureDurationMs:after-before,state:await node.getAttribute('data-discard-state')||'ready'});};
  await shot(-1);await drop(page,'about');const started=+(await node.getAttribute('data-discard-started'));
  for(const due of [50,170,340,650,1500,2700,2850,3100]){const wait=due-await page.evaluate(start=>performance.now()-start,started);if(wait>0)await page.waitForTimeout(wait);await shot(await page.evaluate(start=>performance.now()-start,started));}
  const after=await node.boundingBox(),events=await page.evaluate(()=>window.__paperEvents),returnEvent=events.find(e=>e.state==='ready');
  checks[reduced?'reducedPaperRestores':'paperRestores']=Boolean(returnEvent&&returnEvent.ms>=2500&&returnEvent.ms<=3100&&Math.abs(after.x-home.x)<1&&Math.abs(after.y-home.y)<1&&!await node.evaluate(e=>e.inert));
  checks[reduced?'reducedDiscardNoNavigation':'discardNoNavigation']=await page.locator('dialog[open]').count()===0;
  const composites=[];for(const [i,frame] of frames.entries())composites.push({input:await sharp(frame.path).png().toBuffer(),left:i%3*500,top:Math.floor(i/3)*160});
  await sharp({create:{width:1500,height:Math.ceil(frames.length/3)*160,channels:3,background:'#522c27'}}).composite(composites).png().toFile(path.join(dir,'filmstrip.png'));
  const details=[];for(const [i,frame] of frames.entries())details.push({input:await sharp(frame.path).png().toBuffer(),left:i%3*500,top:Math.floor(i/3)*160});
  await sharp({create:{width:1500,height:Math.ceil(frames.length/3)*160,channels:3,background:'#522c27'}}).composite(details).png().toFile(path.join(dir,'detail-filmstrip.png'));
  fs.writeFileSync(path.join(dir,'report.json'),JSON.stringify({interaction:'Drag the about paper near the wastebasket: crumple, discard, return',region:'Floor papers and basket: viewport clip x600,y920,width500,height160',reducedMotion:reduced,setup:['Scene clock paused at0 to isolate the paper interaction'],frames,events,findings:[],limitations:['Real Edge animation screenshots; emulated viewport and touch, no physical phone profiling'],thesis:{focalMoment:'A disposable-looking navigation sheet crumples into the basket and magically returns after2.8seconds.',continuity:'The same link returns to its pre-drag position and remains available.',feedback:'Crumple, short arc into basket, hidden wait, quiet reappearance.',budget:'Local SVG plus Web Animations transforms and opacity; no new runtime.'}},null,2));
  if(!reduced){
   for(const section of ['lessons','prices','progress'])await drop(page,section);
   await page.waitForTimeout(600);await page.setViewportSize({width:390,height:844});await page.waitForFunction(()=>[...document.querySelectorAll('.dock-item')].every(e=>!e.dataset.discardState));
   checks.allFourReturn=await page.locator('.dock-item').count()===4&&await page.locator('[data-discard-state]').count()===0;
   checks.resizeDuringDiscard=await page.locator('.dock-item').evaluateAll(nodes=>nodes.every(e=>{const r=e.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight;}));
   checks.courseLabel=await page.locator('[data-section="lessons"] .dock-icon').getAttribute('data-word')==='课程';await page.locator('[data-section="lessons"]').click();checks.courseOpens=await page.locator('#lessons-window').evaluate(e=>e.open);await page.keyboard.press('Escape');
  }else{await page.evaluate(()=>maximAnimation.play());await page.mouse.move(300,940);await page.mouse.move(430,950);await page.waitForTimeout(80);checks.reducedFollowSuppressed=await page.evaluate(()=>maximAnimation.getState().follow===null);}
  await context.close();
 }
 const {context,page}=await open();await page.evaluate(()=>{maximAnimation.seek(1000);maximAnimation.play();});await page.mouse.move(300,950);await page.mouse.move(450,960);
 await page.waitForFunction(()=>maximAnimation.getState().follow?.stage==='chase');const start=await page.evaluate(()=>performance.now()-maximAnimation.getState().follow.elapsed),initial=await page.evaluate(()=>maximAnimation.getState()),feetAtStart=await page.locator('#bunny-feet').getAttribute('transform');
 const bunnyFrames=[];
 for(let i=0;i<7;i++){await page.mouse.move(i%2?1450:350,960-i%2*12);await page.waitForTimeout(420);if(i===2){const file=path.join(captureRoot,'follow-desktop.png');await page.screenshot({path:file});bunnyFrames.push({path:file,state:await page.evaluate(()=>maximAnimation.getState())});}}
 await page.waitForFunction(()=>maximAnimation.getState().follow?.stage==='return',{},{timeout:6500});const followedMs=await page.evaluate(start=>performance.now()-start,start);await page.evaluate(()=>maximAnimation.pause());
 checks.fiveSecondDeadline=followedMs>=4900&&followedMs<=5350;checks.runningFeetAnimate=feetAtStart!==await page.locator('#bunny-feet').getAttribute('transform');checks.followsMovingCursor=await page.evaluate(initial=>Math.hypot(maximAnimation.getState().pose.rabbit.x-initial.x,maximAnimation.getState().pose.rabbit.y-initial.y)>100,initial.pose.rabbit);
 await page.evaluate(()=>{maximAnimation.advance(1800);const state=maximAnimation.getState();maximAnimation.advance(Math.max(0,2400-state.follow.elapsed));});
 const pet=await page.evaluate(()=>maximAnimation.getState());checks.returnsForPet=pet.follow?.stage==='visit'&&pet.pose.rabbit.onLap&&pet.pose.rabbit.pet&&pet.pose.brushLaid===1&&!pet.pose.writing.writing;
 checks.inkPreserved=JSON.stringify(pet.pose.writing.progress)===JSON.stringify(initial.pose.writing.progress);const petFile=path.join(captureRoot,'follow-petting.png');await page.screenshot({path:petFile});bunnyFrames.push({path:petFile,state:pet});
 await page.evaluate(()=>{const s=maximAnimation.getState();maximAnimation.advance(6000-s.follow.elapsed);});const resumed=await page.evaluate(()=>maximAnimation.getState());checks.resumesOriginalStroke=resumed.follow===null&&JSON.stringify(resumed.pose.writing.progress)===JSON.stringify(initial.pose.writing.progress)&&resumed.pose.brushLaid===0;
 await page.evaluate(()=>maximAnimation.advance(3100));checks.noDuplicateVisit=await page.evaluate(()=>!maximAnimation.getState().pose.rabbit.onLap&&!maximAnimation.getState().pose.petPause);
 await context.close();
 const mobile=await open({viewport:{width:390,height:844},hasTouch:true,isMobile:true}),mp=mobile.page,cdp=await mobile.context.newCDPSession(mp);await mp.evaluate(()=>{maximAnimation.seek(0);maximAnimation.play()});
 const paper=mp.locator('[data-section="about"]'),p=await paper.boundingBox(),bin=await mp.locator('.wastebasket').boundingBox();await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:p.x+p.width/2,y:p.y+p.height/2}]});
 for(let i=1;i<=6;i++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:p.x+p.width/2+(bin.x+bin.width/2-p.x-p.width/2)*i/6,y:p.y+p.height/2+(bin.y+bin.height*.24-p.y-p.height/2)*i/6}]});
 await mp.waitForFunction(()=>Boolean(document.querySelector('[data-section="about"]').dataset.discardState));await mp.waitForTimeout(3000);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await mp.waitForTimeout(120);
 checks.touchDiscardReturns=await paper.evaluate(e=>!e.dataset.discardState&&!e.inert&&getComputedStyle(e).visibility==='visible');checks.longTouchNoNavigation=await mp.locator('dialog[open]').count()===0;checks.dragDoesNotStartChase=await mp.evaluate(()=>maximAnimation.getState().follow===null);
 await mp.evaluate(()=>{maximAnimation.seek(500);maximAnimation.play();});await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:300,y:600}]});for(let i=1;i<=6;i++)await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:300-i*23,y:600+i*12}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await mp.waitForTimeout(80);await mp.evaluate(()=>maximAnimation.pause());
 const touchStart=await mp.evaluate(()=>maximAnimation.getState());checks.touchStartsFollow=touchStart.follow?.stage==='chase';await mp.evaluate(()=>maximAnimation.advance(1800));checks.followsFinger=await mp.evaluate(()=>maximAnimation.getState().pose.rabbit.x<1000);
 const mobileFollow=path.join(captureRoot,'follow-mobile.png');await mp.screenshot({path:mobileFollow});bunnyFrames.push({path:mobileFollow,state:await mp.evaluate(()=>maximAnimation.getState())});
 await mp.evaluate(()=>{const s=maximAnimation.getState();maximAnimation.advance(5000-s.follow.elapsed);maximAnimation.advance(1800);const v=maximAnimation.getState();maximAnimation.advance(Math.max(0,2400-v.follow.elapsed));});checks.mobileReturnsForPet=await mp.evaluate(()=>maximAnimation.getState().pose.rabbit.pet&&maximAnimation.getState().pose.brushLaid===1);
 const mobilePet=path.join(captureRoot,'pet-mobile.png');await mp.screenshot({path:mobilePet});bunnyFrames.push({path:mobilePet,state:await mp.evaluate(()=>maximAnimation.getState())});await mobile.context.close();
 checks.noBrowserErrors=errors.length===0;const result={checks,followedMs,errors,bunnyFrames};fs.writeFileSync(path.join(out,'easter-eggs-check.json'),JSON.stringify(result,null,2));
 const failures=Object.entries(checks).filter(([,ok])=>!ok);if(failures.length)throw Error('Easter egg checks failed: '+failures.map(([name])=>name).join(', '));return {checks,followedMs};
}
