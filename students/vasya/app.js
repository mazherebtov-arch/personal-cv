(()=>{'use strict';
const L=window.VASYA_LESSONS,$=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],app=$('#app');
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=x=>String(x||'').normalize('NFKC').replace(/[\s\p{P}\p{S}]/gu,'').replace(/两/g,'二').replace(/〇/g,'零');
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const mix=a=>{let b=shuffle(a);if(b.length>1&&b.every((v,i)=>v===a[i]))b.push(b.shift());return b;};
const SEC=[['words','Слова'],['reading','Чтение'],['grammar','Правило'],['build','Собери'],['questions','Ответь'],['errors','Исправь'],['fill','Вставь'],['translate','Переведи'],['scenes','Сценки'],['games','Игры'],['homework','Домашнее задание']];
const KEY='vasya-trainer-v1';let state={lesson:'routine',section:'words',home:true,positions:{},solved:{},game:'ttt',all:false,paused:matchMedia('(prefers-reduced-motion: reduce)').matches};
try{const p=JSON.parse(localStorage.getItem(KEY));if(p&&p.version===1){state={...state,...p};if(!L.some(l=>l.id===state.lesson))state.lesson='routine';if(!SEC.some(s=>s[0]===state.section))state.section='words';if(!state.positions||typeof state.positions!=='object'||Array.isArray(state.positions))state.positions={};if(!state.solved||typeof state.solved!=='object'||Array.isArray(state.solved))state.solved={};if(!['ttt','memo','search'].includes(state.game))state.game='ttt';}}catch{}
state.view='lessons';state.paused=matchMedia('(prefers-reduced-motion: reduce)').matches;let loading=true;
let run={},queue=[],feedbackTimer,gameEpoch=0,previousFocus;const lesson=()=>L.find(l=>l.id===state.lesson)||L[0];
function save(){try{localStorage.setItem(KEY,JSON.stringify({...state,version:1}));}catch{}}
function say(s){$('#live').textContent=s;}
function mark(id){state.solved[lesson().id+':'+id]=true;save();}
function count(l){return Object.keys(state.solved).filter(k=>k.startsWith(l.id+':')&&state.solved[k]).length;}
function act(label,id,cls='',attrs=''){return `<button class="${cls}" data-act="${id}" ${attrs}>${label}</button>`;}
function sp(name,cls='',style=''){return `<div aria-hidden="true" class="sprite ${cls}" data-sprite="${name}" style="background-image:url('assets/${name}.png');${style}"></div>`;}
function img(name,cls='back'){return `<img class="${cls}" src="assets/${name}.png" alt="${cls==='back'?'Место действия':cls==='desk'?'Стол':'Книга'}" decoding="async">`;}
function clock(t){return `<div class="clock" role="img" aria-label="Время ${t}">${t.split('').map(c=>c===':'?'<b>:</b>':`<span class="digit">${c}</span>`).join('')}</div>`;}
function tower(t){const[h,m]=t.split(':').map(Number);return `<div class="tower-clock" aria-hidden="true"><i class="hour-hand" style="transform:rotate(${h%12*30+m*.5}deg)"></i><i class="minute-hand" style="transform:rotate(${m*6}deg)"></i></div>`;}
const posNames={up:'上',down:'下',in:'里',front:'前面',behind:'后面',left:'左边',right:'右边',beside:'旁边',middle:'中间'};
function scene(kind='read',time){if(['music','tv'].includes(kind))return `<div class="scene">${img(kind)}</div>`;if(posNames[kind])return `<div class="scene position" data-pos="${kind}"><img class="back book-study" src="assets/book-study.svg" alt="" decoding="async">
<img class="back book-house" src="assets/room.png" alt="" decoding="async">
<span class="book-light" aria-hidden="true"></span>${img('desk','desk')}${img('book','book')}${['front','behind'].includes(kind)?sp('walk','position-actor'):''}</div>`;
let bg=['walk','return','telescope','near'].includes(kind)?'street':kind==='write'?'classroom':'room';let a=['near','return'].includes(kind)?'walk':kind;
return `<div class="scene ${kind==='sleep'?'night':''}" data-kind="${kind}">${img(bg)}${sp(a,'actor')}${kind==='wake'?'<div class="curtains"><span></span><span></span></div>':''}${['telescope','near'].includes(kind)?'<div class="spot"></div>':''}${kind==='near'?'<div class="corner"></div>':''}${time?clock(time)+(bg==='street'?tower(time):''):''}</div>`;}
function setSprite(el,name){if(!el)return;el.dataset.sprite=name;el.style.backgroundImage=`url('assets/${name}.png')`;el.dataset.frame='0';}
function later(fn,ms){if(state.paused){fn();return;}queue.push({fn,left:ms});}
setInterval(()=>{if(state.paused)return;let due=[];queue=queue.filter(q=>{q.left-=100;if(q.left<=0){due.push(q.fn);return false;}return true;});due.forEach(fn=>fn());},100);
setInterval(()=>{if(state.paused)return;$$('.sprite').filter(e=>!e.closest('[hidden]')&&!e.hasAttribute('data-static')).forEach(e=>{let i=(Number(e.dataset.frame||0)+1)%4;e.dataset.frame=i;e.style.backgroundPosition=`${i%2*100}% ${Math.floor(i/2)*100}%`;});},230);
function mountScenes(){queue=[];$$('.scene').forEach(sc=>{const a=$('.actor',sc),kind=sc.dataset.kind;if(!a)return;if(kind==='wake'){setSprite(a,'wake');a.style.left='8%';a.style.top='42%';a.style.width='24%';later(()=>{setSprite(a,'walk');a.style.left='27%';a.style.top='38%';},1700);later(()=>{setSprite(a,'curtain');$('.curtains',sc)?.classList.add('open');},3500);later(()=>{setSprite(a,'walk');a.style.left='77%';},5500);later(()=>{setSprite(a,'curtain');a.style.top='35%';a.style.width='20%';},8500);}else if(kind==='walk'||kind==='return'){const back=kind==='return';a.style.left=back?'70%':'8%';a.style.top='51%';a.style.transform=back?'scaleX(-1)':'';later(()=>a.style.left=back?'8%':'67%',150);}else if(kind==='near'){a.style.left='9%';a.style.top='51%';a.style.width='22%';later(()=>{a.style.left='64%';sc.classList.add('near');},350);later(()=>{setSprite(a,'curtain');$$('[data-location]',app).forEach(b=>b.disabled=false);},3200);}else if(kind==='telescope'){a.style.left='12%';a.style.top='51%';}else if(kind==='sleep'){a.style.left='6%';a.style.top='40%';}});}
function react(ok){if(document.body.classList.contains("arcade")||$('#scene-content'))return;clearTimeout(feedbackTimer);const r=$('#reaction');r.hidden=false;setSprite($('.sprite',r),ok?'happy':'cry');$('.sprite',r).classList.toggle('joy',ok);$('p',r).textContent=ok?'Верно! Продолжаем.':'Попробуй ещё раз. Ты справишься!';feedbackTimer=setTimeout(()=>r.hidden=true,2800);}
function feedback(ok,text,target=$('.feedback',app)){if(target){target.textContent=text||(ok?'Верно!':'Попробуй ещё раз.');target.classList.toggle('bad',!ok);}say(text||(ok?'Верно!':'Попробуй ещё раз.'));react(ok);}
const ICON_CELLS={words:0,book:0,grammar:1,practice:1,questions:2,fill:3,scenes:4,scene:4,games:5,game:5,translate:6,errors:7,build:8,reading:9,read:9,menu:10,check:11};
function icon(id){if(id==='homework')return '<svg class="icon homework-icon" viewBox="0 0 24 24" aria-hidden="true"><path fill="#564268" d="M4 3h12v2h2v2h2v14H4z"/><path fill="#fbe7ae" d="M6 5h9v5h3v9H6z"/><path fill="#d3a8df" d="M15 5h1v2h2v2h-3z"/><path fill="#a3628a" d="M8 11h8v2H8zm0 4h6v2H8z"/><path fill="#fff6d8" d="M6 5h2v14H6z"/></svg>';if(id==='next'||id==='back')return `<svg class="icon pixel-arrow ${id==='back'?'arrow-back':''}" viewBox="0 0 24 24" aria-hidden="true"><path fill="#3e315d" d="M9 2h4v4h4v4h4v4h-4v4h-4v4H9v-6h4v-2H3v-4h10V8H9Z"/><path fill="#ccb8e9" d="M10 3h2v4h4v4h-3V8h-3ZM4 11h9v1H4Z"/></svg>`;const cell=ICON_CELLS[id]??0;return `<i class="icon pixel-object" style="--ix:${cell%4};--iy:${Math.floor(cell/4)}" aria-hidden="true"></i>`;}
const GROUPS=[
  ['words','Слова','words','Словарик и тренировка'],
  ['reading','Текст','reading','История с котом'],
  ['grammar','Правила','grammar','Как строить фразы'],
  ['tasks','Задания','build','Упражнения, сценки и игры'],
  ['homework','Домашнее задание','homework','PDF для печати']
];
const TASKS=[
  ['build','Собери предложение'],['questions','Ответь на вопросы'],['errors','Исправь ошибку'],
  ['fill','Вставь слово'],['translate','Переведи'],['scenes','Сценки'],['games','Игры']
];
const sectionGroup=id=>['words','reading','grammar','homework'].includes(id)?id:'tasks';
const numberOf=l=>L.indexOf(l)+1;
const HOMEWORK=new Set([3,9]);
const switchNodes=new Map();
function switchKey(box){return box.id||$('button',box)?.dataset.act||'switch';}
function rememberSwitches(){for(const box of $$('.slide-switch')){const node=$('.switch-indicator',box);if(!node)continue;const css=getComputedStyle(node);switchNodes.set(switchKey(box),{node,width:css.width,height:css.height,transform:css.transform});}}
function slideSwitches(){for(const box of $$('.slide-switch')){const key=switchKey(box),saved=switchNodes.get(key);let indicator=$('.switch-indicator',box),attached=false;if(!indicator){indicator=saved?.node||document.createElement('span');indicator.className='switch-indicator';indicator.setAttribute('aria-hidden','true');box.prepend(indicator);attached=true;}const active=$('button.chosen,button.selected,button[aria-selected="true"]',box)||$('button',box);if(!active)continue;const target={width:active.offsetWidth+'px',height:active.offsetHeight+'px',transform:`translate(${active.offsetLeft}px,${active.offsetTop}px)`},tag=JSON.stringify(target);if(indicator._pending===tag)continue;const apply=()=>{Object.assign(indicator.style,target);switchNodes.set(key,{node:indicator,...target});indicator._pending=null;};if(attached&&saved){indicator._pending=tag;const token=(indicator._epoch||0)+1;indicator._epoch=token;Object.assign(indicator.style,{transition:'none',width:saved.width,height:saved.height,transform:saved.transform});void indicator.offsetWidth;requestAnimationFrame(()=>{if(!indicator.isConnected||indicator._epoch!==token)return;indicator.style.transition='';apply();});}else if(attached){indicator.style.transition='none';apply();void indicator.offsetWidth;indicator.style.transition='';}else{indicator.style.transition='';apply();}}}
function dock(){
  const el=$('#lesson-dock'), taskMenu=state.view==='parts'&&state.partsFilter==='practice';
  el.hidden=state.view!=='activity'&&!taskMenu;
  if(el.hidden)return;
  if(!$('[data-act=nav-group]',el))el.innerHTML=GROUPS.map(([id,label,ic])=>act(icon(ic)+`<span>${id==='homework'?'ДЗ':label}</span>`,'nav-group','',`data-group="${id}" aria-label="${label}"`)).join('');
  $$('[data-group]',el).forEach(button=>{
    const active=(taskMenu?'tasks':sectionGroup(state.section))===button.dataset.group;
    button.classList.toggle('chosen',active);
    if(active)button.setAttribute('aria-current','page');else button.removeAttribute('aria-current');
  });
  el.classList.add('slide-switch');
  slideSwitches();
}
function crumb(target,label){return `<button class="crumb-button" data-act="${target}">${icon('back')}<span>${label}</span></button>`;}
function home(){app.innerHTML=`<div class="welcome"><div class="welcome-pair">${sp('write','welcome-cat')}<div class="writing-paper"><div class="hero-character cn" aria-label="学 — учиться">学</div></div></div>${act(`<span>${loading?'Загрузка…':'Начать'}</span>${icon('next')}`,'start','start',loading?'disabled':'')}</div>`;}
function thumbnail(l){if(l.extra)return '<div class="scene chapter-scene"><img class="extra-list-thumb" src="'+esc(l.cover)+'" alt="" loading="lazy"></div>';if(l.id==='mood')return '<div class="scene chapter-scene garden-thumb">'+sp('walk','thumb-actor')+'</div>';if(posNames[l.scene])return scene(l.scene);const bg=l.scene==='write'?'classroom':['walk','return','telescope'].includes(l.scene)?'street':'room';return `<div class="scene chapter-scene">${img(bg)}${sp(l.scene,'thumb-actor')}</div>`;}
function lessonsView(){
  app.innerHTML=`<header class="course-mast">
    <div><h1>Китайский вместе с котом</h1><p>Выбери урок</p></div>
    ${sp('read','mast-cat')}
  </header>
  <div class="chapter-list">${L.map(l=>`<button class="chapter" data-lesson="${l.id}">
    ${thumbnail(l)}
    <span class="chapter-copy">
      <span class="lesson-number">Урок ${numberOf(l)}</span>
      <strong>${esc(l.title)}</strong>
      <span class="chapter-words cn" lang="zh-Hans">${l.words.slice(0,3).map(w=>`<span>${esc(w.han)}</span>`).join('')}</span>
    </span>${icon('next')}
  </button>`).join('')}</div>`;
  mountScenes();
}
function lessonHeading(target,label,title=''){
  const l=lesson();
  return `<div class="page-heading lesson-heading">${crumb(target,label)}
    <p class="lesson-number">Урок ${numberOf(l)}</p>
    <h1>${esc(title||l.title)}</h1>${title?`<p class="lesson-topic">${esc(l.title)}</p>`:''}
  </div>`;
}
function partsView(filter){
  const practice=filter==='practice', parts=practice?TASKS:GROUPS;
  app.innerHTML=`${practice?lessonHeading('parts','К разделам урока','Задания'):lessonHeading('lessons','Все уроки')}
    <div class="parts-grid lesson-parts ${practice?'task-menu':'section-menu'}">
      ${parts.map(([id,label,ic,sub])=>`<button class="part-card lesson-part ${id==='homework'?'homework-part':''}" data-act="${id==='tasks'?'task-menu':'section'}" data-section="${id}">
        ${icon(ic||id)}<span class="part-copy"><strong>${label}</strong>${sub?`<small>${id==='homework'&&!HOMEWORK.has(numberOf(lesson()))?'PDF пока не добавлен':sub}</small>`:''}</span>${icon('next')}
      </button>`).join('')}
    </div>`;
}
function chrome(){
  app.innerHTML=`${lessonHeading(sectionGroup(state.section)==='tasks'?'task-menu':'parts',sectionGroup(state.section)==='tasks'?'К заданиям':'К разделам урока')}
    <div id="content"></div>${state.section==='homework'?'':`<footer class="lesson-footer"><p>Выполнено заданий: <span id="solved-count">${count(lesson())}</span></p>${act('Пройти заново','reset-topic','secondary small')}</footer>`}`;
}
function homeworkView(c){
  const n=numberOf(lesson()),available=HOMEWORK.has(n);
  c.innerHTML=`<section class="homework-sheet" aria-labelledby="homework-title">
    ${icon('homework')}<div><h2 id="homework-title">Домашнее задание</h2>
      <p>${!available?'PDF к этому уроку пока не добавлен.':n===9?'Заполни кроссворд, пропиши новые слова и собери четыре предложения.':'Открой лист с заданиями к этому уроку.'}</p>
      ${available?`<a class="pdf-link" href="homework/lesson-${n}.pdf${n===9?'?v=20261217edited':''}" target="_blank" rel="noopener">Открыть PDF <svg class="pdf-arrow" viewBox="0 0 24 24" aria-hidden="true" focusable="false" shape-rendering="crispEdges"><path fill="#e1ccf4" d="M9 3h6v3h3v3h4v6h-4v3h-3v3H9v-6H2V9h7z"/><path fill="#fff3d3" d="M11 5h2v3h3v3h4v2h-4v3h-3v3h-2v-6H4v-2h7z"/></svg></a>`:''}
    </div>
  </section>`;
}
function render(){rememberSwitches();queue=[];$('#reaction').hidden=true;run={};document.body.dataset.view=state.view;$('#lesson-dock').hidden=state.view!=='activity';const ten=state.lesson==='mood'&&['parts','activity'].includes(state.view);
const extra=lesson().extra&&['parts','activity'].includes(state.view);
document.body.classList.toggle('vasya-extra',!!extra);
document.body.classList.toggle('ten',ten);
document.body.classList.toggle('arcade',state.view==='activity'&&(!ten&&state.section==='games'||ten&&['ttt','memo'].includes(state.section)));
if(extra){$('#lesson-dock').hidden=true;window.VasyaExtra.render({app,state,l:lesson(),mark,save,say,shuffle,mix,section});save();return;}
if(ten){$('#lesson-dock').hidden=true;window.VasyaTen.render({app,state,act,icon,crumb,mark,save,say,shuffle,mix,section,tttView,memoView});save();return;}
if(state.view==='welcome')home();else if(state.view==='lessons')lessonsView();else if(state.view==='parts')partsView(state.partsFilter);else{chrome();const c=$('#content');({words:wordsView,reading:readingView,grammar:grammarView,homework:homeworkView,scenes:scenesView,games:gamesView}[state.section]||taskView)(c);mountScenes();}dock();slideSwitches();save();}
let activeTransition,navAnimation;
function navigate(update,back=false){
  activeTransition?.skipTransition();navAnimation?.cancel();
  document.documentElement.dataset.travel=back?'back':'forward';
  const commit=()=>{update();window.scrollTo({top:0,behavior:'instant'});const heading=$('h1',app);if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true});}};
  if(state.paused){commit();return;}
  if(document.startViewTransition){const transition=document.startViewTransition(commit);activeTransition=transition;transition.ready.catch(()=>{});transition.finished.catch(()=>{}).finally(()=>{if(activeTransition===transition)activeTransition=null;});}
  else{commit();navAnimation=app.animate([{opacity:.3,transform:`translateY(${back?-8:12}px)`},{opacity:1,transform:'translateY(0)'}],{duration:280,easing:'cubic-bezier(.16,1,.3,1)'});}
}
function writeRoute(){
  const url=new URL(location.href);
  if(state.view==='lessons'||state.view==='welcome')url.searchParams.delete('lesson');else url.searchParams.set('lesson',state.lesson);
  if(state.view==='activity')url.searchParams.set('section',state.section);
  else if(state.view==='parts'&&state.partsFilter==='practice')url.searchParams.set('section','tasks');
  else url.searchParams.delete('section');
  if(url.href!==location.href)history.pushState(null,'',url);
}
function chooseLesson(id){if(!L.some(l=>l.id===id))return;gameEpoch++;state.lesson=id;state.view='parts';state.partsFilter=null;matchState=null;game=null;memo=null;search=null;writeRoute();navigate(render);}
function menu(view,filter=null){cancelRound();gameEpoch++;state.view=view;state.partsFilter=filter;writeRoute();navigate(render,view!=='lessons'||document.body.dataset.view!=='welcome');}
function cancelRound(){if(memo?.busy){memo.busy=false;memo.flipped=[];}}
const boardMode=id=>state.lesson==='mood'&&['ttt','memo','race'].includes(id);
function section(id){if(!boardMode(id)&&!SEC.some(x=>x[0]===id))return;cancelRound();gameEpoch++;state.section=id;state.home=false;state.view='activity';writeRoute();navigate(render);}
function progressText(){const e=$('#solved-count');if(e)e.textContent=count(lesson());}
let matchState=null;
function wordsView(c){const l=lesson();run.wordMode='learn';c.innerHTML=`<div class="section-title"><h2>Слова и сочетания</h2><p class="muted">Прочитай слово. Нажми на иероглифы, чтобы потренироваться писать.</p><div class="actions">${act('Словарик','word-learn','secondary')}${act('Соедини пары','word-match')}</div></div><div id="word-body"></div>`;wordLearn();}
function wordLearn(){run.wordMode='learn';$('#word-body').innerHTML=`<div class="words">${lesson().words.map((w,i)=>`<div class="word"><button data-act="write" data-word="${i}" aria-label="Пропиши ${w.han}">${w.han}</button><div class="py">${w.py}</div><p>${w.ru}</p></div>`).join('')}</div>`;}
function matchStart(newRound=false){run.wordMode='match';const w=lesson().words;if(!matchState||matchState.lesson!==lesson().id||newRound){let ids=shuffle(w.map((_,i)=>i)).slice(0,6);matchState={lesson:lesson().id,ids,left:mix(ids),right:mix(ids),done:[],sel:null};}const m=matchState;$('#word-body').innerHTML=`<p>Выбери слово слева и перевод справа. <b class="pair-count">${m.done.length} / ${m.ids.length}</b></p><div class="match"><div class="column">${m.left.map(i=>act(esc(w[i].han),'match','han '+(m.done.includes(i)?'done':''),`data-side="left" data-word="${i}" ${m.done.includes(i)?'disabled':''}`)).join('')}</div><div class="column">${m.right.map(i=>act(esc(w[i].ru),'match',m.done.includes(i)?'done':'',`data-side="right" data-word="${i}" ${m.done.includes(i)?'disabled':''}`)).join('')}</div></div><div class="feedback"></div>${act('Другие слова','word-remix','secondary')}`;}
function matchClick(b){const m=matchState,i=+b.dataset.word,side=b.dataset.side;if(m.done.includes(i))return;if(!m.sel||m.sel.side===side){m.sel={i,side};$$('[data-act=match]').forEach(x=>x.classList.toggle('selected',x===b));return;}if(m.sel.i===i){m.done.push(i);mark('word:'+i);m.sel=null;matchStart();feedback(true,m.done.length===m.ids.length?'Все пары найдены!':'Пара найдена.');progressText();}else{const previous=m.sel.i;m.sel=null;$$('[data-act=match]').forEach(x=>x.classList.remove('selected'));feedback(false,'Проверь чтение — '+lesson().words[side==='left'?i:previous].py+'. Попробуй ещё.');}}
function kindFor(s){const h=s.han||s;if(h.includes('左边'))return'left';if(h.includes('右边'))return'right';if(h.includes('旁边'))return'beside';if(h.includes('中间'))return'middle';if(h.includes('后面'))return'behind';if(h.includes('前面'))return'front';if(h.includes('桌子上'))return'up';if(h.includes('桌子下'))return'down';if(h.includes('家里'))return'in';if(h.includes('音乐'))return'music';if(h.includes('电视'))return'tv';if(h.includes('睡觉'))return'sleep';if(h.includes('起床'))return'wake';if(h.includes('吃'))return'eat';if(h.includes('写')||h.includes('学习'))return'write';if(h.includes('回家'))return'return';if(h.includes('上学')||h.includes('放学'))return'walk';if(h.includes('那里'))return'telescope';return lesson().scene;}
function readingView(c){const l=lesson();c.innerHTML=`<h2>Прочитай и посмотри на сценку</h2><div class="split"><div id="reading-scene">${scene(kindFor(l.sentences[l.story[0]]))}<p class="scene-caption">Нажимай на строки истории: сценка будет меняться.</p></div><div><div class="actions">${act('Pinyin','reading-py','secondary', 'aria-pressed="false"')}${act('Перевод','reading-ru','secondary','aria-pressed="false"')}</div><div id="story">${l.story.map(i=>{const s=l.sentences[i];return `<div class="story-line"><button data-act="story-line" data-sentence="${i}" class="cn">${s.han}</button><div class="py">${s.py}</div><div class="ru">${s.ru}</div></div>`;}).join('')}</div><div class="actions">${act('Я прочитал','read-done')}</div><div class="feedback"></div><h3>Теперь ответь о себе</h3>${l.speak.map(s=>`<p class="cn">${s}</p>`).join('')}</div></div>`;}
function grammarView(c){const l=lesson(),rules=l.schemes;c.innerHTML=`<h2>${l.rule[0]}</h2><div class="grammar-layout"><div class="grammar-visual">${scene(l.scene)}</div><div class="grammar-list">${rules.map(r=>`<section class="grammar-card"><h3>${r.title}</h3><div class="formula">${r.parts.map((p,i)=>`<div class="formula-step">${i?'<span class="formula-plus" aria-hidden="true">+</span>':''}<div class="formula-piece"><span class="cn">${p[0]}</span><span>${p[1]}</span></div></div>`).join('')}</div><div class="rule-sample"><p class="cn">${r.example}</p><p>${r.ru}</p></div></section>`).join('')}</div></div><div class="actions center">${act('Потренироваться','to-build')}</div>`;}
const list=()=>state.section==='questions'?lesson().questions:state.section==='errors'?lesson().errors:lesson().sentences;
function position(){const k=lesson().id+':'+state.section;let n=Number(state.positions[k])||0;return Math.max(0,Math.min(n,list().length-1));}
function pager(){const i=position(),n=list().length;return `<div class="pager">${act('Назад','prev','secondary',i===0?'disabled':'')}<span>Задание ${i+1} из ${n}</span>${act('Дальше','next','',i===n-1?'disabled':'')}</div>`;}
function taskView(c){const l=lesson(),s=state.section,item=list()[position()];run.item=item;run.choice=null;run.order=[];run.bank=[];let title='',body='',visual=l.scene;
if(s==='translate'){title='Переведи на китайский';body=`<p style="font-size:23px">${item.ru}</p><label class="field-label" for="typed">Напиши предложение иероглифами</label><input id="typed" class="input" autocomplete="off">`;visual=kindFor(item);}
if(s==='build'){title='Собери предложение';visual=kindFor(item);body=`<p>${item.ru}</p><p class="small muted">Нажимай на слова по порядку или перетаскивай их в строку.</p><div class="assembly answer" aria-label="Собранное предложение"></div><div class="assembly bank" aria-label="Слова"></div>`;run.bank=mix(item.tokens.map((_,i)=>i));}
if(s==='fill'){title='Вставь подходящее слово';visual=kindFor(item);run.missing=Math.max(0,item.tokens.length-1);const target=item.tokens[run.missing];run.options=shuffle([target,...shuffle([...new Set(l.sentences.flatMap(s=>s.tokens))].filter(t=>t!==target)).slice(0,2)]);body=`<p>${item.ru}</p><p class="cn">${item.tokens.map((t,i)=>i===run.missing?'＿＿':t).join('')}</p>${choices(run.options)}`;}
if(s==='questions'){title='Ответь на вопрос';body=`<p>${item[0]}</p><p class="cn">${item[1]}</p>`;run.options=shuffle(item[2].map((v,i)=>({text:v,correct:i===item[3]})));body+=choices(run.options.map(x=>x.text));}
if(s==='errors'){title='Исправь фразу';const intended=l.sentences.find(s=>norm(s.han)===norm(item[1]));body=`<p>${intended?'Нужно сказать: '+intended.ru:item[2]}</p><p class="cn">${item[0]}</p><label class="field-label" for="typed">Запиши исправленный вариант</label><input id="typed" class="input" autocomplete="off">`;visual=kindFor(item[1]);}
c.innerHTML=`<div class="split"><div>${scene(visual)}<p class="scene-caption">${l.next?'Слева, справа, перед, за, рядом и посередине.':''}</p></div><div><h2>${title}</h2>${body}<div class="actions">${act('Проверить','check')}${s==='build'?act('Очистить','clear-build','secondary'):''}${act('Подсказка','hint','secondary')}</div><div class="feedback"></div><div class="hint" hidden></div>${pager()}</div></div>`;if(s==='build')assembly();}
function choices(options){return `<div class="choices">${options.map((t,i)=>act(esc(t),'choice','',`data-choice="${i}"`)).join('')}</div>`;}
function assembly(){const tokens=run.item.tokens,ans=$('.assembly.answer'),bank=$('.assembly.bank');if(!ans||!bank)return;ans.innerHTML=run.order.map((i,n)=>act(esc(tokens[i]),'remove-token','token',`data-token="${i}" data-position="${n}" draggable="true"`)).join('');bank.innerHTML=run.bank.filter(i=>!run.order.includes(i)).map(i=>act(esc(tokens[i]),'add-token','token',`data-token="${i}" draggable="true"`)).join('');}
function accepted(v,expected){const a=norm(v),b=norm(expected);if(a===b)return true;if(b.includes('在家里')&&a===b.replace('在家里','在家'))return true;if(b.startsWith('我')){const m=b.match(/^我(每天)?(早上|上午|中午|下午|晚上)([一二三四五六七八九十零]+点(?:[一二三四五六七八九十零]+分)?)(.+)$/);if(m&&a===(m[1]||'')+m[2]+m[3]+'我'+m[4])return true;}return false;}
function checkTask(){const s=state.section,it=run.item;let ok=false;if(s==='build')ok=norm(run.order.map(i=>it.tokens[i]).join(''))===norm(it.han);if(s==='translate')ok=accepted($('#typed').value,it.han);if(s==='errors')ok=accepted($('#typed').value,it[1]);if(s==='fill')ok=run.choice!==null&&run.options[run.choice]===it.tokens[run.missing];if(s==='questions')ok=run.choice!==null&&run.options[run.choice].correct;
if(ok){mark(s+':'+position());progressText();}feedback(ok,ok?'Верно! Можно перейти дальше.':s==='build'?'Проверь порядок слов. Можно вернуть слово в набор нажатием.':s==='translate'||s==='errors'?'Проверь иероглифы и порядок слов. Если нужно, открой подсказку.':'Выбери подходящий ответ и проверь ещё раз.');}
function hint(){const e=$('.hint');if(!e)return;e.hidden=!e.hidden;if(state.section==='translate'||state.section==='build')e.innerHTML=`<div class="py">${run.item.py}</div>`;else if(state.section==='errors')e.textContent=run.item[2];else if(state.section==='fill')e.textContent='Прочитай русский перевод. Выбери слово, которое точно ему соответствует.';else e.textContent='Прочитай условие над вопросом. Ответ должен ему соответствовать.';}
function nextTask(d){const k=lesson().id+':'+state.section;state.positions[k]=Math.max(0,Math.min(position()+d,list().length-1));save();const c=$('#content');taskView(c);mountScenes();}
// Animated review scenes keep times and actions together.
let scMode='time',daypart=0,timeVersion=0,weekDay=0,event=0,locationNear=false;
const PARTS=['早上','上午','中午','下午','晚上'],TIMES=[['07:32','06:47','08:15'],['09:25','10:38','11:12'],['12:18','12:43','12:50'],['16:45','15:27','17:36'],['21:10','20:48','22:19']],ACTIONS=['wake','write','eat','return','sleep'];
const DAYS=['星期一','星期二','星期三','星期四','星期五','星期六','星期日'],DAYS_RU=['понедельник','вторник','среда','четверг','пятница','суббота','воскресенье'];
function num(n){if(n<10)return '零一二三四五六七八九'[n];return(n<20?'':num(Math.floor(n/10)))+'十'+(n%10?num(n%10):'');}
function tCN(t,full=false){let[h,m]=t.split(':').map(Number);if(!full)h=h%12||12;return num(h)+'点'+(m?(m<10?'零':'')+num(m)+'分':'');}
function schedule(){return weekDay<5?[['07:15','wake','早上','起床'],['08:10','walk','早上','上学'],['09:25','read','上午','看书'],['12:20','eat','中午','吃饭'],['16:40','walk','下午','回家'],['21:30','sleep','晚上','睡觉']]:[['08:35','wake','早上','起床'],['09:20','eat','上午','吃早饭'],['11:15','read','上午','看书'],['12:45','eat','中午','吃饭'],['16:25','walk','下午','散步'],['21:50','sleep','晚上','睡觉']];}
function scenesView(c){rememberSwitches();c.innerHTML=`<h2>Помоги коту рассказать о своём дне</h2><div class="mode-buttons slide-switch">${[['time','Время суток'],['location','Здесь и там'],['schedule','Расписание'],['position','Где книга?']].map(([m,t])=>act(t,'scene-mode',m===scMode?'chosen':'secondary',`data-mode="${m}"`)).join('')}</div><div id="scene-content"></div>`;sceneContent();}
function sceneContent(){rememberSwitches();queue=[];const c=$('#scene-content');if(!c)return;const pos=lesson().next?'front':'up';
if(scMode==='time'){c.innerHTML=`<div class="week slide-switch">${PARTS.map((p,i)=>act(p,'part',i===daypart?'chosen':'secondary',`data-part="${i}"`)).join('')}</div><div class="split"><div>${scene(ACTIONS[daypart],TIMES[daypart][timeVersion])}<div class="actions">${act('Повторить сцену','replay-scene','secondary')}${act('Другое время','other-time','secondary')}</div></div><div><h3>Назови часть дня и точное время</h3><label class="field-label" for="scene-answer">Напиши часть дня, часы и минуты</label><input class="input" id="scene-answer" autocomplete="off"><div class="actions">${act('Проверить','check-scene')}</div><div class="feedback"></div><p class="small muted">Запиши часть дня перед временем. Затем устно скажи, что делает кот.</p></div></div>`;}
if(scMode==='location'){c.innerHTML=`<div class="split"><div>${scene(locationNear?'near':'telescope')}<div class="actions">${act(locationNear?'Посмотреть издалека':'Дойти до школы','switch-location','secondary')}${act('Повторить сцену','replay-scene','secondary')}</div></div><div><h3 class="cn">学校在哪儿？</h3><p>Посмотри, где стоит говорящий. Школа рядом или далеко?</p><div class="choices">${act('学校在这里。','location-answer','',`data-location="here"`)}${act('学校在那里。','location-answer','',`data-location="there"`)}</div><div class="feedback"></div></div></div>`;}
if(scMode==='schedule'){const e=schedule()[event];c.innerHTML=`<div class="week slide-switch">${DAYS.map((p,i)=>act(p,'weekday',i===weekDay?'chosen':'secondary',`data-day="${i}"`)).join('')}</div><p class="small muted">${DAYS[weekDay]}: ${DAYS_RU[weekDay]}</p><div class="split"><div>${scene(e[3]==='回家'?'return':e[1],e[0]).replace('assets/room.png',weekDay<5&&event===2?'assets/classroom.png':'assets/room.png')}<div class="events">${schedule().map((p,i)=>act(p[0],'event',i===event?'selected':'',`data-event="${i}"`)).join('')}</div>${e[3]==='散步'?'<p class="py">散步 sànbù гулять</p>':''}</div><div><h3>Расскажи о расписании от лица кота</h3><p>Назови день недели, часть дня, время и действие.</p><input class="input" id="scene-answer" aria-label="Предложение по расписанию" autocomplete="off"><div class="actions">${act('Проверить','check-scene')}${act('Повторить действие','replay-scene','secondary')}</div><div class="feedback"></div><p class="cn">我${DAYS[weekDay]}……</p></div></div>`;}
if(scMode==='position'){run.pos=pos;c.innerHTML=`<div class="split"><div id="position-holder">${scene(pos)}</div><div><h3 class="cn">书在哪儿？</h3><div class="choices position-options">${Object.entries(posNames).filter(([k])=>lesson().next||!['front','behind','left','right','beside','middle'].includes(k)).map(([k,v])=>act(v,'set-position','',`data-pos="${k}"`)).join('')}</div><p class="small muted">Выбери слово. Скажи, где книга, используя это слово.</p><input class="input" id="scene-answer" aria-label="Где книга?" autocomplete="off"><div class="actions">${act('Проверить','check-scene')}</div><div class="feedback"></div></div></div>`;}mountScenes();slideSwitches();}
function stampScene(ok){
 const target=$('#scene-content .scene');if(!target)return;
 $('.scene-star',target)?.remove();
 if(ok)target.insertAdjacentHTML('beforeend','<span class="scene-star">'+treasure('star')+'</span>');
}
function checkScene(){let ok=false,id='';const v=$('#scene-answer')?.value||'';if(scMode==='time'){const t=TIMES[daypart][timeVersion];ok=[tCN(t),tCN(t,true)].some(s=>norm(v)===norm(PARTS[daypart]+s));id='time:'+daypart+':'+timeVersion;}
if(scMode==='position'){let expected='书在'+(run.pos==='in'?'家里':'桌子'+posNames[run.pos]);ok=accepted(v,expected);id='pos:'+run.pos;}
if(scMode==='schedule'){const e=schedule()[event];ok=[tCN(e[0]),tCN(e[0],true)].some(t=>[...['我'+DAYS[weekDay],DAYS[weekDay]+'我'].map(start=>norm(start+e[2]+t+e[3]))].includes(norm(v)));id='schedule:'+weekDay+':'+event;}
stampScene(ok);if(ok){mark('scene:'+id);progressText();}feedback(ok,ok?'Верно! Выбери другую сценку.':scMode==='time'?'Проверь часть дня, часы с 点 и минуты с 分.':'Проверь порядок слов: кто, время (если нужно), место или действие.');}
// Three games use the selected topic, or the complete review bank.
let game=null,memo=null,search=null;const WINS=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
const pool=()=>state.all&&lesson().id!=='mood'?L.filter(l=>!l.next&&l.id!=="mood"):[lesson()];
const treasure=window.VasyaTen.prop;
function gamesView(c){rememberSwitches();c.innerHTML=`<div class="lesson-chrome"><h2>Игры с котом</h2><div class="pool-switch slide-switch" aria-label="Темы для игры">${act('Эта тема','game-pool',state.all?'':'chosen','data-pool="current"')}${act('Все темы','game-pool',state.all?'chosen':'','data-pool="all"')}</div></div><div class="games-menu slide-switch">${[['ttt','Крестики-нолики'],['memo','Мемо'],['search','Найди слова']].map(([id,t])=>act(treasure(id==='search'?'lens':id)+'<span>'+t+'</span>','game',state.game===id?'chosen':'',`data-game="${id}"`)).join('')}</div><div id="game-content"></div>`;({ttt:tttView,memo:memoView,search:searchView}[state.game])();slideSwitches();}
function resetGames(){gameEpoch++;game=null;memo=null;search=null;}
function gameQuestion(){let l=shuffle(pool())[0],s=shuffle(l.sentences)[0];if(Math.random()<.35)return{type:'build',prompt:s.ru,item:s,order:[],bank:mix(s.tokens.map((_,i)=>i)),lesson:l.id};const wrong=shuffle(pool().flatMap(l=>l.sentences).filter(x=>norm(x.han)!==norm(s.han))).slice(0,2);return{type:'choice',prompt:s.ru,options:shuffle([{text:s.han,correct:true},...wrong.map(x=>({text:x.han,correct:false}))]),choice:null,lesson:l.id};}
function pickCell(i){
 if(!game||game.done||game.pending||game.board[i]!=='')return;
 game.pending={...gameQuestion(),cell:i};
 tttView();
 const prompt=$('#game-question h3');
 prompt.tabIndex=-1;
 prompt.focus({preventScroll:true});
 if(innerWidth<850)$('#game-message').scrollIntoView({block:'start'});
}
function tttView(){
 if(!game)game={board:Array(9).fill(''),turn:'X',pending:null,done:false,message:''};
 const q=game.pending;
 const tiles=game.board.map((sign,i)=>{
  const chosen=q?.cell===i;
  const cls=['cell',chosen?'landing':'',sign==='O'?'o':'',game.win?.includes(i)?'win':''].join(' ');
  const label='Клетка '+(i+1)+(sign?', '+sign:chosen?', выбрана':'');
  return act(`<small>${i+1}</small><span>${sign}</span>`,'pick-cell',cls,
    `data-cell="${i}" aria-label="${label}" ${sign||game.done||q?'disabled':''}`);
 }).join('');
 const message=q?'Клетка '+(q.cell+1)+' · Ход '+game.turn:game.done?game.message:'Ход '+game.turn;
 $('#game-content').innerHTML=`<div class="split ttt-table">
  <div class="board" role="group" aria-label="Поле крестиков-ноликов">${tiles}</div>
  <div class="turn-panel">
   <div class="turn-title">${q?'':sp('curtain','referee').replace('<div','<div data-static')}<h3 id="game-message" aria-live="polite">${message}</h3></div>
   ${q?'<div id="game-question"></div>':`<p>${game.done?'Сыграйте ещё раз и поменяйтесь знаками.':'Нажми на свободную клетку и ответь на вопрос, чтобы поставить свой знак. Собери три в ряд.'}</p>
   ${act(game.done?'Ещё партию':'Новая игра','reset-game',game.done?'':'secondary')}`}
  </div></div>`;
 if(q)renderGameQuestion();
}
function renderGameQuestion(){const q=game.pending;const c=$('#game-question');c.innerHTML=`<h3>Переведи: ${q.prompt}</h3>${q.type==='choice'?`<div class="choices">${q.options.map((o,i)=>act(esc(o.text),'game-choice',q.choice===i?'selected':'',`data-choice="${i}"`)).join('')}</div>`:'<p class="small muted">Нажимай на слова по порядку.</p><div class="assembly game-answer"></div><div class="assembly game-bank"></div>'}<div class="actions">${act('Проверить','game-check')}${q.type==='build'?act('Очистить','game-clear','secondary'):''}</div><div class="feedback"></div>`;if(q.type==='build')gameAssembly();}
function gameAssembly(){const q=game.pending;$('.game-bank').hidden=q.order.length===q.bank.length;$('.game-answer').innerHTML=q.order.map(i=>act(esc(q.item.tokens[i]),'game-remove','token',`data-token="${i}"`)).join('');$('.game-bank').innerHTML=q.bank.filter(i=>!q.order.includes(i)).map(i=>act(esc(q.item.tokens[i]),'game-add','token',`data-token="${i}"`)).join('');}
function gameCheck(){const q=game?.pending;
 if(!q||game.done||game.board[q.cell]!=='')return;
 const ok=q.type==='choice'?q.choice!==null&&q.options[q.choice].correct:norm(q.order.map(i=>q.item.tokens[i]).join(''))===norm(q.item.han);if(!ok){const sample=q.type==='choice'?q.options.find(a=>a.correct).text:q.item.han;feedback(false,'Попробуй ещё. Начало фразы — '+sample.slice(0,1)+'…');return;}mark('game:'+Date.now());progressText();game.board[q.cell]=game.turn;game.pending=null;game.win=WINS.find(w=>w.every(i=>game.board[i]===game.turn));if(game.win){game.done=true;game.message='Победа '+game.turn+'!';}else if(game.board.every(Boolean)){game.done=true;game.message='Ничья!';}else{game.turn=game.turn==='X'?'O':'X';}tttView();if(innerWidth<850)$('.board').scrollIntoView({block:'start'});react(true);}
