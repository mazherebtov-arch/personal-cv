(() => {
'use strict';
const D=window.HOME_VIDEO_DATA,KEY='yaroslava-home-video-v1';
if(!D)return;
const $=(s,r=document)=>r.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let memory={time:0,subtitles:true,words:[],rate:1};
try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&typeof s==='object')memory={...memory,...s};}catch{}
memory.words=Array.isArray(memory.words)?[...new Set(memory.words.filter(w=>D.dictionary[w]))]:[];
memory.time=Number.isFinite(memory.time)&&memory.time>=0?Math.min(memory.time,D.duration):0;
memory.rate=[.65,.8,1,1.25].includes(memory.rate)?memory.rate:1;
memory.subtitles=memory.subtitles!==false;
let current=-1,lastSave=0,origin=null,mounted=null,controller=null;
const home=window.TRAINER_DATA.lessons.find(l=>l.id==='8');
const persist=()=>{try{localStorage.setItem(KEY,JSON.stringify(memory));}catch{}};
function addToLesson(w){if(D.dictionary[w]&&!home.words.some(x=>x.hanzi===w)){const d=D.dictionary[w];home.words.push({hanzi:w,pinyin:d[0],ru:d[1]});}}
[...D.essential,...memory.words].forEach(addToLesson);
Object.assign(window.TRAINER_DATA.strokes,D.strokes||{});
const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
const art=(label,action,attrs='',variant='')=>`<button type="button" class="art-button ${variant}" data-hv="${action}" ${attrs}>${label}</button>`;
function parts(text){
 const words=D.wordOrder;let out='',i=0;
 while(i<text.length){const match=words.find(w=>text.startsWith(w,i));
  if(match){out+=`<button type="button" class="hv-word" data-hv-word="${esc(match)}" lang="zh-Hans">${esc(match)}</button>`;i+=match.length;}
  else{out+=esc(text[i]);i++;}
 }return out;
}
function html(){return `<section class="hv-root"><div class="page-head"><h1>Предметы дома</h1><label class="hv-toggle"><input id="hv-subtitles" type="checkbox" role="switch" ${memory.subtitles?'checked':''}>Субтитры</label></div><div class="hv-chapters" aria-label="Части видео">${D.chapters.map((c,i)=>`<button type="button" class="art-button light hv-chapter" data-hv="chapter" data-chapter="${i}" aria-pressed="false">${esc(c.title)}</button>`).join('')}</div><div class="hv-cinema ${memory.subtitles?'':'hv-without-text'}"><div class="hv-screen"><video id="hv-player" controls playsinline preload="metadata" src="${esc(D.source)}" aria-label="Рассказ о мебели и предметах дома"></video><div class="hv-transport">${art('Предыдущая фраза','before','','light')}${art('Повторить фразу','repeat','','secondary')}${art('Следующая фраза','after','','light')}<label>Скорость<select id="hv-rate" aria-label="Скорость видео">${[.65,.8,1,1.25].map(x=>`<option value="${x}" ${memory.rate===x?'selected':''}>${x}×</option>`).join('')}</select></label></div><p id="hv-error" role="status" hidden>Не удалось загрузить видео. ${art('Повторить загрузку','reload')}</p></div><aside class="hv-script" aria-label="Субтитры видео" ${memory.subtitles?'':'hidden'}><div class="hv-lines" id="hv-lines">${D.cues.map((c,i)=>`<article class="hv-cue" data-cue="${i}"><button type="button" class="hv-stamp" data-hv="seek" data-cue="${i}" aria-label="Перейти к ${clock(c.start)}">${clock(c.start)}</button><p lang="zh-Hans">${parts(c.text)}</p></article>`).join('')}</div></aside></div><dialog id="hv-definition" aria-labelledby="hv-word-title"></dialog></section>`;}
function locate(time){let low=0,high=D.cues.length-1,answer=0;while(low<=high){const mid=(low+high)>>1;if(D.cues[mid].start<=time+.04){answer=mid;low=mid+1;}else high=mid-1;}return answer;}
function sync(force=false){const v=$('#hv-player');if(!v||v.readyState<1)return;const i=locate(v.currentTime);
 if(i!==current||force){current=i;document.querySelector('.hv-cue.current')?.classList.remove('current');const row=$(`.hv-cue[data-cue="${i}"]`);if(row){row.classList.add('current');row.setAttribute('aria-current','true');for(const old of document.querySelectorAll('.hv-cue[aria-current]'))if(old!==row)old.removeAttribute('aria-current');const list=$('#hv-lines');if(memory.subtitles)list.scrollTop=row.offsetTop-list.offsetTop-list.clientHeight*.32;}}
 const chapter=Math.max(0,D.chapters.findLastIndex(c=>c.start<=v.currentTime+.05));
 document.querySelectorAll('[data-hv="chapter"]').forEach((b,j)=>b.setAttribute('aria-pressed',j===chapter));
 memory.time=v.currentTime;if(Date.now()-lastSave>900){persist();lastSave=Date.now();}
}
function mount(){const v=$('#hv-player');if(!v)return;mounted=v;current=-1;const resumeAt=memory.time;controller=new AbortController();const signal=controller.signal;
 v.playbackRate=memory.rate;if(D.poster)v.poster=D.poster;
 v.addEventListener('loadedmetadata',()=>{v.currentTime=resumeAt<v.duration-1?resumeAt:0;sync(true);},{once:true,signal});
 v.addEventListener('timeupdate',()=>sync(),{signal});v.addEventListener('seeked',()=>sync(true),{signal});
 v.addEventListener('pause',()=>{memory.time=v.currentTime;persist();},{signal});
 v.addEventListener('error',()=>{if($('#hv-error'))$('#hv-error').hidden=false;},{signal});
 const dialog=$('#hv-definition');dialog.addEventListener('close',()=>origin?.isConnected&&origin.focus({preventScroll:true}));
 sync(true);
}
function unmount(){if(mounted){if(mounted.readyState>=1)memory.time=mounted.currentTime;controller?.abort();mounted.pause();persist();mounted=null;}$('#hv-definition')?.close();}
function lookup(w,button){const d=D.dictionary[w],v=$('#hv-player'),dialog=$('#hv-definition');if(!d||!v||!dialog)return;v.pause();origin=button;
 const article=button.closest('[data-cue]');const cue=D.cues[article?Number(article.dataset.cue):Math.max(0,current)];
 dialog.innerHTML=`<div class="modal-head"><h2 id="hv-word-title">${esc(w)}</h2><button type="button" class="hv-close" data-hv="close" aria-label="Закрыть значение">×</button></div><div class="modal-body word-info"><p class="pinyin">${esc(d[0])}</p><p class="translation">${esc(d[1])}</p><p class="hv-context" lang="zh-Hans">${esc(cue?.text||'')}</p><div class="actions center">${art(memory.words.includes(w)?'В словаре':'Занести в список слов','save',`data-word="${esc(w)}" ${memory.words.includes(w)?'disabled':''}`,'secondary')}${art('Продолжить изучение','resume')}</div></div>`;
 dialog.showModal();$('[data-hv="resume"]',dialog).focus();
}
document.addEventListener('click',e=>{
 const word=e.target.closest('[data-hv-word]');if(word){e.preventDefault();lookup(word.dataset.hvWord,word);return;}
 const b=e.target.closest('[data-hv]');if(!b)return;const a=b.dataset.hv,v=$('#hv-player'),dialog=$('#hv-definition');
 if(a==='save'){const w=b.dataset.word;if(!memory.words.includes(w)){memory.words.push(w);addToLesson(w);persist();}b.textContent='В словаре';b.disabled=true;return;}
 if(a==='close'){dialog.close();return;}
 if(a==='resume'){dialog.close();v.play().catch(()=>{});return;}
 if(!v)return;
 if(a==='reload'){v.load();$('#hv-error').hidden=true;return;}
 if(a==='chapter'){v.currentTime=D.chapters[Number(b.dataset.chapter)].start;sync(true);v.play().catch(()=>{});return;}
 const i=a==='seek'?Number(b.dataset.cue):Math.max(0,Math.min(D.cues.length-1,current+(a==='before'?-1:a==='after'?1:0)));
 v.currentTime=D.cues[i].start;sync(true);v.play().catch(()=>{});
});
document.addEventListener('change',e=>{
 if(e.target.id==='hv-subtitles'){memory.subtitles=e.target.checked;$('.hv-script').hidden=!memory.subtitles;$('.hv-cinema').classList.toggle('hv-without-text',!memory.subtitles);persist();if(memory.subtitles)sync(true);}
 if(e.target.id==='hv-rate'){memory.rate=Number(e.target.value);$('#hv-player').playbackRate=memory.rate;persist();}
});
function savedHTML(){return `<details class="hv-saved"><summary>Мои слова из видео (${memory.words.length})</summary><div class="hv-saved-words">${memory.words.length?memory.words.map(w=>`<button type="button" class="art-button light han" data-act="word" data-word="${esc(w)}">${esc(w)}</button>`).join(''):'Сохраняй нужные слова нажатием на субтитры.'}</div></details>`;}
function rulesHTML(){return `<section class="hv-essential"><h2>Главное из видео</h2><div class="hv-essential-list">${D.essential.map(w=>{const d=D.dictionary[w],ex=D.examples[w];return `<article><button type="button" class="vocab-hanzi" data-act="word" data-word="${esc(w)}">${esc(w)}</button><p class="vocab-pin">${esc(d[0])}</p><p>${esc(d[1])}</p><details><summary>Пример</summary><p class="han">${esc(ex[0])}</p><p>${esc(ex[1])}</p></details></article>`;}).join('')}</div></section>`;}
window.HomeVideo={html,mount,unmount,savedHTML,rulesHTML,get saved(){return [...memory.words];},get data(){return D;}};
})();
