const fs=require('node:fs'),path=require('node:path');
const modules='C:/Users/Пользователь/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules';
const {chromium}=require(modules+'/playwright'),sharp=require(modules+'/sharp');
const root=path.resolve(__dirname,'..'),out=path.join(root,'.impeccable/review/weight-wave');fs.mkdirSync(out,{recursive:true});
const report={checks:{},errors:[]};
const check=(name,value)=>{report.checks[name]=Boolean(value);if(!value)console.log('FAIL',name);};
(async()=>{const browser=await chromium.launch({channel:'msedge',headless:true});try{
 for(const reduced of [false,true]){
  const p=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:reduced?'reduce':'no-preference'});p.on('pageerror',e=>report.errors.push(e.message));
  await p.clock.install({time:new Date('2026-01-01T10:00:00Z')});await p.clock.pauseAt(new Date('2026-01-01T10:00:01Z'));
  await p.goto('http://127.0.0.1:8765/?clean',{waitUntil:'networkidle'});
  await p.evaluate(async()=>{await Promise.all([document.fonts.load('36px Wayward','Стоимость занятий'),document.fonts.load('16px Manrope','Русский'),document.fonts.load('16px "Noto Sans SC"','价格')]);await document.fonts.ready;});
  check('WaywardLoaded'+reduced,await p.evaluate(()=>document.fonts.check('36px Wayward','Максим')));
  check('sourceSpringValues'+reduced,await p.evaluate(()=>{const s=getComputedStyle(document.documentElement);return s.getPropertyValue('--wave-letter-spring').trim()==='260 22'&&s.getPropertyValue('--wave-focus-spring').trim()==='150 22';}));
  const dir=path.join(out,reduced?'reduced':'normal');fs.mkdirSync(dir,{recursive:true});
  const frames=[],clip={x:245,y:140,width:750,height:120};
  const data=()=>p.evaluate(()=>{const h=document.querySelector('#prices-window h1'),r=h?.getBoundingClientRect();return {ms:performance.now()-window.__origin,state:WeightWave.getState(),heading:h?.querySelector('.weight-wave-source')?.textContent||h?.textContent,box:r?{x:r.x,y:r.y,width:r.width,height:r.height}:null,weights:[...h?.querySelectorAll('.weight-wave-glyph')||[]].map(n=>({weight:+n.style.fontWeight,stroke:parseFloat(n.style.webkitTextStrokeWidth||0),opacity:+n.style.opacity}))};});
  const shot=async label=>{const file=`${String(frames.length).padStart(2,'0')}-${label}.png`;await p.screenshot({path:path.join(dir,file),clip});frames.push({file,label,...await data()});};
  await p.evaluate(()=>window.__origin=performance.now());await shot('before');await p.evaluate(()=>document.querySelector('[data-section=prices]').click());
  await p.clock.runFor(34);await shot('first');
  for(const ms of [200,650,1200,1800,2300,3000,4000,4600]){const now=await p.evaluate(()=>performance.now()-window.__origin);if(now<ms)await p.clock.runFor(ms-now);await shot('auto-'+ms);}
  check('textNeverChanges'+reduced,frames.slice(1).every(f=>f.heading==='Стоимость занятий'));
  const settled=frames.slice(2).filter(f=>f.box);check('geometryStable'+reduced,settled.every(f=>Math.abs(f.box.width-settled[0].box.width)<.1&&Math.abs(f.box.height-settled[0].box.height)<.1));
  if(reduced){check('reducedHasNoWave',frames.every(f=>f.state.active===0));check('reducedControlDisabled',await p.locator('#prices-window [data-wave-toggle]').isDisabled());}
  else{
   check('autoplayChangesWeight',Math.max(...frames.flatMap(f=>f.weights.map(g=>g.stroke)))-Math.min(...frames.flatMap(f=>f.weights.map(g=>g.stroke)))>.3);
   check('noScrambleLoaded',await p.evaluate(()=>!window.ScrambleText&&!document.querySelector('script[src="scramble.js"]')));
   const glyph=p.locator('#prices-window h1 .weight-wave-glyph').last(),r=await glyph.boundingBox();await p.mouse.move(r.x+r.width/2,r.y+r.height/2);await p.clock.runFor(700);await shot('hover-right');
   const weights=(await data()).weights;check('pointerMovesPeakRight',Math.max(...weights.slice(-5).map(x=>x.stroke))>Math.max(...weights.slice(0,5).map(x=>x.stroke))+.2);
   await p.evaluate(()=>document.querySelector('#prices-window [data-wave-toggle]').click());await p.clock.runFor(17);await shot('paused');const text=await p.locator('#prices-window .window-content').innerHTML();await p.clock.runFor(2000);await shot('paused-held');check('pauseIsStable',text===await p.locator('#prices-window .window-content').innerHTML()&&await p.evaluate(()=>WeightWave.getState().active===0));
   await p.evaluate(()=>document.querySelector('#prices-window [data-wave-toggle]').click());await p.clock.runFor(34);await p.screenshot({clip});await p.clock.runFor(100);check('resumeWorks',await p.evaluate(()=>WeightWave.getState().active>0));
  }
  check('HSKIsFittedBackground'+reduced,await p.locator('#prices-window .window-content').evaluate(e=>{const s=getComputedStyle(e);return s.borderImageSource.includes('hsk-text-frame.webp')&&s.borderImageSlice.includes('fill');}));
  check('priceRemainsLarge'+reduced,await p.locator('#prices-window .price strong').first().evaluate(e=>parseFloat(getComputedStyle(e).fontSize)>=40));
  if(!reduced){await p.evaluate(()=>document.querySelector('#prices-window .window-close').click());await p.clock.runFor(1000);await p.waitForTimeout(100);check('closeReleasesGlyphs',await p.evaluate(()=>WeightWave.getState().active===0));}
  fs.writeFileSync(path.join(dir,'report.json'),JSON.stringify({reducedMotion:reduced,clip,captureMode:'Real browser paints under Playwright virtual JS clock; not a physical-device performance measurement.',frames},null,2));
  const tiles=await Promise.all(frames.map(f=>sharp(path.join(dir,f.file)).resize({width:500}).png().toBuffer()));await sharp({create:{width:1000,height:80*Math.ceil(tiles.length/2),channels:3,background:'#f3e7cb'}}).composite(tiles.map((input,i)=>({input,left:(i%2)*500,top:Math.floor(i/2)*80}))).png().toFile(path.join(dir,'filmstrip.png'));
  await p.close();
 }
 const phone=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});phone.on('pageerror',e=>report.errors.push(e.message));await phone.goto('http://127.0.0.1:8765/?clean#lessons',{waitUntil:'networkidle'});await phone.screenshot({animations:'disabled'});await phone.waitForTimeout(500);check('phoneWaveActive',await phone.evaluate(()=>WeightWave.getState().active>0));const h=await phone.locator('#lessons-window h1').boundingBox();await phone.touchscreen.tap(h.x+h.width*.7,h.y+h.height*.5);await phone.waitForTimeout(300);await phone.locator('#lessons-window [data-wave-toggle]').tap();check('phonePauseWorks',await phone.evaluate(()=>WeightWave.getState().paused&&WeightWave.getState().active===0));await phone.screenshot({path:path.join(out,'mobile-lessons.png'),animations:'disabled'});await phone.locator('#lessons-window [data-language=zh]').tap();check('phoneLanguageWorks',await phone.locator('html').getAttribute('lang')==='zh');await phone.close();
 check('noJavaScriptErrors',report.errors.length===0);
 }finally{await browser.close();fs.writeFileSync(path.join(out,'check.json'),JSON.stringify(report,null,2));}
 console.log(JSON.stringify(report,null,2));if(Object.values(report.checks).some(v=>!v))process.exitCode=1;
})().catch(error=>{console.error(error.message);process.exitCode=1;});
