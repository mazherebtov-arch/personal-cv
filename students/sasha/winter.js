const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],join=(a,f)=>a.map(f).join(''),mix=a=>{let b=a.slice();for(let i=b.length-1;i;i--){let j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b},key='sasha-winter-v1',state=JSON.parse(localStorage.getItem(key)||'{}'),save=()=>localStorage.setItem(key,JSON.stringify(state)),main=$('main'),btn=(x,a,c='')=>`<button class="${c}" onclick="${a}">${x}</button>`,art=i=>`<i style="background-position:${i%4*100/3}% ${Math.floor(i/4)*50}%"></i>`, han=(x,p)=>`<ruby lang="zh">${x}<rt>${p}</rt></ruby>`
const names=['Видео','Словарь','По рассказу','Правила','Собери фразу','Вставь слово','Мемо','Тир-лист','Кроссворд','Поговорим','Переведи','Угадай занятие','Рассказ','Мой словарь','По видео'],pics=[11,0,3,4,2,5,7,9,8,1,10,6,3,4,9]
let mode,n,limit,selected=-1,epoch=0
function go(i,k){epoch++;lookup=[];mode=i;n=k??state[i]??0;state[i]=n;save();selected=-1;$('#back').href=i<0?'index.html':'#menu';$('#back').textContent=i<0?'‹ Уроки':'‹ Новый год';$('#title').textContent=i<0?'新年快乐！':names[i];main.className=i===3?'retro':'';main.innerHTML='';if(i<0){main.innerHTML='<div class="tiles">'+join([0,1,14,3,5,4,6,7,8,9,10,11,12,2],j=>btn(art(pics[j])+names[j],'openPart('+j+')'))+'</div>';return}
;[video,dict,question,grammar,question,question,memo,tier,cross,question,question,question,storyPage,dict,question][i]();window.scrollTo(0,0)}
function openPart(i){location.hash=i}
function route(){let a=location.hash.slice(1);go(names[+a]&&a!==''?+a:-1)}
onhashchange=route
function toggle(){state.py=!state.py;document.body.classList.toggle('py',state.py);$('#py').setAttribute('aria-pressed',!!state.py);save()}
function frame(count,html,step=1){limit=count;main.innerHTML='<article>'+html+'</article><footer>'+btn('‹','go(mode,n-1)','prev')+'<strong>'+(n+1)+' / '+count+'</strong>'+btn(n+1===count?'Готово':'Дальше ›',n+1===count?"location.hash=\'menu\'":'go(mode,n+1)')+'</footer>';$('.prev').disabled=!n}
const stamp=t=>Math.floor(t/60)+':'+String(t%60).padStart(2,'0')
const movie=window.winterMovie
const hasVideo=!!(movie?.src&&movie.cues?.length)
const bankKey='sasha-personal-words-v1'
const readBank=()=>JSON.parse(localStorage.getItem(bankKey)||'[]')
let lookup=[]
const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const lex=new Map([...words,...extra].map(w=>[w[0],w]))
function token(w){
 if(typeof w==='string'){if(!lex.has(w))return esc(w);w=lex.get(w)}
 const i=lookup.push(w)-1
 return btn(han(esc(w[0]),esc(w[1])),'meaning('+i+')','word')
}
function sentence(tokens){
 let out=[]
 for(const w of tokens){
  if(typeof w==='string'&&/[，。？！、：]/.test(w)&&out.length)out[out.length-1]='<span style="white-space:nowrap">'+out.at(-1)+w+'</span>'
  else out.push(token(w))
 }
 return out.join('')
}
function meaning(i){
 const w=lookup[i],d=$('dialog'),v=$('video')
 if(v){d.onclose=v.paused?null:()=>{if(v.isConnected)v.play()};v.pause()}
 const has=()=>readBank().some(x=>x[0]===w[0]&&x[2]===w[2])
 d.innerHTML='<b>'+esc(w[0])+'</b><small>'+esc(w[1])+'</small>'+esc(w[2])+'<p><button id="keep"></button></p>'+btn('好',"this.closest('dialog').close()")
 const update=()=>$('#keep').textContent=has()?'Убрать из словаря':'В мой словарь'
 update();$('#keep').onclick=()=>{localStorage.setItem(bankKey,JSON.stringify(has()?readBank().filter(x=>x[0]!==w[0]||x[2]!==w[2]):[...readBank(),w.slice(0,3)]));update()}
 d.showModal()
}
function video(){
 $("dialog").onclose=null;
 if(!hasVideo){location.hash='12';return}
 main.innerHTML='<article class="cinema"><video playsinline controls preload="metadata"></video><div class="script" lang="zh">'+join(movie.cues,([start,end,tokens],i)=>'<section><button class="stamp" onclick="seek('+i+')">'+stamp(Math.floor(start))+'</button>'+sentence(tokens)+'</section>')+'</div></article>'
 const v=$('video'),box=$('.script'),rows=all('.script section')
 const skip=document.createElement('div')
 skip.className='skip'
 skip.innerHTML=btn('К началу сюжета','seek('+movie.cues.findIndex(x=>x[0]===79.44)+')')+btn('Вопросы по видео','openPart(14)')
 v.before(skip);skip.prepend(v)
 let last=-1,until=0,written=-1
 let initial=state.time||0
 v.onloadedmetadata=()=>{if(initial&&initial<v.duration-1)v.currentTime=initial}
 v.src=movie.src
 rows.forEach((row,i)=>row.onclick=e=>{if(e.target===row)seek(i)})
 for(let e of ['touchstart','wheel'])box.addEventListener(e,()=>until=Date.now()+4500,{passive:true})
 const sync=()=>{
 if(!v.isConnected)return
 let t=v.currentTime,idx=movie.cues.findIndex(([a,b])=>t>=a&&t<b)
 if(Math.floor(t)!==written){state.time=t;written=Math.floor(t);save()}
 if(last===idx)return
 rows[last]?.classList.remove('on');last=idx
 if(idx<0)return
 rows[idx].classList.add('on')
 if(Date.now()>until)box.scrollTo({top:rows[idx].offsetTop-box.clientHeight*.25,behavior:'smooth'})
 }
 window.seek=i=>{until=0;initial=movie.cues[i][0];if(v.readyState){v.currentTime=initial;sync()}v.play()}
 v.ontimeupdate=v.onseeked=sync
}
function storyPage(){ $('dialog').onclose=null;
 main.innerHTML='<article class="reading">'+art(1)+'<h2>相机在哪儿？</h2>'+join(story,line=>'<div lang="zh">'+join(line.split(' '),token)+'</div>')+btn('Викторина ›','openPart(2)')+'</article>'
}
function dict(){
 const own=mode===13,list=own?readBank():[...(movie?.vocab||[]),...words,...hobbies],size=6
 if(n*size>=list.length)n=0
 frame(Math.max(1,Math.ceil(list.length/size)),btn(own?'К словам урока':'Мой словарь · '+readBank().length,'openPart('+(own?1:13)+')')+'<div class="list">'+join(list.slice(n*size,n*size+size),w=>'<section>'+(hobbies.includes(w)?art(hobbies.indexOf(w)):'')+btn(esc(w[0]),'meaning('+(lookup.push(w)-1)+')','entry')+'<small>'+esc(w[1])+'</small>'+esc(w[2])+(w[3]?'<em>Урок '+esc(w[3])+'</em>':'')+'</section>')+'</div>'+(!list.length?'<p>Нажми на слово в рассказе и выбери «В мой словарь».</p>':''))
 $('dialog').onclose=()=>{if(mode===1||mode===13){lookup=[];dict()}}
}
function rule(i){const [title,tip,ex,ru]=rules[i];return '<aside><b>'+title+'</b>'+tip+'<p>'+ex+'</p><small>'+ru+'</small></aside>'}
function grammar(){frame(rules.length,rule(n)+btn('Вставь слово','start(5,'+n*2+')')+btn('Собери фразу','start(4,'+n*3+')'))}
function start(i,j){state[i]=j;save();openPart(i)}
function done(){state['ok'+mode+'-'+n]=true;save()}
function question(){
 const row=({2:quiz,4:build,5:gaps,9:speak,10:build,11:hobbies,14:movie?.quiz})[mode], [q,a,b,c,t]=row[n],guess=mode===11,assemble=mode===4,oral=[9,10].includes(mode)
 let opts=guess?[q,...mix(hobbies.filter(w=>w[0]!==q)).slice(0,2).map(w=>w[0])]:[a,b,c]
 const hint=[4,5,10].includes(mode)?rule(Math.floor(n/(mode===5?2:3))):''
 frame(row.length,hint+(guess?art(n):'')+'<h2>'+(guess?'毛毛在做什么？':assemble||mode===10?a:q)+'</h2>'+(assemble?'<div id="line"></div><div id="bank"></div>':oral?btn('Сверить ответ','reveal()'):'<div class="choices">'+join(mix(opts),x=>btn(x,'pick(this)'))+'</div>')+'<p id="msg" aria-live="polite"></p>'+(mode===2?btn('Прочитать ещё раз','openPart(12)'):mode===14?btn('Послушать · '+stamp(Math.floor(t)),'listen('+t+')'):''))
 window.listen=t=>{state.time=t;save();location.hash=0}
 window.reveal=()=>{$('#msg').textContent=mode===9?a:q.replaceAll(' ','')+'。';done()}
 window.pick=el=>{let ok=el.textContent===(guess?q:a);el.className=ok?'good':'bad';$('#msg').textContent=ok?(guess?a+' · '+b:'对了！'):'再试试！';if(ok){done();all('.choices button').forEach(e=>e.disabled=true);state['answer'+mode+'-'+n]=el.textContent;save()}}
 if(!oral&&!assemble&&state['answer'+mode+'-'+n]){let e=all('.choices button').find(e=>e.textContent===state['answer'+mode+'-'+n]);if(e)pick(e)}
 if(assemble){
 let tokens=q.split(' '),order=mix(tokens),picked=state['line'+n]||[]
 if(order.join(' ')===q)order.reverse()
 for(let x of picked)order.splice(order.indexOf(x),1)
 const chip=x=>btn(x,'move(this)')
 $('#bank').innerHTML=join(order,chip);$('#line').innerHTML=join(picked,chip)
 function check(){let full=!$('#bank').children.length,ok=$('#line').textContent===tokens.join('');$('#msg').textContent=!full?'':ok?'对了！':'Попробуй другой порядок';if(ok)done()}
 window.move=e=>{(e.parentNode.id==='bank'?$('#line'):$('#bank')).append(e);state['line'+n]=all('#line button').map(b=>b.textContent);save();check()}
 check()
 }
 if(state['ok'+mode+'-'+n]&&!oral)$('#msg').insertAdjacentHTML('afterend',btn('Ещё раз','retry()'))
}
function retry(){for(let k of ['ok'+mode+'-'+n,'answer'+mode+'-'+n,...(mode===4?['line'+n]:[])])delete state[k];go(mode,n)}



function memo(){let lock=false,first,turn=epoch,deck=words.concat(hobbies,movie.vocab.slice(0,35)).slice(n*5,n*5+5)
frame(15,'<p>Найди пары слов и переводов.</p><div class="memory">'+join(mix(deck.flatMap(([x,p,r],i)=>[[i,x],[i,r]])),([i,x])=>'<button data-i="'+i+'"><span>'+x+'</span></button>')+'</div><p id="msg"></p>')
all('.memory button').forEach(el=>el.onclick=()=>{if(lock||el.className)return;el.className='open';if(!first){first=el;return}if(first.dataset.i===el.dataset.i){first.className=el.className='good';first=null;if(!$('.memory button:not(.good)'))$('#msg').textContent='太好了！'}else{lock=true;setTimeout(()=>{if(turn!==epoch)return;first.className=el.className='';first=null;lock=false},1050)}})}
function tier(){let ranks=state.ranks??=Array(12).fill(7)
main.innerHTML='<article><p>Что хочется делать на каникулах? Выбери занятие и нажми на ряд.</p>'+join([...'SABCDEF','↺'],(r,j)=>'<div class="rank" data-r="'+j+'" style="--d:'+['#ff939a','#ffc689','#ffe397','#d1ed92','#96dfce','#a9ceff','#dfb6fe','#fff4da'][j]+'">'+btn(r,'place('+j+')')+join(hobbies,([x,p,y],i)=>ranks[i]===j?'<button draggable="true" data-id="'+i+'" title="'+y+'">'+art(i)+han(x,p)+'</button>':'')+'</div>')+'<p id="msg">我最喜欢……，因为……</p></article>'
all('[data-id]').forEach(e=>e.onclick=e.ondragstart=ev=>{selected=+e.dataset.id;all('[data-id]').forEach(b=>b.classList.toggle('on',e===b));$('#msg').textContent=hobbies[selected].join(' · ');ev.dataTransfer?.setData('text/plain',selected);ev.stopPropagation()})
all('.rank').forEach(e=>{e.ondragover=v=>v.preventDefault();e.ondrop=e.onclick=v=>{if(v.target===e||v.type==='drop')place(+e.dataset.r)}})
window.place=j=>{if(selected<0)return;ranks[selected]=j;save();selected=-1;tier()}}
const boards=[[[5,0,-6,1],[6,-2,0,0],[4,-5,2,0],[1,3,-1,1],[3,-3,-2,0],[2,-5,-4,0],[0,5,-3,1]],[[9,-3,0,0],[8,2,-4,1],[11,-1,-2,1],[13,-3,-1,1],[12,-7,3,0],[7,1,-3,0],[10,-1,3,0]],[[17,0,-3,1],[16,-2,0,0],[20,-6,2,0],[14,-3,-2,0],[18,-4,0,1],[15,-3,-7,1],[19,-6,5,0]],[[22,1,-3,1],[24,-3,-1,0],[26,0,1,0],[21,-1,-5,1],[23,-8,-3,0],[25,5,0,1],[27,2,4,0]]]
function cross(){
let a=boards[n],letters=state['c'+n]??={},grid={},minX=Math.min(...a.map(v=>v[1])),minY=Math.min(...a.map(v=>v[2])),width=0,active=0,inp
let rows=a.map(([id,x,y,d],j)=>{let [,p,r]=words[id],s=p.normalize('NFD').replace(/[^a-z]/g,''),keys=[...s].map((l,i)=>{let X=x-minX+i*(1-d),Y=y-minY+i*d,k=X+'_'+Y;width=Math.max(width,X+1);let cell=grid[k]??={X,Y,num:[],ids:[]};if(!i)cell.num.push(j+1);cell.ids.push(j);return k});return {keys,p,r,s,d}})
frame(4,'<p>Выбери слово и напиши пиньинь без тонов.</p><div class="puzzle"><div><div class="grid" style="grid-template-columns:repeat('+width+',1fr)">'+join(Object.entries(grid),([k,v])=>'<button id="c'+k+'" style="grid-area:'+(v.Y+1)+'/'+(v.X+1)+'"><sup>'+v.num.join('/')+'</sup><span></span></button>')+'</div><input id="entry" placeholder="Пиньинь без тонов" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Пиньинь без тонов"></div><div>'+join(rows,(v,j)=>btn((j+1)+(v.d?' ↓ ':' → ')+v.r+' <strong></strong>','focusRow('+j+')','clue'))+'</div></div>')
inp=$('#entry')
const read=v=>v.keys.map(k=>letters[k]||' ').join(''),paint=()=>{Object.keys(grid).forEach(k=>{let b=$('#c'+k);b.classList.toggle('on',rows[active].keys.includes(k));b.lastChild.textContent=letters[k]||''});all('.clue').forEach((b,j)=>{let v=rows[j],done=read(v)===v.s;b.classList.toggle('on',active===j);b.classList.toggle('good',done);b.lastChild.textContent=done?v.p:''});save()}
window.focusRow=(j,focus=true)=>{active=j;let v=rows[j];inp.value=read(v).trimEnd().includes(' ')?'':read(v).trimEnd();inp.maxLength=v.s.length;paint();if(focus){inp.focus({preventScroll:true});inp.select()}}
Object.entries(grid).forEach(([k,v])=>$('#c'+k).onclick=()=>focusRow(v.ids.find(i=>i!==active)??v.ids[0]))
inp.oninput=()=>{let v=rows[active],s=inp.value.toLowerCase().normalize('NFD').replace(/[^a-z]/g,'');inp.value=s;v.keys.forEach((k,i)=>{let other=grid[k].ids.find(j=>j!==active&&read(rows[j])===rows[j].s);if(other===undefined)letters[k]=s[i]||'';else if(s[i])inp.value=inp.value.slice(0,i)+letters[k]+inp.value.slice(i+1)});paint()}
inp.onkeydown=e=>{if(e.key==='Enter')focusRow((active+1)%rows.length)}
focusRow(0,false)}
$('#py').onclick=toggle
document.body.classList.toggle('py',!!state.py);$('#py').setAttribute('aria-pressed',!!state.py);route()
