(()=>{
"use strict";
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const data={A:()=>window.KIRILL4A,B:()=>window.KIRILL4B};
const stateKey='kirill-holiday-4-v1';
let saved={};try{saved=JSON.parse(localStorage.getItem(stateKey)||'{}')}catch{}
const partState=p=>saved[p]??=( {words:{},quiz:0,scene:0,rule:{},build:0,placed:[],built:{},game:0,won:{},mode:'story',board:Array(9).fill(''),turn:'X',cell:null,tt:0} );
function persist(){try{localStorage.setItem(stateKey,JSON.stringify(saved))}catch{}}
let context={p:'A',kind:'Words',type:'k4WordsA'},flash={},wrongRule={};
const basicHints=[
['我','wǒ','я'],['你','nǐ','ты'],['他','tā','он'],['她','tā','она'],['我们','wǒmen','мы'],['他们','tāmen','они'],['妈妈','māma','мама'],['爸爸','bàba','папа'],['哥哥','gēge','старший брат'],['妹妹','mèimei','младшая сестра'],['弟弟','dìdi','младший брат'],['姐姐','jiějie','старшая сестра'],['家','jiā','дом, семья'],['家人','jiārén','родные'],['朋友','péngyou','друг'],['猫','māo','кот'],['狗','gǒu','собака'],['鸟','niǎo','птица'],['兔子','tùzi','кролик'],['有','yǒu','есть'],['没有','méiyǒu','нет'],['只','zhī','счётное слово для животных'],['个','gè','счётное слово для предметов'],['口','kǒu','счётное слово для членов семьи'],['人','rén','человек'],['一','yī','один'],['二','èr','два'],['两','liǎng','два перед счётным словом'],['三','sān','три'],['四','sì','четыре'],['五','wǔ','пять'],['几','jǐ','сколько'],['和','hé','и'],['这','zhè','это'],['叫','jiào','называться'],['是','shì','быть'],['今天','jīntiān','сегодня'],['也','yě','тоже'],['都','dōu','все'],['一起','yìqǐ','вместе'],['书','shū','книга'],['谢谢','xièxie','спасибо'],['吗','ma','вопросительная частица'],['什么','shénme','что'],['新年','xīnnián','Новый год'],['过新年','guò xīnnián','отмечать Новый год'],['圣诞树','shèngdànshù','новогодняя ёлка'],['礼物','lǐwù','подарок'],['给','gěi','давать'],['玩具','wánjù','игрушка'],['球','qiú','мяч'],['新年快乐','xīnnián kuàilè','С Новым годом!']
];
function dict(){const m=new Map();for(let x of [...basicHints,...(data.A()?.hints||[]),...(data.B()?.hints||[]),...(data.A()?.words||[]),...(data.B()?.words||[])])if(Array.isArray(x)&&x.length>=3)m.set(x[0],x);return m}
function linked(s){s=String(s??'');const m=dict(),keys=[...m.keys()].filter(Boolean).sort((a,b)=>b.length-a.length);let out='';for(let i=0;i<s.length;){let w=keys.find(k=>s.startsWith(k,i));if(w){out+='<button type="button" class="k4-word" data-k4word="'+E(w)+'">'+E(w)+'</button>';i+=w.length}else{out+=E(s[i++])}}return out}
const cn=s=>'<span class="cn">'+E(s)+'</span>';
function line(l){return '<div class="k4-line"><div class="cn" lang="zh-Hans">'+linked(l.zh)+'</div><span class="py">'+E(l.py)+'</span><span class="ru">'+E(l.ru)+'</span></div>'}
const b=(act,label,cls='primary',more='')=>'<button type="button" class="'+cls+'" data-k4-action="'+act+'" '+more+'>'+label+'</button>';
const heading=(title,tag='')=>'<div class="k4-head"><h2>'+E(title)+'</h2>'+(tag?'<span class="k4-progress">'+E(tag)+'</span>':'')+'</div>';
function goBtn(kind,p,label,cls=''){let i=pageIndex('k4'+kind+p);return '<button type="button" class="'+cls+'" data-go="'+i+'">'+E(label)+'</button>'}
function partSwitch(p,kind){return '<div class="k4-part-switch">'+[['A','1','Новый год у Лео','Ёлка, подарки и питомцы'],['B','2','Подарки для семьи','Кто кому что дарит?']].map(([id,n,t,sub])=>'<button type="button" data-go="'+pageIndex('k4'+kind+id)+'" aria-pressed="'+(p===id)+'"><span>'+n+'</span><span><b>'+t+'</b><small>'+sub+'</small></span></button>').join('')+'</div>'}
function panel(s){return '<div class="k4-panel">'+s+'</div>'}
function cardWords(d){return '<div class="k4-word-grid">'+d.words.map(([w,p,r])=>'<button class="k4-word-card" data-k4word="'+E(w)+'"><span class="cn" lang="zh-Hans">'+E(w)+'</span><span class="py">'+E(p)+'</span><span class="ru">'+E(r)+'</span></button>').join('')+'</div>'}
function choiceButton(o,attrs,cls=''){let hans=/[\u3400-\u9fff]/.test(o);return '<button type="button" '+attrs+' class="'+cls+(hans?' cn':'')+'">'+E(o)+'</button>'}
function words(p,d,s){
 const all=d.words;const quiz=!!s.quizzing;
 if(!quiz)return panel(heading('Новые слова',all.length+' слова')+cardWords(d)+'<div class="k4-controls">'+b('startQuiz','Поиграем со словами')+goBtn('Rules',p,'К правилам')+goBtn('Comic',p,'Читать комикс')+'</div>');
 if(s.quiz>=all.length)return panel(heading('Все слова найдены!')+'<p class="lead">Попробуй теперь читать и составлять фразы.</p><div class="k4-controls">'+b('stopQuiz','К словарю','')+goBtn('Rules',p,'К правилам','primary')+'</div>');
 const w=all[s.quiz];const options=[...all].sort((a,b)=>a[2].localeCompare(b[2]));
 return panel(heading('Найди значение',(s.quiz+1)+' / '+all.length)+'<div class="k4-rule" style="text-align:center"><span class="cn" style="font-size:52px">'+E(w[0])+'</span><span class="py" style="font-size:25px">'+E(w[1])+'</span></div><div class="k4-options">'+options.map(x=>choiceButton(x[2],'data-k4quiz="'+E(x[0])+'"')).join('')+'</div><div class="k4-feedback" id="k4-flash" role="status"></div><div class="k4-controls">'+b('stopQuiz','Назад','')+'</div>');
}
function comic(p,d,s){
 s.scene=Math.max(0,Math.min(s.scene,d.scenes.length-1));const a=d.scenes[s.scene];
 return panel(heading(a.title||'Новогодняя история',(s.scene+1)+' / '+d.scenes.length)+'<div class="k4-comic"><img class="k4-img" src="./'+E(a.image)+'" alt="Рисунок '+(s.scene+1)+'"><div class="k4-comic-copy">'+a.lines.map(line).join('')+'</div></div><div class="k4-controls">'+b('prevScene','← Назад','',s.scene?'':'disabled')+(s.scene===d.scenes.length-1?goBtn('Build',p,'Собрать фразы','primary'):b('nextScene','Дальше →'))+'</div><div class="k4-thumb-row">'+d.scenes.map((x,i)=>'<button data-k4scene="'+i+'" aria-label="Картинка '+(i+1)+'" aria-current="'+(i===s.scene)+'"><img loading="lazy" src="./'+E(x.image)+'" alt=""><span>'+(i+1)+'</span></button>').join('')+'</div>');
}
function rules(p,d,s){
 return panel(heading('Правила и задания')+d.rules.map((r,ri)=>'<article class="k4-rule"><h3>'+E(r.title)+'</h3><p>'+E(r.explain)+'</p>'+r.examples.map(e=>'<div class="k4-example">'+line(e)+'</div>').join('')+'<div style="font-size:17px;margin:12px 0;color:#446950">Вспомни правило: '+E(r.pattern||r.explain)+'</div>'+r.tasks.map((t,ti)=>{
  const id=ri+'-'+ti,done=!!s.rule[id];
  return '<div class="k4-task" data-k4task="'+id+'"><h3>'+E(t.q)+'</h3><div class="k4-options">'+t.options.map((op,i)=>choiceButton(op,'data-k4answer="'+i+'" '+(done?'disabled':''),done&&i===t.answer?'good':'')).join('')+'</div><div class="k4-feedback '+(done?'good':'')+'" role="status">'+(done?'Верно! '+E(t.explain):'')+'</div></div>';
 }).join('')+'</article>').join('')+'<div class="k4-controls">'+b('resetRules','Повторить','')+goBtn('Comic',p,'К комиксу','primary')+'</div>');
}
function build(p,d,s){
 if(s.build>=d.build.length)return panel(heading('Отлично! Все фразы собраны.')+'<div class="k4-controls">'+b('resetBuild','Заново','')+goBtn('Game',p,'К играм','primary')+'</div>');
 let x=d.build[s.build],bank=x.tokens.map((_,i)=>i);
 if(bank.length>1){let shift=(s.build%(bank.length-1))+1;bank=bank.slice(shift).concat(bank.slice(0,shift))}
 let solved=!!s.built[s.build]&&s.placed.map(i=>x.tokens[i]).join('')===x.tokens.join('');
 return panel(heading('Собери фразу',(s.build+1)+' / '+d.build.length)+'<p class="lead">'+E(x.ru)+'</p><div class="k4-build-zone">'+(s.placed.length?s.placed.map((i,n)=>'<button class="cn k4-placed" data-k4remove="'+n+'" '+(solved?'disabled':'')+'>'+E(x.tokens[i])+'</button>').join(''):'<span>Нажми на слова в правильном порядке</span>')+'</div><div class="k4-token-bank">'+bank.filter(i=>!s.placed.includes(i)).map(i=>'<button class="cn k4-token" data-k4token="'+i+'">'+E(x.tokens[i])+'</button>').join('')+'</div><div id="k4-flash" class="k4-feedback '+(solved?'good':'')+'" role="status">'+(solved?E(x.zh)+' · '+E(x.py):'')+'</div><div class="k4-controls">'+b('clearBuild','Очистить','',solved?'disabled':'')+(solved?b('nextBuild','Следующая →'):b('checkBuild','Проверить','primary',s.placed.length?'':'disabled'))+'</div>');
}
function trophy(p,i,ok){const colors=['#ffb34e','#f5a6c5','#a6d94d','#c8eaf2','#ffb34e','#f5a6c5'];let fill=ok?colors[i%colors.length]:'#fffdf6';let inner=p==='A'?'<circle cx="16" cy="17" r="10" fill="'+fill+'" stroke="#24382e" stroke-width="1.8"/><path d="M16 7V2M12 5h8" stroke="#24382e" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M10 15l11 6" stroke="#fffdf6" stroke-width="2"/>':'<rect x="5" y="12" width="22" height="15" rx="3" fill="'+fill+'" stroke="#24382e" stroke-width="1.6"/><path d="M16 11v16M4 13h24M16 12c-12 0-10-12-4-7l4 7c10 0 11-12 4-7z" stroke="#24382e" fill="none" stroke-width="1.8"/>';return '<span class="k4-track-item '+(ok?'got':'')+'" aria-label="'+(ok?'Получено':'Ещё не получено')+'"><svg viewBox="0 0 32 32" aria-hidden="true">'+inner+'</svg></span>'}
function gameMenu(p,s){return '<div class="k4-menu"><button data-k4mode="story" aria-pressed="'+(s.mode==='story')+'">'+(p==='A'?'Украшаем ёлку':'Дарим подарки')+'</button><button data-k4mode="ttt" aria-pressed="'+(s.mode==='ttt')+'">Крестики-нолики</button></div>'}
function win(board){return [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]].find(l=>board[l[0]]&&l.every(i=>board[i]===board[l[0]]))}
function game(p,d,s){
 let task=d.game||[],menu=gameMenu(p,s);
 if(s.mode==='ttt'){
   const qs=d.rules.flatMap(r=>r.tasks),q=qs[s.tt%qs.length],winner=win(s.board),done=winner||s.board.every(Boolean),msg=winner?'Победил '+s.board[winner[0]]+'!':done?'Ничья!':'Ход: '+s.turn;
   return menu+panel(heading('Крестики-нолики',msg)+'<p class="lead">Выбирайте любую свободную клетку. Верный ответ ставит ваш знак в выбранную клетку.</p><div class="k4-ttt">'+s.board.map((v,i)=>'<button data-k4cell="'+i+'" aria-label="Клетка '+(i+1)+'" data-selected="'+(s.cell===i)+'" '+(v||done?'disabled':'')+'>'+E(v)+'</button>').join('')+'</div>'+(s.cell!=null&&!done?'<div class="k4-task"><h3>'+E(q.q)+'</h3><div class="k4-options">'+q.options.map((x,i)=>choiceButton(x,'data-k4tt="'+i+'"')).join('')+'</div></div>':'')+'<div class="k4-feedback '+(flash.ttGood?'good':'')+'" role="status">'+E(flash.tt||'')+'</div><div class="k4-controls">'+b('resetTT','Новая партия','')+'</div>');
 }
 let n=task.length,won=Object.keys(s.won).length,track='<div class="k4-track">'+task.map((_,i)=>trophy(p,i,!!s.won[i])).join('')+'</div>';
 if(s.game>=n)return menu+panel(heading(p==='A'?'Ёлка готова!':'Все подарки вручены!',won+' / '+n)+track+'<img class="k4-img" src="./'+E(d.scenes.at(-1).image)+'" alt="Новогоднее завершение"><div class="k4-controls">'+b('resetGame','Сыграть ещё раз','')+goBtn('Home',p,'Домашнее задание','primary')+'</div>');
 let q=task[s.game],done=!!s.won[s.game],img=q.image||d.scenes[s.game%d.scenes.length].image;
 return menu+panel(heading(p==='A'?'Собери украшения':'Мастерская подарков',won+' / '+n)+track+'<div class="k4-mission"><img class="k4-img" src="./'+E(img)+'" alt="Игровая сцена '+(s.game+1)+'"><div><h3>'+E(q.q)+'</h3><div class="k4-options">'+q.options.map((x,i)=>choiceButton(x,'data-k4game="'+i+'" '+(done?'disabled':''),done&&i===q.answer?'good':'')).join('')+'</div><div class="k4-feedback '+(done?'good':'')+'" id="k4-flash" role="status">'+(done?'Верно! '+E(q.explain):'')+'</div>'+(done?'<div class="k4-controls">'+b('nextGame',s.game===n-1?'Завершить!':'Дальше →')+'</div>':'')+'</div></div>');
}
function home(p,d,s){return panel(heading('Домашнее задание')+'<div class="k4-pdf-card"><img src="./'+E(d.scenes[0].image)+'" alt="Новогодняя иллюстрация"><div><p class="lead">Один лист с небольшими заданиями по этой части. Можно открыть на планшете или распечатать.</p><div class="k4-pdf-inline"><a class="k4-pdf-link" href="./assets/holiday4/hw4'+p.toLowerCase()+'.pdf" target="_blank" rel="noopener">Открыть PDF</a><a href="./assets/holiday4/hw4'+p.toLowerCase()+'.pdf" download="Кирилл — урок 4 часть '+(p==='A'?1:2)+'.pdf">Скачать</a></div></div></div>')}
window.kirillHolidayPage=function(type){const kind=type.slice(2,-1),p=type.slice(-1),d=data[p]?.(),s=partState(p);context={p,kind,type};if(!d)return '<div class="panel">Урок загружается…</div>';
 const f={Words:words,Comic:comic,Rules:rules,Build:build,Game:game,Home:home}[kind];
 return '<div class="k4">'+partSwitch(p,kind)+(f?f(p,d,s):'')+'</div>';
};
function redraw(){persist();render()}
function msg(txt,ok=false){let el=document.getElementById('k4-flash');if(el){el.textContent=txt;el.classList.toggle('good',ok)}}
function showWord(w){let row=dict().get(w);if(!row)return;let modal=document.getElementById('k4-modal');if(!modal){modal=document.createElement('dialog');modal.id='k4-modal';modal.className='k4-modal';document.body.appendChild(modal)}modal.innerHTML='<div class="cn" lang="zh-Hans">'+E(row[0])+'</div><div class="py">'+E(row[1])+'</div><p>'+E(row[2])+'</p><button class="primary" data-k4close>Закрыть</button>';modal.showModal()}
document.addEventListener('click',ev=>{
 const el=ev.target.closest('button');if(!el||el.disabled)return;if(el.hasAttribute('data-k4close')){document.getElementById('k4-modal')?.close();return}if(!el.closest('.k4'))return;
 const p=context.p,d=data[p](),s=partState(p),ds=el.dataset;
 if(ds.k4word){showWord(ds.k4word);return}
 if(ds.k4scene!==undefined){s.scene=+ds.k4scene;redraw();return}
 if(ds.k4quiz){const q=d.words[s.quiz];if(ds.k4quiz===q[0]){s.words[s.quiz]=true;el.classList.add('good');msg('Верно! '+q[0]+' — '+q[2],true);el.closest('.k4-options').querySelectorAll('button').forEach(x=>x.disabled=true);persist();let seq=s.quiz,cp=p;setTimeout(()=>{if(context.p===cp&&context.kind==='Words'&&s.quiz===seq&&s.quizzing){s.quiz++;redraw()}},550)}else{el.classList.add('bad');msg('Попробуй ещё раз!')}return}
 if(ds.k4answer!==undefined){let task=el.closest('[data-k4task]'),id=task.dataset.k4task,[ri,ti]=id.split('-').map(Number),q=d.rules[ri].tasks[ti],ok=+ds.k4answer===q.answer,f=task.querySelector('.k4-feedback');el.classList.add(ok?'good':'bad');f.textContent=ok?'Верно! '+q.explain:'Посмотри на правило выше и попробуй снова.';f.classList.toggle('good',ok);if(ok){s.rule[id]=true;task.querySelectorAll('button[data-k4answer]').forEach(x=>x.disabled=true);persist()}return}
 if(ds.k4token!==undefined){s.placed.push(+ds.k4token);redraw();return}
 if(ds.k4remove!==undefined){s.placed.splice(+ds.k4remove,1);redraw();return}
 if(ds.k4mode){s.mode=ds.k4mode;flash={};redraw();return}
 if(ds.k4cell!==undefined){if(!s.board[+ds.k4cell]&&!win(s.board)){s.cell=+ds.k4cell;flash={};redraw()}return}
 if(ds.k4tt!==undefined){const qs=d.rules.flatMap(r=>r.tasks),q=qs[s.tt%qs.length];if(s.cell!=null&&!s.board[s.cell]&&+ds.k4tt===q.answer){s.board[s.cell]=s.turn;s.turn=s.turn==='X'?'O':'X';s.cell=null;s.tt++;flash={tt:'Верно! '+q.explain,ttGood:true}}else{flash={tt:'Попробуй снова. Клетка ещё свободна.',ttGood:false}}redraw();return}
 if(ds.k4game!==undefined){const q=d.game[s.game];if(+ds.k4game===q.answer){s.won[s.game]=true;redraw()}else{el.classList.add('bad');msg('Попробуй ещё раз!')}return}
 switch(ds.k4Action){
 case'startQuiz':s.quizzing=true;s.quiz=0;redraw();break;
 case'stopQuiz':s.quizzing=false;redraw();break;
 case'prevScene':s.scene--;redraw();break;
 case'nextScene':s.scene++;redraw();break;
 case'resetRules':s.rule={};redraw();break;
 case'clearBuild':s.placed=[];redraw();break;
 case'resetBuild':s.build=0;s.placed=[];s.built={};redraw();break;
 case'checkBuild':{const q=d.build[s.build],isCorrect=s.placed.map(i=>q.tokens[i]).join('')===q.tokens.join('');if(isCorrect){s.built[s.build]=true;redraw()}else msg('Порядок слов пока не подходит. Поменяй их местами.');break}
 case'nextBuild':s.build++;s.placed=[];redraw();break;
 case'nextGame':if(s.won[s.game])s.game++;redraw();break;
 case'resetGame':s.game=0;s.won={};redraw();break;
 case'resetTT':s.board=Array(9).fill('');s.turn='X';s.cell=null;s.tt=0;flash={};redraw();break;
 }
});
})();
