/* Focused revision of the existing scene. No scene rebuild and no new runtime. */
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),file=path.join(root,'index.html');
let html=fs.readFileSync(file,'utf8');
html=html.replace(/<g id="(?:legs-staging|person-staging)"><\/g>/g,'');
html=html.replace('<linearGradient id="desktop"','<linearGradient id="desktop-wood"').replaceAll('fill="url(#desktop)"','fill="url(#desktop-wood)"');
function range(id){const start=html.indexOf(`<g id="${id}"`);if(start<0)throw Error(`Missing ${id}`);const re=/<\/?g\b[^>]*>/g;re.lastIndex=start;let depth=0,m;while(m=re.exec(html)){depth+=m[0].startsWith('</')?-1:1;if(!depth)return {start,end:re.lastIndex,text:html.slice(start,re.lastIndex)};}throw Error(id);}
function replace(id,markup){const r=range(id);html=html.slice(0,r.start)+markup+html.slice(r.end);}
function attr(id,key,value){const r=range(id);let g=r.text;const end=g.indexOf('>');let opening=g.slice(0,end);const re=new RegExp(` ${key}="[^"]*"`);opening=re.test(opening)?opening.replace(re,` ${key}="${value}"`):opening+` ${key}="${value}"`;replace(id,opening+g.slice(end));}
if(html.includes('<g id="upper-arm-depth"')){const old=range('upper-arm-depth');html=html.slice(0,old.start)+html.slice(old.end);}
const strokes=JSON.parse(fs.readFileSync(path.join(root,'assets/xue-strokes.json'),'utf8').replace(/^\uFEFF/,''));
const glyphs=JSON.parse(fs.readFileSync(path.join(root,'assets/hanzi-paths.json'),'utf8').replace(/^\uFEFF/,''));

// Raising the top leaves the feet of the table where they were.
attr('desktop','transform','translate(0 -36)');
attr('desk-base','transform','translate(0 -177.29) scale(1 1.20809)');
attr('desktop-objects','transform','translate(0 -36)');
attr('chair','transform','translate(-20 50)');
attr('flashcards','transform','translate(-245 -14) rotate(-8 937 658)');
let tools=range('writing-tools').text;
if(!tools.includes('id="brush-organizer"')){
 const a=tools.indexOf('<path d="M1228 555'),b=tools.indexOf('<path d="M1151 647',a);
 if(a<0||b<0)throw Error('Organizer bounds missing');
 tools=tools.slice(0,a)+'<g id="brush-organizer" transform="translate(-24 28)">'+tools.slice(a,b)+'</g>'+tools.slice(b);replace('writing-tools',tools);
}
attr('brush-organizer','transform','translate(-64 57)');

