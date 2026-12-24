/* Полина: интерактивная миссия встречи, урок 11. */
(()=>{
'use strict';
const KEY='polina-l11-meeting-v1';
const IMG='assets/p11/';
const art=(id,alt='')=>'<img draggable="false" src="'+IMG+id+'.webp" alt="'+alt+'">';
const chat=[
 {friend:'星期六我有空。你打算做什么？',py:'Xīngqīliù wǒ yǒu kòng. Nǐ dǎsuàn zuò shénme?',ru:'В субботу я свободна. Что ты планируешь?',task:'Пригласи подругу вместе посмотреть фильм.',options:['我打算坐公交车去学校。','我打算约你一起看电影。','我在超市门口等你。'],answer:1,ok:'Ты пригласила подругу: 约 + человек + 一起 + действие.'},
 {friend:'三点不方便。我们改时间，好吗？',py:'Sān diǎn bù fāngbiàn. Wǒmen gǎi shíjiān, hǎo ma?',ru:'В три неудобно. Давай изменим время?',task:'Согласись встретиться в 15:30.',options:['好，三点半见面。','好，三点见面。','我三点没空。'],answer:0,ok:'Молодец! 三点半 — это 15:30 в контексте дня.'},
 {friend:'我们在哪儿见面？',py:'Wǒmen zài nǎr jiànmiàn?',ru:'Где мы встречаемся?',task:'Предложи встретиться у входа в кинотеатр.',options:['在超市旁边等你。','在学校门口见面。','在电影院门口见面。'],answer:2,ok:'Верно: место ставим перед 见面 — 在电影院门口见面。'}
];
const transport=[
 {id:'metro',han:'坐地铁',time:'二十分钟',mins:20,label:'Метро',image:'metro'},
 {id:'bus',han:'坐公交车',time:'三十五分钟',mins:35,label:'Автобус',image:'bus'},
 {id:'walk',han:'走路',time:'十分钟',mins:10,label:'Пешком',image:'street'}
];
const stops=[
 {id:'station',ru:'На станции',han:'车站',img:'metro'},
 {id:'cinema',ru:'У входа в кинотеатр',han:'电影院门口',img:'arrive'},
 {id:'home',ru:'Дома',han:'家',img:'home'}
];
const initial=()=>({version:1,step:0,chat:[],route:[],depart:null,stop:null,wait:null,hint:false});
function load(){
 try{const x=JSON.parse(localStorage.getItem(KEY)||'null');
 if(x&&x.version===1&&Number.isInteger(x.step)&&x.step>=0&&x.step<=8&&Array.isArray(x.chat)&&Array.isArray(x.route))return {...initial(),...x};}catch{}
 return initial();
}
function clockSvg(hour,min){
 const hand=(angle,len)=>{const a=angle*Math.PI/180;return [50+Math.sin(a)*len,50-Math.cos(a)*len];};
 const [hx,hy]=hand((hour%12+min/60)*30,21),[mx,my]=hand(min*6,33);
 let ticks='';for(let i=0;i<12;i++){const [x,y]=hand(i*30,40),[x2,y2]=hand(i*30,i%3===0?32:36);ticks+='<path d="M'+x+' '+y+'L'+x2+' '+y2+'" stroke="#8e7040" stroke-width="'+(i%3===0?3:1.5)+'"/>';}
 return '<svg class="p11-clock" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="#fffaf0" stroke="#1b5b79" stroke-width="4"/><circle cx="50" cy="50" r="43" fill="none" stroke="#edba62" stroke-width="2"/>'+ticks+'<path d="M50 50L'+hx+' '+hy+'" stroke="#2b5b7c" stroke-width="6" stroke-linecap="round"/><path d="M50 50L'+mx+' '+my+'" stroke="#bf6e31" stroke-width="4" stroke-linecap="round"/><circle cx="50" cy="50" r="4" fill="#b46b32"/></svg>';
}
function mount(container){
 const root=document.createElement('section');root.className='p11-game';root.setAttribute('aria-label','Миссия встречи Полины');
 container.replaceChildren(root);
 let st=load(),feedback='',good=true;
 function save(){try{localStorage.setItem(KEY,JSON.stringify(st));}catch{}}
 function message(txt,isGood){feedback=txt;good=isGood;}
 function advance(){st.step++;save();render();if(st.step===8){root.dispatchEvent(new CustomEvent('polina-l11-complete',{bubbles:true,detail:{completed:true}}));}}
 function hint(pinyin,ru){return '<details class="p11-hint" '+(st.hint?'open':'')+'><summary>Подсказка: пиньинь и перевод</summary><p>'+pinyin+'</p><p>'+ru+'</p></details>';}
 function chatStory(){
  const stage=st.step;
  const current=chat[stage];
  let messages=st.chat.map((choice,i)=>'<div class="p11-bubble them"><span>Подруга</span><strong lang="zh-Hans">'+chat[i].friend+'</strong></div><div class="p11-bubble you"><span>Полина</span><strong lang="zh-Hans">'+chat[i].options[choice]+'</strong></div>').join('');
  return '<div class="p11-panel p11-chat">'+
    '<div class="p11-split"><figure>'+art(stage===0?'home':stage===1?'clock':'call','Договариваемся о встрече')+'</figure><div><span class="p11-eyebrow">01 · Переписка</span><h2>Договорись о встрече</h2><p>Собери диалог, чтобы обе подруги знали время и место.</p></div></div>'+
    '<div class="p11-thread">'+messages+'<div class="p11-bubble them"><span>Подруга</span><strong lang="zh-Hans">'+current.friend+'</strong>'+hint(current.py,current.ru)+'</div></div>'+
    '<div class="p11-task">'+current.task+'</div><div class="p11-options">'+current.options.map((x,i)=>'<button type="button" class="p11-choice" data-chat="'+i+'" lang="zh-Hans">'+x+'</button>').join('')+'</div></div>';
 }
 function routeStory(){
  const pos=st.route.length;
  const filled=st.route.map(id=>transport.find(t=>t.id===id));
  const chart=Array.from({length:2},(_,i)=>filled[i]?'<div class="p11-leg placed">'+art(filled[i].image,filled[i].label)+'<b lang="zh-Hans">'+filled[i].han+'</b><small>'+filled[i].mins+' мин</small></div>':'<div class="p11-leg empty"><span class="p11-step-num">'+(i+1)+'</span><b>'+(i===0?'Сначала':'Потом')+'</b><small>Выбери действие</small></div>');
  return '<div class="p11-panel"><div class="p11-split"><figure>'+art('street','Улица с кинотеатром')+'</figure><div><span class="p11-eyebrow">02 · Маршрут</span><h2>Собери путь</h2><p>Из дома до кинотеатра. Порядок действий важен.</p></div></div>'+
   '<div class="p11-letter" lang="zh-Hans">我打算先坐地铁，然后走路。'+hint('Wǒ dǎsuàn xiān zuò dìtiě, ránhòu zǒulù.','Я собираюсь сначала поехать на метро, затем пойти пешком.')+'</div>'+
   '<div class="p11-route"><div class="p11-terminal">Дом</div>'+chart.join('<div class="p11-route-line" aria-hidden="true"></div>')+'<div class="p11-terminal">Кинотеатр</div></div>'+
   '<div class="p11-route-sum"><span>Время в пути</span><b>'+filled.reduce((n,t)=>n+t.mins,0)+' мин</b></div>'+
   '<div class="p11-task">'+(pos===0?'Выбери первый участок пути.':'Выбери следующий участок пути.')+'</div>'+
   '<div class="p11-travel-options">'+transport.map(t=>'<button type="button" class="p11-travel" data-route="'+t.id+'" '+(st.route.includes(t.id)?'disabled':'')+'>'+art(t.image,t.label)+'<span lang="zh-Hans">'+t.han+'</span><small lang="zh-Hans">'+t.time+'</small><small>'+t.mins+' мин</small></button>').join('')+'</div></div>';
 }
 function clockStory(){
  const opts=[{id:'early',h:14,m:50,t:'14:50',zh:'两点五十分'},{id:'exact',h:15,m:0,t:'15:00',zh:'三点'},{id:'late',h:15,m:10,t:'15:10',zh:'三点十分'}];
  return '<div class="p11-panel"><div class="p11-split"><figure>'+art('clock','Полина сверяет часы')+'</figure><div><span class="p11-eyebrow">03 · Время</span><h2>Успеть ровно к 15:30</h2><p>Метро — 20 минут, пешком — 10 минут. Во сколько отправиться, чтобы прийти точно вовремя?</p></div></div>'+
   '<div class="p11-time-equation"><div>'+clockSvg(15,30)+'<b>15:30</b><small>Встреча</small></div><span class="p11-minus">−</span><div class="p11-duration"><b>30</b><small>минут в пути</small></div><span class="p11-minus">=</span><div class="p11-duration"><b>?</b><small>Выход из дома</small></div></div>'+
   '<div class="p11-letter" lang="zh-Hans">我三点半准时到。'+hint('Wǒ sān diǎn bàn zhǔnshí dào.','Я прибуду ровно в половине четвёртого.')+'</div>'+
   '<div class="p11-clock-options">'+opts.map(o=>'<button type="button" class="p11-clock-choice" data-clock="'+o.id+'">'+clockSvg(o.h,o.m)+'<b>'+o.t+'</b><span lang="zh-Hans">'+o.zh+'</span></button>').join('')+'</div></div>';
 }
 function waitingStory(){
  const location=st.step===6;
  return '<div class="p11-panel"><div class="p11-split"><figure>'+art(location?'bus':'wait',location?'Подруга едет на автобусе':'Полина ждёт подругу')+'</figure><div><span class="p11-eyebrow">04 · Подруга в пути</span><h2>'+(location?'Где подождать?':'Сколько подождать?')+'</h2><p>Ты пришла ровно вовремя, но подруга ещё в пути.</p></div></div>'+
   '<div class="p11-bubble them"><span>Подруга</span><strong lang="zh-Hans">我还没到，在路上。请你在电影院门口等我五分钟。</strong>'+hint('Wǒ hái méi dào, zài lùshang. Qǐng nǐ zài diànyǐngyuàn ménkǒu děng wǒ wǔ fēnzhōng.','Я ещё не добралась, я в пути. Подожди меня пять минут у входа в кинотеатр.')+'</div>'+
   (location?'<div class="p11-task">Выбери место встречи, которое назвала подруга.</div><div class="p11-travel-options">'+stops.map(s=>'<button type="button" class="p11-travel" data-stop="'+s.id+'">'+art(s.img,s.ru)+'<span lang="zh-Hans">'+s.han+'</span><small>'+s.ru+'</small></button>').join('')+'</div>':'<div class="p11-task">Она просит подождать сколько минут?</div><div class="p11-clock-options">'+[['3','三分钟'],['5','五分钟'],['10','十分钟']].map(([n,h])=>'<button type="button" class="p11-clock-choice" data-wait="'+n+'"><span class="p11-wait-dial">'+clockSvg(15,30+Number(n))+'</span><b>'+n+' мин</b><span lang="zh-Hans">'+h+'</span></button>').join('')+'</div>')+'</div>';
 }
 function finishStory(){return '<div class="p11-panel p11-done"><figure>'+art('reunion','Две подруги встретились в кинотеатре')+'</figure><div><span class="p11-eyebrow">Миссия выполнена!</span><h2>Подруга пришла!</h2><p lang="zh-Hans">我们见面了！先买票，再一起看电影。</p><p>Ты договорилась о встрече, рассчитала путь и дождалась подругу.</p></div><dl class="p11-receipt"><div><dt>Встреча</dt><dd>15:30 · 电影院门口</dd></div><div><dt>Дорога</dt><dd>20 + 10 = 30 минут</dd></div><div><dt>Отправление</dt><dd>15:00</dd></div><div><dt>Вместе</dt><dd>15:35</dd></div></dl><button type="button" class="p11-primary" data-reset="1">Пройти миссию заново</button></div>';}
 function render(){
  const current=st.step>=8?'finish':st.step<3?'chat':st.step<5?'route':st.step===5?'clock':'wait';
  root.innerHTML='<header class="p11-banner"><div><span class="p11-eyebrow">УРОК 11 · Миссия</span><h1>Встреча после каникул</h1></div><button type="button" class="p11-reset" data-reset="1">Начать заново</button></header>'+
   '<div class="p11-progress" role="progressbar" aria-valuenow="'+st.step+'" aria-valuemax="8" aria-valuemin="0"><div style="width:'+st.step/8*100+'%"></div><span>'+st.step+' / 8</span></div>'+
   '<nav class="p11-chapters" aria-label="Этапы миссии">'+[['Диалог',0],['Маршрут',3],['Время',5],['Встреча',6]].map(([t,n])=>'<span class="'+(st.step>=n?'active':'')+'">'+t+'</span>').join('')+'</nav>'+
   (current==='chat'?chatStory():current==='route'?routeStory():current==='clock'?clockStory():current==='wait'?waitingStory():finishStory())+
   '<div class="p11-status '+(good?'ok':'retry')+'" aria-live="polite" role="status">'+(feedback||(st.step===8?'Миссия выполнена. Можно пройти её снова.':st.step<3?'Прочитай сообщение и выбери ответ. Подсказка всегда доступна.':st.step<5?'Собери маршрут в правильном порядке.':st.step===5?'Посчитай время дороги и выбери нужные часы.':'Прочитай сообщение подруги.'))+'</div>';
 }
 root.addEventListener('click',ev=>{
  const btn=ev.target.closest('button');
  if(!btn||btn.disabled||!root.contains(btn))return;
  const d=btn.dataset;
  if('reset'in d){st=initial();feedback='';good=true;save();render();return;}
  if(st.step<3&&'chat'in d){
   const item=chat[st.step],n=Number(d.chat);
   if(n!==item.answer){message('Пока нет. Прочитай задание ещё раз и сравни китайские фразы.',false);render();return;}
   st.chat.push(n);message(item.ok,true);advance();return;
  }
  if(st.step>=3&&st.step<5&&'route'in d){
   const expect=st.route.length===0?'metro':'walk';
   if(d.route!==expect){message(st.route.length===0?'В сообщении 先坐地铁. Метро должно быть первым.':'Затем 然后走路 — пешком. Попробуй ещё.',false);render();return;}
   st.route.push(d.route);message(st.route.length===1?'Первый участок добавлен. Теперь заверши путь.':'Отлично! 20 + 10 = 30 минут.',true);advance();return;
  }
  if(st.step===5&&'clock'in d){
   if(d.clock!=='exact'){message(d.clock==='early'?'Если уйти в 14:50, то прибудешь в 15:20 — раньше встречи.':'Если уйти в 15:10, то прибудешь в 15:40 — позже встречи.',false);render();return;}
   st.depart='15:00';message('Верно: 15:00 + 30 минут = 15:30. 准时到！',true);advance();return;
  }
  if(st.step===6&&'stop'in d){
   if(d.stop!=='cinema'){message('Посмотри на 在电影院门口 — это у входа в кинотеатр.',false);render();return;}
   st.stop=d.stop;message('Да, ждём у входа в кинотеатр.',true);advance();return;
  }
  if(st.step===7&&'wait'in d){
   if(d.wait!=='5'){message('五分钟 — это пять минут. Прочитай ещё раз.',false);render();return;}
   st.wait=5;message('Подруга добралась! Ты успешно выполнила все восемь действий.',true);advance();
  }
 });
 root.addEventListener('toggle',ev=>{if(ev.target.matches('.p11-hint')){st.hint=ev.target.open;save();}},true);
 render();
 return {destroy:()=>root.remove(),getState:()=>({...st}),reset:()=>{st=initial();save();render()}};
}
window.PolinaGame11={mount};
})();
