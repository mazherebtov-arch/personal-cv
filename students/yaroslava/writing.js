function drawWriting(ctx,image,size,now,item){
 const glyph=window.TRAINER_DATA.strokes['家'];
 if(!item.paths){
  item.paths=glyph.medians.map(points=>points.map(([x,y])=>[212-x*.044,288+y*.027]));
  item.base=document.createElement('canvas');
  item.base.width=item.base.height=444;
  const g=item.base.getContext('2d');
  g.drawImage(image,0,0,image.width/4,image.height/2,0,0,444,444);
  const paper=g.createLinearGradient(155,284,220,318);
  paper.addColorStop(0,'#faf1d9');paper.addColorStop(1,'#f8eaca');
  g.fillStyle=paper;g.beginPath();g.moveTo(158,284);g.lineTo(227,284);g.lineTo(226,317);g.lineTo(146,317);g.fill();
 }
 const time=now%8200,phase=time/625,idx=Math.floor(phase),u=phase-idx;
 const paths=item.paths,lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
 const point=(path,t)=>{const f=Math.min(.999999,t)*(path.length-1);return lerp(path[Math.floor(f)],path[Math.ceil(f)],f%1)};
 const end=paths.at(-1).at(-1),start=paths[0][0];
 let tip=idx<paths.length?(u<.72?point(paths[idx],u/.72):lerp(paths[idx].at(-1),paths[idx+1]?.[0]||end,(u-.72)/.28)):lerp(end,start,Math.min(1,(phase-paths.length)/2));
 const lift=idx>=paths.length?Math.min(1,(phase-paths.length)*4,(8200-time)/350):u>.72?Math.sin((u-.72)/.28*Math.PI):0;
 const [x,y]=tip,dx=(x-190)*.49;
 ctx.save();ctx.scale(size/444,size/444);
 const base=item.base;
 ctx.drawImage(base,0,0,444,194,0,0,444,194);
 ctx.drawImage(base,0,280,444,164,0,280,444,164);
 for(let j=194;j<280;j++){
  const shift=dx*Math.min(1,(j-194)/70);
  ctx.drawImage(base,0,j,116,1,0,j,116+shift,1);
  ctx.drawImage(base,116,j,78,1,116+shift,j,78,1);
  ctx.drawImage(base,194,j,250,1,194+shift,j,250-shift,1);
 }
 ctx.globalAlpha=Math.min(1,(8200-time)/500);
 ctx.strokeStyle='#352920';ctx.lineCap=ctx.lineJoin='round';
 paths.forEach((p,i)=>{
  if(i>idx)return;
  const t=i===idx?Math.min(1,u/.72):1;
  ctx.beginPath();ctx.moveTo(...p[0]);
  for(let k=1;k<t*(p.length-1);k++)ctx.lineTo(...p[k]);
  ctx.lineTo(...point(p,t));ctx.lineWidth=1.95;ctx.stroke();
 });
 ctx.globalAlpha=1;
 const bx=181+dx,by=277,ty=y-5*lift;
 ctx.strokeStyle='#765132';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(bx,by);ctx.lineTo(x-(x-bx)*.42,ty-(ty-by)*.42);ctx.stroke();
 ctx.fillStyle='#32241e';ctx.beginPath();ctx.moveTo(bx+(x-bx)*.45-3,by+(ty-by)*.45);ctx.quadraticCurveTo(x-4,ty-3,x,ty+1);ctx.quadraticCurveTo(x+2,ty-4,bx+(x-bx)*.45+3,by+(ty-by)*.45);ctx.fill();
 ctx.restore();
}