// A different pose is a client-authorized asset edit. The PNG stays intact;
// joint pieces are clips of the same image in source coordinates.
// Continuous sleeve mesh: shared vertices bridge the shoulder and elbow.
// The wrist, fingers and brush remain a single rigid crop of the approved PNG.
const meshX=[350,400,450,500,550,600,650,700,720];
const meshBottom=[690,690,708,722,725,728,730,730,730];
const meshRows=[400,470,530,590,650,690,1];
const meshPoints=meshRows.map((y,j)=>meshX.map((x,i)=>({x:700+x*.37,y:340+(j===meshRows.length-1?meshBottom[i]:Math.min(y,meshBottom[i]-8))*.37})));
const meshTriangles=[];
for(let j=0;j<meshRows.length-1;j++)for(let i=0;i<meshX.length-1;i++){
 const a=meshPoints[j][i],b=meshPoints[j][i+1],c=meshPoints[j+1][i],d=meshPoints[j+1][i+1];
 meshTriangles.push([a,b,c],[b,d,c]);
}
const meshBoundary='M350 400H720V350H1064V735H720V730'+meshX.slice(0,-1).reverse().map((x,k)=>`L${x} ${meshBottom[meshX.length-2-k]}`).join('')+'Z';
const meshClips=meshTriangles.map((points,i)=>{
 const cx=points.reduce((s,p)=>s+p.x,0)/3,cy=points.reduce((s,p)=>s+p.y,0)/3;
 // A subpixel overlap hides antialiasing seams without moving shared vertices.
 const expanded=points.map(p=>({x:p.x+(p.x-cx)*.04,y:p.y+(p.y-cy)*.04}));
 return `<clipPath id="sleeve-cell-${i}"><path d="M${expanded.map(p=>`${p.x} ${p.y}`).join('L')}Z"/></clipPath>`;
}).join('\n');
const poseDefs=`
<!-- STUDIO REVISION ASSETS -->
<image id="pose-source" href="assets/character/reclined-pose.png" x="700" y="340" width="393.68" height="546.86"/>
<path id="pose-head-boundary" transform="translate(700 340) scale(.37)" d="M65 0H650V365L510 425L445 445L340 400L230 350H120Z"/>
<path id="pose-upper-boundary" transform="translate(700 340) scale(.37)" d="${meshBoundary}"/>
<path id="pose-fore-boundary" transform="translate(700 340) scale(.37)" d="M720 350H1064V735H720Z"/>
<mask id="brush-outside-hand" maskUnits="userSpaceOnUse" x="700" y="340" width="410" height="550"><rect x="700" y="340" width="410" height="550" fill="white"/><path transform="translate(700 340) scale(.37)" d="M940 350H1064V515H940ZM975 642H1030V735H975Z" fill="black"/></mask>
<path id="original-hand-region" transform="translate(700 340) scale(.37)" d="M865 595Q891 615 895 650L1064 735V350H940Z"/>
<clipPath id="empty-hand-region"><use href="#original-hand-region"/></clipPath>
<mask id="released-hand-mask" maskUnits="userSpaceOnUse" x="700" y="340" width="410" height="550"><rect x="700" y="340" width="410" height="550" fill="white"/><use id="original-hand-cut" href="#original-hand-region" fill="black" opacity="0"/></mask>
<clipPath id="pet-hand-clip"><path transform="translate(700 340) scale(.37)" d="M535 733Q556 716 601 736Q676 753 701 800L711 826L699 838L682 829L666 828L646 805Q605 785 541 781Z"/></clipPath>
<clipPath id="china-frame-clip"><rect x="1079" y="311" width="62" height="83"/></clipPath>
<clipPath id="china-pin-clip"><rect x="592" y="298" width="47" height="33"/></clipPath>
${meshClips}
<clipPath id="pose-head-clip"><use href="#pose-head-boundary" stroke="white" stroke-width="8"/></clipPath>
<clipPath id="pose-upper-clip"><use href="#pose-upper-boundary" stroke="white" stroke-width="14"/></clipPath>
<clipPath id="pose-fore-clip"><use href="#pose-fore-boundary" stroke="white" stroke-width="12"/></clipPath>
<clipPath id="pose-lower-clip"><rect x="650" y="615.65" width="500" height="290"/></clipPath>
<mask id="pose-body-mask" maskUnits="userSpaceOnUse" x="680" y="330" width="450" height="575"><rect x="680" y="330" width="450" height="575" fill="white"/><use href="#pose-head-boundary" fill="black"/><use href="#pose-upper-boundary" fill="black"/><path transform="translate(700 340) scale(.37)" d="M350 690V400H720M350 690H400L430 700" fill="none" stroke="white" stroke-width="12"/><rect x="650" y="617.5" width="500" height="290" fill="black"/></mask>
<mask id="pose-face-alpha" maskUnits="userSpaceOnUse" x="845" y="430" width="55" height="40" style="mask-type:alpha"><use href="#pose-source"/></mask>
<clipPath id="pose-eye-clip"><path transform="translate(700 340) scale(.37)" d="M427 276Q442 277 461 284L463 295Q447 305 432 291Z"/></clipPath>
<clipPath id="pose-eyelid-line"><path transform="translate(700 340) scale(.37)" d="M428 275Q444 278 459 284L459 287Q443 282 429 279Z"/></clipPath>
<symbol id="studio-bunny" viewBox="-48 -58 96 68">
 <ellipse cx="-3" cy="2" rx="32" ry="6" fill="#391c22" opacity=".22"/>
 <g id="bunny-body">
  <path d="M-31-15Q-32-36-9-36Q8-39 17-25Q34-31 38-17Q40-3 27-1L-12 0Q-34 1-31-15Z" fill="#242526" stroke="#141719" stroke-width="1.7"/>
  <path d="M-26-25Q-20-35-7-34M-24-21Q-17-27-10-27" fill="none" stroke="#4c5050" stroke-width="1.5" stroke-linecap="round"/>
  <path d="M-33-18Q-44-25-43-15Q-45-7-34-9" fill="#27292b" stroke="#171a1c" stroke-width="1.5"/>
  <g id="bunny-ears"><path d="M20-29Q9-53 15-54Q24-53 26-29M27-29Q27-55 34-52Q40-46 32-25" fill="#25272a" stroke="#13191c" stroke-width="1.5"/><path d="M17-47L23-33M32-46L30-32" stroke="#4c4547" stroke-width="1.4" fill="none"/></g>
  <path d="M19-24Q35-30 39-17Q42-7 29-4Q16-3 14-13Z" fill="#25272a" stroke="#161b1d" stroke-width="1.5"/>
  <ellipse cx="31" cy="-18" rx="3.5" ry="4" fill="#080d0f"/><circle cx="32" cy="-19.4" r="1" fill="#c1c5b8"/>
  <path d="M39-13L42-12L39-10M31-6Q36-8 37-7" fill="none" stroke="#100f14" stroke-width="1.3" stroke-linecap="round"/>
  <path d="M36-9L44-8M35-7L43-4" stroke="#747071" stroke-width=".65"/>
  <g id="bunny-feet"><path d="M-17-12Q-25-12-25-2L-8-1Q-1-4-8-8M18-10L19-2H31Q36-5 27-7" fill="#333538" stroke="#171c1f" stroke-width="1.4"/></g>
 </g>
</symbol>
${strokes.medians.map((points,i)=>`<mask id="xue-mask-${i}" maskUnits="userSpaceOnUse" x="0" y="-80" width="1024" height="1100"><path id="xue-trace-${i}" d="M${points.map(p=>p.join(' ')).join(' L')}" pathLength="1" fill="none" stroke="white" stroke-width="160" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1 1" stroke-dashoffset="1"/></mask>`).join('\n')}
<!-- /STUDIO REVISION ASSETS -->
`;
const oldMarker=html.indexOf('<!-- STUDIO REVISION ASSETS -->');
if(oldMarker>=0){const end=html.indexOf('<!-- /STUDIO REVISION ASSETS -->',oldMarker)+'<!-- /STUDIO REVISION ASSETS -->'.length;html=html.slice(0,oldMarker)+html.slice(end);}
html=html.replace('</defs>',poseDefs+'</defs>');
const paper=`<g id="calligraphy-paper" transform="matrix(1 .035 -.55 .32 1010 617)">
 <path d="M-4 5L145 5L149 116L-4 117Z" fill="#634731" opacity=".22"/>
 <path d="M0 0Q69 2 143-1L145 112Q77 110-1 113Z" fill="#eedab0" stroke="#826445" stroke-width="1.4"/>
 <path d="M18 8H128V108H18Z" fill="url(#paper-grid)"/>
 <g id="ink-space" transform="translate(92 54) rotate(95) scale(.025 -.025) translate(-512 -400)">
 ${strokes.strokes.map((d,i)=>`<path id="xue-ink-${i}" d="${d}" fill="#1D1D1D" mask="url(#xue-mask-${i})"/>`).join('\n')}
 </g>
 <path d="M119 88H132V102H119Z" fill="#a73d2d" opacity=".9"/>
 <path d="M122 91V99M126 91V99M129 91V99M122 95H129" stroke="#eedab0" stroke-width=".65"/>
