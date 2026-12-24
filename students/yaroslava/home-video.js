function makeVideo(D,id,KEY,STORY_KEY,personal){
'use strict';
const bedroom=id==='9';
if(!D)return;
const $=(s,r=document)=>r.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let memory={time:0,subtitles:true,words:[],rate:1};
try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&typeof s==='object')memory={...memory,...s};}catch{}
memory.words=Array.isArray(memory.words)?[...new Set(memory.words.filter(w=>D.dictionary[w]))]:[];
memory.time=Number.isFinite(memory.time)&&memory.time>=0?Math.min(memory.time,D.duration):0;
memory.rate=[.65,.8,1,1.25].includes(memory.rate)?memory.rate:1;
memory.subtitles=memory.subtitles!==false;
let current=-1,lastSave=0,origin=null,mounted=null,controller=null;
const home=window.TRAINER_DATA.lessons.find(l=>l.id===id);
const persist=()=>{try{localStorage.setItem(KEY,JSON.stringify(memory));}catch{}};
function addToLesson(w){if(D.dictionary[w]&&!home.words.some(x=>x.hanzi===w)){const d=D.dictionary[w];home.words.push({hanzi:w,pinyin:d[0],ru:d[1]});}}
[...D.essential,...memory.words].forEach(addToLesson);
Object.assign(window.TRAINER_DATA.strokes,D.strokes||{});
const clock=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
const art=(label,action,attrs='',variant='')=>`<button type="button" class="art-button ${variant}" data-hv="${action}" ${attrs}>${label}</button>`;

