(function lessonTen(){
'use strict';
const words=[
 ['大','dà','большой'],['小','xiǎo','маленький'],['高','gāo','высокий'],['矮','ǎi','невысокий'],
 ['高兴','gāoxìng','радостный'],['难过','nánguò','грустный'],['累','lèi','уставший'],['饿','è','голодный']
].map(([han,py,ru])=>({han,py,ru}));
const title='Какой кот и как он себя чувствует?';
const sentences=words.map(({han},i)=>({han:'猫很'+han+'。',tokens:['猫','很',han],ru:'Кот '+['большой','маленький','высокий','невысокий','рад','грустит','устал','голоден'][i]+'.'}));
window.VASYA_LESSONS.push({id:'mood',title,words,scene:'walk',sentences});
// Pixel props share a 24-unit grid and the cat's plum outline.
const shapes={
 heart:`<path fill="#fa6178" d="M3 5h6v2h2v2h2V7h2V5h6v2h2v7h-3v3h-3v2h-3v3h-4v-3H7v-2H4v-3H1V7h2z"/><path stroke="#ffdef2" d="M5 10V8h3"/>`,
 bowl:`<path fill="ivory" d="M3 12V8h3V5h4V3h6v2h3v3h2v5z"/><path fill="#5dc5db" d="M1 11h22v4h-2v3h-3v2h-2v2H8v-2H6v-2H3v-3H1z"/><path stroke="#fff" d="M5 14h14"/>`,
 bed:`<path fill="#aa83cf" d="M2 6h4V4h12v2h4v4h-1v5h1v4h-5v1H7v-1H2v-4h1v-5H2z"/><path fill="#ebbeff" stroke="none" d="M5 8h3V6h8v2h3v5h-3v2H8v-2H5z"/><path d="M10 11h4"/>`,
 star:`<path fill="#ffc350" d="M10 1h4v4h2v3h7v4h-3v3h-2v6h-4v-2h-4v2H6v-6H4v-3H1V8h7V5h2z"/><path stroke="#fffad4" d="M9 11h4V7"/>`,
 lens:`<path stroke-width="5" d="M14 14l8 8"/><path stroke="#ef9659" d="M15 15l7 7"/><path fill="#88e2ee" d="M6 2h7v2h3v3h2v6h-2v3h-3v2H6v-2H3v-3H1V7h2V4h3z"/><path stroke="#fff" d="M5 10V8h2V6h4"/>`,
 film:`<path fill="#716289" d="M2 10h20v11H2zM2 6l18-5 1 4-18 5z"/><path stroke="#fff8de" d="M6 5l3 3m4-5 3 3M5 14h14M5 17h8"/>`,
 chat:`<path fill="#9ee0bc" d="M9 9h14v10h-3v3h-2l-3-3H9z"/><path fill="#fff6dc" d="M1 2h16v11h-6l-5 4v-4H1z"/><path d="M4 8h2m2 0h2m2 0h2"/>`,
 memo:`<path fill="#e39769" d="M1 6h13v16H1z"/><path fill="#b89dea" d="M8 2h14v17H8z"/><path fill="#ffe9ad" stroke="none" d="M13 6h4v3h3v4h-3v3h-4v-3h-3V9h3z"/>`,
 ttt:`<path fill="#fff5ce" d="M2 2h20v20H2z"/><path d="M9 2v20m6-20v20M2 9h20M2 15h20"/><path stroke="#dc5559" d="M4 4l3 3m0-3L4 7m12 9 4 4m0-4-4 4"/><circle cx="12" cy="12" r="2" fill="#38a3ae"/>`,
 paw:`<path fill="currentColor" stroke="none" d="M5 3h4v6H5zm9 0h4v6h-4zM0 8h4v6H0zm20 0h4v6h-4zM9 10h6v2h3v3h2v5h-3v2h-4v-1h-2v1H7v-2H4v-5h2v-3h3z"/>`
};
function prop(id){return `<svg class="treasure ${id}" viewBox="0 0 24 24" stroke="#452b4d" stroke-width="1.65" aria-hidden="true" shape-rendering="crispEdges">${shapes[id]}</svg>`}
const cat=(pose,cls='')=>`<span aria-hidden="true" class="garden-cat ${cls}" style="background-image:url(assets/${pose}.png)"></span>`;
const places=['大','小','高','矮'], steps=['Сыщик','Забота','Режиссёр','Вдвоём'], symbols=['lens','heart','film','chat'];
const moods=[
 ['star','Звезда','Кот выиграл звезду. Как он себя чувствует?','Он подпрыгивает от радости.','Забери приз','Звезда у кота!','curtain'],
 ['heart','Сердце','Кот скучает у окна. Как он себя чувствует?','Посмотри на слёзы у кота.','Утешь кота','Коту стало веселее.','cry'],
 ['bed','Подушка','Кот весь день гулял. Как он себя чувствует?','Глаза закрываются. Пора отдохнуть.','Устрой кота на ночлег','Кот уснул.','wake'],
 ['bowl','Миска','Кот пропустил обед. Как он себя чувствует?','Он хочет есть.','Покорми кота','Теперь кот обедает.','walk']
];
const lines=[
 ['Кот большой.','猫','很','大'],['Я устал.','我','很','累'],['Кот рад.','猫','很','高兴'],['Я голоден.','我','很','饿']
];
const order=[0,3,1,2,7,5,6,4,0,6,4,7];
const button=(id,label,cls='',extra='')=>`<button data-ten="${id}" class="ten-btn ${cls}" ${extra}>${label}</button>`;
const cn=t=>`<span class="cn" lang="zh-Hans">${t}</span>`;
const py=t=>`<span class="py">${t}</span>`;
const word=i=>cn(words[i].han)+py(words[i].py);
let api,r;
function scene(content,bg='garden'){return `<div class="panorama ${bg}">${content}</div>`}
function moodPic(i,won=false){
 const [item,,,,,,pose]=moods[i-4];
 const after=['curtain','curtain','sleep','eat'][i-4];
 return scene(`<div class="solo-cat ${won?'reward':''}">${cat(won?after:pose,won?'act-out':'')}${won&&i>=6?'':`<span class="thought ${won?'gift':''}">${won?prop(item):[prop('star'),'','Z z',prop('bowl')][i-4]}</span>`}</div>`,i===4?'garden':i===7?'kitchen':'den');
}
function pair(i,interactive=false){
 const measure=i>1;
 return scene(r.pair.map((n,j)=>{
  const chosen=(r.win||!interactive)&&n===i;
  const html=`${measure?'<i class="yardstick"></i>':''}${cat(measure?'curtain':'walk')}${chosen?prop('star'):''}`;
  const cls=`kitten k${n} side${j} ${chosen?'picked':''}`;
  return interactive?button('find'+n,html,cls,`aria-label="Кот ${j?'справа':'слева'}" ${r.win?'disabled':''}`):`<div class="${cls}">${html}</div>`;
 }).join(''),measure?'den':'garden');
}
function prepare(index){
 const i=order[index];
 r={index,pair:api.shuffle(i<2?[0,1]:[2,3]),choices:api.shuffle([4,5,6,7]),tokens:[],win:false,hint:'',items:api.shuffle(moods),bank:[]};
 if(index>=8&&index<12)r.bank=api.mix([...lines[index-8].slice(1),'是',words[i^1].han]);
 if(index>=12&&index<14){
  r.left=Math.random()<.5;
  r.options=api.shuffle([4,5,6,7]);
 }
}
function nav(){
 return `<div class="trail">${steps.map((t,i)=>button('stage'+i,prop(symbols[i])+`<span>${t}</span>`,(stage()===i?'current ':'')+(complete(i)?'passed':''),stage()===i?'aria-current="step"':'')).join('')}</div>`;
}
const stage=()=>Math.min(3,Math.floor(r.index/4));
const complete=i=>Array.from({length:i===3?2:4},(_,j)=>api.state.solved['mood:walk'+(4*i+j)]).every(Boolean);
function hub(){
 const {icon,act,state}=api;
 const p=state.positions['mood:walk']||0;
 return `<div class="trail-home">${scene(`<div class="solo-cat">${cat('walk','arrive')}</div><div class="garden-title"><div><small>Урок 10</small><h1>${title}</h1></div><a class="ten-btn homework-ten" href="homework/lesson-10.pdf" target="_blank" rel="noopener" aria-label="ДЗ (PDF)">ДЗ</a></div>`)}
 <div class="ten-links">${act(icon('words')+'8 слов','section','secondary','data-section="words"')}${act(icon('grammar')+'Правило','section','secondary','data-section="grammar"')}${act(prop('lens')+(p>0&&p<14?'Продолжить':'Прогулка с котом')+icon('next'),'section','','data-section="games"')}</div></div>
 ${gameLinks()}<div class="waypoints">${steps.map((name,i)=>button('go'+i,prop(symbols[i])+name+(complete(i)?icon('check'):''),'soft')).join('')}</div>`;
}
function study(){
 const i=r.index;
 const pic=i<4?pair(i):moodPic(i);
 return `<h1>Какой кот?</h1><div class="ten-study"><div>${pic}
 <div class="sample">${cn(`猫很${words[i].han}。`)}${py('Māo hěn '+words[i].py+'.')} ${api.act('Прописи','write','secondary',`data-word="${i}"`)}</div></div>
 <div class="ten-grid">${words.map((w,n)=>button('word'+n,word(n)+`<span>${w.ru}</span>`,i===n?'active':'soft')).join('')}</div></div>
 <div class="ten-links">${api.act('К правилу'+api.icon('next'),'section','','data-section="grammar"')}</div>`;
}
function grammar(){
 return `<h1>Как описать кота?</h1><div class="ten-study"><div>${moodPic(7,true)}</div><div class="ten-note"><div class="formula-ten"><b>Кто или что</b> + <b>${cn('很')}${py('hěn')}</b> + <b>Какой?</b></div>
 <p>Перед прилагательным ставим ${cn('很')}. Здесь ${cn('是')} не нужно. ${cn('很')} можно не переводить словом «очень».</p>
 ${[['猫很小。','Māo hěn xiǎo.','Кот маленький.'],['我很饿。','Wǒ hěn è.','Я голоден.']].map(([h,p,t])=>`<div class="example">${cn(h)}${py(p)}<span>${t}</span></div>`).join('')}</div></div><div class="ten-links">${api.act('Начать игру'+api.icon('next'),'section','','data-section="games"')}</div>`;
}
function detective(i){
 return [pair(i,true),`<h2>Найди кота по описанию</h2><div class="clue">${cn('猫很'+places[i]+'。')}${py('Māo hěn '+words[i].py+'.')}</div><p>${r.win?'Ты нашёл кота!':i<2?'Нажми на кота в саду.':'Сравни рост по отметкам.'}</p>`];
}
function help(i){
 const m=moods[i-4];
 return [moodPic(i,r.win),`<h2>${r.care||r.win?m[4]:m[2]}</h2>${r.care||r.win?`<div class="clue">${cn('猫很'+words[i].han+'。')+py('Māo hěn '+words[i].py+'.')}</div>`:''}
 ${r.win?`<p>${m[5]}</p>`:r.care?`<div class="props">${r.items.map(([key,label])=>button(key,prop(key)+`<span>${label}</span>`,'soft')).join('')}</div>`:`<div class="answers">${r.choices.map(n=>button('mood'+n,word(n),'soft')).join('')}</div>`}`];
}
function film(i){
 const [prompt,...parts]=lines[r.index-8];
 const text=r.tokens.map(k=>r.bank[k]).join('');
 const screen=r.win?(i<4?pair(i):moodPic(i)):scene(`${cat('walk','waiting')}<div class="take">${prop('film')} Дубль ${r.index-7}</div>`,'street');
 return [screen,`<h2>${r.win?'Снято!':'Собери реплику'}</h2><p>${prompt}</p>${r.win?`<div class="clue">${cn(text+'。')}${py((parts[0]==='我'?'Wǒ':'Māo')+' hěn '+words[i].py+'.')}</div>`:`<div class="script-line">${r.tokens.map((k,j)=>button('undo'+j,cn(r.bank[k]),'')).join('')}${'<i></i>'.repeat(3-r.tokens.length)}</div><div class="word-bank">${r.bank.map((t,k)=>button('token'+k,cn(t),'soft',r.tokens.includes(k)?'disabled':'')).join('')}</div>${button('shoot',prop('film')+'Мотор!','',r.tokens.length===3?'':'disabled')}`}`];
}
function duet(){
 const lead=r.index===12?'Учитель':'Вася',other=r.index===12?'Вася':'Учитель';
 const loc=r.left?'左边':'右边';
 const option=n=>button('secret'+n,word(n)+`<span>${words[n].ru}</span>`,'soft');
 if(r.secret==null)return [scene(`${cat('desk','table-ten')}${cat('walk',r.left?'on-left':'on-right')}`,'den'),`<h2>${lead} загадывает</h2><p>${other} отворачивается. Запомни место кота и выбери его настроение.</p><div class="answers">${r.options.map(option).join('')}</div>`];
 const answer=`<div class="clue">${cn(`猫在桌子${loc}。`)}${py(`Māo zài zhuōzi ${r.left?'zuǒbian':'yòubian'}.`)}${cn(`猫很${words[r.secret].han}。`)}${py(`Māo hěn ${words[r.secret].py}.`)}</div>`;
 if(!r.listen)return [scene(`${cat('desk','table-ten')}${cat(moods[r.secret-4][6],r.left?'on-left':'on-right')}`,'den'),`<h2>${lead}, скажи вслух</h2>${answer}${button('hide','Скрыть и передать ход')}`];
 const guess=scene(`${cat('desk','table-ten')}${[true,false].map(left=>button(left?'left':'right',r.where&&left===r.left?cat(r.win?moods[r.secret-4][6]:'walk'):'?',`spot ${left?'on-left':'on-right'}`,`aria-label="${left?'Слева':'Справа'}" ${r.where?'disabled':''}`)).join('')}`,'den');
 return [guess,`<h2>${other}, ${r.win?'получилось!':r.where?'какой кот?':'где кот?'}</h2>${r.win?answer:r.where?`<div class="answers">${r.options.map(n=>button('guess'+n,word(n),'soft')).join('')}</div>`:'<p>Послушай фразу и нажми на нужное место рядом со столом.</p>'}`];
}
function play(){
 const k=stage(),i=order[r.index];
 if(r.index===14)return `<div class="finish-ten">${scene(`<div class="solo-cat reward">${cat('curtain')}${prop('star')}</div>`)}<h1>${[0,1,2,3].every(complete)?'Все четыре игры пройдены!':'Вы нашли кота!'}</h1><div class="ten-links">${button('stage0','Сыграть сначала')}${button('stage3','Ещё раз вдвоём','soft')}</div></div>`;
 const [pic,controls]=[detective,help,film,duet][k](i);
 return `${nav()}<div class="ten-board"><div class="stage-art">${pic}<div class="pearls" aria-label="Раунд ${r.index%4+1} из ${k===3?2:4}">${Array.from({length:k===3?2:4},(_,n)=>`<i class="${n<r.index%4||n===r.index%4&&r.win?'earned':n===r.index%4?'now':''}">${prop('paw')}</i>`).join('')}</div></div>
 <section class="controls-ten"><div>${controls}</div><div class="ten-status" role="status">${r.win?button('next',(['Дальше','Дальше','Дальше','Кот просит помощи','Дальше','Дальше','Дальше','К съёмкам','Дальше','Дальше','Дальше','Играть вдвоём','Поменяться ролями','Завершить'][r.index])+api.icon('next')):r.hint}</div></section></div>`;
}

const path=[[10,85],[30,85],[50,85],[70,85],[90,85],[90,61],[70,61],[50,61],[30,61],[10,61],[10,36],[30,36],[50,36],[70,36],[90,36]];
let race;
function track(){
 race??={p:[0,0],turn:0,deck:[],round:Date.now()};
 const g=race,goal=g.p[g.turn]===14;
 const points=path.map(([x,y])=>x*6+','+y*4).join(' ');
 const labels=['Фиолетовый','Бирюзовый'];
 const face=['','⚀','⚁','⚂'][g.roll||0];
 const q=g.q;
 const route=path.map(([x,y],i)=>`<span class="stone ${q&&i===g.to?'target':''}" style="left:${x}%;top:${y}%">${i===14?prop('star'):i||'◆'}</span>`).join('');
 const runners=g.p.map((p,j)=>`<span class="runner team${j}" aria-label="${labels[j]} кот" style="left:${path[p][0]}%;top:${path[p][1]}%">${cat('walk')}</span>`).join('');
 const action=goal?button('again','Ещё гонку'):q?`<p>${q.reverse?'Как это по-китайски?':'Выбери перевод'}</p><div class="race-clue">${q.reverse?words[q.id].ru:cn(words[q.id].han)}</div><div class="race-choices">${q.options.map(n=>button('answer'+n,q.reverse?cn(words[n].han):words[n].ru,'soft')).join('')}</div>`:button('toss','Бросить кубик');
 return `<div class="race-layout"><div class="race-field"><svg viewBox="0 0 600 400" aria-hidden="true"><polyline points="${points}" fill="none" stroke="#66394e" stroke-width="22"/><polyline points="${points}" fill="none" stroke="#f7c078" stroke-width="15"/><polyline points="${points}" fill="none" stroke="#fff5cb" stroke-width="4" stroke-dasharray="8 9"/></svg>${route}${runners}</div>
 <div class="race-panel"><h2>${labels[g.turn]} кот${goal?' победил!':''}</h2>${goal?prop('star'):q?`<div class="roll-result"><b>${face}</b> Выпало ${g.roll}</div>`:'<p>Бросай кубик и отвечай, чтобы пройти вперёд. Кто первым доберётся до звезды?</p>'}${action}<div class="race-note" role="status">${g.note||''}</div></div></div>`;
}
function raceMove(id){
 const g=race;
 if(!g||g.busy)return;
 if(id==='again'){race=null;paint();return}
 if(id==='toss'&&!g.q){
  g.roll=1+Math.floor(Math.random()*3);
  g.to=Math.min(14,g.p[g.turn]+g.roll);
  if(!g.deck.length)g.deck=api.shuffle(words.map((_,i)=>i));
  const n=g.deck.pop();
  const options=api.shuffle([n,n^1,api.shuffle(words.map((_,i)=>i).filter(i=>i!==n&&i!==(n^1)))[0]]);
  g.q={id:n,reverse:Math.random()<.5,options};g.note='';paint();return;
 }
 if(!id.startsWith('answer')||!g.q)return;
 const w=words[g.q.id],note=api.app.querySelector('.race-note');
 if(+id.slice(-1)!==g.q.id){
  note.textContent='Подсказка · '+w.py+' · '+['Занимает много места.','Совсем крошечный.','Рост выше других.','Рост ниже других.','Кот получил подарок.','Кот скучает.','Пора отдохнуть.','Хочется есть.'][g.q.id];
  return;
 }
 g.busy=true;g.note=w.han+' · '+w.py+' · '+w.ru;note.textContent=g.note;
 const actor=api.app.querySelector('.runner.team'+g.turn);
 api.app.querySelectorAll('.race-choices button').forEach(b=>b.disabled=true);
 api.mark('race:'+g.round+':'+g.turn+':'+g.to);
 function step(){
  const pos=++g.p[g.turn];
  if(actor.isConnected){actor.style.left=path[pos][0]+'%';actor.style.top=path[pos][1]+'%'}
  if(pos<g.to)return setTimeout(step,api.state.paused?0:260);
  if(pos<14)g.turn=1-g.turn;
  g.q=null;g.roll=0;g.busy=false;
  setTimeout(()=>{if(race===g&&api.state.lesson==='mood'&&api.state.view==='activity'&&api.state.section==='race')paint()},api.state.paused?0:320);
 }
 step();
}
function gameLinks(){
 return `<div class="board-links">${[['ttt','Крестики-нолики'],['race','Ходилка'],['memo','Мемо']].map(([id,t])=>api.act(prop(id==='race'?'paw':id)+`<span>${t}</span>`,'section',api.state.view==='activity'&&api.state.section===id?'chosen':'secondary',`data-section="${id}"`)).join('')}</div>`;
}

function paint(){
 const {app,state,crumb}=api,home=state.view==='parts',section=state.section;
 const board=!home&&['ttt','memo','race'].includes(section);
 if(board){
  app.innerHTML=`<div class="ten-shell"><div class="ten-bar">${crumb('parts','Урок 10')}${api.act('К прогулке','section','secondary','data-section="games"')}</div>${gameLinks()}</div><div id="game-content">${section==='race'?track():''}</div>`;
  if(section==='ttt')api.tttView();
  if(section==='memo')api.memoView();
  return;
 }
 app.innerHTML=`<div class="ten-shell"><div class="ten-bar">${home?crumb('lessons','Все уроки'):crumb('parts','Урок 10')}${home?'':`<span>${section==='words'?'Словарь':section==='grammar'?'Правило':'Прогулка с котом'}</span>`}</div>${home?hub():section==='words'?study():section==='grammar'?grammar():gameLinks()+play()}</div>`;
}
function win(){
 r.win=true;r.hint='';api.state.positions['mood:walk']=r.index+1;api.mark('walk'+r.index);api.say('Верно!');
}
function render(ctx){
 api=ctx;
 const {state}=ctx;
 const pos=state.positions['mood:walk']||0;
 prepare(state.section==='games'&&pos<14?pos:0);
 paint();
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-ten]');
 if(!b||b.disabled||!b.isConnected||!document.body.classList.contains('ten'))return;
 const id=b.dataset.ten,n=Number(id.slice(-1)),i=order[r.index];
 r.hint='';
 if(api.state.section==='race'&&api.state.view==='activity'){raceMove(id);return}
 if(id.startsWith('go')){api.state.positions['mood:walk']=n*4;api.section('games');return;}
 if(id.startsWith('stage')){prepare(n*4);api.state.positions['mood:walk']=n*4;api.save();}
 else if(id.startsWith('word'))prepare(n);
 else if(id==='next'&&r.win)prepare(r.index+1);
 else if(id.startsWith('find')){
  if(n===i)win();else r.hint=['Ищи того, кто крупнее.','Нужен кот поменьше.','Чья шапка выше?','Чья шапка ниже?'][i];
 }else if(id.startsWith('mood')){
  if(n===i)r.care=true;else r.hint=moods[i-4][3];
 }else if(shapes[id]&&r.care){
  if(id===moods[i-4][0])win();else r.hint=['Ищи золотую награду.','Покажи коту, что ты рядом.','На чём удобно спать?','В чём подают рис?'][i-4];
 }else if(id.startsWith('token')&&r.tokens.length<3)r.tokens.push(n);
 else if(id.startsWith('undo'))r.tokens.splice(n,1);
 else if(id==='shoot'){
  const answer=r.tokens.map(j=>r.bank[j]);
  const bad=answer.findIndex((v,j)=>v!==lines[r.index-8][j+1]);
  if(bad===-1)win();else{r.tokens.splice(bad);r.hint=['Начни с того, о ком речь.','Перед признаком нужно 很.','Подбери признак по смыслу.'][bad];}
 }else if(id.startsWith('secret'))r.secret=n;
 else if(id==='hide')r.listen=true;
 else if(id==='left'||id==='right'){
  if((id==='left')===r.left)r.where=true;else r.hint='Вспомни, где 左边 и где 右边.';
 }else if(id.startsWith('guess')){
  if(n===r.secret)win();else r.hint='Попроси повторить слово после 很.';
 }
 paint();
 if(r.hint)api.say(r.hint);
});
window.VasyaTen={prop,render};
})();
