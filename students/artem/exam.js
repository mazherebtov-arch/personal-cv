for(let [py,ru] of [['shénme','что, какой'],['shéi','кто'],['jǐ','сколько'],['shéi de','чей'],['Ālìsà','Алиса'],['Fēngfēng','Фэнфэн']])data.words.push({py,ru,lessons:py==='Fēngfēng'?[17]:py==='Ālìsà'?[16]:[]})
const plainMode=mode, regularList=list,regularHeader=sectionHeader,regularOptions=options,standard=render,regularHome=home
const sub=()=>location.hash.slice(1).split('/'),exam=()=>MOCKS[sub()[0]],part=()=>sub()[1]
const tasksKR={write:'Напиши графемы по чертам',translate:'Переведи на китайский',build:'Расставь слова',han:'Прочитай сочетания'}
mode=()=>exam()&&tasksKR[part()]?part():plainMode()
const normalPositions=state.positions
list=m=>exam()&&tasksKR[m]?exam()[m]:regularList(m)
sectionHeader=m=>exam()?'<nav>'+b('‹ '+exam().name,'data-open="'+sub()[0]+'"')+'</nav><h1>'+tasksKR[m]+'</h1>':regularHeader(m)
options=()=>exam()?'<div class="toolbar">'+(part()==='write'?b('Обновить девять','data-newnine'):'')+pager()+'</div>':regularOptions()
function group(title,arr){return '<h2>'+title+'</h2><div class="deck">'+arr.map(([k,t,d])=>b('<strong>'+t+'</strong>'+(d?'<span>'+d+'</span>':''),'data-open="'+k+'"','card')).join('')+'</div>'}
home=()=>{
 regularHome()
 root.querySelector('.home-hero').insertAdjacentHTML('afterend',group('Правила и практика',[['rules','Все правила','От объяснения к заданию'],['rules/quiz','Ma или shénme?','Выбери, как спросить']])+group('Пробная контрольная',Object.entries(MOCKS).map(([k,t])=>[k,t.name,'4 задания'])))
}
const topKR=(to='home',title='Подготовка к КР')=>'<nav>'+b('‹ '+title,'data-open="'+to+'"')+'</nav>'
const extraRead={'勹':'bao','亠':'tou','冖':'mi','厂':'han chang','卩':'jie','冂':'jiong','凵':'kan','廴':'yin','冫':'bing','匸':'xi','匚':'fang'}
let toneChoice=''
function matches(t,query){
 let py=plain(t.py||extraRead[t.char]||'').replace(/ü/g,'u')
 return (!toneChoice||t.py?.toLowerCase().includes(toneChoice))&&(py.includes(query)||py.replace(/\s/g,'').includes(query.replace(/\s/g,''))||plain(t.ru).includes(query)||t.char===query)
}
function tones(){
 const box=root.querySelector('#search');if(!box)return
 let bar=root.querySelector('.tones');if(!bar){bar=document.createElement('div');bar.className='tones';box.closest('.toolbar').after(bar)}
 const q=plain(box.value.trim()),set=new Set()
 if(q)(mode()==='words'?data.words:data.graphs).forEach(t=>{for(let w of (t.py||'').toLowerCase().split(/[ ()]+/)){if(plain(w)===q)set.add(w)}})
 bar.innerHTML=set.size<2?'':['',...set].map(w=>b(w||'Все тоны','data-pitch="'+w+'"',w===toneChoice?'sel':'')).join('')
}
root.addEventListener('input',e=>{if(e.target.id==='search')toneChoice=''},true)
root.addEventListener('input',e=>{if(e.target.id==='search')tones()})
root.addEventListener('click',e=>{
 let d=e.target.closest('button')?.dataset;if(!d)return
 if('pitch'in d){toneChoice=d.pitch;render()}
 else if('newnine'in d){
 let a=exam(),old=a.write.map(t=>t.char)
 state.nines??={};state.nines[sub()[0]]=mix(data.graphs.filter(g=>!old.includes(g.char))).slice(0,9).map(g=>g.char)
 state.positions.write=0
 for(let k of Object.keys(state.records))if(k.startsWith('write:'+sub()[0]+'-'))delete state.records[k]
 render()
 }else if(!('open'in d||'home'in d)&&['rules','classroom','homework'].includes(sub()[0])&&(!tasksKR[part()]||part()==='han'))return
 else return
 e.stopImmediatePropagation()
},true)
function hanRead(){
 let a=exam().han,n=state.positions.han||0
 root.innerHTML=sectionHeader('han')+'<div class="paper"><small>'+(n+1)+' / '+a.length+'</small><h2 class="hanzi">'+a[n][0]+'</h2>Выбери перевод.<div class="chips">'+mix(a.map(t=>t[1])).map(s=>'<button>'+s+'</button>').join('')+'</div><p aria-live="polite"></p><button id="hn">Далее</button></div>'
 root.querySelectorAll('.chips button').forEach(x=>x.onclick=()=>{root.querySelector('p').textContent=x.textContent===a[n][1]?'Верно! '+a[n][2]:'Попробуй ещё раз.'})
 root.querySelector('#hn').onclick=()=>{state.positions.han=(n+1)%a.length;save();hanRead()}
}
render=function(){
 const [id,k]=sub(),a=exam()
 state.mockPositions??={}
 state.positions=a?(state.mockPositions[id]??={}):normalPositions
 if(id==='rules'){
 root.innerHTML=topKR(k?'rules':'home',k?'Все правила':'Подготовка к КР')+'<div id="book"></div>'
 let w=root.querySelector('#book')
 if(k==='quiz')return reader(w,'quiz',questionDrill)
 if(topics[k])return explain(w,k)
 w.innerHTML='<h1>Правила</h1>'+group('Общие вопросы',[['rules/ma',topics.ma[0]],['rules/alt',topics.alt[0]]])+group('Специальные вопросы',[['rules/what',topics.what[0]],['rules/who',topics.who[0]],['rules/quiz','Ma или shénme?']])+group('Как построить предложение',Object.keys(topics).slice(4).map(t=>['rules/'+t,topics[t][0]]))
 return
 }
 if(a){
 if(state.nines?.[id])a.write=state.nines[id].map(c=>({...data.graphs.find(g=>g.char===c),id:id+'-'+c}))
 if(!tasksKR[k]){
 root.innerHTML=topKR()+'<h1>'+a.name+'</h1>'+group('Задания',Object.entries(tasksKR).map(([p,t],i)=>[id+'/'+p,(i+1)+'. '+t,a[p].length+'']))+(id==='homework'?'<div class="paper"><a href="kr-home.pdf" download>Скачать PDF</a></div>':'')
 return}
 if(k==='han')return hanRead()
 }
 standard()
 if(a){root.querySelectorAll('.pager')[1]?.remove();let keys=Object.keys(tasksKR),next=keys[keys.indexOf(k)+1]
 root.insertAdjacentHTML('beforeend','<div class="actions">'+b('Перейти к заданию '+(keys.indexOf(k)+2),'data-open="'+id+'/'+next+'"')+'</div>')}
 tones()
}
window.onhashchange=()=>{toneChoice='';state.search='';render();scrollTo(0,0)}
render()