const storyQuestions=personal||[
 ['rooms','你家有哪些房间？','Какие комнаты есть у тебя дома?'],
 ['living','你家的客厅里有什么家具？','Какая мебель есть в вашей гостиной?'],
 ['place','沙发旁边有什么？','Что находится рядом с диваном?'],
 ['kitchen','你家的厨房里有什么家电？','Какая бытовая техника есть на вашей кухне?'],
 ['cupboard','你家的橱柜里有什么？','Что хранится в вашем кухонном шкафу?'],
 ['purpose','你们用什么做饭？它用来做什么？','Чем вы пользуетесь для готовки? Для чего это нужно?'],
 ['bedroom','你的房间里有什么家具？','Какая мебель есть в твоей комнате?'],
 ['favorite','你喜欢家里的什么家具？它是什么颜色的？','Какая мебель у тебя дома тебе нравится? Какого она цвета?']
];
let story={answers:{},assembled:false};
try{const saved=JSON.parse(localStorage.getItem(STORY_KEY));if(saved&&typeof saved==='object'){for(const [id]of storyQuestions)if(typeof saved.answers?.[id]==='string')story.answers[id]=saved.answers[id].slice(0,800);story.assembled=saved.assembled===true;}}catch{}
const saveStory=()=>{try{localStorage.setItem(STORY_KEY,JSON.stringify(story));}catch{}};
const completeStory=()=>storyQuestions.every(([id])=>story.answers[id]?.trim());
function storyParagraphs(){const sentences=storyQuestions.map(([id])=>{const s=(story.answers[id]||'').trim();return /[。！？.!?…][”」』）)\]]*$/u.test(s)?s:s+'。';});return [sentences.slice(0,3).join(''),sentences.slice(3,6).join(''),sentences.slice(6).join('')];}
function storyResult(){return `<h3 id="hv-story-result-title" lang="zh-Hans">${bedroom?'我的卧室':'我家'}</h3>${storyParagraphs().map(p=>`<p lang="zh-Hans">${esc(p)}</p>`).join('')}`;}
function storyHTML(){return `<section class="hv-story" aria-labelledby="hv-story-title"><h2 id="hv-story-title">${bedroom?'Рассказ о моей спальне':'Рассказ о моём доме'}</h2><form id="hv-story-form">${storyQuestions.map(([id,cn,ru])=>`<div class="hv-story-question"><label for="hv-story-${id}"><span lang="zh-Hans">${esc(cn)}</span><span class="hv-story-translation">${esc(ru)}</span></label><textarea id="hv-story-${id}" name="${id}" data-story-answer="${id}" rows="3" maxlength="800" required lang="zh-Hans">${esc(story.answers[id]||'')}</textarea></div>`).join('')}<div class="actions">${'<button type="submit" class="art-button">Собрать полный текст</button>'}</div></form><section id="hv-story-result" class="hv-story-result" aria-labelledby="hv-story-result-title" tabindex="-1" ${story.assembled&&completeStory()?'':'hidden'}>${story.assembled&&completeStory()?storyResult():''}</section></section>`;}
document.addEventListener('input',e=>{if(!mounted)return;const field=e.target.closest('[data-story-answer]');if(!field||!storyQuestions.some(([id])=>id===field.dataset.storyAnswer))return;story.answers[field.dataset.storyAnswer]=field.value;story.assembled=false;field.setCustomValidity('');const result=$('#hv-story-result');if(result){result.hidden=true;result.replaceChildren();}saveStory();});
document.addEventListener('submit',e=>{if(!mounted)return;if(e.target.id!=='hv-story-form')return;e.preventDefault();for(const [id]of storyQuestions){const field=$(`#hv-story-${id}`);story.answers[id]=field.value;field.setCustomValidity(field.value.trim()?'':'Напиши ответ на этот вопрос.');}if(!e.target.reportValidity())return;story.assembled=true;saveStory();const result=$('#hv-story-result');result.innerHTML=storyResult();result.hidden=false;result.focus({preventScroll:true});result.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});});
function parts(text){
 const words=D.wordOrder;let out='',i=0;
 while(i<text.length){const match=words.find(w=>text.startsWith(w,i));
  if(match){out+=`<button type="button" class="hv-word" data-hv-word="${esc(match)}" lang="zh-Hans">${esc(match)}</button>`;i+=match.length;}
  else{out+=esc(text[i]);i++;}
 }return out;
}
function html(){return `<section class="hv-root"><div class="page-head compact-page-head"><h1 class="sr-only">${home.title}</h1><label class="hv-toggle"><input id="hv-subtitles" type="checkbox" role="switch" ${memory.subtitles?'checked':''}>Субтитры</label></div><div class="hv-chapters" aria-label="Части видео">${D.chapters.map((c,i)=>`<button type="button" class="art-button light hv-chapter" data-hv="chapter" data-chapter="${i}" aria-pressed="false">${esc(c.title)}</button>`).join('')}</div><div class="hv-cinema ${memory.subtitles?'':'hv-without-text'}"><div class="hv-screen"><video id="hv-player" controls playsinline preload="metadata" src="${esc(D.source)}" aria-label="${home.title}"></video><div class="hv-transport">${art('Предыдущая фраза','before','','light')}${art('Повторить фразу','repeat','','secondary')}${art('Следующая фраза','after','','light')}<label>Скорость<select id="hv-rate" aria-label="Скорость видео">${[.65,.8,1,1.25].map(x=>`<option value="${x}" ${memory.rate===x?'selected':''}>${x}×</option>`).join('')}</select></label></div><p id="hv-error" role="status" hidden>Не удалось загрузить видео. ${art('Повторить загрузку','reload')}</p></div><aside class="hv-script" aria-label="Субтитры видео" ${memory.subtitles?'':'hidden'}><div class="hv-lines" id="hv-lines">${D.cues.map((c,i)=>`<article class="hv-cue" data-cue="${i}"><button type="button" class="hv-stamp" data-hv="seek" data-cue="${i}" aria-label="Перейти к ${clock(c.start)}">${clock(c.start)}</button><p lang="zh-Hans">${parts(c.text)}</p></article>`).join('')}</div></aside></div>${storyHTML()}<dialog id="hv-definition" aria-labelledby="hv-word-title"></dialog></section>`;}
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
 dialog.innerHTML=`<div class="modal-head"><h2 id="hv-word-title">${esc(w)}</h2><button type="button" class="hv-close" data-hv="close" aria-label="Закрыть значение">×</button></div><div class="modal-body word-info"><p class="pinyin">${esc(d[0])}</p><p class="translation">${esc(d[1])}</p><div id="stroke-word" class="stroke-word"></div><div class="stroke-controls"><button type="button" class="art-button light" data-hv="trace">Повторить написание</button><span id="stroke-progress"></span></div><p class="hv-context" lang="zh-Hans">${esc(D.examples?.[w]?.[0]||D.cues.find(c=>c.text.includes(w)&&c.text.length>5&&c.text!==cue?.text)?.text||cue?.text||'')}</p><p>${esc(D.examples?.[w]?.[1])}</p><div class="actions center">${art(memory.words.includes(w)?'В словаре':'Занести в список слов','save',`data-word="${esc(w)}" ${memory.words.includes(w)?'disabled':''}`,'secondary')}${art('Продолжить видео','resume')}</div></div>`;
 dialog.showModal();dialog.dataset.word=w;window.traceVideo({hanzi:w});$('[data-hv="resume"]',dialog).focus();
}
document.addEventListener('click',e=>{if(!mounted)return;
 const word=e.target.closest('[data-hv-word]');if(word){e.preventDefault();lookup(word.dataset.hvWord,word);return;}
 const b=e.target.closest('[data-hv]');if(!b)return;const a=b.dataset.hv,v=$('#hv-player'),dialog=$('#hv-definition');
 if(a==='trace'){window.traceVideo({hanzi:dialog.dataset.word});return;}
 if(a==='save'){const w=b.dataset.word;if(!memory.words.includes(w)){memory.words.push(w);addToLesson(w);persist();}b.textContent='В словаре';b.disabled=true;return;}
 if(a==='close'){dialog.close();return;}
 if(a==='resume'){dialog.close();v.play().catch(()=>{});return;}
 if(!v)return;
 if(a==='reload'){v.load();$('#hv-error').hidden=true;return;}
 if(a==='chapter'){v.currentTime=D.chapters[Number(b.dataset.chapter)].start;sync(true);v.play().catch(()=>{});return;}
 const i=a==='seek'?Number(b.dataset.cue):Math.max(0,Math.min(D.cues.length-1,current+(a==='before'?-1:a==='after'?1:0)));
 v.currentTime=D.cues[i].start;sync(true);v.play().catch(()=>{});
});
document.addEventListener('change',e=>{if(!mounted)return;
 if(e.target.id==='hv-subtitles'){memory.subtitles=e.target.checked;$('.hv-script').hidden=!memory.subtitles;$('.hv-cinema').classList.toggle('hv-without-text',!memory.subtitles);persist();if(memory.subtitles)sync(true);}
 if(e.target.id==='hv-rate'){memory.rate=Number(e.target.value);$('#hv-player').playbackRate=memory.rate;persist();}
});
function savedHTML(){return `<details class="hv-saved"><summary>Мои слова из видео (${memory.words.length})</summary><div class="hv-saved-words">${memory.words.length?memory.words.map(w=>`<button type="button" class="art-button light han" data-act="word" data-word="${esc(w)}">${esc(w)}</button>`).join(''):'Сохраняй нужные слова нажатием на субтитры.'}</div></details>`;}
function rulesHTML(){return `<section class="hv-essential"><h2>Слова из видео</h2><div class="hv-essential-list">${D.essential.map(w=>{const d=D.dictionary[w],ex=D.examples[w];return `<article><button type="button" class="vocab-hanzi" data-act="word" data-word="${esc(w)}">${esc(w)}</button><p class="vocab-pin">${esc(d[0])}</p><p>${esc(d[1])}</p><details><summary>Пример</summary><p class="han">${esc(ex[0])}</p><p>${esc(ex[1])}</p></details></article>`;}).join('')}</div></section>`;}
return {html,mount,unmount,savedHTML,rulesHTML,get saved(){return [...memory.words];},get data(){return D;}};
}
window.HomeVideo=makeVideo(window.HOME_VIDEO_DATA,'8','yaroslava-home-video-v1','yaroslava-home-story-v1');
window.BedVideo=makeVideo(window.BEDROOM,'9','yaroslava-bed-video-v1','yaroslava-bed-story-v1',[
 ['room','你的卧室大吗？','Твоя спальня большая?'],
 ['furniture','你的卧室里有什么家具？','Какая мебель есть в твоей спальне?'],
 ['bed','你的床旁边有什么？','Что стоит рядом с кроватью?'],
 ['pillow','你的床上有什么？','Что лежит на кровати?'],
 ['tidy','你早上怎么整理床？','Как ты заправляешь кровать утром?'],
 ['clothes','你把衣服放在哪儿？','Куда ты убираешь одежду?'],
 ['books','你把书放在哪儿？','Где ты хранишь книги?'],
 ['hobby','你喜欢在卧室里做什么？','Что ты любишь делать в спальне?']
]);
