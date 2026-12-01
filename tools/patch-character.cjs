/* Replace only the four existing character groups. Never rebuild the scene. */
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),folder=path.join(root,'assets/character');
const htmlPath=path.join(root,'index.html'),jsPath=path.join(root,'animation.js');
const ids=['legs','character-scale','left-hand-layer','writing-arm'];
function range(text,id){
 const start=text.indexOf(`<g id="${id}"`); if(start<0)throw Error(`Missing ${id}`);
 const tags=/<\/?g\b[^>]*>/g;tags.lastIndex=start;let depth=0,tag;
 while(tag=tags.exec(text)){if(tag[0].startsWith('</'))depth--;else depth++;if(depth===0)return {start,end:tags.lastIndex,text:text.slice(start,tags.lastIndex)};}
 throw Error(`Unclosed ${id}`);
}
function strip(text){for(const id of ids){const r=range(text,id);text=text.slice(0,r.start)+`<g id="${id}"></g>`+text.slice(r.end);}return text;}
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
let html=fs.readFileSync(htmlPath,'utf8'),js=fs.readFileSync(jsPath,'utf8');
const originalRest=strip(html);
const baselinePath=path.join(folder,'replacement-baseline.json');
if(!fs.existsSync(baselinePath)){
 const protectedFiles=['style.css','README.md','assets/scene.svg','tools/build_scene.py','exports/maxim-os-desktop.mp4'];
 const baseline={characterGroups:Object.fromEntries(ids.map(id=>[id,range(html,id).text])),sceneWithoutCharacterSHA256:hash(originalRest),animationSHA256:hash(js),protectedFiles:Object.fromEntries(protectedFiles.map(f=>[f,hash(fs.readFileSync(path.join(root,f)))]))};
 fs.writeFileSync(baselinePath,JSON.stringify(baseline,null,2));
}
const layers=JSON.parse(fs.readFileSync(path.join(folder,'layers.json'),'utf8')).layers;
function image(layer,tx,ty){const s=.4;return `<image href="${layer.file}" x="${tx+layer.left*s}" y="${ty+layer.top*s}" width="${layer.width*s}" height="${layer.height*s}" preserveAspectRatio="xMidYMid meet"/>`;}
const protectedIds=['furniture','chair','computer','keyboard','mouse','books','writing-tools','desk-lamp','calligraphy-paper','flashcards','tote','floor-plant','legs'];
const stage=JSON.parse(fs.readFileSync(baselinePath,'utf8'));
if(!stage.animationStage){
 stage.animationStage={groups:Object.fromEntries(protectedIds.map(id=>[id,hash(range(html,id).text)])),assets:Object.fromEntries(Object.values(layers).map(l=>[l.file,hash(fs.readFileSync(path.join(root,l.file)))])),styleHash:hash(fs.readFileSync(path.join(root,'style.css')))};
 fs.writeFileSync(baselinePath,JSON.stringify(stage,null,2));
}
// Existing pixels are reused via SVG clips, not redrawn or regenerated.
const defs=`
<image id="approved-upper-source" href="assets/character/approved-upper.png" x="770" y="360" width="321.6" height="291.2"/>
<path id="approved-head-boundary" transform="translate(720 314) scale(.4)" d="M220 100H790V410H645L640 437L620 456L600 474L568 488L537 499L492 500Q413 500 373 420V370L400 340V230Z"/>
<path id="approved-arm-boundary" transform="translate(720 314) scale(.4)" d="M635 638L687 638L950 500V860H674L647 777L625 714Z"/>
<clipPath id="approved-head-clip" clipPathUnits="userSpaceOnUse"><use href="#approved-head-boundary" stroke="white" stroke-width="6"/></clipPath>
<clipPath id="approved-arm-clip" clipPathUnits="userSpaceOnUse"><use href="#approved-arm-boundary" stroke="white" stroke-width="6"/></clipPath>
<mask id="approved-body-mask" maskUnits="userSpaceOnUse" x="700" y="300" width="430" height="380"><rect x="700" y="300" width="430" height="380" fill="white"/><use href="#approved-head-boundary" fill="black"/><use href="#approved-arm-boundary" fill="black"/></mask>
<mask id="approved-face-alpha" maskUnits="userSpaceOnUse" x="900" y="450" width="80" height="50" style="mask-type:alpha"><use href="#approved-upper-source"/></mask>
<clipPath id="approved-eye-near" clipPathUnits="userSpaceOnUse"><path transform="translate(720 314) scale(.4)" d="M517 365Q537 369 557 377L563 385Q548 396 532 387Z"/></clipPath>
<clipPath id="approved-eye-far" clipPathUnits="userSpaceOnUse"><path transform="translate(720 314) scale(.4)" d="M585 386Q591 384 597 386L596 393Q591 399 586 395Z"/></clipPath>
`;
if(!html.includes('id="approved-upper-source"'))html=html.replace('</defs>',defs+'</defs>');
else{const start=html.indexOf('<image id="approved-upper-source"'),end=html.indexOf('</defs>',start);html=html.slice(0,start)+defs.trimStart()+html.slice(end);}
const groups={
 legs:`<g id="legs" data-character="approved-reference">\n ${image(layers.leftLeg,720,225)}\n ${image(layers.rightLeg,720,225)}\n</g>`,
 'character-scale':`<g id="character-scale" data-character="approved-reference">
<g id="breathing">
 <g id="torso"><use href="#approved-upper-source" mask="url(#approved-body-mask)"/></g>
 <g id="head"><use href="#approved-upper-source" clip-path="url(#approved-head-clip)"/>
  <g id="eyes" opacity="0" mask="url(#approved-face-alpha)">
   <g clip-path="url(#approved-eye-near)"><use href="#approved-upper-source" transform="translate(0 -10)"/></g>
   <g transform="translate(937.2 468) rotate(15) scale(1 .10) rotate(-15) translate(-937.2 -468)"><use href="#approved-upper-source" clip-path="url(#approved-eye-near)"/></g>
   <g clip-path="url(#approved-eye-far)"><use href="#approved-upper-source" transform="translate(0 -2.4)"/></g>
   <g transform="translate(957.2 472) rotate(-25) scale(1 .10) rotate(25) translate(-957.2 -472)"><use href="#approved-upper-source" clip-path="url(#approved-eye-far)"/></g>
  </g>
 </g>
</g>
</g>`,
 'left-hand-layer':'<g id="left-hand-layer"><g id="left-hand"></g></g>',
 'writing-arm':`<g id="writing-arm"><g id="upper-arm"></g><g id="forearm"><g id="hand"><g id="brush" data-tip-x="1055.6" data-tip-y="650.4"><use href="#approved-upper-source" clip-path="url(#approved-arm-clip)"/></g></g></g></g>`
};
for(const id of ids){const r=range(html,id);html=html.slice(0,r.start)+groups[id]+html.slice(r.end);}
// Empty wall group retains the existing mobile hook, leaving no visible frame.
const wall=range(html,'wall-calligraphy');html=html.slice(0,wall.start)+'<g id="wall-calligraphy"></g>'+html.slice(wall.end);
html=html.replace(/\s*<header class="masthead">[\s\S]*?<\/header>/,'');
html=html.replace(/\s*<span class="edition">[\s\S]*?<\/span>/,'');
html=html.replace(/\s*<div class="scene-caption">[\s\S]*?<\/div>/,'');
// These are additional decorative glyphs, not the three protected inscriptions.
html=html.replace(/<path\b[^>]*transform="translate\(656 483\) scale\(0\.35\)"[^>]*\/>/,'');
html=html.replace(/<path\b[^>]*transform="translate\(561 599\) scale\(0\.19\)"[^>]*\/>/,'');
for(const id of protectedIds)if(hash(range(html,id).text)!==stage.animationStage.groups[id]){
 if(id!=='computer')throw Error(`Protected group changed: ${id}`);
 // Only the monitor's decorative glyph was explicitly removed above.
 const before=range(originalRest,id).text.replace(/<path\b[^>]*transform="translate\(656 483\) scale\(0\.35\)"[^>]*\/>/,'');
 if(range(html,id).text!==before)throw Error('Computer changed beyond text removal');
}
fs.writeFileSync(htmlPath,html);
console.log('Removed decorative text and clipped existing approved pixels into rigid motion layers. Furniture and approved PNG assets preserved.');
