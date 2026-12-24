/* Vasilisa · New Year chapter III. Legacy activities are preserved. */
(() => {
const parts=window.VASILISA3_PARTS.sort((a,b)=>a.id-b.id);
const NEW=['圣诞树','灯','打开','送'];
const gloss={
'哪儿':['nǎr','где'],'这':['zhè','это'],'回家':['huí jiā','возвращаться домой'],'了':['le','действие выполнено'],'圣诞树':['shèngdànshù','новогодняя ёлка'],'灯':['dēng','лампа, огонёк'],'打开':['dǎkāi','открывать'],'送':['sòng','дарить'],
'我':['wǒ','я'],'你':['nǐ','ты'],'他':['tā','он'],'她':['tā','она'],'它':['tā','оно'],'我们':['wǒmen','мы'],'他们':['tāmen','они'],'的':['de','чей; связь слов'],'谁':['shéi','кто'],'什么':['shénme','что'],'吗':['ma','вопросительная частица'],'几':['jǐ','сколько'],'家':['jiā','семья, дом'],'妈妈':['māma','мама'],'爸爸':['bàba','папа'],'哥哥':['gēge','старший брат'],'弟弟':['dìdi','младший брат'],'姐姐':['jiějie','старшая сестра'],'妹妹':['mèimei','младшая сестра'],'有':['yǒu','есть'],'没有':['méiyǒu','нет'],'口':['kǒu','счётное слово для членов семьи'],'岁':['suì','лет'],'生日':['shēngrì','день рождения'],'今天':['jīntiān','сегодня'],'明天':['míngtiān','завтра'],'昨天':['zuótiān','вчера'],'喜欢':['xǐhuan','любить, нравиться'],'看书':['kàn shū','читать'],'画画':['huà huà','рисовать'],'唱歌':['chàng gē','петь'],'跳舞':['tiào wǔ','танцевать'],'游泳':['yóuyǒng','плавать'],'踢足球':['tī zúqiú','играть в футбол'],'做作业':['zuò zuòyè','делать домашку'],'听音乐':['tīng yīnyuè','слушать музыку'],'下棋':['xià qí','играть в шахматы'],'弹钢琴':['tán gāngqín','играть на пианино'],'骑自行车':['qí zìxíngchē','ездить на велосипеде'],'看电影':['kàn diànyǐng','смотреть фильм'],'做饭':['zuò fàn','готовить'],'上学':['shàngxué','ходить в школу'],'休息':['xiūxi','отдыхать'],'会':['huì','уметь'],'不会':['bú huì','не уметь'],'和':['hé','и, с'],'在':['zài','находиться'],'一起':['yìqǐ','вместе'],'也':['yě','тоже'],'都':['dōu','все'],'商店':['shāngdiàn','магазин'],'买':['mǎi','покупать'],'东西':['dōngxi','вещи'],'买东西':['mǎi dōngxi','покупать вещи'],'水':['shuǐ','вода'],'牛奶':['niúnǎi','молоко'],'面包':['miànbāo','хлеб'],'鸡蛋':['jīdàn','яйцо'],'苹果':['píngguǒ','яблоко'],'果汁':['guǒzhī','сок'],'饼干':['bǐnggān','печенье'],'巧克力':['qiǎokèlì','шоколад'],'书':['shū','книга'],'笔':['bǐ','ручка'],'本子':['běnzi','тетрадь'],'书包':['shūbāo','рюкзак'],'玩具':['wánjù','игрушка'],'本':['běn','счётное слово для книг'],'支':['zhī','счётное слово для ручек'],'个':['gè','счётное слово'],'一':['yī','один'],'两':['liǎng','два'],'二':['èr','два'],'三':['sān','три'],'四':['sì','четыре'],'五':['wǔ','пять'],'六':['liù','шесть'],'七':['qī','семь'],'八':['bā','восемь'],'九':['jiǔ','девять'],'十':['shí','десять'],'是':['shì','быть, являться'],'不':['bù','не'],'不是':['bú shì','не является'],'手机':['shǒujī','телефон'],'知道':['zhīdào','знать'],'认识':['rènshi','знать человека'],'问':['wèn','спрашивать'],'回答':['huídá','отвечать'],'告诉':['gàosu','рассказывать, сообщать'],'帮忙':['bāngmáng','помогать'],'汽车':['qìchē','автомобиль'],'火车':['huǒchē','поезд'],'飞机':['fēijī','самолёт'],'车站':['chēzhàn','станция'],'机场':['jīchǎng','аэропорт'],'坐':['zuò','ехать на транспорте'],'去':['qù','идти, ехать'],'地图':['dìtú','карта'],'左边':['zuǒbian','слева'],'右边':['yòubian','справа'],'前边':['qiánbian','впереди'],'后边':['hòubian','позади'],'旁边':['pángbiān','рядом'],'饭店':['fàndiàn','ресторан'],'米饭':['mǐfàn','рис'],'吃':['chī','есть'],'喝':['hē','пить'],'电话号码':['diànhuà hàomǎ','номер телефона'],'多少':['duōshao','сколько'],'找':['zhǎo','искать'],'菜':['cài','блюдо'],'面条儿':['miàntiáor','лапша'],'包子':['bāozi','баоцзы'],'好吃':['hǎochī','вкусно'],'新年':['xīnnián','Новый год'],'树':['shù','дерево'],'礼物':['lǐwù','подарок'],'雪':['xuě','снег'],'帽子':['màozi','шапка'],'快乐':['kuàilè','радостный'],'新年快乐':['xīnnián kuàilè','С Новым годом!']
};
Object.entries(gloss).forEach(([h,[p,r]])=>{if(!W[h])W[h]=[h,p,r,'winter3']});
const questionSets={
1:[
['圣诞树没有什么？','Shèngdànshù méiyǒu shénme?','Чего нет на ёлке?',['灯','汽车','书'],'灯',0],
['商店在哪儿？','Shāngdiàn zài nǎr?','Где магазин?',['饭店的左边','饭店的右边','机场的后边'],'饭店的左边',2],
['我和谁去商店？','Wǒ hé shéi qù shāngdiàn?','С кем я еду в магазин?',['爸爸','妹妹','哥哥'],'爸爸',3],
['我们坐什么？','Wǒmen zuò shénme?','На чём мы едем?',['汽车','飞机','火车'],'汽车',3],
['爸爸买什么？','Bàba mǎi shénme?','Что покупает папа?',['灯和礼物','书和笔','帽子和书包'],'灯和礼物',6],
['我找什么？','Wǒ zhǎo shénme?','Что я ищу?',['灯','面包','手机'],'灯',0],
],
2:[
['爸爸打开什么？','Bàba dǎkāi shénme?','Что включает папа?',['灯','地图','商店'],'灯',2],
['妈妈有什么？','Māma yǒu shénme?','Что есть у мамы?',['书','汽车','帽子'],'书',3],
['我送谁一个玩具？','Wǒ sòng shéi yí ge wánjù?','Кому я дарю игрушку?',['爸爸','妈妈','妹妹'],'爸爸',4],
['哥哥送谁礼物？','Gēge sòng shéi lǐwù?','Кому братик дарит подарок?',['妈妈','妹妹','爸爸'],'妹妹',5],
['圣诞树有什么？','Shèngdànshù yǒu shénme?','Что есть у ёлки?',['灯','飞机','面条儿'],'灯',2],
['我打开什么？','Wǒ dǎkāi shénme?','Что открывает кот?',['礼物','书包','商店'],'礼物',7],
]};
const missionSets={
1:[['Найди то, чего не хватает ёлке','圣诞树没有……。','灯',['灯','礼物','雪'],0],['Кот ищет путь к магазину','商店在饭店的……。','左边',['右边','左边','后边'],2],['Выбери транспорт кота и папы','我和爸爸坐……去商店。','汽车',['飞机','火车','汽车'],3],['Папа покупает огоньки','爸爸买……。','灯',['书包','灯','水'],6],['Не забудь подарок','我有……。','礼物',['机场','礼物','米饭'],7]],
2:[['Помоги зажечь ёлку','圣诞树有……。','灯',['灯','帽子','包子'],2],['Отдай подарок маме','我……妈妈一本书。','送',['坐','送','喝'],3],['Открой коробку','我……礼物。','打开',['打开','去','喝'],7],['Выбери подарок для папы','我送爸爸一个……。','玩具',['水','玩具','机场'],4],['Поздравь всю семью','新年……！','快乐',['快乐','左边','商店'],8]]
};
const dictArt={
'圣诞树':[1,0],'灯':[1,5],'打开':[2,7],'送':[2,3],'新年':[2,8],'树':[1,0],'礼物':[1,7],'雪':[1,3],'帽子':[1,0],'快乐':[2,8],'商店':[1,4],'地图':[1,2],'汽车':[1,3],'饭店':[1,2],'找':[1,1],'妈妈':[2,3],'爸爸':[1,3],'哥哥':[2,5],'妹妹':[2,5],'书':[2,3],'玩具':[2,4],'帮忙':[2,0],'一起':[2,8],'买':[1,5]
};
function rawArt(pid,i){const p=parts[pid-1];return p.scenes[Math.min(i,p.scenes.length-1)].img}
function key(pid,i){return 'winter3-'+pid+'-'+i}
for(const p of parts){
  p.scenes.forEach((s,i)=>ART[key(p.id,i)]=s.img);
  const known=(p.id===1?[...p.words,'新年','礼物','雪','商店','饭店','左边','右边','汽车','找','买']:p.words).filter(w=>W[w]);
  let ws=[...new Set([...(p.id===1?NEW.slice(0,2):NEW),...known])].slice(0,12);
  for(const w of ws){if(!W[w][3])W[w][3]='winter3'}
  let builds=p.builds.map((b,i)=>({tokens:b.tokens,py:b.py,ru:b.ru,art:key(p.id,(p.id===1?[0,5,2,4,3,6,7,8]:[2,7,3,5,6,3,6,8])[i]??0),q:b.han,qpy:b.py,qru:b.ru}));
  LESSONS[11+p.id]={title:'Новогодняя история · '+p.title,words:ws,sentences:builds};
}
const baseRender=render,baseDict=dictionary,baseMissions=missions,baseReading=reading,baseGame=renderGame,baseAssemble=assemble;
const gameIcons=[['Словарь','words',0],['Сбор предложений','sentences',2],['Крестики-нолики','ttt',3],['Ходилка','board',4],['Ответы на вопросы','questions',5],['Memo','memo',6],['Читаем с котом','reading',1],['Иероглифы-сыщики','wordsearch',7],['Миссии кота','missions',8]];
let st={part:1,panel:0,py:false,ru:false,word:null,done:{},quiz:0,mission:0,qResult:null,mResult:null,selected:null,ruleAnswers:{}};
const progressKey='vasilisa-ny3-progress-v1';
try{const restored=JSON.parse(localStorage.getItem(progressKey)||'{}');st.done=restored.done||{};st.ruleAnswers=restored.rules||{}}catch{}
function persist(){try{localStorage.setItem(progressKey,JSON.stringify({done:st.done,rules:st.ruleAnswers}))}catch{}}
function part(){return parts[lesson===13?1:0]}
function mark(section,value){st.done[part().id+'-'+section]=value;persist()}
function imgsrc(src,alt='',cls='ny3-art'){const el=node('img',cls);el.src=src;el.alt=alt;return el}
function routePart(id){lesson=id+11;st.part=id;st.panel=0;st.word=null;st.qResult=null;st.mResult=null;go('ny3hub')}
function topNav(){const nav=node('nav','ny3-nav');nav.append(btn('К главам',()=>go('ny3home')),btn('План занятия',()=>go('ny3hub')),btn('Все игры',()=>go('ny3games')));main.append(nav)}
function openScreen(s){st.word=null;go(s)}
function startGame(id){
 mode=id;test=false;selected=null;matched=[];exercise=0;order=[];hint=false;st.quiz=0;st.mission=0;st.qResult=null;st.mResult=null;st.selected=null;
 if(['ttt','board'].includes(id)){game=null;go('setup');return}
 if(id==='memo')resetMemo();else if(id==='wordsearch')resetSearch();else if(id==='missions')resetMissions();else if(id==='reading'){st.panel=0;st.word=null;}else newExercise();
 go('activity')
}
function sectionHead(kicker,h,subtitle=''){let e=node('header','ny3-head');e.append(node('span','ny3-kicker',kicker),node('h1','',esc(h)));if(subtitle)e.append(node('p','',esc(subtitle)));main.append(e)}
function cover(){
  sectionHead('НОВОГОДНЯЯ ИСТОРИЯ · ЧАСТЬ 3','Кот и тайна новогодних огоньков','Две главы · два занятия · четыре новых слова');
  let art=node('div','ny3-cover');art.append(imgsrc(rawArt(2,8),'Семья кота празднует Новый год'));main.append(art);
  let grid=node('div','ny3-chapters');for(const p of parts){let b=btn('',()=>routePart(p.id),'ny3-chapter');b.append(imgsrc(p.scenes[0].img,p.title),node('span','ny3-kicker','ЗАНЯТИЕ '+p.id),node('strong','',esc(p.title)),node('small','',esc(p.subtitle||'')));grid.append(b)}main.append(grid);
}
function hub(){
  const p=part();topNav();sectionHead('ЧАСТЬ 3 · ЗАНЯТИЕ '+p.id,p.title,p.subtitle);
  let hero=node('div','ny3-cover');hero.append(imgsrc(p.scenes[0].img,p.title));main.append(hero);
  let chapters=node('div','ny3-tab-row');parts.forEach(x=>{let b=btn('Глава '+x.id,()=>routePart(x.id));b.setAttribute('aria-pressed',String(x.id===p.id));chapters.append(b)});main.append(chapters);
  let grid=node('div','ny3-steps');
  for(const [number,label,desc,action,index] of [
   ['01','Слова',p.id===1?'2 новых слова + повторение':'2 новых слова + повторение всех четырёх',()=>startGame('words'),0],
   ['02','Комикс',p.scenes.length+' рисованных сцен с подсказками',()=>{st.panel=0;openScreen('ny3comic')},1],
   ['03','Правила и задания',p.rules.length+' понятных правила с практикой',()=>openScreen('ny3rules'),3],
   ['04','Сбор предложений',p.builds.length+' предложений',()=>startGame('sentences'),5],
   ['05','Игры','9 игр на слова и фразы главы',()=>openScreen('ny3games'),8]
  ]){let b=btn('',action,'ny3-step');b.append(imgsrc(rawArt(p.id,index),'','ny3-thumb'),node('span','ny3-step-number',number),node('strong','',label),node('small','',desc));grid.append(b)}main.append(grid);
}
function games(){let p=part();topNav();sectionHead('ЗАНЯТИЕ '+p.id,'Новогодние игры','Выбирай любую игру и повторяй слова этой главы.');let grid=node('div','ny3-steps');gameIcons.forEach(([name,id,i])=>{let b=btn('',()=>startGame(id),'ny3-step');b.dataset.game=id;b.append(imgsrc(rawArt(p.id,i),'','ny3-thumb'),node('strong','',name));grid.append(b)});main.append(grid)}
function segment(han){
 const words=[...new Set([...Object.keys(gloss),...Object.keys(W)])].sort((a,b)=>b.length-a.length);let out=[];
 for(let i=0;i<han.length;){let match=words.find(w=>han.startsWith(w,i));if(!match){match=han[i]}out.push(match);i+=match.length;}return out;
}
function comic(){
 const p=part(), scene=p.scenes[st.panel];topNav();sectionHead('ГЛАВА '+p.id+' · '+(st.panel+1)+' / '+p.scenes.length,scene.title);
 let tabs=node('div','ny3-panel-tabs');p.scenes.forEach((s,i)=>{let b=btn(String(i+1),()=>{st.panel=i;st.word=null;render()});b.setAttribute('aria-label','Сцена '+(i+1));b.setAttribute('aria-current',i===st.panel?'step':'false');tabs.append(b)});main.append(tabs);
 let spread=node('div','ny3-spread'),side=node('div','ny3-spread-text');let art=node('figure','ny3-comic-picture');art.append(imgsrc(scene.img,scene.title));if(scene.narration)art.append(node('figcaption','',esc(scene.narration)));spread.append(art,side);main.append(spread);
 let bar=node('div','ny3-switches');bar.append(toggle('Пиньинь',st.py,v=>{st.py=v;render()}),toggle('Перевод',st.ru,v=>{st.ru=v;render()}));side.append(bar);
 let bubble=node('div','ny3-speech');scene.lines.forEach(l=>{let line=node('div','ny3-line');if(l.speaker)line.append(node('small','ny3-speaker',esc(l.speaker)));let row=node('div','ny3-han-row');segment(l.han).forEach((w,i)=>{if(!/\p{Script=Han}/u.test(w)){row.append(node('span','ny3-punct',esc(w)));return}let b=btn(esc(w),()=>{st.word=st.word===w?null:w;render()},NEW.includes(w)?'ny3-word new-word':'ny3-word');b.lang='zh';b.setAttribute('aria-pressed',String(st.word===w));row.append(b)});line.append(row);if(st.py)line.append(node('p','ny3-pinyin',esc(l.py)));if(st.ru)line.append(node('p','ny3-translation',esc(l.ru)));bubble.append(line)});side.append(bubble);
 if(st.word){const r=gloss[st.word]||(W[st.word]?[W[st.word][1],W[st.word][2]]:null);let tip=node('div','ny3-wordtip');tip.append(node('strong','',esc(st.word)),node('span','',esc(r?r[0]+' · '+r[1]:'Послушай подсказку учителя')));side.append(tip)}
 let nav=node('div','ny3-actions');let back=btn('← Назад',()=>{st.panel--;st.word=null;render()});back.disabled=st.panel===0;nav.append(back,btn(st.panel===p.scenes.length-1?'К правилам →':'Дальше →',()=>{if(st.panel===p.scenes.length-1){mark('comic',true);go('ny3rules')}else{st.panel++;st.word=null;render();window.scrollTo(0,0)}},'primary'));main.append(nav);
}
function rules(){
 const p=part();topNav();sectionHead('ГЛАВА '+p.id,'Правила и задания','Сначала вспомним правило, сразу ниже — потренируемся.');
 p.rules.forEach((r,ri)=>{let block=node('section','ny3-rule');block.append(node('h2','',esc(r.title)),node('div','ny3-pattern',esc(r.pattern)),node('p','',esc(r.explanation)));
 let ex=node('div','ny3-examples');r.examples.forEach(e=>{let card=node('div','ny3-example');card.append(node('strong','',esc(e.han)),node('span','',esc(e.py)),node('small','',esc(e.ru)));ex.append(card)});block.append(ex,node('h3','','Попрактикуемся'),node('div','ny3-reminder',esc(r.pattern)));
 r.tasks.forEach((t,ti)=>{let k=p.id+'-'+ri+'-'+ti,res=st.ruleAnswers[k],item=node('div','ny3-task');item.append(node('p','',esc(t.prompt)));let row=node('div','ny3-choice-row');t.choices.forEach((c,ci)=>{let cls=res===ci?(ci===t.correct?'ny3-correct':'ny3-error'):'';let b=btn(esc(c),()=>{if(res===t.correct)return;st.ruleAnswers[k]=ci;persist();render()},cls);if(res===t.correct)b.disabled=true;row.append(b)});item.append(row);if(res!==undefined)item.append(node('p',res===t.correct?'ny3-ok':'ny3-retry',res===t.correct?esc(t.feedback||'Верно!'):'Попробуй ещё раз. Вспомни правило выше.'));block.append(item)});main.append(block)});
 main.append(btn('Собираем предложения →',()=>startGame('sentences'),'primary'));
}
function dict(){
 if(test)return baseDict();
 const p=part();let bar=node('div','toolbar');bar.append(toggle('Проверить себя',false, v=>{test=v;selected=null;matched=[];left=shuffle(LESSONS[lesson].words);right=shuffle(left);if(right.every((x,i)=>x===left[i]))right.push(right.shift());render()}));main.append(bar);
 let grid=node('div','ny3-vocab');LESSONS[lesson].words.forEach(w=>{const [h,py,ru]=W[w],src=dictArt[w]?rawArt(...dictArt[w]):rawArt(p.id,0),isNew=(p.id===1?NEW.slice(0,2):NEW.slice(2)).includes(w);let card=node('article','ny3-wordcard');card.append(imgsrc(src,w),node('span','ny3-label '+(isNew?'new':''),isNew?'Новое':'Повторим'),node('strong','',esc(h)),node('span','',esc(py)),node('small','',esc(ru)));grid.append(card)});main.append(grid);
}
function quiz(){
 const p=part(),list=questionSets[p.id],q=list[st.quiz],correct=st.qResult===true;let box=node('section','ny3-quiz');box.append(node('div','ny3-kicker','ВОПРОС '+(st.quiz+1)+' / '+list.length),imgsrc(rawArt(p.id,q[5]),'Сцена из комикса'),node('h2','',esc(q[0])),toggle('Подсказка',st.py,v=>{st.py=v;render()}));if(st.py)box.append(node('p','ny3-pinyin',esc(q[1])),node('p','',esc(q[2])));
 const row=node('div','ny3-choice-row');q[3].forEach(c=>{let b=btn(esc(c),()=>{st.selected=c;st.qResult=c===q[4];render()},st.selected===c?(correct?'ny3-correct':'ny3-error'):'');b.disabled=correct;row.append(b)});box.append(row);if(st.qResult!==null)box.append(node('p',correct?'ny3-ok':'ny3-retry',correct?'Верно! Ответь полной фразой.':'Посмотри на картинку ещё раз.'));
 if(correct)box.append(btn(st.quiz===list.length-1?'Завершить':'Следующий вопрос →',()=>{if(st.quiz===list.length-1){mark('questions',true);go('ny3games')}else{st.quiz++;st.qResult=null;st.selected=null;render()}},'primary'));main.append(box);
}
function mission(){
 const p=part(),list=missionSets[p.id],q=list[st.mission],correct=st.mResult===true;let box=node('section','ny3-quiz ny3-mission');box.append(node('div','ny3-kicker','МИССИЯ '+(st.mission+1)+' / '+list.length));
 const trail=node('div','ny3-mission-trail');list.forEach((_,i)=>trail.append(node('span',i<st.mission?'complete':i===st.mission?'active':'',String(i+1))));box.append(trail,imgsrc(rawArt(p.id,q[4]),'Задание кота'),node('h2','',esc(q[0])),node('div','ny3-pattern',esc(q[1])));
 const row=node('div','ny3-choice-row');q[3].forEach(c=>{let b=btn(esc(c),()=>{st.selected=c;st.mResult=c===q[2];render()},st.selected===c?(correct?'ny3-correct':'ny3-error'):'');b.disabled=correct;row.append(b)});box.append(row);
 if(st.mResult!==null)box.append(node('p',correct?'ny3-ok':'ny3-retry',correct?'Миссия выполнена! '+q[1].replace('……',q[2]):'Кот ждёт. Попробуй другое слово.'));
 if(correct)box.append(btn(st.mission===list.length-1?'Миссии выполнены!':'Следующая миссия →',()=>{if(st.mission===list.length-1){mark('missions',true);go('ny3games')}else{st.mission++;st.mResult=null;st.selected=null;render()}},'primary'));main.append(box);
}
function renderV3(){
 document.body.classList.toggle('ny3-mode',screen.startsWith('ny3')||(lesson>=12&&['activity','setup','game'].includes(screen)));
 if(screen.startsWith('ny3')){
  document.body.classList.add('winter-mode');main.replaceChildren();$('#back').hidden=false;
  ({ny3home:cover,ny3hub:hub,ny3games:games,ny3comic:comic,ny3rules:rules})[screen]();return
 }
 if(lesson>=12&&screen==='activity'&&['words','reading','questions','missions'].includes(mode)){
  document.body.classList.add('winter-mode');main.replaceChildren();$('#back').hidden=false;
  if(mode==='reading'){comic();return}
  topNav();sectionHead('ГЛАВА '+part().id,gameIcons.find(r=>r[1]===mode)[0]);
  ({words:dict,questions:quiz,missions:mission})[mode]();return
 }
 baseRender();
 if(screen==='menu'){
   let menu=main.querySelector('.menu'),b=btn('',()=>{lesson=12;go('ny3home')},'menubtn holiday-featured ny3-launch');b.append(imgsrc(rawArt(2,8),'Новогодняя история','art'),node('span','','Новогодняя история · часть 3<small>Два занятия</small>'));menu.prepend(b)
 }
 if(lesson>=12&&['activity','setup','game'].includes(screen)){
   document.body.classList.add('winter-mode');let nav=node('div','ny3-nav');nav.append(btn('План занятия',()=>go('ny3hub')),btn('Все игры',()=>go('ny3games')));main.prepend(nav);
   if(mode==='sentences'&&screen==='activity'){let h=main.querySelector('.exercise');if(h){let p=node('p','ny3-buildprompt',esc(LESSONS[lesson].sentences[exercise].ru));h.prepend(p)}}
 }
}
render=renderV3;
const q=new URLSearchParams(location.search);
if(q.has('ny3')){lesson=Number(q.get('ny3'))===2?13:12;screen=q.get('ny3')==='home'?'ny3home':'ny3hub';render()}else render();
})();
