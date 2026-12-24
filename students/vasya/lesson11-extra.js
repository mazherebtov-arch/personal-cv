(()=>{
'use strict';
const base='assets/l11/';
const scene=n=>base+'scene-'+n+'.webp';
const portrait=id=>base+'person-'+id+'.webp';
const item=id=>base+'gift-'+id+'.webp';
const words=[
 ['过新年','guò xīnnián','отмечать Новый год',scene(1)],
 ['圣诞树','shèngdànshù','новогодняя ёлка',base+'tree.webp'],
 ['礼物','lǐwù','подарок',base+'gift-box.webp'],
 ['给','gěi','давать, дарить; кому',scene(3)],
 ['汽车','qìchē','машина',item('car')],
 ['玩具','wánjù','игрушка',item('toy')],
 ['手表','shǒubiǎo','наручные часы',item('watch')],
 ['手机','shǒujī','телефон',item('phone')]
].map(([han,py,ru,img])=>({han,py,ru,img}));
const story=[
 {img:scene(1),han:'今天是一月一号。我们家今天过新年。圣诞树很大。',py:'Jīntiān shì yī yuè yī hào. Wǒmen jiā jīntiān guò xīnnián. Shèngdànshù hěn dà.',ru:'Сегодня первое января. Сегодня наша семья отмечает Новый год. Ёлка очень большая.'},
 {img:scene(2),han:'我给爸爸一辆汽车。',py:'Wǒ gěi bàba yí liàng qìchē.',ru:'Я дарю папе машину.'},
 {img:scene(3),han:'我给妈妈一块手表。',py:'Wǒ gěi māma yí kuài shǒubiǎo.',ru:'Я дарю маме наручные часы.'},
 {img:scene(4),han:'我给哥哥一部手机。',py:'Wǒ gěi gēge yí bù shǒujī.',ru:'Я дарю старшему брату телефон.'},
 {img:scene(5),han:'我给妹妹一个玩具。',py:'Wǒ gěi mèimei yí ge wánjù.',ru:'Я дарю младшей сестре игрушку.'},
 {img:scene(7),han:'妈妈给我一个礼物。',py:'Māma gěi wǒ yí ge lǐwù.',ru:'Мама дарит мне подарок.'},
 {img:scene(8),han:'哥哥给妹妹一个玩具。',py:'Gēge gěi mèimei yí ge wánjù.',ru:'Старший брат дарит младшей сестре игрушку.'},
 {img:scene(6),han:'我们都很高兴！',py:'Wǒmen dōu hěn gāoxìng!',ru:'Мы все очень рады!'}
];
const family=[
 {id:'dad',han:'爸爸',py:'bàba',ru:'папа',img:portrait('dad')},
 {id:'mom',han:'妈妈',py:'māma',ru:'мама',img:portrait('mom')},
 {id:'bro',han:'哥哥',py:'gēge',ru:'старший брат',img:portrait('bro')},
 {id:'sis',han:'妹妹',py:'mèimei',ru:'младшая сестра',img:portrait('sis')}
];
const gifts=[
 {id:'car',han:'汽车',py:'qìchē',ru:'машина',img:item('car')},
 {id:'watch',han:'手表',py:'shǒubiǎo',ru:'часы',img:item('watch')},
 {id:'phone',han:'手机',py:'shǒujī',ru:'телефон',img:item('phone')},
 {id:'toy',han:'玩具',py:'wánjù',ru:'игрушка',img:item('toy')}
];
const rounds=[
 {person:'dad',gift:'car',text:'我给爸爸一辆汽车。',py:'Wǒ gěi bàba yí liàng qìchē.',ru:'Я дарю папе машину.',img:scene(2)},
 {person:'mom',gift:'watch',text:'我给妈妈一块手表。',py:'Wǒ gěi māma yí kuài shǒubiǎo.',ru:'Я дарю маме наручные часы.',img:scene(3)},
 {person:'bro',gift:'phone',text:'我给哥哥一部手机。',py:'Wǒ gěi gēge yí bù shǒujī.',ru:'Я дарю старшему брату телефон.',img:scene(4)},
 {person:'sis',gift:'toy',text:'我给妹妹一个玩具。',py:'Wǒ gěi mèimei yí ge wánjù.',ru:'Я дарю младшей сестре игрушку.',img:scene(5)}
];
function shuffle(list){let a=list.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function el(container,cls){let root=document.createElement('section');root.className='ny11 '+cls;container.replaceChildren(root);return root}
function escape(s){return String(s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]))}
function btn(t,d,extra=''){return '<button type="button" class="extra-action ny-button '+extra+'" data-ny="'+d+'">'+t+'</button>'}
function dots(n,total){return '<div class="ny-progress" aria-label="Подарков вручено: '+n+' из '+total+'">'+Array.from({length:total},(_,i)=>'<span class="'+(i<n?'ny-done':'')+'">'+(i+1)+'</span>').join('')+'</div>'}
function card(v,type,selected){return '<button type="button" class="extra-option ny-pick'+(selected===v.id?' ny-picked':'')+'" data-ny="'+type+'" data-id="'+v.id+'" aria-pressed="'+(selected===v.id)+'"><img draggable="false" alt="'+escape(v.ru)+'" src="'+v.img+'"><strong lang="zh-Hans">'+v.han+'</strong><span>'+v.py+'</span></button>'}
function mountDelivery(container,ctx){
 const root=el(container,'ny-delivery'),queue=shuffle(rounds),people=shuffle(family),items=shuffle(gifts);let n=0,p='',g='',hint=false,feedback='',won=false,complete=false;
 function render(){
  if(complete){root.innerHTML='<div class="ny-ending"><img src="'+scene(6)+'" alt="Вся семья радуется подаркам"><div><h3 lang="zh-Hans">新年快乐！</h3><p>Все четыре подарка вручены. Семья рада!</p><div class="ny-buttons">'+btn('Сыграть ещё раз','restart','ny-primary')+btn('К уроку','exit')+'</div></div></div>';return}
  const r=queue[n];
  if(won){root.innerHTML=dots(n+1,queue.length)+'<div class="ny-reveal"><img alt="'+escape(r.ru)+'" src="'+r.img+'"><div><span class="ny-label">Подарок вручен!</span><h3 lang="zh-Hans">'+r.text+'</h3><p>'+r.py+'</p><p>'+r.ru+'</p>'+btn(n===queue.length-1?'Порадоваться вместе':'Следующий подарок','next','ny-primary')+'</div></div>';return}
  root.innerHTML='<div class="ny-head"><div><span class="ny-label">Миссия '+(n+1)+' из 4</span><h3>Кому и что вручить?</h3></div>'+dots(n,4)+'</div><div class="ny-clue"><div><strong lang="zh-Hans">'+r.text+'</strong><p>'+r.py+'</p>'+(hint?'<p class="ny-hint">'+r.ru+'</p>':'')+'</div>'+btn(hint?'Скрыть перевод':'Подсказка','hint','ny-hint-button')+'</div><div class="ny-row-title"><h4>Кому?</h4><small>Выбери члена семьи</small></div><div class="ny-picks">'+people.map(x=>card(x,'person',p)).join('')+'</div><div class="ny-row-title"><h4>Что?</h4><small>Выбери подарок</small></div><div class="ny-picks">'+items.map(x=>card(x,'gift',g)).join('')+'</div><div class="ny-controls"><p class="ny-feedback" role="status">'+feedback+'</p><button type="button" class="extra-action ny-button ny-primary" data-ny="check" '+(!p||!g?'disabled':'')+'>Вручить подарок</button></div>';
 }
 root.addEventListener('click',e=>{const b=e.target.closest('button[data-ny]');if(!b)return;const act=b.dataset.ny;if(act==='person'){p=b.dataset.id;feedback=''}else if(act==='gift'){g=b.dataset.id;feedback=''}else if(act==='hint'){hint=!hint}else if(act==='check'){const r=queue[n];if(p===r.person&&g===r.gift){won=true;feedback=''}else{feedback='Почти! '+(p!==r.person?'Посмотри, кому передаёт подарок кот. ':'')+(g!==r.gift?'Внимательно прочитай название подарка.':'')}}else if(act==='next'){if(n===queue.length-1){complete=true;ctx.finish()}else{n++;p='';g='';hint=false;feedback='';won=false}}else if(act==='exit'){ctx.exit();return}else if(act==='restart'){mountDelivery(container,ctx);return}render()});render();
}
function mountAlbum(container,ctx){
 const root=el(container,'ny-album'),slots=shuffle(rounds),bank=shuffle(rounds);let placed=Array(4).fill(null),selected=null,marks=null,hint=false,done=false,feedback='';
 function render(){
 if(done){root.innerHTML='<div class="ny-ending"><img src="'+scene(6)+'" alt="Семейный альбом готов"><div><h3>Альбом готов!</h3><p lang="zh-Hans">我们都很高兴！</p><p>Все фотографии нашли свои подписи.</p><div class="ny-buttons">'+btn('Собрать заново','restart','ny-primary')+btn('К уроку','exit')+'</div></div></div>';return}
 const taken=new Set(placed.filter(Boolean));root.innerHTML='<div class="ny-head"><div><span class="ny-label">Семейный альбом</span><h3>Найди фотографию для каждой подписи</h3></div>'+btn(hint?'Скрыть перевод':'Подсказка','hint','ny-hint-button')+'</div><p class="ny-intro">Нажми на фотографию, затем на пустое место рядом с подходящей китайской подписью. Если ошибся, сможешь переставить.</p><div class="ny-album-grid">'+slots.map((r,i)=>'<div class="ny-slot '+(marks?(marks[i]?'ny-right':'ny-retry'):'')+'"><div class="ny-caption"><strong lang="zh-Hans">'+r.text+'</strong><span>'+r.py+'</span>'+(hint?'<small>'+r.ru+'</small>':'')+'</div><button type="button" data-ny="slot" data-id="'+i+'" class="ny-slot-target'+(selected?' ny-ready':'')+'" aria-label="Место фотографии '+(i+1)+'">'+(placed[i]?'<img src="'+placed[i]+'" alt="Выбранная фотография">':'<span>Место для фото</span>')+'</button></div>').join('')+'</div><div class="ny-row-title"><h4>Фотографии</h4><small>'+(selected?'Выбери место в альбоме':'Выбери фотографию')+'</small></div><div class="ny-bank">'+bank.map((r,i)=>'<button type="button" class="extra-option ny-photo'+(selected===r.img?' ny-picked':'')+(taken.has(r.img)?' ny-used':'')+'" data-ny="photo" data-id="'+i+'" aria-pressed="'+(selected===r.img)+'"><img src="'+r.img+'" alt="'+escape(r.ru)+'" draggable="false"></button>').join('')+'</div><div class="ny-controls"><p class="ny-feedback" role="status">'+feedback+'</p><button type="button" class="extra-action ny-button ny-primary" data-ny="check" '+(placed.some(x=>x===null)?'disabled':'')+'>Проверить альбом</button></div>'
 }
 root.addEventListener('click',e=>{const b=e.target.closest('button[data-ny]');if(!b)return;let act=b.dataset.ny;if(act==='photo'){selected=bank[Number(b.dataset.id)].img;marks=null;feedback=''}else if(act==='slot'){const i=Number(b.dataset.id);if(selected){const old=placed.indexOf(selected);if(old!==-1)placed[old]=placed[i];placed[i]=selected;selected=null;feedback='';marks=null}else if(placed[i]){selected=placed[i];placed[i]=null;marks=null}}else if(act==='hint'){hint=!hint}else if(act==='check'){marks=slots.map((r,i)=>r.img===placed[i]);if(marks.every(Boolean)){done=true;ctx.finish()}else{feedback='Некоторые фотографии перепутаны. Перечитай подписи и попробуй снова.'}}else if(act==='restart'){mountAlbum(container,ctx);return}else if(act==='exit'){ctx.exit();return}render()});render();
}
(window.VASYA_EXTRA ||= []).push({
id:'newyear11',number:11,title:'Семейный Новый год',subtitle:'Кот дарит подарки близким',cover:base+'cover.webp',
words,
rules:[
 {title:'Отмечаем праздник: 过 + праздник',example:'我们家今天过新年。',py:'Wǒmen jiā jīntiān guò xīnnián.',ru:'Наша семья сегодня отмечает Новый год.',note:'过 guò — отмечать: 过新年 — отмечать Новый год, 过生日 — отмечать день рождения. Дату ставим перед действием.'},
 {title:'Кто даёт кому и что?',example:'我给妈妈一块手表。',py:'Wǒ gěi māma yí kuài shǒubiǎo.',ru:'Я дарю маме наручные часы.',note:'КТО + 给 + КОМУ + ЧТО. Счётные слова учим готовыми сочетаниями: 一辆汽车 — одна машина; 一块手表 — одни наручные часы; 一部手机 — один телефон; 一个玩具 — одна игрушка.'},
 {title:'Вспоминаем семью',example:'我给妹妹一个玩具。',py:'Wǒ gěi mèimei yí ge wánjù.',ru:'Я дарю младшей сестре игрушку.',note:'爸爸 — папа, 妈妈 — мама, 妹妹 — младшая сестра. В новой истории также 哥哥 gēge — старший брат.'},
 {title:'Вспоминаем 很',example:'圣诞树很大。我很高兴。',py:'Shèngdànshù hěn dà. Wǒ hěn gāoxìng.',ru:'Ёлка большая. Я рад.',note:'Предмет или человек + 很 + прилагательное. 是 здесь не ставим.'}
],
story,
practices:[
 {rule:0,title:'Какой праздник отмечаем?',items:[
  {prompt:'Я отмечаю Новый год: 我___新年。',choices:['过','给','是'],answer:0},
  {prompt:'Мама отмечает день рождения: 妈妈过___。',choices:['新年','生日','礼物'],answer:1},
  {prompt:'Сегодня мы отмечаем Новый год.',choices:['我们今天过生日。','我们今天给新年。','我们今天过新年。'],answer:2},
  {prompt:'爸爸过生日。',choices:['Папа отмечает день рождения.','Папа дарит подарок.','Папа отмечает Новый год.'],answer:0}
 ]},
 {rule:1,title:'Кто даёт кому и что?',items:[
  {prompt:'Я дарю маме подарок: 我___妈妈一个礼物。',choices:['在','给','过'],answer:1},
  {prompt:'Папа дарит мне телефон: 爸爸给___一部手机。',choices:['我','妈妈','妹妹'],answer:0},
  {prompt:'Я дарю младшей сестре игрушку.',choices:['妹妹给我一个玩具。','我给妹妹一个玩具。','我给妹妹一部手机。'],answer:1},
  {prompt:'妈妈给爸爸一块手表。',choices:['Папа дарит маме часы.','Мама дарит папе телефон.','Мама дарит папе часы.'],answer:2}
 ]},
 {rule:2,title:'Кот и его семья',items:[
  {prompt:'Старший брат кота.',choices:['妈妈','哥哥','妹妹'],answer:1},
  {prompt:'Младшая сестра кота.',choices:['妹妹','哥哥','爸爸'],answer:0},
  {prompt:'Кому кот дарит часы: 我给妈妈一块手表。',choices:['Папе','Сестре','Маме'],answer:2},
  {prompt:'Кто дарит игрушку: 爸爸给妹妹一个玩具。',choices:['Папа','Сестра','Мама'],answer:0}
 ]},
 {rule:3,title:'Какая ёлка? Как чувствует себя семья?',items:[
  {prompt:'Ёлка большая: 圣诞树___大。',choices:['很','是','给'],answer:0},
  {prompt:'Мама рада: 妈妈___。',choices:['很高兴','是高兴','很礼物'],answer:0},
  {prompt:'Кот грустит.',choices:['我很高兴。','我很难过。','我是难过。'],answer:1},
  {prompt:'爸爸很累。',choices:['Папа рад.','Папа голоден.','Папа устал.'],answer:2}
 ]}
],
builds:[
 {rule:0,ru:'Первого января мы отмечаем Новый год.',tokens:['我们','一月一号','过新年']},
 {rule:0,ru:'Сегодня наша семья отмечает Новый год.',tokens:['我们家','今天','过新年']},
 {rule:0,ru:'Папа отмечает день рождения.',tokens:['爸爸','过','生日']},
 {rule:1,ru:'Я дарю маме наручные часы.',tokens:['我','给','妈妈','一块','手表']},
 {rule:1,ru:'Папа дарит мне телефон.',tokens:['爸爸','给','我','一部','手机']},
 {rule:2,ru:'Я дарю старшему брату игрушку.',tokens:['我','给','哥哥','一个','玩具']},
 {rule:2,ru:'Старший брат дарит младшей сестре игрушку.',tokens:['哥哥','给','妹妹','一个','玩具']},
 {rule:3,ru:'Ёлка очень большая.',tokens:['圣诞树','很','大']},
 {rule:3,ru:'Мама очень рада.',tokens:['妈妈','很','高兴']}
],
games:[
 {id:'gift-delivery',title:'Доставка подарков',description:'Прочитай записку и вручи нужный подарок нужному члену семьи.',cover:scene(3),mount:mountDelivery},
 {id:'family-album',title:'Семейный альбом',description:'Собери четыре фотографии, сопоставив их с китайскими подписями.',cover:scene(6),mount:mountAlbum}
],
homework:'homework/lesson-11.pdf'
});
})();
