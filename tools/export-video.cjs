/* Free offline H.264 export with the locally installed Edge WebCodecs encoder.
   Tiny single-track ISO BMFF writer. No ffmpeg, downloads, API, audio or npm. */
const {chromium}=require('C:/Users/Пользователь/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const output=path.join(root,'exports','maxim-os-desktop.mp4');
const U8=(...a)=>Buffer.from(a);
const U16=n=>{const b=Buffer.alloc(2);b.writeUInt16BE(n);return b;};
const U32=n=>{const b=Buffer.alloc(4);b.writeUInt32BE(n);return b;};
const Z=n=>Buffer.alloc(n);
const S=s=>Buffer.from(s,'ascii');
const box=(type,...contents)=>{const data=Buffer.concat(contents);return Buffer.concat([U32(8+data.length),S(type),data]);};
const full=(type,version,flags,...data)=>box(type,U8(version,(flags>>16)&255,(flags>>8)&255,flags&255),...data);
const matrix=()=>Buffer.concat([U32(0x10000),U32(0),U32(0),U32(0),U32(0x10000),U32(0),U32(0),U32(0),U32(0x40000000)]);

function muxAVC({samples,description,width,height,fps}) {
 const n=samples.length,timescale=90000,tick=timescale/fps,duration=n*tick;
 const ftyp=box('ftyp',S('isom'),U32(0x200),S('isomiso2avc1mp41'));
 const encoded=samples.map(s=>Buffer.from(s.data,'base64'));
 const mdat=box('mdat',...encoded);
 const mvhd=full('mvhd',0,0,U32(0),U32(0),U32(1000),U32(n/fps*1000),U32(0x10000),U16(0x100),Z(10),matrix(),Z(24),U32(2));
 const tkhd=full('tkhd',0,7,U32(0),U32(0),U32(1),U32(0),U32(n/fps*1000),Z(8),U16(0),U16(0),U16(0),U16(0),matrix(),U32(width*65536),U32(height*65536));
 const mdhd=full('mdhd',0,0,U32(0),U32(0),U32(timescale),U32(duration),U16(0x55c4),U16(0));
 const hdlr=full('hdlr',0,0,U32(0),S('vide'),Z(12),S('MAXIM.OS\0'));
 const vmhd=full('vmhd',0,1,U16(0),U16(0),U16(0),U16(0));
 const dinf=box('dinf',full('dref',0,0,U32(1),full('url ',0,1)));
 const name=Buffer.alloc(32); const encoderName=S('Local Edge H.264');name[0]=encoderName.length;encoderName.copy(name,1);
 const avc1=box('avc1',Z(6),U16(1),Z(16),U16(width),U16(height),U32(0x480000),U32(0x480000),U32(0),U16(1),name,U16(24),U16(0xffff),box('avcC',Buffer.from(description,'base64')));
 const stsd=full('stsd',0,0,U32(1),avc1);
 const stts=full('stts',0,0,U32(1),U32(n),U32(tick));
 const stsc=full('stsc',0,0,U32(1),U32(1),U32(n),U32(1));
 const stsz=full('stsz',0,0,U32(0),U32(n),...encoded.map(b=>U32(b.length)));
 const stco=full('stco',0,0,U32(1),U32(ftyp.length+8));
 const keys=samples.map((s,i)=>s.key?i+1:0).filter(Boolean);
 const stss=full('stss',0,0,U32(keys.length),...keys.map(U32));
 const stbl=box('stbl',stsd,stts,stsc,stsz,stco,stss);
 const mdia=box('mdia',mdhd,hdlr,box('minf',vmhd,dinf,stbl));
 const trak=box('trak',tkhd,mdia);
 return Buffer.concat([ftyp,mdat,box('moov',mvhd,trak)]);
}

(async()=>{
 const browser=await chromium.launch({headless:true,channel:'msedge'});
 const page=await browser.newPage({viewport:{width:1920,height:1080}});
 await page.goto('http://127.0.0.1:8765/?clean',{waitUntil:'networkidle'});
 const result=await page.evaluate(async()=>{
  const width=1920,height=1080,fps=30,frames=180;
  const config={codec:'avc1.420028',width,height,bitrate:6000000,framerate:fps,avc:{format:'avc'},latencyMode:'realtime'};
  if(!(await VideoEncoder.isConfigSupported(config)).supported) throw new Error('Local H.264 encoder unavailable');
  const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
  const ctx=canvas.getContext('2d');
  const samples=[];let description=null,encodeError=null;
  const base64=bytes=>{let str='';for(let p=0;p<bytes.length;p+=8192)str+=String.fromCharCode(...bytes.subarray(p,p+8192));return btoa(str);};
  const encoder=new VideoEncoder({output(chunk,metadata){
   const data=new Uint8Array(chunk.byteLength);chunk.copyTo(data);
   samples.push({data:base64(data),key:chunk.type==='key',timestamp:chunk.timestamp});
   if(metadata.decoderConfig?.description)description=base64(new Uint8Array(metadata.decoderConfig.description));
  },error(e){encodeError=e.message;}});
  encoder.configure(config);
  // Standalone SVG images cannot load external files. Embed each existing
  // local PNG once in the export clone; the project assets remain untouched.
  const embedded={};
  for(const el of document.querySelectorAll('#studio-scene image')) {
   const href=el.getAttribute('href');
   if(!embedded[href]) {
    const blob=await (await fetch(href)).blob();
    embedded[href]=await new Promise(resolve=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.readAsDataURL(blob);});
   }
  }
  for(let i=0;i<frames;i++) {
   window.maximAnimation.seek(i*1000/fps);
   const svg=document.querySelector('#studio-scene').cloneNode(true);
   svg.setAttribute('width',String(width));svg.setAttribute('height',String(height));
   for(const el of svg.querySelectorAll('image'))el.setAttribute('href',embedded[el.getAttribute('href')]);
   // Browser export retains current animation transforms and embedded SVG styles.
   const url=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)],{type:'image/svg+xml'}));
   const image=new Image();image.src=url;await image.decode();
   ctx.drawImage(image,0,0,width,height);URL.revokeObjectURL(url);
   const frame=new VideoFrame(canvas,{timestamp:Math.round(i*1e6/fps),duration:Math.round(1e6/fps)});
   encoder.encode(frame,{keyFrame:i%60===0});frame.close();
   if(encoder.encodeQueueSize>6)await encoder.flush();
   if(encodeError)throw new Error(encodeError);
  }
  await encoder.flush();encoder.close();
  if(encodeError||!description||samples.length!==frames)throw new Error(encodeError||`Expected ${frames} encoded frames, got ${samples.length}`);
  return {samples,description,width,height,fps};
 });
 fs.mkdirSync(path.dirname(output),{recursive:true});
 fs.writeFileSync(output,muxAVC(result));
 await page.goto('http://127.0.0.1:8765/?clean');
 const validation=await page.evaluate(async()=>{
  const video=document.createElement('video');video.muted=true;
  document.body.append(video);
  // SimpleHTTPServer has no byte-range responses. Validate a fully local Blob
  // so the browser can seek independently of HTTP server range support.
  video.src=URL.createObjectURL(await (await fetch('exports/maxim-os-desktop.mp4')).blob());
  await new Promise((resolve,reject)=>{video.oncanplaythrough=resolve;video.onerror=()=>reject(new Error('Exported MP4 failed to decode'));});
  video.currentTime=3;
  await new Promise((resolve,reject)=>{video.onseeked=resolve;video.onerror=()=>reject(new Error('MP4 seek/decode failed'));});
  await new Promise(resolve=>setTimeout(resolve,100));
  const canvas=document.createElement('canvas');canvas.width=1920;canvas.height=1080;
  canvas.getContext('2d').drawImage(video,0,0);
  return {width:video.videoWidth,height:video.videoHeight,duration:video.duration,seeked:video.currentTime,decodedFrame:canvas.toDataURL('image/png').split(',')[1]};
 });
 fs.writeFileSync(path.join(root,'preview','video-decoded.png'),Buffer.from(validation.decodedFrame,'base64'));
 delete validation.decodedFrame;
 const report={...validation,codec:'H.264 / AVC',fps:result.fps,frames:result.samples.length,audioTracks:0,bytes:fs.statSync(output).size,exporter:'Local Microsoft Edge WebCodecs + ISO BMFF writer',networkServicesUsed:false};
 fs.writeFileSync(path.join(root,'preview','video-report.json'),JSON.stringify(report,null,2));
 console.log(JSON.stringify(report,null,2));
 await browser.close();
 if(validation.width!==1920||validation.height!==1080||validation.duration!==6||validation.seeked!==3)throw new Error('Unexpected MP4 dimensions/duration/seek');
})().catch(error=>{console.error(error);process.exit(1);});