</g>`;
replace('calligraphy-paper',paper);
replace('legs','<g id="legs"><use href="#pose-source" clip-path="url(#pose-lower-clip)"/></g>');
replace('character-scale',`<g id="character-scale" data-character="reclined-reference"><g id="breathing"><g id="torso"><use href="#pose-source" mask="url(#pose-body-mask)"/></g><g id="head"><use href="#pose-source" clip-path="url(#pose-head-clip)"/><g id="eyes" opacity="0" mask="url(#pose-face-alpha)"><g clip-path="url(#pose-eye-clip)"><use href="#pose-source" transform="translate(11.1 -5.55)"/></g><g transform="translate(0 2.2)"><use href="#pose-source" clip-path="url(#pose-eyelid-line)"/></g></g></g></g></g>`);
replace('writing-arm',`<g id="writing-arm"><g id="upper-arm"></g><g id="arm-mesh">${meshTriangles.map((p,i)=>`<g data-sleeve-cell='${JSON.stringify(p)}'><use href="#pose-source" clip-path="url(#sleeve-cell-${i})"/></g>`).join('')}</g><g id="forearm"><g id="hand"><g id="brush" data-tip-x="1071.48" data-tip-y="601.22"><g id="brush-tool"><path d="M1058.4 482.5L1062.1 482.1L1072.1 580L1068.4 580.4Z" fill="#cfa04f" stroke="#503722" stroke-width=".8"/><path d="M1060 482Q1055 473 1059 471Q1066 471 1062 481" fill="none" stroke="#473226" stroke-width="1.2"/><path d="M1060.3 485L1069.9 578" stroke="#f3ce79" stroke-width=".65"/><path d="M1068.3 579.8L1072 579.4Q1076 591 1071.48 601.22Q1066.5 591 1068.3 579.8Z" fill="#322d28" stroke="#503a27" stroke-width=".6"/></g><g id="forearm-source" mask="url(#brush-outside-hand)"><use href="#pose-source" clip-path="url(#pose-fore-clip)"/></g></g></g></g></g>`);
let armMarkup=range('writing-arm').text;armMarkup=armMarkup.replace('<use href="#pose-source" clip-path="url(#pose-fore-clip)"/>','<use href="#pose-source" clip-path="url(#pose-fore-clip)" mask="url(#released-hand-mask)"/>').replace('</g></g></g></g></g>','</g><image id="empty-right-hand" href="assets/character/empty-right-hand.png" x="1006.12" y="534.16" width="79.872" height="53.248" clip-path="url(#empty-hand-region)" opacity="0"/></g></g></g></g>');replace('writing-arm',armMarkup);
replace('left-hand-layer','<g id="left-hand-layer"><g id="left-hand" opacity="0"><use href="#pose-source" clip-path="url(#pet-hand-clip)"/></g></g>');
if(html.includes('<g id="rabbit-lap"'))replace('rabbit-lap','<g id="rabbit-lap"></g>');
else {const at=range('left-hand-layer').start;html=html.slice(0,at)+'<g id="rabbit-lap"></g>'+html.slice(at);}
replace('rabbit-lap','<g id="rabbit-lap" visibility="hidden"><use href="#studio-bunny" x="-48" y="-58" width="96" height="68"/></g>');
// Near-side seating: the full legs and torso now sit in front of the desk apron.
const legs=range('legs').text,person=range('character-scale').text,upperArm=range('upper-arm').text;
replace('upper-arm','<g id="upper-arm-staging"></g>');
replace('legs','<g id="legs-staging"></g>');replace('character-scale','<g id="person-staging"></g>');
const insertion=range('left-hand-layer').start;html=html.slice(0,insertion)+legs+'\n<g id="upper-arm-depth">'+upperArm+'</g>\n'+person+'\n'+html.slice(insertion);
replace('legs-staging','<g id="legs-staging"></g>');
const lapLayer=range('rabbit-lap');html=html.slice(0,lapLayer.start)+html.slice(lapLayer.end);const lapAt=range('left-hand-layer').start;html=html.slice(0,lapAt)+lapLayer.text+html.slice(lapAt);
// Avoid duplicate bunnies when this local patch is applied again.
for(const id of ['rabbit-back','rabbit-front'])if(html.includes(`<g id="${id}"`))replace(id,`<g id="${id}"></g>`);
if(!html.includes('<g id="rabbit-back"')){const at=range('chair').start;html=html.slice(0,at)+'<g id="rabbit-back"><use href="#studio-bunny" x="-48" y="-58" width="96" height="68"/></g>\n'+html.slice(at);}else replace('rabbit-back','<g id="rabbit-back"><use href="#studio-bunny" x="-48" y="-58" width="96" height="68"/></g>');
if(!html.includes('<g id="rabbit-front"')){const at=html.indexOf('</g>\r\n<rect width="1600" height="1600" fill="url(#grain)"');if(at<0)throw Error('Scene end missing');html=html.slice(0,at)+'<g id="rabbit-front"><use href="#studio-bunny" x="-48" y="-58" width="96" height="68"/></g>\n'+html.slice(at);}else replace('rabbit-front','<g id="rabbit-front"><use href="#studio-bunny" x="-48" y="-58" width="96" height="68"/></g>');

function icon(word){const paths=[...word].map((c,i)=>`<path d="${glyphs[c]}" transform="translate(${i*100} 0)"/>`).join('');return `<svg viewBox="0 0 ${word.length*100} 105" aria-hidden="true">${paths}</svg>`;}
const crease='<svg class="paper-creases" viewBox="0 0 90 90" aria-hidden="true"><path d="M5 12L37 34L69 7M37 34L44 61L10 79M44 61L82 73M37 34L86 45M44 61L60 88" fill="none" stroke="#aa8a5b" stroke-width=".75" opacity=".5"/><path d="M7 13L38 35L70 8M38 35L45 62L11 80M45 62L83 74" fill="none" stroke="#fff0ca" stroke-width="1.3" opacity=".8"/></svg>';
const dock=`<!-- STUDIO NAVIGATION -->
<nav class="studio-dock" aria-label="Разделы сайта">
 ${[['about','关于我','Обо мне'],['lessons','课程','Занятия'],['prices','价格','Стоимость'],['progress','进步','Прогресс']].map(([id,word,label],i)=>`<a class="dock-item floor-paper" href="#${id}" aria-controls="${id}-window" aria-label="${label}; листок можно перемещать" data-draggable="paper-${id}" data-section="${id}" style="--paper-angle:${[-12,8,-7,13][i]}deg"><span class="dock-icon" lang="zh-Hans" data-word="${word}">${crease}${icon(word)}</span><svg class="paper-wad" viewBox="0 0 60 60" aria-hidden="true"><path d="M8 16L22 5L40 11L53 27L46 48L28 55L10 43L4 29Z" fill="#e5d0a6" stroke="#9c7d55" stroke-width="1"/><path d="M8 16L29 26L22 5M29 26L40 11M29 26L53 27M29 26L46 48L28 55L25 38L10 43M4 29L25 38L29 26" fill="none" stroke="#b49a72" stroke-width="1"/><path d="M9 17L29 27L41 12M30 27L26 39L11 44" fill="none" stroke="#f8e5be" stroke-width="1.4"/></svg></a>`).join('\n')}
