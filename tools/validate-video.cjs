const {chromium}=require('C:/Users/Пользователь/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const fs=require('node:fs'),path=require('node:path');
(async()=>{
 const b=await chromium.launch({headless:true,channel:'msedge'});
 const p=await b.newPage({viewport:{width:1920,height:1080}});
 await p.goto('http://127.0.0.1:8765/?clean');
 const result=await p.evaluate(async()=>{
  const v=document.createElement('video');v.muted=true;v.preload='auto';v.src=URL.createObjectURL(await (await fetch('exports/maxim-os-desktop.mp4')).blob());
  document.body.replaceChildren(v);v.style.cssText='width:100vw;height:100vh;object-fit:contain';
  await new Promise((r,j)=>{v.oncanplaythrough=r;v.onerror=()=>j(Error(JSON.stringify(v.error)));v.load();});
  const initial={time:v.currentTime,duration:v.duration,seekable:Array.from({length:v.seekable.length},(_,i)=>[v.seekable.start(i),v.seekable.end(i)]),buffered:Array.from({length:v.buffered.length},(_,i)=>[v.buffered.start(i),v.buffered.end(i)])};
  await v.play();
  await new Promise(r=>setTimeout(r,220));v.pause();
  const played=v.currentTime;
  v.currentTime=3;
  await new Promise(r=>{v.onseeked=r;});
  await new Promise(r=>setTimeout(r,100));
  const middle=v.currentTime;
  const quality=v.getVideoPlaybackQuality();
  const canvas=document.createElement('canvas');canvas.width=1920;canvas.height=1080;const ctx=canvas.getContext('2d');
  ctx.drawImage(v,0,0);const decodedFrame=canvas.toDataURL('image/png').split(',')[1];
  const decodedSamples=[];
  for(const time of [0,1.5,3,4.65,5.966666]) {
   v.currentTime=time;await new Promise(r=>{v.onseeked=r;});await new Promise(r=>setTimeout(r,80));
   ctx.drawImage(v,0,0);const wall=Array.from(ctx.getImageData(10,10,1,1).data),face=Array.from(ctx.getImageData(1029,555,1,1).data);
   decodedSamples.push({time:v.currentTime,wallRGB:wall.slice(0,3),faceRGB:face.slice(0,3),notBlack:wall[0]>100,characterVisible:face[1]>65});
  }
  return {initial,played,middle,end:v.currentTime,quality:{totalVideoFrames:quality.totalVideoFrames,droppedVideoFrames:quality.droppedVideoFrames},decodedSamples,decodedFrame,error:v.error};
 });
 fs.writeFileSync(path.resolve(__dirname,'../preview/video-decoded.png'),Buffer.from(result.decodedFrame,'base64'));delete result.decodedFrame;
 console.log(JSON.stringify(result,null,2));
 fs.writeFileSync(path.resolve(__dirname,'../preview/video-playback-report.json'),JSON.stringify(result,null,2));
 await p.screenshot({path:path.resolve(__dirname,'../preview/video-playback.png')});
 await b.close();
 if(result.error||result.played<=0||result.middle!==3||result.end<5.9||result.decodedSamples.some(s=>!s.notBlack||!s.characterVisible))process.exitCode=1;
})().catch(e=>{console.error(e);process.exit(1)});