function memoView(){const twins=lesson().id==='mood';if(!memo){const w=shuffle(pool().flatMap(l=>l.words)).filter((w,i,a)=>a.findIndex(v=>v.han===w.han)===i).slice(0,twins?8:6);memo={cards:shuffle(w.flatMap((w,i)=>[{id:i,text:w.han,han:true},{id:i,text:twins?w.han:w.ru,han:twins}])),flipped:[],done:[],busy:false,round:Date.now()};}const m=memo;
m.owners??={};m.player??=1;
const end=m.done.length===m.cards.length/2;
$('#game-content').innerHTML=`<div class="memo-table">
 <div class="play-head">${score(m,end)}${act('Другие карточки','reset-game','secondary')}</div>
 <div class="feedback" role="status">${end?(twins?m.note.split(' · Игрок')[0]+' · Все пары найдены!':'Все пары найдены!'):m.note||(twins?'Открой два одинаковых слова.':'Найди слово и перевод. Ошибся — передай ход.')}</div>
 <div class="memo">${m.cards.map((c,i)=>{
  const won=m.done.includes(c.id),open=m.flipped.includes(i);
  return act(won||open?'<span class="'+(c.han?'cn':'')+'">'+esc(c.text)+'</span>'+(won?'<b>'+m.owners[c.id]+'</b>':''):treasure('paw')+'<small>'+(i+1)+'</small>', 'memo-card',won?'done owner'+m.owners[c.id]:open?(twins&&i!==m.flipped.at(-1)?'face-up':'revealed'):(twins&&m.closing?.includes(i)?'covered closing':'covered'),`data-card="${i}" aria-label="${won||open?esc(c.text):'Закрытая карточка '+(i+1)}" ${won?'disabled':''}`);
 }).join('')}</div></div>`;}
