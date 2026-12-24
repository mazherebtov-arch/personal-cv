(()=>{
'use strict';
const img = key => 'assets/l13/'+key+'.webp';
const classes = [
 {id:'math',han:'数学',py:'shùxué',ru:'Математика'},
 {id:'russian',han:'俄语',py:'Éyǔ',ru:'Русский язык'},
 {id:'english',han:'英语',py:'Yīngyǔ',ru:'Английский язык'},
 {id:'robot',han:'机器人课',py:'jīqìrén kè',ru:'Робототехника'},
 {id:'sport',han:'体育',py:'tǐyù',ru:'Физкультура'},
 {id:'art',han:'美术',py:'měishù',ru:'ИЗО'},
 {id:'music',han:'音乐课',py:'yīnyuè kè',ru:'Урок музыки'},
 {id:'chinese',han:'汉语',py:'Hànyǔ',ru:'Китайский язык'}
];
const arrow = (direction) => '<svg viewBox="0 0 56 56" class="s13-arrow s13-'+direction+'" aria-hidden="true"><path d="M48 21H25V9L8 28l17 19V35h23z" fill="#ffdb8d" stroke="#644277" stroke-width="3" stroke-linejoin="round"/><path d="M12 28l13-14M29 24h15" stroke="#fff9d8" stroke-width="4" stroke-linecap="round"/></svg>';
const photo = (key,alt,cl='') => '<img draggable="false" class="s13-photo '+cl+'" src="'+img(key)+'" alt="'+alt+'">';
function timeline(container,ctx){
 let current=0,picked=null,placed={},complete=false;
 const days=['星期一','星期三','星期六'];
 const times=['九点','十点'];
 const tasks=[
  {day:0,time:0,id:'math',han:'我星期一九点学数学。',py:'Wǒ xīngqīyī jiǔ diǎn xué shùxué.',hint:'Понедельник, 9 часов, математика'},
  {day:2,time:1,id:'chinese',han:'我星期六十点学汉语。',py:'Wǒ xīngqīliù shí diǎn xué Hànyǔ.',hint:'Суббота, 10 часов, китайский язык'},
  {day:1,time:0,id:'russian',han:'我星期三九点学俄语。',py:'Wǒ xīngqīsān jiǔ diǎn xué Éyǔ.',hint:'Среда, 9 часов, русский язык'},
  {day:0,time:1,id:'robot',han:'我星期一十点上机器人课。',py:'Wǒ xīngqīyī shí diǎn shàng jīqìrén kè.',hint:'Понедельник, 10 часов, робототехника'},
  {day:2,time:0,id:'art',han:'我星期六九点上美术课。',py:'Wǒ xīngqīliù jiǔ diǎn shàng měishù kè.',hint:'Суббота, 9 часов, ИЗО'},
  {day:1,time:1,id:'sport',han:'我星期三十点上体育课。',py:'Wǒ xīngqīsān shí diǎn shàng tǐyù kè.',hint:'Среда, 10 часов, физкультура'}
 ];
 const options=classes.filter(c=>tasks.some(t=>t.id===c.id));
 container.innerHTML='<section class="s13-game s13-timeline"><div class="s13-intro">'+photo('cover','Кот пришёл в школу')+'<div><span class="s13-label">Школьный секретарь</span><h2>Собери расписание</h2><p>Выбери урок в рюкзаке, затем поставь его в нужную клетку расписания.</p></div></div><div class="s13-meter" aria-label="Прогресс"></div><div class="s13-prompt"></div><div class="s13-board" aria-label="Расписание"></div><h3 class="s13-label">Рюкзак с учебниками</h3><div class="s13-supplies"></div><div class="s13-feedback" role="status" aria-live="polite"></div></section>';
 const root=container.querySelector('.s13-game');
 const feedback=(message,good=false)=>{const el=root.querySelector('.s13-feedback'); el.textContent=message;el.dataset.good=good?'yes':'no';};
 function draw(){
  root.querySelector('.s13-meter').innerHTML=tasks.map((_,i)=>'<span class="'+(i<current?'filled':i===current?'active':'')+'"></span>').join('');
  const t=tasks[current];
  root.querySelector('.s13-prompt').innerHTML=complete?'<h3>Расписание готово!</h3><p>Все шесть уроков на своих местах. Кот может спокойно идти в школу.</p>':'<div class="s13-prompt-cn" lang="zh">'+t.han+'</div><p>'+t.py+'</p><details><summary>Подсказка</summary><p>'+t.hint+'</p></details>';
  let board='<div class="s13-time-cell s13-board-heading">时间</div>'+days.map((d,i)=>'<div class="s13-board-heading"><b lang="zh">'+d+'</b><small>'+['Пн','Ср','Сб'][i]+'</small></div>').join('');
  for(let time=0;time<2;time++){
   board+='<div class="s13-time-cell"><b lang="zh">'+times[time]+'</b><small>'+[9,10][time]+':00</small></div>';
   for(let day=0;day<3;day++){
    const k=day+'-'+time,c=classes.find(c=>c.id===placed[k]);
    board+='<button type="button" class="s13-slot '+(c?'placed':'')+'" data-slot="'+k+'" '+(c||complete?'disabled':'')+' aria-label="'+days[day]+' '+times[time]+(c?', '+c.ru:'')+'">'+(c?photo(c.id,c.ru)+'<span lang="zh">'+c.han+'</span>':'<span class="s13-slot-mark"></span>')+'</button>';
   }
  }
  root.querySelector('.s13-board').innerHTML=board;
  root.querySelector('.s13-supplies').innerHTML=options.map(c=>'<button type="button" class="s13-supply extra-option '+(picked===c.id?'selected':'')+'" data-supply="'+c.id+'" '+(Object.values(placed).includes(c.id)||complete?'disabled':'')+' aria-pressed="'+(picked===c.id)+'">'+photo(c.id,c.ru)+'<span>'+c.ru+'</span></button>').join('');
  if(complete){
   const f=root.querySelector('.s13-feedback');
   f.innerHTML='<b>Отличная работа!</b><button type="button" class="extra-action" data-finish="1">Завершить игру</button>';
   f.dataset.good='yes';ctx.finish();
  }
 }
 root.addEventListener('click',ev=>{
  const supply=ev.target.closest('[data-supply]'),slot=ev.target.closest('[data-slot]');
  if(ev.target.closest('[data-finish]')){ctx.exit();return;}
  if(complete)return;
  if(supply&&!supply.disabled){picked=supply.dataset.supply;draw();feedback('Учебник выбран. Найди нужный день и час.',true);return;}
  if(slot&&!slot.disabled){
   if(!picked){feedback('Сначала возьми учебник из рюкзака.');return;}
   const t=tasks[current];
   if(picked!==t.id){feedback('Этот учебник для другого предмета. Прочитай китайское название ещё раз.');return;}
   if(slot.dataset.slot!==t.day+'-'+t.time){feedback('Предмет верный! Проверь день недели и время.');return;}
   placed[slot.dataset.slot]=picked;picked=null;current++;
   complete=current===tasks.length;draw();if(!complete)feedback('Верно! Урок добавлен в расписание.',true);
  }
 });
 draw();feedback('Первый урок ждёт своего места!');
}
function hallway(container,ctx){
 // The central square is a school hall. Adjacent movement is required; any classroom
 // can be crossed without opening its door, so a wrong room never traps the child.
 const layout=['math','russian','english','robot','hall','sport','art','music','chinese'];
 const rounds=[
  {id:'chinese',han:'我喜欢学汉语。',py:'Wǒ xǐhuan xué Hànyǔ.',ru:'Кот любит китайский язык.'},
  {id:'robot',han:'我今天上机器人课。',py:'Wǒ jīntiān shàng jīqìrén kè.',ru:'Сегодня у кота робототехника.'},
  {id:'english',han:'我早上学英语。',py:'Wǒ zǎoshang xué Yīngyǔ.',ru:'Утром кот изучает английский.'},
  {id:'music',han:'我喜欢上音乐课。',py:'Wǒ xǐhuan shàng yīnyuè kè.',ru:'Кот любит уроки музыки.'},
  {id:'sport',han:'我今天上体育课。',py:'Wǒ jīntiān shàng tǐyù kè.',ru:'Сегодня у кота физкультура.'},
  {id:'art',han:'我今天上美术课。',py:'Wǒ jīntiān shàng měishù kè.',ru:'Сегодня у кота ИЗО.'},
  {id:'math',han:'我学数学。',py:'Wǒ xué shùxué.',ru:'Кот изучает математику.'},
  {id:'russian',han:'我学俄语。',py:'Wǒ xué Éyǔ.',ru:'Кот изучает русский язык.'},
 ];
 let pos=4,step=0,visited=[],showRoom=false,complete=false;
 container.innerHTML='<section class="s13-game s13-hall"><div class="s13-intro">'+photo('cover','Кот в школьном коридоре')+'<div><span class="s13-label">Школьный квест</span><h2>Найди кабинет</h2><p>Прочитай, какой урок у кота. Дойди до его кабинета по карте и войди.</p></div></div><div class="s13-meter"></div><div class="s13-prompt"></div><div class="s13-hallbody"><div class="s13-map" aria-label="Карта школы"></div><div class="s13-controls"><div class="s13-pad"><button type="button" data-move="up" aria-label="Шаг вверх">'+arrow('up')+'</button><button type="button" data-move="left" aria-label="Шаг влево">'+arrow('left')+'</button><button type="button" data-move="down" aria-label="Шаг вниз">'+arrow('down')+'</button><button type="button" data-move="right" aria-label="Шаг вправо">'+arrow('right')+'</button></div><button type="button" class="extra-action s13-enter" data-enter="1">Войти в кабинет</button></div></div><div class="s13-feedback" role="status" aria-live="polite"></div><div class="s13-room"></div></section>';
 const root=container.querySelector('.s13-game');
 const feedback=(message,good=false)=>{const f=root.querySelector('.s13-feedback');f.textContent=message;f.dataset.good=good?'yes':'no';};
 const adjacent=(a,b)=>Math.abs(a%3-b%3)+Math.abs(Math.floor(a/3)-Math.floor(b/3))===1;
 const nextAt=dir=>dir==='up'&&pos>=3?pos-3:dir==='down'&&pos<6?pos+3:dir==='left'&&pos%3>0?pos-1:dir==='right'&&pos%3<2?pos+1:null;
 function draw(){
  root.querySelector('.s13-meter').innerHTML=rounds.map((_,i)=>'<span class="'+(i<step?'filled':i===step?'active':'')+'"></span>').join('');
  const r=rounds[step];
  root.querySelector('.s13-prompt').innerHTML=complete?'<h3>Вся школа открыта!</h3><p>Кот побывал на восьми предметах и собрал все отметки.</p>':'<div class="s13-prompt-cn" lang="zh">'+r.han+'</div><p>'+r.py+'</p><details><summary>Подсказка</summary><p>'+r.ru+'</p></details>';
  root.querySelector('.s13-map').innerHTML=layout.map((id,i)=>{
   const c=classes.find(c=>c.id===id);
   return '<button type="button" class="s13-room-tile '+(i===pos?'here ':'')+(visited.includes(id)?'visited':'')+'" data-place="'+i+'" '+(!adjacent(i,pos)||showRoom||complete?'disabled':'')+' aria-label="'+(c?c.ru:'Коридор')+(i===pos?', кот здесь':'')+'">'+photo(id==='hall'?'cover':id,c?c.ru:'Коридор')+(visited.includes(id)?'<span class="s13-stamp">Пройден</span>':'')+(i===pos?'<span class="s13-marker"><img src="'+img('marker')+'" alt="Кот"><b>Кот здесь</b></span>':'')+'</button>';
  }).join('');
  root.querySelectorAll('[data-move]').forEach(b=>b.disabled=nextAt(b.dataset.move)===null||showRoom||complete);
  root.querySelector('[data-enter]').disabled=layout[pos]==='hall'||showRoom||complete;
  const room=root.querySelector('.s13-room');
  if(showRoom&&!complete){
   const c=classes.find(c=>c.id===layout[pos]);
   room.innerHTML='<article class="s13-room-reveal">'+photo(c.id,c.ru)+'<div><span class="s13-label">Кабинет найден!</span><h3 lang="zh">'+c.han+'</h3><p>'+c.py+' · '+c.ru+'</p><button type="button" class="extra-action" data-next="1">К следующему уроку</button></div></article>';
  }else if(complete){
   room.innerHTML='<article class="s13-room-reveal">'+photo('cover','Кот закончил занятия')+'<div><h3>Все восемь кабинетов найдены!</h3><button type="button" class="extra-action" data-finish="1">Завершить игру</button></div></article>';ctx.finish();
  }else room.innerHTML='';
 }
 root.addEventListener('click',ev=>{
  const move=ev.target.closest('[data-move]'),tile=ev.target.closest('[data-place]');
  if(ev.target.closest('[data-finish]')){ctx.exit();return;}
  if(ev.target.closest('[data-next]')&&showRoom){step++;showRoom=false;complete=step===rounds.length;draw();if(!complete)feedback('Новый урок! Выбери путь к следующему кабинету.',true);return;}
  if(showRoom||complete)return;
  if(move&&!move.disabled){const next=nextAt(move.dataset.move);if(next!==null){pos=next;draw();feedback('Кот переместился. Открой нужный кабинет.',true);}return;}
  if(tile&&!tile.disabled){const p=Number(tile.dataset.place);if(adjacent(pos,p)){pos=p;draw();feedback('Кот переместился. Открой нужный кабинет.',true);}return;}
  if(ev.target.closest('[data-enter]')&&layout[pos]!=='hall'){
   if(layout[pos]!==rounds[step].id){feedback('Это другой кабинет. Посмотри на рисунки и название предмета.');return;}
   if(!visited.includes(layout[pos]))visited.push(layout[pos]);
   showRoom=true;draw();feedback('Правильно! Кот пришёл на нужный урок.',true);root.querySelector('.s13-room').scrollIntoView({block:'nearest',behavior:'smooth'});
  }
 });
 draw();feedback('Первый урок уже начинается!');
}
(window.VASYA_EXTRA ||= []).push({
 id:'subjects13',number:13,title:'Школьное приключение кота',subtitle:'Что ты изучаешь?',cover:img('cover'),
 words:[
  {han:'学',py:'xué',ru:'учить, изучать',img:img('chinese')},
  ...classes.filter(c=>c.id!=='chinese').map(c=>({han:c.han,py:c.py,ru:c.ru==='ИЗО'?'ИЗО':c.ru.toLowerCase(),img:img(c.id)}))
 ],
 rules:[
  {title:'学 + предмет',example:'我学数学。',py:'Wǒ xué shùxué.',ru:'Я изучаю математику.',note:'Сначала кто учится, затем 学 и название предмета. 学习 уже знакомо, 学 — короткий вариант.'},
  {title:'Что нравится изучать?',example:'我喜欢学汉语。',py:'Wǒ xǐhuan xué Hànyǔ.',ru:'Мне нравится изучать китайский язык.',note:'喜欢 ставим перед действием 学. 汉语 — повторение из урока о школе.'},
  {title:'Идём на урок',example:'我今天上机器人课。',py:'Wǒ jīntiān shàng jīqìrén kè.',ru:'Сегодня у меня урок робототехники.',note:'上 + название предмета + 课 — посещать урок. Если 课 уже есть в слове, не добавляем его повторно.'},
  {title:'Когда у нас занятие?',example:'我星期六十点学汉语。',py:'Wǒ xīngqīliù shí diǎn xué Hànyǔ.',ru:'В субботу в десять я изучаю китайский.',note:'Кто + день недели + время + действие. Повторяем знакомый порядок слов.'}
 ],
 story:[
  {img:img('cover'),han:'今天星期一。我在学校。',py:'Jīntiān xīngqīyī. Wǒ zài xuéxiào.',ru:'Сегодня понедельник. Я в школе.'},
  {img:img('math'),han:'我早上九点学数学。',py:'Wǒ zǎoshang jiǔ diǎn xué shùxué.',ru:'Утром в девять я изучаю математику.'},
  {img:img('russian'),han:'我十点学俄语。',py:'Wǒ shí diǎn xué Éyǔ.',ru:'В десять я изучаю русский язык.'},
  {img:img('english'),han:'我学英语。我很高兴。',py:'Wǒ xué Yīngyǔ. Wǒ hěn gāoxìng.',ru:'Я изучаю английский. Я очень рад.'},
  {img:img('robot'),han:'我下午两点上机器人课。',py:'Wǒ xiàwǔ liǎng diǎn shàng jīqìrén kè.',ru:'Днём в два у меня урок робототехники.'},
  {img:img('sport'),han:'我上体育课。我很累。',py:'Wǒ shàng tǐyù kè. Wǒ hěn lèi.',ru:'У меня урок физкультуры. Я устал.'},
  {img:img('art'),han:'我喜欢上美术课。',py:'Wǒ xǐhuan shàng měishù kè.',ru:'Мне нравится урок ИЗО.'},
  {img:img('music'),han:'我喜欢上音乐课。',py:'Wǒ xǐhuan shàng yīnyuè kè.',ru:'Мне нравится урок музыки.'},
  {img:img('chinese'),han:'我星期六十点学汉语。',py:'Wǒ xīngqīliù shí diǎn xué Hànyǔ.',ru:'В субботу в десять я изучаю китайский.'}
 ],
 practices:[
  {rule:0,title:'Кот изучает предметы',items:[
    {prompt:'Я изучаю математику.',choices:['我学数学。','我数学学。','我上数学。'],answer:0},
    {prompt:'Допиши: 我 ___ 俄语。',choices:['是','学','在'],answer:1},
    {prompt:'Я изучаю английский язык.',choices:['我英语。','我喜欢英语。','我学英语。'],answer:2},
    {prompt:'Что означает 我学汉语？',choices:['Я изучаю китайский язык.','Я слушаю музыку.','Я изучаю русский язык.'],answer:0}
  ]},
  {rule:1,title:'Что нравится коту?',items:[
    {prompt:'Мне нравится изучать русский язык.',choices:['我学俄语喜欢。','我喜欢学俄语。','我喜欢上俄语。'],answer:1},
    {prompt:'Допиши: 我喜欢 ___ 汉语。',choices:['学','是','点'],answer:0},
    {prompt:'Мне нравится изучать математику.',choices:['我数学喜欢学。','我学喜欢数学。','我喜欢学数学。'],answer:2},
    {prompt:'Что означает 我喜欢学英语？',choices:['Я изучаю китайский язык.','Мне нравится изучать английский язык.','Мне нравится урок физкультуры.'],answer:1}
  ]},
  {rule:2,title:'Как сказать, что сегодня урок?',items:[
    {prompt:'Сегодня у меня урок робототехники.',choices:['我今天上机器人课。','我今天机器人课上。','我今天机器人。'],answer:0},
    {prompt:'Допиши: 我今天 ___ 体育课。',choices:['在','是','上'],answer:2},
    {prompt:'У меня урок музыки.',choices:['我音乐课上。','我上音乐课。','我今天上音乐课课。'],answer:1},
    {prompt:'Допиши: 我上美术 ___ 。',choices:['课','点','学'],answer:0}
  ]},
  {rule:3,title:'Когда начинается урок?',items:[
    {prompt:'В понедельник в девять я изучаю математику.',choices:['我九点学星期一数学。','我星期一九点学数学。','我星期一学数学九点。'],answer:1},
    {prompt:'В субботу в десять я изучаю китайский язык.',choices:['我星期六十点学汉语。','我十点星期六学汉语。','我星期六学十点汉语。'],answer:0},
    {prompt:'В среду в девять у меня физкультура.',choices:['我上体育课星期三九点。','我星期三上九点体育课。','我星期三九点上体育课。'],answer:2},
    {prompt:'Что означает 我今天十点学俄语？',choices:['В десять я изучаю математику.','Сегодня в десять я изучаю русский язык.','В субботу я изучаю русский язык.'],answer:1}
  ]}
 ],
 builds:[
  {rule:0,ru:'Я изучаю математику.',tokens:['我','学','数学']},
  {rule:1,ru:'Я люблю изучать китайский язык.',tokens:['我','喜欢','学','汉语']},
  {rule:2,ru:'Сегодня у меня урок робототехники.',tokens:['我','今天','上','机器人课']},
  {rule:3,ru:'В субботу в десять я изучаю китайский язык.',tokens:['我','星期六','十点','学','汉语']},
  {rule:0,ru:'Я изучаю русский язык.',tokens:['我','学','俄语']},
  {rule:3,ru:'В понедельник я изучаю английский язык.',tokens:['我','星期一','学','英语']},
  {rule:1,ru:'Я люблю изучать английский язык.',tokens:['我','喜欢','学','英语']},
  {rule:2,ru:'Сегодня у меня урок физкультуры.',tokens:['我','今天','上','体育课']},
  {rule:3,ru:'Утром в девять я иду на урок ИЗО.',tokens:['我','早上','九点','上','美术课']}
 ],
 games:[
  {id:'schedule',title:'Собери расписание',description:'Изучи записки кота, выбери учебник и поставь его в правильную клетку.',cover:img('cover'),mount:timeline},
  {id:'classrooms',title:'Найди кабинет',description:'Проведи кота по карте школы и открой нужный кабинет.',cover:img('robot'),mount:hallway}
 ],
 homework:'homework/lesson-13.pdf'
});
})();
