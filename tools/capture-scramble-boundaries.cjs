const fs=require('node:fs'),path=require('node:path');
const modules='C:/Users/Пользователь/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules';
const {chromium}=require(modules+'/playwright'),sharp=require(modules+'/sharp');
const root=path.resolve(__dirname,'..'),out=path.join(root,'.impeccable/review/hsk-scramble');
(async()=>{const browser=await chromium.launch({channel:'msedge',headless:true});try{
 for(const reduced of [false,true]){
  const p=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:reduced?'reduce':'no-preference'});
  await p.clock.install({time:new Date('2026-01-01T10:00:00Z')});await p.clock.pauseAt(new Date('2026-01-01T10:00:01Z'));
  await p.goto('http://127.0.0.1:8765/?clean',{waitUntil:'networkidle'});
  await p.evaluate(async()=>{await Promise.all([document.fonts.load('16px Manrope','Стоимость занятий'),document.fonts.load('16px "Noto Sans SC"','价格')]);await document.fonts.ready;});
  const dir=path.join(out,reduced?'reduced':'normal');fs.mkdirSync(dir,{recursive:true});
  for(const name of fs.readdirSync(dir))if(/^\d.*\.png$|^filmstrip\.png$/.test(name))fs.unlinkSync(path.join(dir,name));
  const clip={x:240,y:270,width:950,height:230},frames=[];
  const state=()=>p.evaluate(clip=>{let pending=0;for(const e of document.querySelectorAll('.scramble-cell:not(.settled)')){const r=e.getBoundingClientRect();if(r.right>clip.x&&r.left<clip.x+clip.width&&r.bottom>clip.y&&r.top<clip.y+clip.height)pending++;}return {ms:performance.now()-window.__origin,pending};},clip);
  const paint=async(label)=>{const buffer=await p.screenshot({clip,animations:'allow'}),s=await state();return {label,...s,buffer};};
  const save=shot=>{const file=`${String(frames.length).padStart(2,'0')}-${shot.label}.png`;fs.writeFileSync(path.join(dir,file),shot.buffer);frames.push({file,label:shot.label,ms:shot.ms,pending:shot.pending});};
  await p.evaluate(()=>window.__origin=performance.now());save(await paint('before'));
  await p.evaluate(()=>document.querySelector('[data-section=prices]').click());
  let first;
  for(let i=0;i<20;i++){await p.clock.runFor(1000/60);first=await paint('first-painted');if((await state()).pending>0||reduced)break;}
  save(first);
  if(!reduced){
   await p.clock.runFor(400);save(await paint('middle'));
   let previous=null,complete=false;
   for(let i=0;i<360;i++){
    await p.clock.runFor(1000/60);const s=await state();
    if(s.pending<=4){const shot=await paint(s.pending?'last-active':'first-settled');if(s.pending){previous=shot;}else if(previous){save(previous);save(shot);complete=true;break;}}
   }
   if(!complete)throw Error('No active-to-settled boundary found');
  }else{await p.clock.runFor(1000/60);save(await paint('next-painted'));}
  await p.clock.runFor(3000);save(await paint('held'));
  const report={reducedMotion:reduced,clip,captureMode:'Real browser paints under Playwright virtual JS clock, stepped at 60 Hz. Not a real-device performance measurement.',origin:'One performance.now() origin immediately before activation; never reset.',frames};
  fs.writeFileSync(path.join(dir,'report.json'),JSON.stringify(report,null,2));
  const images=await Promise.all(frames.map(f=>sharp(path.join(dir,f.file)).resize({width:475}).png().toBuffer()));
  await sharp({create:{width:950,height:115*Math.ceil(images.length/2),channels:3,background:'#f3e7cb'}}).composite(images.map((input,i)=>({input,left:(i%2)*475,top:Math.floor(i/2)*115}))).png().toFile(path.join(dir,'filmstrip.png'));
  console.log(reduced?'reduced':'normal',JSON.stringify(frames));await p.close();
 }
 }finally{await browser.close();}
})().catch(error=>{console.error(error.message);process.exitCode=1;});
