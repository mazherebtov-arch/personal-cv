const fs=require('node:fs'),path=require('node:path');
const modules='C:/Users/Пользователь/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules';
const {chromium}=require(modules+'/playwright'),sharp=require(modules+'/sharp');
const root=path.resolve(__dirname,'..'),out=path.join(root,'.impeccable/review/hsk-scramble');fs.mkdirSync(out,{recursive:true});
const report={checks:{},errors:[],viewer:[]};
const captureEvidence=!process.argv.includes('--no-captures');
const check=(key,value)=>{report.checks[key]=Boolean(value);if(!value)console.log('FAIL',key);};
(async()=>{const browser=await chromium.launch({channel:'msedge',headless:true,args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-features=CalculateNativeWinOcclusion']});try{
 for(const reduced of [false,true]){
  const context=await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:reduced?'reduce':'no-preference'}),p=await context.newPage();p.on('pageerror',e=>report.errors.push(e.message));
  await p.goto('http://127.0.0.1:8765/?clean',{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);await p.screenshot({animations:'disabled'});
  const dir=path.join(out,reduced?'reduced':'normal');fs.mkdirSync(dir,{recursive:true});
  const clip={x:240,y:270,width:950,height:230},frames=[];
  const capture=async(name)=>{const file=`${String(frames.length).padStart(2,'0')}-${name}.png`;await p.screenshot({...captureEvidence?{path:path.join(dir,file)}:{},clip});frames.push({file,ms:await p.evaluate(()=>performance.now()-window.__start),running:await p.locator('[data-scramble=running]').count(),settled:await p.locator('[data-scramble=settled]').count()});};
  await p.evaluate(()=>window.__start=performance.now());await capture('before');
  await p.locator('[data-section=prices]').click();await p.evaluate(()=>window.__start=performance.now());
  await capture('first');
  const geometry=await p.locator('#prices-window .price-note').first().boundingBox();
  for(const ms of [150,400,800,1400,2400,4200]){const delay=await p.evaluate(ms=>Math.max(0,ms-(performance.now()-window.__start)),ms);if(delay)await p.waitForTimeout(delay);await capture('at-'+ms);}
  const after=await p.locator('#prices-window .price-note').first().boundingBox();
  check((reduced?'reduced':'normal')+'StableGeometry',Math.abs(geometry.width-after.width)<.2&&Math.abs(geometry.height-after.height)<.2);
  check((reduced?'reduced':'normal')+'FinalTextRestored',await p.locator('#prices-window .price strong').first().textContent()==='2 000'&&await p.locator('.scramble-overlay').count()===0);
  const stable=await p.locator('#prices-window .window-content').innerHTML();await p.waitForTimeout(3000);await p.locator('#prices-window h1').hover();
  check((reduced?'reduced':'normal')+'NoDisappearOrHoverReplay',stable===await p.locator('#prices-window .window-content').innerHTML());
  await p.locator('#prices-window .window-close').click();await p.locator('#prices-window').waitFor({state:'hidden'});await p.locator('[data-section=prices]').click();await p.screenshot({animations:'disabled'});await p.waitForTimeout(200);
  check((reduced?'reduced':'normal')+'ReopenKeepsSettledText',await p.locator('[data-scramble=running]').count()===0);
  if(reduced)check('reducedNeverScrambles',frames.every(f=>f.running===0));
  else check('normalHasIntermediateScramble',frames.some(f=>f.running>0));
  if(captureEvidence){
   fs.writeFileSync(path.join(dir,'report.json'),JSON.stringify({reducedMotion:reduced,clip,frames},null,2));
   const images=await Promise.all(frames.map(f=>sharp(path.join(dir,f.file)).resize({width:475}).png().toBuffer()));
   await sharp({create:{width:950,height:115*Math.ceil(images.length/2),channels:3,background:'#f3e7cb'}}).composite(images.map((input,i)=>({input,left:(i%2)*475,top:Math.floor(i/2)*115}))).png().toFile(path.join(dir,'filmstrip.png'));
  }
  await context.close();
 }
 for(const size of [{width:1440,height:900},{width:390,height:844}]){
  const context=await browser.newContext({viewport:size,hasTouch:size.width===390,isMobile:size.width===390}),p=await context.newPage();p.on('pageerror',e=>report.errors.push(e.message));
  for(const id of ['hsk1','hsk2','hsk3','fashion','boya']){
   for(const mode of ['lesson','homework']){
    await p.goto(`http://127.0.0.1:8765/examples/viewer.html?lesson=${id}&mode=${mode}&lang=ru`,{waitUntil:'networkidle'});
    await p.waitForFunction(()=>document.querySelector('#material').getAttribute('aria-busy')==='false');
    const data=await p.evaluate(()=>({iframe:!!document.querySelector('#material iframe'),image:document.querySelector('#material img')?.naturalWidth||0,overflow:document.documentElement.scrollWidth>innerWidth,text:document.body.innerText,download:document.querySelector('#download').hidden?null:document.querySelector('#download').getAttribute('href')}));
    report.viewer.push({id,mode,size,...data,text:undefined});
    check(`${size.width}-${id}-${mode}`,!data.overflow&&(data.iframe||data.image>0)&&!data.text.includes('открыть материал'));
    if(!data.iframe){await p.locator('#page').selectOption({index:await p.locator('#page option').count()-1});await p.waitForFunction(()=>document.querySelector('#material img')?.complete);check(`${size.width}-${id}-${mode}-lastPage`,await p.locator('#next').isDisabled());}
    if(size.width===390||id==='fashion')await p.screenshot({path:path.join(out,`viewer-${id}-${mode}-${size.width}.png`)});
   }
  }
  await p.goto('http://127.0.0.1:8765/?clean#lessons',{waitUntil:'networkidle'});await p.screenshot({animations:'disabled'});await p.evaluate(()=>ScrambleText.settle());await p.locator('.lesson-examples').evaluate(e=>e.closest('dialog').scrollTop+=e.getBoundingClientRect().top-e.closest('dialog').getBoundingClientRect().top-80);await p.screenshot({path:path.join(out,`gallery-${size.width}.png`),animations:'disabled'});
  for(const image of await p.locator('.example-preview img').all()){await image.scrollIntoViewIfNeeded();await image.evaluate(img=>img.complete?Promise.resolve():new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=reject;}));}
  check(size.width+'GalleryHasFivePairs',await p.locator('.example-actions a').count()===10&&await p.locator('.example-preview img').evaluateAll(imgs=>imgs.every(x=>x.complete&&x.naturalWidth>0)));
  await context.close();
 }
 const p=await browser.newPage();
 for(const mode of ['lesson','homework']){await p.goto('file:///'+root.replaceAll('\\','/')+`/examples/viewer.html?lesson=boya&mode=${mode}`);await p.waitForFunction(()=>document.querySelector('#material img')?.naturalWidth>0);check('localFile-'+mode,true);}
 await p.close();
 check('noJavaScriptErrors',report.errors.length===0);
 }finally{await browser.close();fs.writeFileSync(path.join(out,'check.json'),JSON.stringify(report,null,2));}
 console.log(JSON.stringify({checks:report.checks,errors:report.errors,failures:Object.entries(report.checks).filter(([,v])=>!v).map(([k])=>k)},null,2));if(Object.values(report.checks).some(v=>!v))process.exitCode=1;
})().catch(e=>{console.error(e.message);process.exitCode=1;});
