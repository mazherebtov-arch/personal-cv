'use strict';
const $=q=>document.querySelector(q), page=$('#page');
const path=n=>'assets/ny10/'+n+'.webp';
const terms=Object.fromEntries(`过|guò|проводить время, отмечать праздник, переходить
年货|niánhuò|новогодние покупки и угощения
热闹|rènao|оживлённый, шумный и весёлый
商店|shāngdiàn|магазин
圣诞树|shèngdànshù|рождественская ёлка
装饰|zhuāngshì|украшать
装饰品|zhuāngshìpǐn|украшения
烟花|yānhuā|фейерверк
新年|xīnnián|Новый год
春节|Chūnjié|Праздник весны, китайский Новый год
贺卡|hèkǎ|поздравительная открытка
祝|zhù|желать
雅罗斯拉娃|Yǎluósīlāwá|Ярослава
马克西姆|Mǎkèxīmǔ|Максим
老师|lǎoshī|учитель
快乐|kuàilè|радостный, счастливый
你|nǐ|ты, тебе
和|hé|и, вместе с
家人|jiārén|семья, родные
一起|yìqǐ|вместе
开开心心地|kāikāixīnxīn de|радостно, весело
希望|xīwàng|надеяться
你们|nǐmen|вы
在|zài|в, на
的|de|связывает признак с предметом
买到|mǎidào|успешно купить, найти в продаже
喜欢|xǐhuan|нравиться
晚上|wǎnshang|вечером
看|kàn|смотреть
每天|měitiān|каждый день
都|dōu|каждый, все
开心|kāixīn|радоваться
中文|Zhōngwén|китайский язык
越来越|yuè lái yuè|всё более
好|hǎo|хорошо
家|jiā|дом
今天|jīntiān|сегодня
我|wǒ|я
朋友|péngyou|друг
去|qù|идти
买|mǎi|покупать
我们|wǒmen|мы
先|xiān|сначала
马路|mǎlù|дорога
再|zài|затем
往|wǎng|по направлению к
右|yòu|направо
走|zǒu|идти
里|lǐ|внутри
很|hěn|очень
有|yǒu|есть, имеется
很多|hěn duō|много
人|rén|люди
了|le|действие совершилось
苹果|píngguǒ|яблоки
橘子|júzi|мандарины
一些|yìxiē|несколько, немного
回家|huí jiā|вернуться домой
以后|yǐhòu|после
吃饭|chī fàn|есть, ужинать
给|gěi|для, кому
写|xiě|писать
一张|yì zhāng|одна, о плоских предметах
真|zhēn|действительно, так
也|yě|также
生日|shēngrì|день рождения
妇女节|Fùnǚjié|Международный женский день, 8 марта
中秋节|Zhōngqiūjié|Праздник середины осени
端午节|Duānwǔjié|Праздник драконьих лодок
圣诞节|Shèngdànjié|Рождество
儿童节|Értóngjié|День защиты детей
国庆节|Guóqìngjié|Национальный праздник КНР
周末|zhōumò|выходные
明天|míngtiān|завтра
今年|jīnnián|в этом году
怎么|zěnme|как
想|xiǎng|хотеть
来|lái|приходить
妈妈|māma|мама
小朋友们|xiǎopéngyoumen|дети
公园|gōngyuán|парк
吗|ma|вопросительная частица
这家|zhè jiā|этот, о магазине
北京|Běijīng|Пекин
元旦|Yuándàn|Новый год 1 января
小明|Xiǎomíng|Сяомин
她|tā|она
爸爸|bàba|папа
去年|qùnián|в прошлом году
好好|hǎohāo|как следует
吧|ba|давай, предложение`.split('\n').map(l=>{let [w,p,r]=l.split('|');return [w,[p,r]]}));
const core=Object.keys(terms).slice(0,12);
const senses={节:['guò','отмечать праздник'],路:['guò','переходить'],时:['guò','проводить время'],验:['guo','уже доводилось, показатель опыта']};
const cn=s=>'<span class="zh" lang="zh-Hans">'+s.split(' ').map(k=>{
 const [w,sense]=k.split('/');
 if(/^[，。！？、]+$/.test(w))return '&#8288;'+w;
 if(!terms[w])throw Error(w);
 return `<button type="button" class="term" data-term="${w}" data-sense="${sense||''}">${w}</button>`;
}).join('')+'</span>';
const wish=['雅罗斯拉娃 ， 新年 快乐 ！','祝 你 和 家人 一起 开开心心地 过/节 新年 ！','希望 你们 在 热闹 的 商店 买到 喜欢 的 年货 ， 在 家 一起 装饰 圣诞树 ， 晚上 一起 看 烟花 。','祝 你 每天 都 开心 ， 中文 越来越 好 ！'];
const story=[
 ['今天 我 和 朋友 一起 去 商店 买 年货 。','Сегодня мы с другом идём в магазин за новогодними покупками.'],
 ['我们 先 过/路 马路 ， 再 往 右 走 。','Сначала мы переходим дорогу, потом идём направо.'],
 ['商店 里 很 热闹 ， 有 很多 人 。','В магазине оживлённо, здесь много людей.'],
 ['我 买 了 苹果 、 橘子 和 一些 装饰品 。','Я купила яблоки, мандарины и несколько украшений.'],
 ['回家 以后 ， 我 和 家人 一起 装饰 圣诞树 。','Вернувшись домой, мы всей семьёй украшаем ёлку.'],
 ['晚上 我们 先 吃饭 ， 再 一起 看 烟花 。 一起 过/节 新年 真 开心 ！','Вечером мы сначала ужинаем, потом вместе смотрим салют. Как весело встречать Новый год вместе!']
];
const samples=['我们 一起 过/节 新年 吧 ！',story[0][0],story[2][0],'商店 里 有 很多 人 。',story[4][0],'我 和 妈妈 一起 装饰 圣诞树 。',story[3][0],'晚上 我们 一起 看 烟花 。','新年 快乐 ！','今年 我 在 家 过/节 春节 。','我 给 朋友 写 贺卡 。','祝 你 每天 都 开心 ！'];
const holidays=[
 ['生日','明天 我 和 朋友 一起 过/节 生日 。','Завтра я отмечаю день рождения с друзьями.'],
 ['春节','我 和 家人 一起 过/节 春节 。','Я отмечаю Праздник весны с семьёй.'],
 ['中秋节','今年 我们 在 家 过/节 中秋节 。','В этом году мы отмечаем Праздник середины осени дома.'],
 ['端午节','你们 怎么 过/节 端午节 ？','Как вы отмечаете Праздник драконьих лодок?'],
 ['圣诞节','她 想 在 家 过/节 圣诞节 。','Она хочет отпраздновать Рождество дома.'],
 ['妇女节','我 和 妈妈 一起 过/节 妇女节 。','Мы с мамой вместе отмечаем 8 Марта.'],
 ['儿童节','小朋友们 在 公园 过/节 儿童节 。','Дети отмечают День защиты детей в парке.'],
 ['国庆节','去年 我们 在 北京 过/节 国庆节 。','В прошлом году мы отмечали Национальный праздник КНР в Пекине.'],
 ['新年','我们 一起 过/节 新年 吧 ！','Давай встретим Новый год вместе!']
];
const builds=[
 ['Мы с другом идём за новогодними покупками.','我和朋友 去 买 年货','我 和 朋友 去 买 年货 。'],
 ['Сначала перейди дорогу, потом иди направо.','先 过 马路 再 往右走','先 过/路 马路 ， 再 往 右 走 。'],
 ['В этом магазине очень оживлённо.','这家 商店 里 很 热闹','这家 商店 里 很 热闹 。'],
 ['Я купила несколько украшений.','我 买了 一些 装饰品','我 买 了 一些 装饰品 。'],
 ['Мы с мамой вместе украшаем ёлку.','我和妈妈 一起 装饰 圣诞树',samples[5]],
 ['Я пишу подруге новогоднюю открытку.','我 给朋友 写 新年 贺卡','我 给 朋友 写 新年 贺卡 。'],
 ['Желаю тебе каждый день радоваться!','祝 你 每天 都 开心',samples[11]],
 ['Как ты хочешь провести выходные?','你 想 怎么 过 周末','你 想 怎么 过/时 周末 ？'],
 ['Мы всей семьёй отмечаем Праздник весны.','我和家人 一起 过 春节',holidays[1][1]],
 ['Мы сначала ужинаем, потом вместе смотрим салют.','我们 先 吃饭 再 一起 看烟花','我们 先 吃饭 ， 再 一起 看 烟花 。']
];
const quiz=[
 ['我和家人一起过春节。','Что значит 过 в этой фразе?','отмечать','переходить','уже доводилось'],
 ['我去过北京。','На что указывает 过?','уже доводилось','отмечать','переходить'],
 ['我们先过马路。','Что здесь значит 过?','переходить','проводить время','уже доводилось'],
 ['商店里有很多人，真 ____ ！','Вставь подходящее слово.','热闹','烟花','贺卡'],
 ['我们用装饰品 ____ 圣诞树。','Вставь глагол.','装饰','装饰品','祝'],
 ['他们先做什么？','Вспомни дорогу в магазин.','过马路','往右走','买苹果'],
 ['她买了什么？','Выбери покупки героини.','苹果、橘子和装饰品','苹果、椅子和贺卡','衣柜、橘子和书'],
 ['吃饭以后，他们做什么？','Чем закончилась история?','看烟花','去商店','装饰圣诞树']
];

