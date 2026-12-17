function drawWriting(ctx,image,size,now,item){
 const glyph=window.TRAINER_DATA.strokes['家'];
 if(!item.paths){
  item.paths=glyph.medians.map(points=>points.map(([x,y])=>[212-x*.043,287+y*.028]));
  item.epoch=now;
  item.base=document.createElement('canvas');
  item.base.width=item.base.height=888;
  const g=item.base.getContext('2d');
  g.scale(2,2);
  g.drawImage(image,0,0,image.width/4,image.height/2,0,0,444,444);
  const fill=(d,color)=>{g.fillStyle=color;g.fill(new Path2D(d))};
  const silk=g.createLinearGradient(128,235,191,255);
  ['#a0bbca','#d3e6ee','#8eabba','#adc3ce'].forEach((v,i)=>silk.addColorStop(i/3,v));
  fill('M158 207L164 202L172 219L178 230L171 234Z','#e597ad');
  fill('M113 277Q129 205 163 212Q199 215 198 279L168 279L133 278Z',silk);
  fill('M121 271Q141 212 172 222Q147 209 121 271','#e1eef3');
  fill('M128 279Q142 218 175 226Q195 229 196 279Z','#7e94a4');
  fill('M133 279Q143 230 172 229Q190 228 194 279Z','#ecc1bb');
  fill('M139 279Q146 232 173 233Q187 234 190 279Z','#976862');
  fill('M170 279L200 279L201 284L168 284Z','#84513e');
  const paper=g.createLinearGradient(162,284,222,318);
  paper.addColorStop(0,'#fbf2da');paper.addColorStop(1,'#f8ebd1');
  fill('M157 284L234 284L231 317L138 317Z',paper);
 }
 const paths=item.paths,n=paths.length,step=685,cycle=n*step+1800;
 if(!item.epoch&&now)item.epoch=now;
 const t=now===null?n*step+200:(now-item.epoch)%cycle;
 const i=Math.floor(t/step),u=t/step-i;
 const ease=v=>v*v*(3-2*v);
 const mix=(a,b,f)=>[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f];
 function point(p,f){
  const k=f*(p.length-1),j=Math.min(p.length-2,Math.floor(k));
  return mix(p[j],p[j+1],k-j);
 }
 const end=paths.at(-1).at(-1),start=paths[0][0];
 const progress=ease(Math.min(1,u/.68));
 const travel=i>=n?(t-n*step)/1800:Math.max(0,(u-.68)/.32);
 const [x,y]=i>=n?mix(end,start,ease(travel)):u<.68?point(paths[i],progress):mix(paths[i].at(-1),paths[i+1]?.[0]||end,ease(travel));
 const lift=Math.sin(travel*Math.PI)**2*(i>=n?9:4);
 ctx.save();ctx.scale(size/444,size/444);ctx.drawImage(item.base,0,0,444,444);
 ctx.globalAlpha=Math.min(1,(cycle-t)/550);
 ctx.strokeStyle='#352920';ctx.lineCap=ctx.lineJoin='round';
 paths.forEach((p,j)=>{
  if(j>i)return;
  const f=j===i?progress:1;
  ctx.beginPath();ctx.moveTo(...p[0]);
  for(let k=1;k<f*(p.length-1);k++)ctx.lineTo(...p[k]);
  ctx.lineTo(...point(p,f));ctx.lineWidth=2;ctx.stroke();
 });
 ctx.globalAlpha=1;
 const angle=-.34-(x-190)*.012,ty=y-lift;
 const hx=x+Math.sin(angle)*51,hy=ty-Math.cos(angle)*51;
 function paint(d,color,edge){
  const p=new Path2D(d);ctx.fillStyle=color;ctx.fill(p);
  if(edge){ctx.strokeStyle=edge;ctx.lineWidth=.85;ctx.stroke(p)}
 }
 ctx.translate(hx,hy);
 paint('M'+(139-hx)+' '+(264-hy)+' Q-17 -5 -10 -10 L2 7 Q-10 14 '+(149-hx)+' '+(274-hy)+'Z','#e5bda2','#956b5f');
 ctx.rotate(angle);
 paint('M-16 0 Q-16 -9 -9 -11 L0 -13 Q9 -12 10 -4 L9 6 Q7 13 -4 12 Q-14 10 -16 0Z','#f4d5ba','#956b5f');
 const wood=ctx.createLinearGradient(-3,0,3,0);
 ['#492b20','#ca9351','#936035','#4a281f'].forEach((v,k)=>wood.addColorStop(k/3,v));
 paint('M-2.6 -42 Q0 -44 2.6 -42 L3 36 L-3 36Z',wood,'#573822');
 paint('M-3 29H3V36H-3Z M-2.7 -41H2.7V-38H-2.7Z','#432b24');
 paint('M-3 31H3V32H-3Z M-3 34H3V35H-3Z','#e6b968');
 paint('M-3 36Q-5 42 0 51Q5 43 3 36Z','#32251e','#33241d');
 paint('M-2 36Q-3 41 -1 44L0 36Z','#80604c');
 paint('M-12 -7Q-8 -15 1 -14Q6 -14 7 -9Q8 -5 5 -4L1 -9L-6 -6Z','#ffe4c9','#a47862');
 paint('M-15 -1Q-15 -8 -9 -10L0 -5Q4 -2 1 1Q-1 3 -5 1L-10 -1Q-7 2 -3 3Q1 4 -1 7Q-3 10 -10 6Q-15 4 -15 -1Z','#fbe0c6','#a47862');
 paint('M-14 3Q-11 6 -4 7Q0 8 -2 11Q-6 14 -12 9Z','#edc8aa','#a47862');
 paint('M4 -7Q10 -7 10 -1L8 5Q6 8 4 5L4 0L1 -2Q-1 -5 4 -7Z','#f7d8b8','#a47862');
 ctx.rotate(-angle);ctx.translate(-hx,-hy);
 paint('M130 278 Q136 258 145 252 Q147 268 166 271 L163 279Z','#e39ab0','#aa687b');
 paint('M125 278 Q131 256 141 249 Q144 266 157 270 L151 279Z','#aec9d7','#819eac');
 paint('M126 277 Q130 261 139 254 Q136 264 126 277Z','#d4e4eb');
 ctx.restore();
}
