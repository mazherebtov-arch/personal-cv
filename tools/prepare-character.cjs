/* Local, deterministic masks. Uses only pixels from the approved illustration. */
const sharp = require('C:/Users/Пользователь/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/sharp');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const source = path.resolve(root, '../портфолио/новый персонаж.png');
const folder = path.join(root, 'assets/character');
fs.mkdirSync(folder, {recursive:true});

async function inspect() {
 const meta=await sharp(source).metadata(); console.log({width:meta.width,height:meta.height,channels:meta.channels});
 let grid=`<svg width="${meta.width}" height="${meta.height}">`;
 for(let x=0;x<meta.width;x+=100)grid+=`<path d="M${x} 0V${meta.height}" stroke="cyan" opacity=".45"/><text x="${x+3}" y="30" font-size="18" fill="cyan">${x}</text>`;
 for(let y=100;y<meta.height;y+=100)grid+=`<path d="M0 ${y}H${meta.width}" stroke="cyan" opacity=".45"/><text x="3" y="${y-3}" font-size="18" fill="cyan">${y}</text>`;
 grid+='</svg>';
 await sharp(source).composite([{input:Buffer.from(grid)}]).png().toFile(path.join(folder,'source-grid.png'));
}
const upperMask = `
 <path d="M237 275 Q333 207 530 113 Q539 108 551 115 Q677 198 775 329 Q789 352 768 369 Q711 389 631 393 Q422 382 269 312 Q235 298 237 275Z"/>
 <path d="M423 250 L639 273 L645 333 L640 379 L635 413 L609 442 L600 468 Q620 488 628 535 Q638 570 642 608 L647 622 Q668 632 679 651 Q709 652 723 676 Q762 679 801 700 L822 683 Q849 660 867 668 L895 675 Q912 680 915 699 L913 714 Q924 729 917 744 L910 756 Q912 774 897 781 Q872 794 843 790 L806 784 Q768 799 729 787 L653 775 L619 760 Q630 781 623 789 L615 795 Q609 803 598 797 Q584 808 572 802 Q553 814 536 798 L502 794 L448 790 Q400 805 344 800 L336 779 L309 775 L280 774 L251 781 L238 789 Q186 795 159 777 Q141 750 133 712 L125 674 Q128 650 127 617 Q124 555 129 505 Q144 448 197 423 Q237 404 293 398 L375 382 L418 354Z"/>
 <path d="M839 843 L834 837 L833 825 L841 789 L905 546 Q904 538 912 536 Q924 531 923 525 Q920 518 916 525 L911 532 L908 526 Q917 510 927 518 Q938 528 923 543 L918 548 L856 792 Q858 809 849 831 L846 842Z"/>
`;
const leftLegMask=`<path d="M201 1177 L356 1177 Q349 1202 340 1230 L329 1285 Q321 1328 326 1367 L330 1388 L323 1407 Q335 1426 345 1444 L361 1481 Q370 1508 358 1521 Q325 1540 273 1529 Q226 1523 203 1498 L196 1475 L202 1451 L198 1429 L199 1405 Q190 1385 196 1363 L190 1329 L192 1274 L198 1218Z"/>`;
const rightLegMask=`<path d="M479 1177 L626 1177 Q614 1234 590 1291 L574 1339 L574 1369 Q581 1391 596 1407 L630 1421 Q655 1433 659 1454 L659 1477 Q633 1494 592 1492 L485 1477 L414 1460 L411 1444 L418 1418 L422 1395 L432 1361 L430 1322 Q440 1285 456 1266 L475 1233Z"/>`;
const handMask=`<path d="M795 700 L831 667 L871 660 L915 677 L920 762 L889 791 L818 789 L795 768 L774 759 L777 712Z"/><path d="M839 843 L834 837 L833 825 L841 789 L905 546 Q904 538 912 536 Q924 531 923 525 Q920 518 916 525 L911 532 L908 526 Q917 510 927 518 Q938 528 923 543 L918 548 L856 792 Q858 809 849 831 L846 842Z"/>`;

async function cutout(name, shapes, pixels, width, height, background) {
 const svg=Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" fill="white">${shapes}</svg>`);
 const mask=await sharp(svg).ensureAlpha().raw().toBuffer();
 const data=Buffer.from(pixels);
 let minX=width,minY=height,maxX=0,maxY=0;
 for(let y=0;y<height;y++)for(let x=0;x<width;x++) {
  const i=(y*width+x)*4, r=data[i],g=data[i+1],b=data[i+2];
  let alpha=mask[i+3];
  // Remove the red wall inside a generous tracing margin, including the
  // negative space between the bent arm and the torso. RGB pixels are untouched.
  if(background[y*width+x]) alpha=0;
  // The source mouse/chair conceal small portions of the sleeve / leg. Remove
  // those foreign objects; the existing desktop and mouse cover these cuts.
  if(name==='approved-upper' && x<445 && y>770 && r>105)alpha=0;
  if(name==='approved-right-leg' && x<490 && y<1330 && r>100)alpha=0;
  data[i+3]=alpha;
  if(alpha){minX=Math.min(minX,x);minY=Math.min(minY,y);maxX=Math.max(maxX,x);maxY=Math.max(maxY,y);}
 }
 const bounds={left:minX,top:minY,width:maxX-minX+1,height:maxY-minY+1};
 await sharp(data,{raw:{width,height,channels:4}}).extract(bounds).png().toFile(path.join(folder,name+'.png'));
 return {file:`assets/character/${name}.png`,...bounds};
}

async function assets() {
 const {data,info}=await sharp(source).ensureAlpha().raw().toBuffer({resolveWithObject:true});
 // Flood only red regions connected to the exterior. Never key interior face
 // colours: the approved face retains every source pixel, including ink detail.
 const w=info.width,h=info.height, background=new Uint8Array(w*h), queue=new Int32Array(w*h);
 let head=0,tail=0;
 const seed=(x,y)=>{const k=y*w+x,i=k*4;if(background[k])return;const r=data[i],g=data[i+1],b=data[i+2];if(r>60&&r>g*2.7&&r>b*2.5){background[k]=1;queue[tail++]=k;}};
 for(let x=0;x<w;x++){seed(x,0);seed(x,h-1);}for(let y=0;y<h;y++){seed(0,y);seed(w-1,y);}
 seed(501,706); // original negative space between torso and right sleeve
 while(head<tail){const k=queue[head++],x=k%w,y=Math.floor(k/w);if(x)seed(x-1,y);if(x<w-1)seed(x+1,y);if(y)seed(x,y-1);if(y<h-1)seed(x,y+1);}
 const layers={upper:await cutout('approved-upper',upperMask,data,w,h,background),leftLeg:await cutout('approved-left-leg',leftLegMask,data,w,h,background),rightLeg:await cutout('approved-right-leg',rightLegMask,data,w,h,background),writingHand:await cutout('approved-writing-hand',handMask,data,w,h,background)};
 fs.writeFileSync(path.join(folder,'layers.json'),JSON.stringify({source:'портфолио/новый персонаж.png',sourceWidth:info.width,sourceHeight:info.height,method:'Deterministic local alpha masks; original RGB retained; no generated/redrawn pixels.',layers},null,2));
 console.log(layers);
 for(const name of ['approved-upper','approved-left-leg','approved-right-leg'])await sharp(path.join(folder,name+'.png')).flatten({background:'#d7d5ce'}).toFile(path.join(folder,name+'-check.png'));
}
(process.argv.includes('--inspect')?inspect():assets()).catch(e=>{console.error(e);process.exit(1);});
