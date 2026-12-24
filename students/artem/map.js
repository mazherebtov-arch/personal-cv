const themed={
15:'liǎng liàng chē/две машины|yì zhī māo/одна кошка|sān wǎn mǐfàn/три миски риса|sì bēi shuǐ/четыре стакана воды|liǎng zhī xióngmāo/две панды|yì bēi chá/чашка чая|wǔ zhī mǎ/пять лошадей|liǎng wǎn miàntiáo/две миски лапши|sān zhī xióng/три медведя|liǎng bēi chá/две чашки чая|yí liàng chē/одна машина|sì zhī shǔ/четыре мыши',
16:'xuésheng/ученик|shàngxué/ходить в школу|Ālìsà/Алиса|shūbāo/портфель|kèběn/учебник|běnzi/тетрадь|qiānbǐhé/пенал|qiānbǐ/карандаш|tóngxué/одноклассник|wǔ gè běnzi/пять тетрадей|yí gè shūbāo/один портфель|liǎng běn kèběn/два учебника|xǐhuan shàngxué/любить ходить в школу|sān zhī qiānbǐ/три карандаша|yí gè qiānbǐhé/один пенал',
17:'zhúzi/бамбук|xiānsheng/господин|fūren/госпожа|qīngcài/зелень|náqǐ/взять|Fēngfēng/Фэнфэн|nánhái/мальчик|miàntiáo/лапша|jiǎozi/пельмени|mǐfàn/варёный рис|hēi māo/чёрная кошка|hēibái/чёрно-белый|hóng/красный|lǜ/зелёный|huáng/жёлтый|hēi/чёрный|bái/белый|liǎng běn shū/две книги|shí zhī qiānbǐ/десять карандашей|yì zhī hēi māo/одна чёрная кошка|xǐhuan chī jiǎozi/любить есть пельмени'}
const baseWords=words
words=i=>themed[i]?[...(i===15?baseWords(i):[]),...themed[i].split('|').map(v=>v.split('/'))]:baseWords(i)
const extra={
15:'Мама пьёт две чашки чая./Māma hē liǎng bēi chá.|У папы три машины./Bàba yǒu sān liàng chē.|У меня одна панда./Wǒ yǒu yì zhī xióngmāo.|Дай мне две миски лапши, пожалуйста./Qǐng gěi wǒ liǎng wǎn miàntiáo.',
16:'Ты любишь ходить в школу?/Nǐ xǐhuan shàngxué ma?|Ты ученик?/Nǐ shì xuésheng ma?|Что есть у ученика?/Xuésheng yǒu shénme?|У Алисы есть портфель./Ālìsà yǒu shūbāo.|Что у тебя есть?/Nǐ yǒu shénme?',
17:'Что любит есть Фэнфэн?/Fēngfēng xǐhuan chī shénme?|У него одна чёрная кошка./Tā yǒu yì zhī hēi māo.|Он любит есть пельмени./Tā xǐhuan chī jiǎozi.|У него две книги./Tā yǒu liǎng běn shū.|У мамы есть зелёный чай./Māma yǒu lǜ chá.'}
const unitRules=['','order','order','give','order','shi','order','order','shi','de','give','ye have','have','alt have','count','count','ma what shi have','what alt count ye']
const mini=['','В māma второй слог лёгкий. В mǎ голос сначала опускается.','В chá голос поднимается, в chē держится ровно.','В dìdi и jiějie второй слог произноси легко.','Слушай тон. Māo значит «кошка», mào значит «кепка».','','','','Tā может означать «он» или «она». Уточни по картинке.']
function tic(el,i){
 let deck=mix(words(i)),cells=Array(9).fill(0),p=1,selected=-1,stop=false
 function show(msg=''){
 el.innerHTML='<div class="paper"><h2><span class="buddy '+(p===2?'bear':'')+'"></span> '+(msg||'Выбери клетку')+'</h2><div class="tiles">'+cells.map((v,j)=>'<button data-cell="'+j+'" '+(v||stop?'disabled':'')+' class="'+(selected===j?'sel':'')+'">'+(v?'<span class="buddy '+(v===2?'bear':'')+'"></span>':deck[j%deck.length][j>=deck.length?1:0])+'</button>').join('')+'</div><div class="chips" id="choices"></div><button id="restart">Сыграть заново</button></div>'
 el.querySelector('#restart').onclick=()=>tic(el,i)
 el.querySelectorAll('[data-cell]').forEach(x=>x.onclick=()=>{
 selected=+x.dataset.cell;show('Выбери перевод')
 let side=selected>=deck.length?0:1,answer=deck[selected%deck.length][side]
 for(let v of mix([answer,...mix(deck.map(a=>a[side]).filter(a=>a!==answer)).slice(0,2)])){
 let btn=document.createElement('button');btn.textContent=v;el.querySelector('#choices').append(btn)
 btn.onclick=()=>{if(v!==answer){btn.disabled=true;el.querySelector('h2').lastChild.textContent=' Попробуй ещё';return}
 cells[selected]=p;selected=-1
 let win=['012','345','678','036','147','258','048','246'].some(a=>[...a].every(j=>cells[j]===p))
 stop=win||cells.every(Boolean);if(!stop)p=3-p;show(win?'Победа!':stop?'Ничья':'')}
 }
 })
 }show()
}
function story(el){
 let n=0
 const lines=['Zhè shì nánhái. Tā jiào Fēngfēng.','Tā shì xuésheng. Tā xǐhuan shàngxué.','Fēngfēng xǐhuan chī miàntiáo,','jiǎozi, mǐfàn.','Tā yǒu yì zhī hēi māo, liǎng běn shū,','shí zhī qiānbǐ.']
 const qs=['Как зовут мальчика?','Что любит делать Фэнфэн?','Как называется лапша?','Что ещё любит есть мальчик?','Сколько книг у Фэнфэна?','Сколько у него карандашей?']
 const opts=['Fēngfēng|Lánlán|Ālìsà','shàngxué|hē chá|kàn bào','miàntiáo|shuǐguǒ|qīngcài','jiǎozi, mǐfàn|lí, chá|mǐfàn, lí','liǎng běn|sān běn|wǔ běn','shí zhī|qī zhī|sì zhī']
 function paint(){el.innerHTML='<div class="paper"><div class="comic"><div class="panelpic" style="background-position:'+n%3*50+'% '+(n>2?100:0)+'%"></div><div><small>Фэнфэн · '+(n+1)+' / 6</small><h2>'+lines[n]+'</h2>'+qs[n]+'<div class="chips">'+mix(opts[n].split('|')).map(v=>'<button>'+v+'</button>').join('')+'</div><p aria-live="polite"></p></div></div><div class="chips"><button id="prev" '+(!n?'disabled':'')+'>Назад</button><button class="sel" id="next">'+(n===5?'Интервью':'Далее')+'</button></div><details><summary>Прочитай весь рассказ</summary>'+lines.join(' ')+'</details></div>'
 el.querySelectorAll('.comic button').forEach(x=>x.onclick=()=>el.querySelector('p').textContent=opts[n].split('|')[0]===x.textContent?'Верно!':'Прочитай ещё раз.')
 el.querySelector('#prev').onclick=()=>{n--;paint()};el.querySelector('#next').onclick=()=>{if(n===5)return interview(el);n++;paint()}}
 paint()
}
const previous=route
function shelf(i,arr){return '<div class="shelf">'+arr.map(([k,t])=>link(i+'/'+k,t,'')).join('')+'</div>'}
route=function(){
 let [id,k,x]=location.hash.slice(1).split('/'),i=+id
 if(id==='kr'){previous();if(k&&/^[a-z]+$/.test(k))main.querySelector('iframe').src='kr.html?v=10#'+k+(x&&/^[a-z]+$/.test(x)?'/'+x:'');return}
 if(!lessons[i-1])return previous()
 const tabs={words:'Слова',rules:'Правила',tasks:'Задания'},custom={tic:'Крестики-нолики',order:'Собери фразы',talk:'Интервью с Фэнфэном',story:'Комикс о Фэнфэне',quiz:'Ma или shénme?'}
 if(k&&!tabs[k]&&!custom[k]){
 previous();let bar=main.querySelector('.bar');if(bar){bar.querySelector('a').href='#'+i+'/tasks';bar.querySelector('a').textContent='‹ Задания';bar.querySelectorAll('a').forEach((a,j)=>{if(j&&a.textContent==='Назад')a.remove()});if(main.querySelector('iframe'))bar.querySelector('strong')?.remove()}return}
 main.className='';main.dataset.page=k||id;scrollTo(0,0);try{localStorage.setItem('lastLesson',i)}catch{}
 const up=!k?'list/0':custom[k]?i+'/tasks':x?i+'/rules':i
 main.innerHTML=link(up,'‹ '+(!k?'Все уроки':custom[k]?'Задания':x?'Правила':'Урок '+i),'silk')+(!k?'<div class="hero">'+art(i)+'<div><small>Урок '+i+'</small><h1>'+lessons[i-1][0]+'</h1></div></div>':(k==='rules'&&x?'':'<h1 class="pagetitle">'+(tabs[k]||custom[k])+'</h1>'))+'<div id="work"></div>'
 let w=main.querySelector('#work')
 if(!k){w.innerHTML=shelf(i,Object.entries(tabs));return}
 if(k==='words'){practice(i,k);return}
 if(k==='rules'){
 if(topics[x])return explain(w,x)
 let rule=lessons[i-1][2]||mini[i]
 w.innerHTML=(rule?'<div class="paper">'+rule.split('|').join('<br>')+'</div>':'')+shelf(i,unitRules[i].split(' ').map(a=>['rules/'+a,topics[a][0]]).concat([['order','Собери фразы урока']]))
 return}
 if(k==='tasks'){
 let items=[['play','Проверь слова'],['order','Собери фразы'],['tic',custom.tic],['race','Ходилка']]
 if(i>=16)items.unshift(['quiz',custom.quiz]);if(i===17)items.unshift(['story',custom.story],['talk',custom.talk])
 w.innerHTML=shelf(i,items)+(groups[i]||[]).map(([h,...ks])=>'<details class="paper"><summary>'+h+'</summary>'+shelf(i,ks.filter(a=>a!=='game'&&a!==21).map(a=>[a,title(a)]))+'</details>').join('')
 return}
 if(k==='tic')return tic(w,i)
 if(k==='story')return story(w);if(k==='talk')return interview(w)
 if(k==='quiz')return reader(w,'quiz',questionDrill)
 reader(w,'order',mix([...KR_DATA.build.filter(t=>t.unit===i).map(t=>[t.answer,t.ru]),...(extra[i]?extra[i].split('|').map(v=>v.split('/').reverse()):[])]))
}
onhashchange=route;route()