</nav>
<div class="paper-litter" aria-label="Бумага на полу">
 ${[0,1,2].map(i=>`<button class="paper-scrap" data-draggable="scrap-${i}" aria-label="Помятый листок; можно перемещать" style="--paper-angle:${[-24,18,-9][i]}deg"><svg viewBox="0 0 60 60" aria-hidden="true"><path d="M8 16L22 5L40 11L53 27L46 48L28 55L10 43L4 29Z" fill="#e5d0a6" stroke="#9c7d55" stroke-width="1"/><path d="M8 16L29 26L22 5M29 26L40 11M29 26L53 27M29 26L46 48L28 55L25 38L10 43M4 29L25 38L29 26" fill="none" stroke="#b49a72" stroke-width="1"/><path d="M9 17L29 27L41 12M30 27L26 39L11 44" fill="none" stroke="#f8e5be" stroke-width="1.4"/></svg></button>`).join('')}
 <svg class="wastebasket" viewBox="0 0 80 100" aria-hidden="true"><ellipse cx="40" cy="94" rx="34" ry="5" fill="#572c22" opacity=".25"/><path d="M12 24L20 87Q40 100 61 87L69 24Z" fill="#96764f" stroke="#4c3a2b" stroke-width="2"/><path d="M14 28L63 44M15 42L65 59M17 56L63 74M19 70L60 86M66 29L16 46M65 43L18 60M63 57L20 75M61 71L27 91M22 28L27 91M34 29L36 94M47 29L46 94M60 28L55 91" stroke="#c2a777" stroke-width="1.6" fill="none"/><ellipse cx="40" cy="24" rx="29" ry="9" fill="#5c5039" stroke="#4c3a2b" stroke-width="2"/><path d="M21 25L18 12L30 5L40 10L45 24M39 25L41 14L56 9L64 19L58 27" fill="#ecdbb7" stroke="#9c805a" stroke-width="1.2"/><path d="M18 12L30 17L30 5M30 17L40 10M30 17L26 25M41 14L53 21L56 9M53 21L58 27" fill="none" stroke="#c5ab7e" stroke-width="1"/><path d="M11 24Q40 38 70 24" fill="none" stroke="#c9ad78" stroke-width="3"/></svg>