const labels=['Открытка','Слова','Глагол 过','Праздники','Комикс','Собери','Проверь себя','Подруге'];
const nav=$('nav');
const key='yaroslava-ny10-1';
let state={draft:'',pos:[0,0,0,0,0,0,0,0],done:{},chosen:[]};
try{Object.assign(state,JSON.parse(localStorage.getItem(key))||{})}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch{}}
let tab=0,order=[],picked=[],right=false;
const btn=(a,t,cl='',attrs='')=>`<button type="button" class="${cl}" data-a="${a}" ${attrs}>${t}</button>`;
const img=(n,alt,cl='')=>`<img class="${cl}" src="${path(n)}" alt="${alt}">`;
const cols=(a,b)=>`<div class="cols"><div>${a}</div><div>${b}</div></div>`;
const hint=(t,body)=>`<details><summary>${t}</summary>${body}</details>`;
const shuffle=a=>{const out=a.slice();for(let i=out.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[out[i],out[j]]=[out[j],out[i]]}return out};
const next=(label=labels[tab+1])=>btn('next',label+' →','primary');
const stage=(head,body,foot='')=>`<h2>${head}</h2>${body}<div class="foot">${foot}</div>`;
const total=[1,12,1,9,6,10,8,1];
const index=()=>state.pos[tab];
function pager(){
 const i=index(),finished=i===total[tab]-1,practice=[3,5,6].includes(tab);
 return `<div class="pager">${btn('prev','←','prev',`aria-label="Назад" ${i?'':'disabled'}`)}<b>${i+1} / ${total[tab]}</b>${btn('forward',finished?labels[tab+1]+' →':'Дальше →','primary',practice&&!right?'disabled':'')}</div>`
}
function card(own=false){
 const back=own?'<p class="personal" lang="zh-Hans"></p>':wish.map(l=>'<p>'+cn(l)+'</p>').join('')+'<div class="signature">'+cn('马克西姆 老师')+'<br>Твой учитель Максим</div>';
 return `<div class="perspective"><div class="post"><button type="button" class="front" data-a="flip" aria-label="Перевернуть открытку">${img(own?1:0,'')}<span lang="zh-Hans">新年快乐！</span></button><div class="back" inert>${back}</div></div></div>`
}
function greeting(){
 return `<section class="greeting">${card()}<div class="foot">${btn('flip','Перевернуть открытку','primary')}${btn('jump7','Написать подруге','soft')}</div><div class="after" hidden>${next('К словарю')}</div></section>`
}
function words(){
 const i=index(),w=core[i],pic=[4,6,5,5,7,7,6,8,0,'h1',1,1][i];
 return stage('Слова к празднику',cols(img(pic,'','panel'),`<div class="wordface">${[2,3].includes(i)?'<small>Повторение</small>':''}<div>${cn(w)}</div><p>${terms[w][0]}</p>${hint('Показать значение','<b>'+terms[w][1]+'</b>')}<div class="sample">${cn(samples[i])}</div></div>`),pager())+
 '<div class="wordstrip">'+core.map((w,j)=>btn('pick'+j,w,j===i?'marked':'','lang="zh-Hans"')).join('')+'</div>';
}
function grammar(){
 return stage('Что значит 过?',`<div class="grammar">
 <section><h3>Отмечать праздник</h3><p>Поставь глагол 过 перед названием праздника.</p>${cn('我们 一起 过/节 新年 吧 ！')}<p>Давай встретим Новый год вместе!</p>
 <p>1 января в Китае называют ${cn('元旦')}. В нашей истории ${cn('新年')} — Новый год 1 января. ${cn('春节')} — Праздник весны, Новый год по китайскому лунно-солнечному календарю.</p></section>
 <section><h3>Проводить время</h3>${cn('你 想 怎么 过/时 周末 ？')}<p>Как ты хочешь провести выходные?</p>
 <h3>Переходить</h3>${cn('我们 先 过/路 马路 。')}<p>Мы сначала перейдём дорогу.</p></section>
 <section><h3>А если 过 стоит после глагола?</h3>${cn('我 去 过/验 北京 。')}<p>Я бывала в Пекине. После 去 безударное 过 (guo) показывает, что у тебя уже был такой опыт.</p></section></div>`,next('Угадай праздник'))
}
function choices(items){
 order=shuffle(items);
 return '<div class="choices">'+order.map((v,j)=>btn('answer'+j,v,'choice')).join('')+'</div><div class="feedback" role="status"></div>'
}
function holiday(){
 let i=index(),item=holidays[i],other=shuffle(holidays.filter(h=>h!==item)).slice(0,2);
 return stage('Какой праздник на рисунке?',cols(img('h'+i,'Иллюстрация к заданию','panel square'),'<h3>Закончи фразу</h3><p class="zh">我们一起过……</p>'+choices([item,...other].map(h=>h[0]))+hint('Подсказка',order.map(w=>terms[w][0]+' — '+terms[w][1]).join('<br>'))),pager())
}
function comic(){
 const i=index(),[s,r]=story[i];
 return stage('Как мы встретили Новый год',cols(img(i+3,['Выходим из дома','Переходим дорогу','В магазине','Выбираем покупки','Украшаем ёлку','Смотрим салют'][i],'panel'),'<div class="caption">'+cn(s)+'</div>'+hint('Показать перевод',r)),pager())
}
function build(){
 const [ru,s,help]=builds[index()],words=s.split(' ');
 do{order=shuffle(words)}while(order.join(' ')===s);
 picked=[];
 return stage('Собери предложение',`<div class="exercise"><h3>${ru}</h3><div id="line" class="bank"></div><div id="pool" class="bank"></div><div class="feedback" role="status"></div><div class="foot">${btn('clear','Сначала','soft')}${btn('check','Проверить','primary')}</div>${hint('Подсказка','Начни со слова '+cn(help.split(' ')[0]))}</div>`,pager())
}
function repaint(){
 $('#line').innerHTML=picked.map((k,j)=>btn('remove'+j,order[k],'tile','lang="zh-Hans"')).join('')||'<span>Выбирай слова по порядку</span>';
 $('#pool').innerHTML=order.map((w,j)=>picked.includes(j)?'':btn('add'+j,w,'tile','lang="zh-Hans"')).join('');
}
function test(){
 const [q,ru,...answers]=quiz[index()];
 return stage('Проверь себя',`<div class="exercise"><h3>${ru}</h3><p class="zh">${q}</p>${choices(answers)}</div>`,pager())
}
function writeCard(){
 return stage('Поздравь подругу',cols(card(true),`<label for="draft">Напиши поздравление по-китайски. Используй 3–5 новых слов.</label><textarea id="draft" lang="zh-Hans" rows="4" maxlength="160"></textarea><div id="used" role="status"></div>${hint('Слова для открытки',core.map(w=>cn(w)).join('　'))}${hint('Посмотреть пример',cn('小明 ， 新年 快乐 ！ 祝 你 每天 都 开心 ！'))}<div class="foot">${btn('flip','Посмотреть открытку','primary')}${btn('print','Распечатать','soft','hidden')}</div>`),btn('jump0','К первой открытке','soft'))
}
function updateDraft(){
 state.draft=$('#draft').value;
 const words=core.filter(w=>state.draft.replaceAll('装饰品',w==='装饰'?'': '装饰品').includes(w));
 $('#used').textContent=words.length?'В открытке '+words.join('、'):'Например, 祝、新年、烟花';
 $('.personal').textContent=state.draft;
 $('[data-a="flip"].primary').disabled=!state.draft.trim();
 $('.front').disabled=!state.draft.trim();
 save()
}
function flip(){
 const on=$('.post').classList.toggle('turned');
 $('.front').inert=on;$('.back').inert=!on;
 const control=$('[data-a="flip"].primary');
 control.textContent=on?'На лицевую сторону':tab===7?'Посмотреть открытку':'Перевернуть открытку';
 if(tab===7)$('[data-a="print"]').hidden=!on;
 else $('.after').hidden=false;
 control.focus({preventScroll:true});
 if(on&&tab===7&&innerWidth<=820)$('.post').scrollIntoView({block:'start'})
}
function show(to,top=true){
 tab=to;right=false;
 nav.innerHTML=labels.map((v,j)=>btn('jump'+j,v,j===tab?'active':'',j===tab?'aria-current="page"':'')).join('');
 $('#count').textContent=(tab+1)+' / 8';
 page.innerHTML=[greeting,words,grammar,holiday,comic,build,test,writeCard][tab]();
 if(tab===5)repaint();
 if(tab===7){$('#draft').value=state.draft;updateDraft()}
 if(top)window.scrollTo(0,0);
 nav.scrollLeft=$('nav .active').offsetLeft-nav.clientWidth/2+$('nav .active').offsetWidth/2;
 save()
}
function feedback(ok,extra=''){
 const f=$('.feedback');f.classList.toggle('ok',ok);
 f.innerHTML=ok?'Верно! '+extra:'Попробуй ещё раз.';
 if(ok){right=true;$('[data-a=forward]').disabled=false;document.querySelectorAll('.choice,.tile,[data-a=check],[data-a=clear]').forEach(b=>b.disabled=true)}
}
document.addEventListener('click',e=>{
 const term=e.target.closest('[data-term]');
 if(term){
  const {term:w,sense}=term.dataset,[p,r]=senses[sense]||terms[w];
  $('#term').textContent=w;$('#pin').textContent=p;$('#meaning').textContent=r;$('dialog').showModal();return
 }
 const b=e.target.closest('[data-a]');if(!b)return;
 const [,a,k]=b.dataset.a.match(/^([a-z]+)(\d*)$/),j=Number(k);
 if(a==='jump')return show(j);
 if(a==='flip')return flip();
 if(a==='print')return window.print();
 if(a==='next')return show(tab+1);
 if(a==='pick'){state.pos[tab]=j;return show(tab,false)}
 if(a==='prev'||a==='forward'){
  if(a==='forward'&&index()===total[tab]-1){state.pos[tab]=0;return show(tab+1)}
  state.pos[tab]+=a==='prev'?-1:1;return show(tab)
 }
 if(a==='answer'){
  const ok=order[j]===(tab===3?holidays[index()][0]:quiz[index()][2]);
  b.classList.add(ok?'correct':'wrong');
  const h=holidays[index()];
  feedback(ok,tab===3&&ok?'<br>'+cn(h[1])+'<br>'+h[2]:'');return
 }
 if(a==='check'){
  const row=builds[index()];
  return feedback(picked.map(k=>order[k]).join(' ')===row[1],cn(row[2]))
 }
 if(a==='add')picked.push(j);
 if(a==='remove')picked.splice(j,1);
 if(a==='clear')picked=[];
 $('.feedback').textContent='';repaint()
});
document.addEventListener('input',e=>{if(e.target.id==='draft')updateDraft()});
show(0);
