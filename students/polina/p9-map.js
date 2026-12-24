(()=>{
'use strict';
const A='assets/p9/';
const scene=n=>A+'p9-'+String(n).padStart(2,'0')+'.webp';
const pic=id=>A+'p9-item-'+id+'.webp';
const STORE='polina-l9-city-v1';
const GOODS={
  orange:{han:'橘子',ru:'Два мандарина',price:6,img:pic('orange')},
  dumpling:{han:'饺子',ru:'Пельмени',price:12,img:pic('dumpling')},
  lantern:{han:'灯笼',ru:'Фонарик',price:8,img:pic('lantern')},
  gift:{han:'礼物',ru:'Подарок',price:10,img:pic('gift')}
};
const NODES={
  home:{han:'家',ru:'Дом',x:180,y:544,scene:scene(1),description:'Загляни в список покупок. Можно идти по любому соседнему пути.'},
  stop:{han:'车站',ru:'Остановка',x:90,y:280,scene:scene(6),description:'Здесь можно проверить, как объяснить направление.'},
  market:{han:'市场',ru:'Рынок',x:177,y:249,scene:scene(2),good:'orange',description:'Два мандарина для праздничного стола.'},
  supermarket:{han:'超市',ru:'Супермаркет',x:480,y:249,scene:scene(3),good:'dumpling',description:'Найди пельмени к новогоднему столу.'},
  gift:{han:'礼物商店',ru:'Подарки',x:807,y:249,scene:scene(5),good:'gift',description:'Поговори с продавцом и выбери подарок.'},
  lantern:{han:'灯笼商店',ru:'Фонарики',x:478,y:544,scene:scene(4),good:'lantern',description:'Собери фразу для покупки бумажного фонарика.'},
  square:{han:'广场',ru:'Площадь',x:809,y:544,scene:scene(9),description:'Когда все четыре покупки будут в корзине, можно праздновать.'}
};
const EDGES=[
  {from:'home',to:'stop',time:2,points:[[180,544],[320,544],[320,260],[90,260],[90,280]]},
  {from:'stop',to:'market',time:3,points:[[90,280],[90,260],[177,260],[177,249]]},
  {from:'market',to:'supermarket',time:5,points:[[177,249],[177,260],[480,260],[480,249]]},
  {from:'supermarket',to:'gift',time:4,points:[[480,249],[480,260],[807,260],[807,249]]},
  {from:'home',to:'lantern',time:6,points:[[180,544],[320,544],[478,544]]},
  {from:'stop',to:'lantern',time:4,points:[[90,280],[90,260],[320,260],[320,544],[478,544]]},
  {from:'supermarket',to:'lantern',time:6,points:[[480,249],[480,260],[632,260],[632,544],[478,544]]},
  {from:'lantern',to:'square',time:5,points:[[478,544],[632,544],[809,544]]},
  {from:'gift',to:'square',time:4,points:[[807,249],[807,260],[966,260],[966,544],[809,544]]}
];
const TASKS={
  market:[
    {type:'pictures',title:'Что купить на рынке?',han:'我要买两个橘子。',py:'Wǒ yào mǎi liǎng ge júzi.',hint:'Мне надо купить два мандарина.',choices:[{id:'orange'},{id:'gift'},{id:'dumpling'}],correct:0,success:'橘子 — мандарины. Отличный выбор!'},
    {type:'choice',title:'Как назвать количество?',han:'Два мандарина — как сказать?',py:'',hint:'Перед 个 для количества «два» используем 两.',choices:['两分钟','两个橘子','两块钱'],correct:1,success:'两个橘子 — два мандарина. Положили их в корзину!'}
  ],
  supermarket:[
    {type:'price',title:'Прочитай ценник',han:'饺子多少钱？',py:'Jiǎozi duōshao qián?',price:12,hint:'Двенадцать юаней: 十二块钱。',choices:['二十块钱。','十分钟。','十二块钱。'],correct:2,success:'Пельмени стоят 12 юаней. Покупка в корзине!'}
  ],
  lantern:[
    {type:'build',title:'Собери просьбу покупателя',han:'Я хочу купить один фонарик.',py:'',hint:'我 + 想 + 买 + 一个 + 灯笼',tokens:['我','想','买','一个','灯笼'],success:'我想买一个灯笼。 Отлично, фонарик в корзине!'}
  ],
  gift:[
    {type:'dialogue',title:'Ответь продавцу',han:'你要买什么？',py:'Nǐ yào mǎi shénme?',hint:'Продавец спрашивает: что тебе нужно купить?',choices:['我要买饺子。','我要买一个礼物。','我要过春节。'],correct:1,success:'Верно, ты покупаешь подарок!'}
  ],
  stop:[
    {type:'choice',title:'Объясни дорогу',han:'从家到市场怎么走？',py:'Cóng jiā dào shìchǎng zěnme zǒu?',hint:'От дома сначала дойди до остановки, потом иди в сторону рынка.',choices:['先走到车站，再往市场走。','先去超市，再买礼物。','先坐飞机，再去车站。'],correct:0,success:'Маршрут верный! Можно продолжать путь.'}
  ],
  square:[
    {type:'choice',title:'Всё куплено! Посчитай итог',han:'年货一共多少钱？',py:'Niánhuò yígòng duōshao qián?',hint:'6 + 12 + 8 + 10 = 36 юаней.',choices:['二十六块钱。','三十六块钱。','四十六块钱。'],correct:1,success:'三十六块钱！Все покупки готовы. 春节快乐！'}
  ]
};
function fresh(){return {at:'home',goods:[],steps:{},moves:[],minutes:0,done:false}}
function load(){
  const blank=fresh();try{
    const s=JSON.parse(localStorage.getItem(STORE)||'null');
    if(!s||typeof s!=='object'||!NODES[s.at])return blank;
    const steps={};
    for(const k of Object.keys(TASKS)){const n=Number(s.steps?.[k]);if(Number.isInteger(n)&&n>=0)steps[k]=Math.min(n,TASKS[k].length)}
    const goods=Array.isArray(s.goods)?Array.from(new Set(s.goods.filter(k=>GOODS[k]))):[];
    const moves=Array.isArray(s.moves)?s.moves.filter(m=>m&&NODES[m.from]&&NODES[m.to]&&EDGES.some(e=>(e.from===m.from&&e.to===m.to)||(e.to===m.from&&e.from===m.to))).slice(-160):[];
    const minutes=moves.reduce((sum,m)=>sum+(EDGES.find(e=>(e.from===m.from&&e.to===m.to)||(e.from===m.to&&e.to===m.from))?.time||0),0);
    return {at:s.at,goods,steps,moves,minutes,done:s.done===true&&goods.length===4&&steps.square===1};
  }catch{return blank}
}
function save(s){try{localStorage.setItem(STORE,JSON.stringify(s))}catch{}}
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
const pct=(x,extent)=>(100*x/extent).toFixed(3)+'%';
function connected(id){return EDGES.filter(e=>e.from===id||e.to===id).map(e=>({edge:e,id:e.from===id?e.to:e.from}))}
function path(e){return 'M '+e.points.map(p=>p.join(' ')).join(' L ')}
function shuffle(values){const a=values.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function mount(element){
 if(!(element instanceof Element))throw new Error('PolinaMap.mount: expected DOM element');
 if(element.__p9cleanup)element.__p9cleanup();
 const root=document.createElement('section');root.className='p9-quest';root.setAttribute('aria-label','Новогодний квест по городу');element.replaceChildren(root);
 let state=load(),moving=false,activeRAF=0,destroyed=false,feedback='',showHint=false,chosen=[],tokenOrder=[],lastTask='',confirmReset=false,arrivalNote='';
 function currentTask(){
  if(state.at==='square'&&state.goods.length<4)return null;
  let tasks=TASKS[state.at]||[];
  return tasks[state.steps[state.at]||0]||null
 }
 function resetLocal(){feedback='';showHint=false;chosen=[];tokenOrder=[];lastTask='';confirmReset=false}
 function makeTokenOrder(task,key){if(key===lastTask)return;lastTask=key;chosen=[];showHint=false;tokenOrder=task.type==='build'?shuffle(task.tokens.map((t,i)=>({t,i}))):[];if(tokenOrder.length>1&&tokenOrder.every((v,i)=>v.i===i))tokenOrder.push(tokenOrder.shift())}
 function basket(){
   const list=Object.entries(GOODS);
   const total=state.goods.reduce((sum,id)=>sum+GOODS[id].price,0);
   return '<div class="p9-basket"><div class="p9-basket-head"><div><span class="p9-kicker">年货 · покупки к празднику</span><strong>Корзина '+state.goods.length+' из 4</strong></div><div class="p9-sum"><span>一共</span><b>'+total+' ¥</b></div></div><div class="p9-goods">'+list.map(([id,g])=>'<div class="p9-good '+(state.goods.includes(id)?'p9-collected':'p9-missing')+'"><img src="'+g.img+'" alt="'+g.ru+'"><div><strong lang="zh-Hans">'+g.han+'</strong><span>'+g.ru+'</span></div><small>'+ (state.goods.includes(id)?g.price+' ¥':'Найти')+'</small></div>').join('')+'</div></div>'
 }
 function map(){
   const options=connected(state.at).map(o=>o.id);
   return '<div class="p9-map-frame"><div class="p9-map-meta"><span><span class="p9-location-dot"></span><b>现在：'+NODES[state.at].han+'</b> · '+NODES[state.at].ru+'</span><span>В пути '+state.minutes+' мин</span></div><div class="p9-map-stage"><img class="p9-map-art" src="'+A+'p9-map.webp" alt="Нарисованная карта зимнего китайского города: рынок, супермаркет, магазины, остановка, дом и площадь"><svg class="p9-roads" viewBox="0 0 1000 600" preserveAspectRatio="none" aria-hidden="true">'+EDGES.map(e=>{
     let active=e.from===state.at||e.to===state.at,to=e.from===state.at?e.to:e.from,visited=state.moves.some(m=>(m.from===e.from&&m.to===e.to)||(m.from===e.to&&m.to===e.from));
     return '<path class="p9-road-shadow" d="'+path(e)+'"/><path class="p9-road '+(active?'p9-road-active':visited?'p9-road-visited':'')+'" d="'+path(e)+'"/>';
   }).join('')+'</svg>'+Object.entries(NODES).map(([id,node])=>{
     const isHere=id===state.at,active=options.includes(id),got=node.good&&state.goods.includes(node.good),done=id==='square'&&state.done;
     return '<button type="button" class="p9-node '+(isHere?'p9-here':active?'p9-reachable':'p9-unreachable')+(got||done?' p9-node-complete':'')+'" data-p9-action="go" data-id="'+id+'" '+(!active||moving?'disabled':'')+' style="left:'+pct(node.x,1000)+';top:'+pct(node.y,600)+'" aria-label="'+esc(node.ru+(isHere?', текущая точка':active?', можно перейти':', нет прямого пути'))+'"><span lang="zh-Hans">'+node.han+'</span><small>'+node.ru+'</small></button>';
   }).join('')+'<img class="p9-avatar" src="'+A+'p9-avatar.webp" alt="Героиня" style="left:'+pct(NODES[state.at].x,1000)+';top:'+pct(NODES[state.at].y,600)+'"></div><p class="p9-map-caption">Нажми на выделенную точку или выбери путь в списке. Золотые дорожки показывают доступные направления.</p></div>'
 }
 function routes(){
  return '<aside class="p9-route-panel"><div class="p9-panel-head"><span class="p9-kicker">Дальше по карте</span><h3>往哪儿走？</h3><p>Куда теперь?</p></div><div class="p9-route-list">'+connected(state.at).map(o=>{
      const n=NODES[o.id];
      return '<button type="button" class="p9-route" data-p9-action="go" data-id="'+o.id+'" '+(moving?'disabled':'')+'><img src="'+n.scene+'" alt=""><div><strong lang="zh-Hans">往'+n.han+'走</strong><span>'+n.ru+' · '+o.edge.time+' мин</span></div><span class="p9-route-chevron" aria-hidden="true"></span></button>';
  }).join('')+'</div></aside>'
 }
 function hint(){return '<button type="button" class="p9-secondary" data-p9-action="hint">'+(showHint?'Скрыть подсказку':'Подсказка')+'</button>'}
 function task(){
   const node=NODES[state.at];
   if(state.done&&state.at==='square')return '<section class="p9-task p9-finale" tabindex="-1"><img src="'+scene(9)+'" alt="Праздничная площадь с фонариками"><div class="p9-task-content"><span class="p9-kicker">Все покупки готовы</span><h3 lang="zh-Hans">春节快乐！</h3><p>Ты собрала новогоднюю корзину и добралась на площадь. Итого 36 юаней. Отличный маршрут!</p><div class="p9-journey"><strong>Твой путь</strong><p>'+['家',...state.moves.map(m=>NODES[m.to].han)].map(esc).join(' → ')+'</p><p>'+state.minutes+' мин в пути · 4 покупки</p></div><div class="p9-controls"><button type="button" class="p9-primary" data-p9-action="reset">Новая прогулка</button></div></div></section>';
   if(state.at==='home')return '<section class="p9-task" tabindex="-1"><img src="'+node.scene+'" alt="Дома за новогодним списком"><div class="p9-task-content"><span class="p9-kicker">Глава покупки</span><h3>今天我要买年货。</h3><p>Jīntiān wǒ yào mǎi niánhuò.</p><p>Сегодня мне нужно купить новогодние товары. В корзине должны быть два мандарина, пельмени, фонарик и подарок. Выбирай свой путь!</p></div></section>';
   if(state.at==='square'&&state.goods.length<4){
     return '<section class="p9-task" tabindex="-1"><img src="'+node.scene+'" alt="Праздничная площадь"><div class="p9-task-content"><span class="p9-kicker">Праздник уже близко</span><h3>还有年货没买好。</h3><p>Не все покупки готовы. Осталось найти: '+Object.keys(GOODS).filter(g=>!state.goods.includes(g)).map(g=>GOODS[g].ru.toLowerCase()).join(', ')+'.</p><p>Выбери дорогу и возвращайся к площади, когда корзина будет полной.</p></div></section>'
   }
   const t=currentTask();
   if(!t){
     const purchased=node.good&&state.goods.includes(node.good);
     return '<section class="p9-task" tabindex="-1"><img src="'+node.scene+'" alt="'+node.ru+'"><div class="p9-task-content"><span class="p9-kicker">'+(purchased?'Покупка выполнена':'Маршрут пройден')+'</span><h3 lang="zh-Hans">'+(purchased?'买好了！':'走吧！')+'</h3><p>'+esc(feedback||arrivalNote||node.description)+'</p><p>'+(purchased?'Товар в корзине. Теперь выбери следующий пункт.':'Выбирай следующий пункт маршрута.')+'</p></div></section>';
   }
   const key=state.at+':'+(state.steps[state.at]||0);makeTokenOrder(t,key);
   let body='';
   if(t.type==='pictures'){
    body='<div class="p9-picture-choice">'+t.choices.map((c,i)=>'<button type="button" data-p9-action="answer" data-id="'+i+'" class="p9-picture-card"><img src="'+GOODS[c.id].img+'" alt="'+GOODS[c.id].ru+'"><span lang="zh-Hans">'+GOODS[c.id].han+'</span></button>').join('')+'</div>';
   }else if(t.type==='build'){
     body='<div class="p9-assembled" aria-label="Составленная фраза">'+(chosen.length?chosen.map(i=>'<button type="button" class="p9-word p9-chosen" data-p9-action="unchoose" data-id="'+i+'">'+t.tokens[i]+'</button>').join(''):'<span>Выбери слова ниже</span>')+'</div><div class="p9-tokens">'+tokenOrder.map(o=>'<button type="button" class="p9-word" data-p9-action="token" data-id="'+o.i+'" '+(chosen.includes(o.i)?'disabled':'')+'>'+o.t+'</button>').join('')+'</div><div class="p9-controls"><button type="button" data-p9-action="check-build" class="p9-primary" '+(chosen.length!==t.tokens.length?'disabled':'')+'>Проверить</button><button type="button" class="p9-secondary" data-p9-action="clear">Очистить</button></div>';
   }else{
     if(t.type==='price')body+='<div class="p9-pricetag"><img src="'+GOODS.dumpling.img+'" alt="Упаковка пельменей"><div><span lang="zh-Hans">饺子</span><strong>'+t.price+' ¥</strong></div></div>';
     body+='<div class="p9-options">'+t.choices.map((c,i)=>'<button type="button" class="p9-option" data-p9-action="answer" data-id="'+i+'" lang="zh-Hans">'+esc(c)+'</button>').join('')+'</div>';
   }
   return '<section class="p9-task" tabindex="-1"><img src="'+node.scene+'" alt="'+node.ru+'"><div class="p9-task-content"><div class="p9-task-title"><div><span class="p9-kicker">'+node.ru+' · задание '+((state.steps[state.at]||0)+1)+' из '+TASKS[state.at].length+'</span><h3>'+t.title+'</h3></div>'+hint()+'</div><div class="p9-task-prompt"><strong lang="'+(t.type==='build'?'ru':'zh-Hans')+'">'+t.han+'</strong>'+(t.py?'<small>'+t.py+'</small>':'')+(showHint?'<p>'+t.hint+'</p>':'')+'</div>'+body+'<p class="p9-feedback" role="status">'+esc(feedback)+'</p></div></section>'
 }
 function render(){
  if(destroyed)return;
  root.innerHTML='<header class="p9-header"><div><span class="p9-kicker">过新年 · 买年货</span><h2>Новогодний квест по городу</h2><p>Выбери маршрут, собери четыре покупки и открой праздник.</p></div><button type="button" class="p9-secondary p9-reset-button" data-p9-action="reset">Начать заново</button></header>'+
   (confirmReset?'<div class="p9-confirm">Начать заново? Текущая корзина и путь очистятся. <button data-p9-action="confirm-reset" class="p9-primary">Да</button><button data-p9-action="cancel-reset" class="p9-secondary">Отмена</button></div>':'')+
   basket()+map()+'<div class="p9-workspace">'+task()+routes()+'</div>';
 }
 function taskCorrect(t){
  const at=state.at;state.steps[at]=(state.steps[at]||0)+1;feedback=t.success;showHint=false;chosen=[];tokenOrder=[];lastTask='';
  if(state.steps[at]>=TASKS[at].length){const good=NODES[at].good;if(good&&!state.goods.includes(good))state.goods.push(good);if(at==='square'&&state.goods.length===4)state.done=true;arrivalNote=t.success}
  save(state);render();
 }
 function animate(to){
   if(moving||destroyed||to===state.at)return;
   const option=connected(state.at).find(x=>x.id===to);if(!option)return;
   const e=option.edge,from=state.at,points=(e.from===from?e.points:e.points.slice().reverse());
   const lengths=[0];for(let i=1;i<points.length;i++){lengths.push(lengths[i-1]+Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]))}
   const total=lengths[lengths.length-1];moving=true;feedback='';arrivalNote='';confirmReset=false;render();
   root.classList.add('p9-is-moving');const avatar=root.querySelector('.p9-avatar');
   const start=performance.now(),duration=matchMedia('(prefers-reduced-motion: reduce)').matches?80:Math.min(1800,680+total*1.6);
   function step(now){
     if(destroyed||!root.isConnected){moving=false;return}
     const t=Math.min(1,(now-start)/duration),dist=total*t;let i=1;while(i<lengths.length-1&&lengths[i]<dist)i++;
     const a=points[i-1],b=points[i],f=(dist-lengths[i-1])/(lengths[i]-lengths[i-1]||1);
     avatar.style.left=pct(a[0]+(b[0]-a[0])*f,1000);avatar.style.top=pct(a[1]+(b[1]-a[1])*f,600);
     if(t<1){activeRAF=requestAnimationFrame(step);return}
     moving=false;root.classList.remove('p9-is-moving');state.at=to;state.minutes+=e.time;state.moves.push({from,to});state.moves=state.moves.slice(-160);save(state);resetLocal();arrivalNote='На месте! 到'+NODES[to].han+'了。';render();
     const panel=root.querySelector('.p9-task');if(innerWidth<680&&panel&&panel.getBoundingClientRect().top>innerHeight-100)panel.scrollIntoView({block:'start',behavior:'smooth'});
   }
   activeRAF=requestAnimationFrame(step);
 }
 root.addEventListener('click',e=>{
   const b=e.target.closest('[data-p9-action]');if(!b||!root.contains(b)||b.disabled)return;const act=b.dataset.p9Action,id=b.dataset.id;
   if(act==='go'){animate(id);return}
   if(moving)return;
   if(act==='reset'){confirmReset=true;render();return}
   if(act==='cancel-reset'){confirmReset=false;render();return}
   if(act==='confirm-reset'){state=fresh();save(state);resetLocal();arrivalNote='';render();return}
   const t=currentTask();if(!t)return;
   if(act==='hint'){showHint=!showHint;render();return}
   if(act==='answer'){
     if(Number(id)===t.correct){taskCorrect(t);return}
     feedback='Почти! Прочитай вопрос внимательно и попробуй другой вариант.';render();return;
   }
   if(act==='token'){const n=Number(id);if(!chosen.includes(n)&&Number.isInteger(n)&&n>=0&&n<t.tokens.length)chosen.push(n);feedback='';render();return}
   if(act==='unchoose'){chosen=chosen.filter(x=>x!==Number(id));feedback='';render();return}
   if(act==='clear'){chosen=[];feedback='';render();return}
   if(act==='check-build'){if(chosen.join(',')===t.tokens.map((_,i)=>i).join(',')){taskCorrect(t);return}feedback='Проверь порядок слов: кто, хочет, купить, количество, предмет.';render()}
 });
 function destroy(){if(destroyed)return;destroyed=true;cancelAnimationFrame(activeRAF);if(element.__p9cleanup===destroy)delete element.__p9cleanup;root.remove()}
 element.__p9cleanup=destroy;
 render();
 return {destroy};
}
window.PolinaMap=Object.freeze({mount});
})();