</div>
${['about','lessons','prices','progress'].map(id=>`<dialog class="studio-window" id="${id}-window" aria-label="Пустой раздел"><div class="window-bar"><button class="window-close" aria-label="Закрыть раздел">×</button></div><div class="window-content"></div></dialog>`).join('\n')}
<script id="writing-data" type="application/json">${JSON.stringify(strokes.medians)}</script>
<!-- /STUDIO NAVIGATION -->`;
const oldNav=html.indexOf('<!-- STUDIO NAVIGATION -->');if(oldNav>=0){const end=html.indexOf('<!-- /STUDIO NAVIGATION -->',oldNav)+'<!-- /STUDIO NAVIGATION -->'.length;html=html.slice(0,oldNav)+html.slice(end);}
html=html.replace('</main>',dock+'\n</main>');
// Requested room details, applied inside the existing SVG groups.
const letterLine=(text,x,y,size,fill='#42382c')=>`<g transform="translate(${x} ${y}) scale(${size/100})" fill="${fill}">${[...text].map((c,i)=>`<path d="${glyphs[c]}" transform="translate(${i*105} 0)"/>`).join('')}</g>`;
const oldWall=range('wall-props').text,shelf=oldWall.slice(oldWall.indexOf('<path d="M754 228'));
replace('wall-props',`<g id="wall-props">
 <path d="M574 281L724 274L730 403L579 410Z" fill="#6f3428" opacity=".25" transform="translate(6 7)"/>
 <path d="M570 276L723 269L730 402L576 409Z" fill="#9d6d47" class="ink"/><path d="M579 283L715 277L720 395L585 401Z" fill="#bd9360" stroke="#453329" stroke-width="1.3"/><path d="M579 283L715 277L720 395L585 401Z" fill="url(#grain)"/>
 <g transform="rotate(-6 616 320)"><path d="M588 293H643V345H588Z" fill="#f0dfbb" stroke="#70563a" stroke-width=".7"/><image id="china-shanghai-photo" href="assets/china-shanghai.jpg" x="592" y="298" width="47" height="33" preserveAspectRatio="xMidYMid slice" clip-path="url(#china-pin-clip)"/><path d="M604 338H628" class="detail"/><path d="M605 290L624 290L623 299L606 299Z" fill="#d1b17d" opacity=".8"/></g>
 <g transform="rotate(3 680 310)"><path d="M650 289H711V332H650Z" fill="#ead6aa" stroke="#917149" stroke-width=".7"/>${letterLine('汉字练习',657,294,8)}<path d="M657 307H704M657 321H704M657 307V321M673 307V321M689 307V321M704 307V321" fill="none" stroke="#b9976c" stroke-width=".55"/>${letterLine('山水人',659,308,12)}<circle cx="679" cy="290" r="2.6" fill="#ac4431"/></g>
 <g transform="rotate(5 681 365)"><path d="M649 340H713V391H649Z" fill="#efe0bd" stroke="#816543" stroke-width=".8"/>${letterLine('写一写',655,343,7)}<path d="M655 355H707M655 372H707M655 388H707M655 355V388M672 355V388M690 355V388M707 355V388" fill="none" stroke="#b9a381" stroke-width=".6"/><path d="M655 363H707M655 380H707M663 355V388M681 355V388M698 355V388" fill="none" stroke="#b9a381" stroke-width=".45" stroke-dasharray="1.5 1.5"/>${letterLine('学学习',656,355,15)}${letterLine('中文中',656,372,15,'#9a8d75')}<path d="M666 338L690 338L689 345L667 345Z" fill="#caa36d" opacity=".8"/></g>
 <g transform="rotate(-5 615 374)"><path d="M590 351H639V393H590Z" fill="#e7c583" stroke="#967247" stroke-width=".7"/>${letterLine('连一连',596,355,8)}${letterLine('山',596,369,10)}${letterLine('水',624,369,10)}${letterLine('水',596,381,10)}${letterLine('山',624,381,10)}<path d="M608 374L621 385M608 386L621 374" stroke="#96513b" stroke-width=".8"/><circle cx="609" cy="352" r="2.5" fill="#9f3e2e"/></g>
 <path d="M1081 302L1111 284L1142 302" class="fine" opacity=".65"/><circle cx="1111" cy="283" r="2" fill="#6f2b25"/>
 <path d="M1070 301H1150V405H1070Z" fill="var(--gold, #C9A24A)" class="ink"/><path d="M1077 309H1143V398H1077Z" fill="#e9d6ad" stroke="#70492e" stroke-width="1"/>
 <image id="china-great-wall-photo" href="assets/china-great-wall.jpg" x="1079" y="311" width="62" height="83" preserveAspectRatio="xMidYMid slice" clip-path="url(#china-frame-clip)"/>
 ${shelf}`);
replace('floor-plant',`<g id="floor-plant" class="ink movable-object" role="button" tabindex="0" aria-label="Китайский пэньцзин; перетащите или используйте стрелки" data-draggable="tree">
 <ellipse cx="512" cy="827" rx="48" ry="9" fill="#4c2e25" opacity=".23" stroke="none"/>
 <path d="M473 804L479 825Q512 839 545 825L551 804Z" fill="#747f64"/><path d="M480 809L485 822Q512 831 540 822L544 810" fill="none" stroke="#a1ae83" stroke-width="1.2"/><ellipse cx="512" cy="804" rx="39" ry="10" fill="#a4a986"/><ellipse cx="512" cy="803" rx="33" ry="6.5" fill="#655841" stroke-width="1"/>
 <path d="M498 801Q520 781 505 757Q492 735 515 720Q533 705 518 679L528 676Q552 712 527 733Q509 750 524 773Q534 792 519 804Z" fill="#846744"/>
 <path d="M507 797Q529 778 513 753Q503 738 523 723M520 754Q549 742 559 722M514 737Q488 718 468 720M524 710Q550 690 552 670M519 690Q494 681 491 661" fill="none" stroke="#b08c57" stroke-width="3"/>
 <g fill="#455e43" stroke="#303d2f" stroke-width="1.5"><path d="M437 712Q431 701 445 696Q445 682 461 685Q471 671 484 684Q505 681 506 698Q520 707 502 716Q485 725 470 719Q452 725 437 712Z"/><path d="M529 720Q519 708 534 701Q532 687 549 688Q561 677 572 691Q588 689 589 703Q602 713 586 723Q571 730 560 725Q542 733 529 720Z"/><path d="M475 669Q464 657 478 650Q477 636 493 637Q504 625 514 638Q532 635 533 650Q544 660 528 670Q515 676 503 671Q487 679 475 669Z"/><path d="M533 677Q522 668 534 659Q532 645 547 646Q557 635 569 647Q585 646 587 659Q598 668 585 678Q572 686 558 679Q544 686 533 677Z"/><path d="M491 630Q479 617 492 610Q493 596 509 601Q520 588 533 600Q550 599 551 612Q567 623 550 633Q533 640 519 634Q505 640 491 630Z"/></g>
 <g fill="none" stroke="#7e9868" stroke-width="1.2" stroke-linecap="round"><path d="M446 702L452 698M461 693L466 689M478 700L485 696M491 707L496 704M542 709L548 704M559 696L563 692M574 710L580 706M484 657L489 653M501 645L507 641M518 658L525 654M543 665L548 660M565 656L570 652M578 670L582 666M500 619L506 614M518 608L522 604M536 620L543 615"/></g>
 <path d="M482 804L493 797L503 801M524 803L533 797L540 803" fill="#929270" stroke="#565940" stroke-width="1"/>
 </g>`);
const bunnyStart=html.indexOf('<symbol id="studio-bunny"'),bunnyEnd=html.indexOf('</symbol>',bunnyStart)+9;
html=html.slice(0,bunnyStart)+`<symbol id="studio-bunny" viewBox="-48 -58 96 68">
 <ellipse cx="-4" cy="3" rx="33" ry="6" fill="#391c22" opacity=".2"/>
 <g id="bunny-body"><path d="M-34-16Q-36-39-12-40Q12-43 23-25L29-7Q14 3-12 1Q-35 1-34-16Z" fill="#292b2d" stroke="#151a1b" stroke-width="1.6"/><path d="M-30-28Q-24-36-13-36Q-7-38-1-35" fill="none" stroke="#4c5050" stroke-width="1.5" stroke-linecap="round"/><path d="M-33-13Q-45-23-44-12Q-45-3-34-5" fill="#35383a" stroke="#1c2020" stroke-width="1.5"/>
 <g id="bunny-ears"><path d="M13-31Q0-55 8-56Q20-54 22-33M25-32Q22-57 32-54Q41-48 33-29" fill="#2d3032" stroke="#151c1e" stroke-width="1.5"/><path d="M9-49L17-35M30-48L29-35" fill="none" stroke="#6e5a60" stroke-width="2.2" stroke-linecap="round"/></g>
 <path d="M13-28Q28-41 38-26Q45-13 34-7Q24-2 14-8Q6-17 13-28Z" fill="#303335" stroke="#171c1e" stroke-width="1.5"/><path d="M16-30Q22-34 29-31" stroke="#515859" fill="none" stroke-width="1.3"/>
 <g id="bunny-eye-open"><ellipse cx="30" cy="-23" rx="4.6" ry="5" fill="#05090b"/><circle cx="31.3" cy="-25" r="1.4" fill="#e7e7cf"/><circle cx="28.5" cy="-21" r=".6" fill="#8c9e9b"/></g><path id="bunny-eye-closed" d="M25-23Q30-19 34-23" fill="none" stroke="#080d0f" stroke-width="1.8" stroke-linecap="round" opacity="0"/>
 <path d="M38-17Q43-16 39-13L37-14M34-10Q37-8 39-11" fill="none" stroke="#0c1416" stroke-width="1.2" stroke-linecap="round"/><path d="M35-13L44-12M35-11L43-8" stroke="#8c9390" stroke-width=".6"/><path d="M17-15Q22-12 25-14" stroke="#555d5d" fill="none" stroke-width="1.4"/>
 <g id="bunny-feet"><path d="M-17-10Q-28-11-28-1Q-18 4-8 0Q-1-6-10-8M17-9L18 0Q26 4 34 0Q36-5 27-7" fill="#3b4041" stroke="#1a2223" stroke-width="1.4"/><path d="M-21-1L-20-4M25 0L25-3" stroke="#596164" stroke-width=".8"/></g>
 </g></symbol>`+html.slice(bunnyEnd);
fs.writeFileSync(file,html);
console.log('Updated pose, desk height, supported props, oriented writing sheet, rabbit and four navigation windows in the existing scene.');
