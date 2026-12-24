/* Аня: новогодняя почта. Доставляем открытки и сами собираем поздравления. */
(()=>{
'use strict';
const KEY='anya-ny2-postcards-v1';
const IMG='assets/anya-ny/';
const art=(id,alt='')=>'<img draggable="false" src="'+IMG+'p2-'+id+'.webp" alt="'+alt+'">';
const recipients=[
 {id:'mama',zh:'妈妈',ru:'Мама',art:'03',theme:'rose'},
 {id:'papa',zh:'爸爸',ru:'Папа',art:'04',theme:'blue'},
 {id:'rabbit',zh:'小兔',ru:'Зайчик',art:'05',theme:'lilac'},
 {id:'panda',zh:'熊猫',ru:'Панда',art:'06',theme:'sage'}
];
const rounds=[
 {id:'mama',prompt:'小猫给妈妈送贺卡。',py:'Xiǎomāo gěi māma sòng hèkǎ.',ru:'Котик дарит маме открытку.',wish:'Пожелай маме крепкого здоровья.',tokens:['祝','妈妈','身体健康'],bank:['身体健康','爸爸','祝','妈妈','学习进步'],full:'祝妈妈身体健康！',wishPy:'Zhù māma shēntǐ jiànkāng!',wishRu:'Желаю маме крепкого здоровья!'},
 {id:'papa',prompt:'小猫给爸爸送贺卡。',py:'Xiǎomāo gěi bàba sòng hèkǎ.',ru:'Котик дарит папе открытку.',wish:'Поздравь папу с Новым годом.',tokens:['祝','爸爸','新年快乐'],bank:['新年快乐','祝','小兔','爸爸','身体健康'],full:'祝爸爸新年快乐！',wishPy:'Zhù bàba xīnnián kuàilè!',wishRu:'Поздравляю папу с Новым годом!'},
 {id:'rabbit',prompt:'小猫送小兔贺卡。',py:'Xiǎomāo sòng xiǎotù hèkǎ.',ru:'Котик дарит зайчику открытку.',wish:'Пожелай зайчику успехов в учёбе.',tokens:['祝','小兔','学习进步'],bank:['小兔','学习进步','新年快乐','祝','熊猫'],full:'祝小兔学习进步！',wishPy:'Zhù xiǎotù xuéxí jìnbù!',wishRu:'Желаю зайчику успехов в учёбе!'},
 {id:'panda',prompt:'小猫给熊猫送贺卡。',py:'Xiǎomāo gěi xióngmāo sòng hèkǎ.',ru:'Котик дарит панде открытку.',wish:'Пожелай, чтобы у панды в следующем году всё получилось на конкурсе. Обращайся на «ты».',tokens:['希望','你','明年','比赛成功'],bank:['明年','比赛成功','希望','爸爸','你','学习进步'],full:'希望你明年比赛成功！',wishPy:'Xīwàng nǐ míngnián bǐsài chénggōng!',wishRu:'Желаю тебе успешно выступить на конкурсе в следующем году!'}
];
const initial=()=>({version:1,round:0,phase:'recipient',ink:[],delivered:[],hint:false});
function load(){try{const x=JSON.parse(localStorage.getItem(KEY)||'null');if(x?.version===1&&Number.isInteger(x.round)&&x.round>=0&&x.round<rounds.length&&['recipient','write','delivered','done'].includes(x.phase)&&Array.isArray(x.ink)&&Array.isArray(x.delivered))return {...initial(),...x};}catch{}return initial();}
function envelope(theme='rose'){
 const palette={rose:['#f6dce9','#b67094','#f0b5cd'],blue:['#dcebf7','#7298b1','#a7cee2'],lilac:['#e8def6','#9276b8','#c9afe8'],sage:['#e1ead5','#82a177','#b5d4a0']}[theme];
 return '<svg class="anya2-envelope" viewBox="0 0 220 145" aria-hidden="true"><rect x="7" y="12" width="206" height="121" rx="13" fill="'+palette[0]+'" stroke="'+palette[1]+'" stroke-width="4"/><path d="M10 19l98 73 102-73M11 126l61-63M210 126l-61-63" fill="none" stroke="'+palette[1]+'" stroke-width="3" stroke-linejoin="round"/><circle cx="110" cy="83" r="13" fill="#eed096" stroke="#b2854e" stroke-width="3"/><path d="M110 72l3.6 7.5 8.3 1.2-6 5.9 1.4 8.2-7.3-3.8-7.3 3.8 1.4-8.2-6-5.9 8.3-1.2z" fill="#fff4d1" stroke="#b2854e" stroke-width="1"/><path d="M24 25h34M24 30h25" stroke="#fff9f6" stroke-width="3" stroke-linecap="round"/></svg>';
}
function mount(container){
 const root=document.createElement('section');root.className='anya2-post';root.setAttribute('aria-label','Новогодняя почта Ани');container.replaceChildren(root);
 let st=load(),feedback='',ok=true;
 const store=()=>{try{localStorage.setItem(KEY,JSON.stringify(st));}catch{}};
 const show=(s,isOk)=>{feedback=s;ok=isOk;};
 const hint=(py,ru)=>'<details class="anya2-hint" '+(st.hint?'open':'')+'><summary>Подсказка: пиньинь и перевод</summary><p>'+py+'</p><p>'+ru+'</p></details>';
 function recipientView(){
  const r=rounds[st.round];
  return '<section class="anya2-scene-card"><figure>'+art('02','Котик пишет новогодние открытки')+'</figure><div><span class="anya2-tag">Письмо № '+(st.round+1)+'</span><h2>Кому эта открытка?</h2><p>Прочитай запись котика и найди адресата.</p></div></section>'+
   '<div class="anya2-address"><div class="anya2-letter">'+envelope(recipients.find(x=>x.id===r.id).theme)+'</div><div><strong lang="zh-Hans">'+r.prompt+'</strong>'+hint(r.py,r.ru)+'</div></div>'+
   '<div class="anya2-people">'+recipients.map(c=>'<button type="button" class="anya2-person" data-person="'+c.id+'" '+(st.delivered.includes(c.id)?'disabled':'')+'>'+art(c.art,c.ru)+'<span>'+c.ru+'</span>'+(st.delivered.includes(c.id)?'<small>Вручено</small>':'<small>Выбрать</small>')+'</button>').join('')+'</div>';
 }
 function writeView(){
  const r=rounds[st.round],c=recipients.find(x=>x.id===r.id);
  const filled=r.tokens.map((t,i)=>'<div class="anya2-slot '+(i<st.ink.length?'filled':'')+'">'+(i<st.ink.length?'<b lang="zh-Hans">'+st.ink[i]+'</b>':'<span>'+(i+1)+'</span>')+'</div>').join('');
  return '<section class="anya2-scene-card"><figure>'+art(c.art,c.ru+' получает открытку')+'</figure><div><span class="anya2-tag">Адресат найден</span><h2>Напиши поздравление</h2><p>'+r.wish+'</p></div></section>'+
   '<div class="anya2-card '+c.theme+'"><div class="anya2-card-cap"><span>Новогодняя открытка</span><span lang="zh-Hans">'+c.zh+'</span></div><div class="anya2-slots">'+filled+'</div><div class="anya2-card-foot">Выбери слова в правильном порядке.</div></div>'+
   '<div class="anya2-wordbank">'+r.bank.map((w,i)=>'<button type="button" class="anya2-word" data-word="'+i+'" lang="zh-Hans" '+(st.ink.includes(w)?'disabled':'')+'>'+w+'</button>').join('')+'</div>'+
   '<div class="anya2-writing-hint">'+hint(r.wishPy,r.wishRu)+'</div>';
 }
 function deliveredView(){
  const r=rounds[st.round],c=recipients.find(x=>x.id===r.id);
  return '<article class="anya2-delivered">'+art(c.art,c.ru+' получила открытку')+'<div><span class="anya2-tag">Открытка вручена!</span><h2 lang="zh-Hans">'+r.full+'</h2><p>'+r.wishPy+'</p><p>'+r.wishRu+'</p><button type="button" class="anya2-primary" data-next="1">'+(st.round===rounds.length-1?'Все поздравления готовы':'Следующая открытка')+'</button></div></article>';
 }
 function doneView(){
  return '<article class="anya2-final">'+art('09','Все друзья и родные вместе встречают Новый год')+'<div><span class="anya2-tag">Новогодняя почта открыла все письма</span><h2>Все открытки вручены!</h2><p>Ты сама составила четыре пожелания для родных и друзей. Теперь можно написать собственную открытку.</p></div><div class="anya2-album">'+rounds.map(r=>{const c=recipients.find(x=>x.id===r.id);return '<article class="anya2-mini '+c.theme+'">'+art(c.art,c.ru)+'<b>'+c.ru+'</b><strong lang="zh-Hans">'+r.full+'</strong><p>'+r.wishRu+'</p></article>';}).join('')+'</div><button type="button" class="anya2-primary" data-reset="1">Пройти почту заново</button></article>';
 }
 function render(){
  const progress=st.delivered.length;
  root.innerHTML='<header class="anya2-banner"><div><span class="anya2-tag">Глава 2 · Игра</span><h1>Новогодняя почта</h1></div><button type="button" class="anya2-reset" data-reset="1">Начать заново</button></header>'+
   '<div class="anya2-progress" aria-label="Вручено '+progress+' из 4 открыток">'+recipients.map(c=>'<div class="'+(st.delivered.includes(c.id)?'complete':'')+'">'+envelope(c.theme)+'<span>'+c.ru+'</span></div>').join('')+'</div>'+
   '<div class="anya2-work">'+(st.phase==='recipient'?recipientView():st.phase==='write'?writeView():st.phase==='delivered'?deliveredView():doneView())+'</div>'+
   '<div class="anya2-feedback '+(ok?'good':'retry')+'" aria-live="polite" role="status">'+(feedback||(st.phase==='recipient'?'Сначала выбери получателя открытки.':st.phase==='write'?'Собери пожелание по частям.':st.phase==='delivered'?'Поздравление готово!':'Все поздравления готовы.'))+'</div>';
 }
 root.addEventListener('click',ev=>{
  const b=ev.target.closest('button');if(!b||b.disabled||!root.contains(b))return;
  const d=b.dataset,r=rounds[st.round];
  if('reset'in d){st=initial();feedback='';ok=true;store();render();return;}
  if(st.phase==='recipient'&&'person'in d){
   if(d.person!==r.id){show('Это другой адресат. Посмотри, кто стоит после 给 или 送.',false);render();return;}
   st.phase='write';st.ink=[];show('Верный адресат! Теперь напиши пожелание.',true);store();render();return;
  }
  if(st.phase==='write'&&'word'in d){
   const w=r.bank[Number(d.word)],expected=r.tokens[st.ink.length];
   if(w!==expected){show(st.ink.length===0?'Начни с 祝 или 希望 — какое слово подходит к пожеланию?':'Посмотри на порядок слов: кому, когда, что желаем.',false);render();return;}
   st.ink.push(w);show('Верно! Продолжи поздравление.',true);
   if(st.ink.length===r.tokens.length){st.phase='delivered';if(!st.delivered.includes(r.id))st.delivered.push(r.id);show('Поздравление составлено и вручено!',true);}
   store();render();return;
  }
  if(st.phase==='delivered'&&'next'in d){
   if(st.round===rounds.length-1){st.phase='done';show('Все четыре открытки вручены! Отличная работа.',true);store();render();root.dispatchEvent(new CustomEvent('anya-ny2-complete',{bubbles:true,detail:{complete:true}}));return;}
   st.round++;st.phase='recipient';st.ink=[];show('Новое письмо ждёт адресата.',true);store();render();
  }
 });
 root.addEventListener('toggle',ev=>{if(ev.target.matches('.anya2-hint')){st.hint=ev.target.open;store();}},true);
 render();return {destroy:()=>root.remove(),getState:()=>({...st}),reset:()=>{st=initial();feedback='';ok=true;store();render()}};
}
window.AnyaGame2={mount};
})();