function score(m,end){
 const count=p=>Object.values(m.owners).filter(x=>x===p).length;
 return '<div class="two-score">'+[1,2].map(p=>'<span class="owner'+p+(!end&&m.player===p?' playing':'')+'">'+(end&&(m===search||count(p)>count(3-p))?treasure('star'):treasure('paw'))+' Игрок '+p+' <b>'+count(p)+'</b></span>').join('')+'</div>';
}
async function flipMemo(i){
 const m=memo;if(!m||m.busy||m.flipped.includes(i)||m.done.includes(m.cards[i].id))return;
 m.flipped.push(i);m.note=lesson().id==='mood'?'Найди такое же слово.':m.cards[i].han?'Найди перевод.':'Найди слово по-китайски.';
 memoView();if(m.flipped.length<2)return;
 m.busy=true;const[a,b]=m.flipped;
 if(m.cards[a].id===m.cards[b].id){
  const id=m.cards[a].id;
  m.done.push(id);m.owners[id]=m.player;const pair=lesson().id==='mood'&&lesson().words.find(w=>w.han===m.cards[a].text);
  m.note=(pair?pair.han+' · '+pair.py+' · '+pair.ru:'Пара!')+' · Игрок '+m.player+' ходит ещё раз.';
  mark('memo:'+m.round+':'+id);progressText();
 }else{
  const epoch=gameEpoch;
  await new Promise(resolve=>setTimeout(resolve,1200));if(epoch!==gameEpoch)return;
  m.player=3-m.player;m.note='Разные слова. Ход игрока '+m.player+'.';
 }
 m.closing=m.cards[a].id===m.cards[b].id?[]:[a,b];m.flipped=[];m.busy=false;memoView();m.closing=[];
}
function searchView(){if(!search){const words=shuffle(pool().flatMap(l=>l.words)).filter((w,i,a)=>w.han.length>=1&&w.han.length<=5&&a.findIndex(v=>v.han===w.han)===i).slice(0,6);if(!words.length)words.push(...lesson().words.slice(0,4));const grid=Array(81).fill(''),placed=[];for(const w of words){let done=false;for(let n=0;n<100&&!done;n++){const vertical=Math.random()<.5,x=Math.floor(Math.random()*(vertical?9:10-w.han.length)),y=Math.floor(Math.random()*(vertical?10-w.han.length:9)),ids=[...w.han].map((_,i)=>(y+(vertical?i:0))*9+x+(vertical?0:i));if(ids.every((v,i)=>!grid[v]||grid[v]===w.han[i])){ids.forEach((v,i)=>grid[v]=w.han[i]);placed.push({...w,ids});done=true;}}}const chars=[...new Set(pool().flatMap(l=>l.words).map(w=>w.han).join(''))];for(let i=0;i<81;i++)if(!grid[i])grid[i]=chars[Math.floor(Math.random()*chars.length)]||'我';search={grid,words:placed,selected:[],found:[],foundPaths:[],round:Date.now()};}const s=search;s.owners??={};s.player??=1;
const end=s.found.length===s.words.length;
$('#game-content').innerHTML=`<div class="split search-table"><div><div class="wordsearch">${search.grid.map((c,i)=>act(c,'search-cell',s.selected.includes(i)?'selected':s.foundPaths.some(ids=>ids.includes(i))?'found owner'+s.owners[s.found[s.foundPaths.findIndex(ids=>ids.includes(i))]]:s.selected.length&&i>s.selected[0]&&(Math.floor(i/9)===Math.floor(s.selected[0]/9)||i%9===s.selected[0]%9)?'ray':'',`data-cell="${i}" aria-label="${c}, строка ${Math.floor(i/9)+1}, столбец ${i%9+1}"`)).join('')}</div></div><div>${score(s,end)}<div class="garden-walk" aria-label="Найдено ${s.found.length} из ${s.words.length}"><div class="walk-line">${s.words.map((w,i)=>'<span class="'+(i<s.found.length?'collected':'')+'">'+treasure('star')+'</span>').join('')}</div><span class="garden-cat" style="left:${s.found.length/s.words.length*80}%;background-image:url(assets/${end?'curtain':'walk'}.png)"></span></div><p class="search-intro">Отметь начало и конец слова вправо или вниз. Один иероглиф нажми дважды.</p><div class="search-list">${search.words.map((w,i)=>`<span class="${search.found.includes(i)?'found owner'+s.owners[i]:''}">${w.han}${s.found.includes(i)?'<small>'+esc(w.ru)+'</small>':''}</span>`).join('')}</div><div class="feedback" role="status">${end?'Вы довели кота до беседки!':s.note||'Ходите по очереди. Каждое слово — шаг кота.'}</div>${act('Другое поле','reset-game','secondary')}</div></div>`;}
app.addEventListener('pointerover',e=>{
 const tile=e.target.closest('[data-act=search-cell]');
 if(!tile||!search?.selected.length)return;
 const first=search.selected[0],last=Number(tile.dataset.cell);
 const stride=Math.floor(first/9)===Math.floor(last/9)?1:first%9===last%9?9:0;
 $$('.wordsearch button').forEach((b,i)=>b.classList.toggle('trace',!!stride&&i>first&&i<=last&&(i-first)%stride===0));
});
function searchClick(i){if(!search.selected.length){search.selected=[i];search.note='Начало — '+search.grid[i]+'. Где конец слова?';searchView();return;}const first=search.selected[0];search.selected=[];const delta=i-first,sameRow=Math.floor(i/9)===Math.floor(first/9),sameCol=i%9===first%9,ids=(sameRow&&delta>=0)?Array.from({length:delta+1},(_,n)=>first+n):(sameCol&&delta>=0)?Array.from({length:delta/9+1},(_,n)=>first+n*9):[];const word=ids.map(j=>search.grid[j]).join('');const found=search.words.findIndex((w,j)=>w.han===word&&!search.found.includes(j));if(found>=0){search.owners[found]=search.player;search.player=3-search.player;search.note=word+' — '+search.words[found].ru+'. Ход игрока '+search.player+'.';search.found.push(found);search.foundPaths.push(ids);mark('search:'+search.round+':'+found);searchView();progressText();react(true);}else{search.note=word?'Такого слова в списке не осталось. Попробуй ещё.':'Ищи вправо или вниз от первой клетки.';searchView();}}
function openWriting(i){const w=lesson().words[i];previousFocus=document.activeElement;$('.writing-word').innerHTML=`${w.han} <span class="py">${w.py}</span> <span class="small">${w.ru}</span>`;run.inkWord=w.han;$('#writing').showModal();clearInk();}
function clearInk(){const cv=$('#ink'),ctx=cv.getContext('2d');ctx.clearRect(0,0,800,320);ctx.strokeStyle='#c1ccda';ctx.lineWidth=1;for(let x=0;x<=800;x+=160){ctx.strokeRect(x,0,160,160);ctx.strokeRect(x,160,160,160);}ctx.setLineDash([5,5]);ctx.beginPath();for(let x=80;x<800;x+=160){ctx.moveTo(x,0);ctx.lineTo(x,320);}for(const y of [80,240]){ctx.moveTo(0,y);ctx.lineTo(800,y);}ctx.stroke();ctx.setLineDash([]);ctx.fillStyle='#bdc4d2';ctx.font='105px VasyaHan, Microsoft YaHei';[...(run.inkWord||'')].forEach((ch,i)=>ctx.fillText(ch,160*i+25,120));}
let drawing=false;const cv=$('#ink'),ctx=cv.getContext('2d');function point(e){const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*800/r.width,(e.clientY-r.top)*320/r.height];}cv.onpointerdown=e=>{drawing=true;cv.setPointerCapture(e.pointerId);ctx.beginPath();ctx.moveTo(...point(e));};cv.onpointermove=e=>{if(!drawing)return;ctx.strokeStyle='#514071';ctx.lineWidth=4;ctx.lineCap='round';ctx.lineTo(...point(e));ctx.stroke();};cv.onpointerup=cv.onpointercancel=()=>drawing=false;$('#writing').addEventListener('close',()=>previousFocus?.focus());
app.addEventListener('dragstart',e=>{const b=e.target.closest('[data-token]');if(b)e.dataTransfer.setData('text/plain',b.dataset.token);});app.addEventListener('dragover',e=>{if(e.target.closest('.assembly'))e.preventDefault();});app.addEventListener('drop',e=>{const z=e.target.closest('.assembly');if(!z||!run.item?.tokens)return;e.preventDefault();const i=+e.dataTransfer.getData('text/plain');if(!Number.isInteger(i)||i<0||i>=run.item.tokens.length)return;run.order=run.order.filter(v=>v!==i);if(z.classList.contains('answer'))run.order.push(i);assembly();});
document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b||b.disabled)return;if(b.dataset.lesson){chooseLesson(b.dataset.lesson);return;}const a=b.dataset.act;if(!a)return;
if(a==='start'||a==='lessons')menu('lessons');if(a==='welcome')menu('welcome');if(a==='parts')menu('parts');if(a==='task-menu')menu('parts','practice');if(a==='nav-group'){if(b.dataset.group==='tasks'){if(!(state.view==='parts'&&state.partsFilter==='practice'))menu('parts','practice');}else if(state.view!=='activity'||b.dataset.group!==state.section)section(b.dataset.group);}if(a==='game-pool'&&state.all!==(b.dataset.pool==='all')){state.all=b.dataset.pool==='all';resetGames();render();}if(a==='section')section(b.dataset.section);
if(a==='dismiss')$('#reaction').hidden=true;if(a==='word-learn')wordLearn();if(a==='word-match')matchStart();if(a==='word-remix')matchStart(true);if(a==='match')matchClick(b);if(a==='write')openWriting(+b.dataset.word);if(a==='clear-ink')clearInk();if(a==='close-writing')$('#writing').close();
if(a==='reading-py'||a==='reading-ru'){const cls=a==='reading-py'?'show-py':'show-ru';const enabled=$('#story').classList.toggle(cls);b.setAttribute('aria-pressed',enabled);}if(a==='story-line'){$('#reading-scene').innerHTML=scene(kindFor(lesson().sentences[+b.dataset.sentence]));mountScenes();}if(a==='read-done'){mark('reading');progressText();feedback(true,'История прочитана. Теперь ответь на вопросы.');}if(a==='to-build')section('build');
if(a==='choice'){run.choice=+b.dataset.choice;$$('[data-act=choice]').forEach(x=>x.classList.toggle('selected',x===b));}if(a==='add-token'){run.order.push(+b.dataset.token);assembly();}if(a==='remove-token'){run.order=run.order.filter(i=>i!==+b.dataset.token);assembly();}if(a==='clear-build'){run.order=[];assembly();}if(a==='check')checkTask();if(a==='hint')hint();if(a==='prev')nextTask(-1);if(a==='next')nextTask(1);
if(a==='scene-mode'){scMode=b.dataset.mode;scenesView($('#content'));}if(a==='part'){daypart=+b.dataset.part;timeVersion=0;sceneContent();}if(a==='other-time'){timeVersion=(timeVersion+1)%3;sceneContent();$$('.clock .digit').forEach(d=>d.classList.add('flip'));}if(a==='replay-scene')sceneContent();if(a==='switch-location'){locationNear=!locationNear;sceneContent();}if(a==='location-answer'){const ok=b.dataset.location===(locationNear?'here':'there');stampScene(ok);if(ok){mark('scene:location:'+locationNear);progressText();}feedback(ok,ok?'Верно!':locationNear?'Кот уже у школы.':'Кот смотрит на школу издалека.');}if(a==='weekday'){weekDay=+b.dataset.day;event=0;sceneContent();}if(a==='event'){event=+b.dataset.event;sceneContent();}if(a==='set-position'){run.pos=b.dataset.pos;stampScene(false);const sc=$('.position');sc.dataset.pos=run.pos;$('#scene-answer').value='';$('.feedback').textContent='';$$('[data-act=set-position]').forEach(x=>{x.classList.toggle('selected',x===b);x.setAttribute('aria-pressed',x===b);});}if(a==='check-scene')checkScene();
if(a==='game'&&state.game!==b.dataset.game){cancelRound();gameEpoch++;state.game=b.dataset.game;render();}if(a==='pick-cell')pickCell(+b.dataset.cell);if(a==='game-choice'){$('#game-question .feedback').textContent='';game.pending.choice=+b.dataset.choice;$$('[data-act=game-choice]').forEach(x=>x.classList.toggle('selected',x===b));}if(a==='game-add'){$('#game-question .feedback').textContent='';game.pending.order.push(+b.dataset.token);gameAssembly();}if(a==='game-remove'){game.pending.order=game.pending.order.filter(i=>i!==+b.dataset.token);gameAssembly();}if(a==='game-clear'){game.pending.order=[];gameAssembly();}if(a==='game-check')gameCheck();if(a==='reset-game'){if(boardMode(state.section)){gameEpoch++;if(state.section==='ttt'){game=null;tttView()}else{memo=null;memoView()}}else{resetGames();gamesView($('#content'))}}if(a==='memo-card')flipMemo(+b.dataset.card);if(a==='search-cell')searchClick(+b.dataset.cell);
if(a==='reset-topic'){Object.keys(state.solved).filter(k=>k.startsWith(lesson().id+':')).forEach(k=>delete state.solved[k]);Object.keys(state.positions).filter(k=>k.startsWith(lesson().id+':')).forEach(k=>delete state.positions[k]);resetGames();matchState=null;render();say('Тема готова к повторению.');}save();});
document.addEventListener('keydown',e=>{if(e.target.closest('#lesson-dock')&&['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){const tabs=$$('#lesson-dock button');let i=tabs.indexOf(e.target);i=e.key==='Home'?0:e.key==='End'?tabs.length-1:(i+(e.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length;e.preventDefault();tabs[i].focus();}if(e.key==='Escape')$('#reaction').hidden=true;if(e.key==='Enter'&&e.target.id==='typed'){e.preventDefault();checkTask();}});window.addEventListener('resize',()=>{slideSwitches();});
document.body.classList.toggle('paused',state.paused);
function readRoute(){
  const url=new URL(location.href),li=url.searchParams.get('lesson'),se=url.searchParams.get('section');
  if(L.some(l=>l.id===li)){state.lesson=li;state.home=false;state.view='parts';}
  else state.view='lessons';
  state.partsFilter=null;
  if(se==='tasks'){state.view='parts';state.partsFilter='practice';}
  else if(boardMode(se)||SEC.some(s=>s[0]===se)){state.section=se;state.home=false;state.view='activity';}
  if(['time','location','schedule','position'].includes(url.searchParams.get('mode')))scMode=url.searchParams.get('mode');
  if(['ttt','memo','search'].includes(url.searchParams.get('game')))state.game=url.searchParams.get('game');
}
readRoute();
window.addEventListener('popstate',()=>{
  cancelRound();gameEpoch++;
  const previous=state.lesson;readRoute();
  if(previous!==state.lesson){matchState=null;game=null;memo=null;search=null;}
  navigate(render,true);
});
window.VASYA_APP={L,state,lesson,section,chooseLesson,render,accepted,norm,pickCell,resetGames,gameQuestion,get run(){return run},get game(){return game},set game(v){game=v},get memo(){return memo},get search(){return search},get match(){return matchState},tttView,gameCheck,tCN,menu};render();Promise.allSettled([document.fonts.ready,...['write','read'].map(n=>{const im=new Image();im.src='assets/'+n+'.png';return im.decode();})]).then(()=>{loading=false;if(state.view==='welcome'){const b=$('[data-act=start]');if(b){b.disabled=false;b.innerHTML=`<span>Начать</span>${icon('next')}`;}}});
})();
