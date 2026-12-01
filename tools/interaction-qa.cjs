const {chromium} = require('C:/Users/Пользователь/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const fs=require('node:fs'), path=require('node:path');
const root=path.resolve(__dirname,'..'), out=path.join(root,'preview');
const assert=(condition, message)=>{ if(!condition) throw new Error(message); };
(async()=>{
 const browser=await chromium.launch({headless:true,channel:'msedge'});
 const page=await browser.newPage({viewport:{width:1920,height:1080}});
 await page.goto('http://127.0.0.1:8765/',{waitUntil:'networkidle'});
 await page.click('#toggle-motion');
 const pausedPhase=await page.locator('#studio-scene').getAttribute('data-phase');
 await page.waitForTimeout(120);
 assert(pausedPhase===await page.locator('#studio-scene').getAttribute('data-phase'),'Pause must hold phase');
 await page.click('#toggle-motion');
 await page.waitForTimeout(150);
 assert(pausedPhase!==await page.locator('#studio-scene').getAttribute('data-phase'),'Play must advance phase');
 await page.click('#toggle-settings');
 assert(await page.locator('#settings').isVisible(),'Settings should open');
 await page.locator('#wall-color').fill('#94302f');
 await page.locator('#light-color').fill('#d4a14f');
 const colors=await page.evaluate(()=>({wall:getComputedStyle(document.documentElement).getPropertyValue('--wall').trim(), light:getComputedStyle(document.documentElement).getPropertyValue('--light').trim()}));
 assert(colors.wall==='#94302f'&&colors.light==='#d4a14f','Color inputs must change scene');
 await page.locator('#motion-range').fill('0');
 const poses=await page.evaluate(()=>[window.maximAnimation.seek(0),window.maximAnimation.seek(1500)]);
 assert(poses[0].wrist.x===poses[1].wrist.x&&poses[0].wrist.y===poses[1].wrist.y,'Zero amplitude must disable writing motion');
 await page.click('#reset-settings');
 assert(await page.locator('#wall-color').inputValue()==='#d92d2a','Reset must restore wall');
 await page.keyboard.press('Escape');
 assert(!await page.locator('#settings').isVisible(),'Escape must close settings');
 await page.click('#mobile-preview');
 assert(await page.locator('#studio-scene').getAttribute('data-layout')==='mobile','Mobile preview must recompose');
 await page.click('#mobile-preview');
 assert(await page.locator('#studio-scene').getAttribute('data-layout')==='desktop','Desktop preview must restore');
 const contact=await page.evaluate(()=>{
  const scene=document.getElementById('studio-scene');
  const paper=document.getElementById('calligraphy-paper');
  const brush=document.getElementById('brush');
  const point=new DOMPoint(0,44);
  const samples=[];
  for(let ms=0;ms<=6000;ms+=50) {
   window.maximAnimation.seek(ms);
   const tip=point.matrixTransform(brush.getCTM()).matrixTransform(paper.getCTM().inverse());
   samples.push({ms,x:tip.x,y:tip.y,inside:tip.x>=0&&tip.x<=143&&tip.y>=0&&tip.y<=112});
  }
  return {allInside:samples.every(s=>s.inside),minX:Math.min(...samples.map(s=>s.x)),maxX:Math.max(...samples.map(s=>s.x)),minY:Math.min(...samples.map(s=>s.y)),maxY:Math.max(...samples.map(s=>s.y))};
 });
 assert(contact.allInside,'Brush tip must stay on paper');
 const blink=await page.evaluate(()=>{
  window.maximAnimation.seek(4650); const closed=document.querySelector('#eyes').getAttribute('transform');
  window.maximAnimation.seek(0); const open=document.querySelector('#eyes').getAttribute('transform');
  return {closed,open,different:closed!==open};
 });
 assert(blink.different,'Blink must close eyes');
 const bounds=[];
 for (const size of [{width:1920,height:1080},{width:390,height:844},{width:360,height:640},{width:430,height:932}]) {
  await page.setViewportSize(size);
  await page.evaluate(()=>window.maximAnimation.seek(0));
  const items=await page.evaluate(()=>{
   const ids=['straw-hat','head','brush','calligraphy-paper','computer','books','desk-lamp','writing-tools'];
   return ids.map(id=>{ const r=document.getElementById(id).getBoundingClientRect(); return {id,x:r.x,y:r.y,right:r.right,bottom:r.bottom,inside:r.x>=-1&&r.y>=-1&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1}; });
  });
  bounds.push({size,items});
  assert(items.every(item=>item.inside),`Essential objects clipped at ${size.width}: ${JSON.stringify(items.filter(i=>!i.inside))}`);
 }
 await page.setViewportSize({width:1920,height:1080});
 await page.goto('http://127.0.0.1:8765/?clean',{waitUntil:'networkidle'});
 await page.evaluate(()=>window.maximAnimation.play());
 const movingA=await page.screenshot();
 await page.waitForTimeout(350);
 const movingB=await page.screenshot();
 assert(!movingA.equals(movingB),'Rendered frames must change while playing');
 const report={pauseAndPlay:true,settingsAndReset:true,mobileToggle:true,blink,brushOnPaper:contact,essentialObjectBounds:bounds,renderedMotion:true};
 fs.writeFileSync(path.join(out,'interaction-report.json'),JSON.stringify(report,null,2));
 console.log(JSON.stringify(report,null,2));
 await browser.close();
})().catch(e=>{console.error(e);process.exit(1);});