function interview(el,n=0){
 const q=[
 ['Fēngfēng xǐhuan chī shénme?','Tā xǐhuan chī miàntiáo, jiǎozi, mǐfàn.','Tā yǒu liǎng běn shū.','Tā shì xuésheng.'],
 ['Tā xǐhuan chī jiǎozi ma?','Xǐhuan.','Bù xǐhuan.','Méiyǒu.'],
 ['Fēngfēng yǒu shénme?','Tā yǒu yì zhī hēi māo, liǎng běn shū, shí zhī qiānbǐ.','Tā xǐhuan shàngxué.','Tā yǒu liǎng zhī māo.'],
 ['Tā yǒu méiyǒu shū?','Yǒu. Tā yǒu liǎng běn shū.','Méiyǒu.','Tā yǒu sān běn shū.']
 ][n]
 el.innerHTML='<div class="paper"><div class="comic"><div class="talkpic" style="background-position:'+(n<2?0:100)+'% 0"></div><div><small>Интервью · '+(n+1)+' / 4</small><h2>'+q[0]+'</h2><div class="chips">'+mix(q.slice(1)).map(x=>'<button>'+x+'</button>').join('')+'</div><p aria-live="polite"></p></div></div><button id="again">К рассказу</button> <button class="sel" id="more">'+(n===3?'Сначала':'Далее')+'</button></div>'
 el.querySelectorAll('.chips button').forEach(x=>x.onclick=()=>{el.querySelector('p').textContent=x.textContent===q[1]?'Верно!':n%2?'Ответь «да» или «нет».':'Назови то, о чём спрашивают.'})
 el.querySelector('#again').onclick=()=>story(el)
 el.querySelector('#more').onclick=()=>interview(el,(n+1)%4)
}
