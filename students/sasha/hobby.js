const parse=s=>s.split('\n').map(l=>l.split('/'))
const hobbies=parse(`看表情包/kàn biǎoqíngbāo/смотреть мемы
玩电脑游戏/wán diànnǎo yóuxì/играть на компьютере
练柔道/liàn róudào/заниматься дзюдо
游泳/yóuyǒng/плавать
学中文/xué Zhōngwén/учить китайский
拍照/pāizhào/фотографировать
爬山/páshān/ходить в горы
听音乐/tīng yīnyuè/слушать музыку
睡到中午/shuì dào zhōngwǔ/спать до обеда
吃夜宵/chī yèxiāo/перекусывать ночью
尊重小蜜蜂/zūnzhòng xiǎo mìfēng/уважать пчёлок
只吃薯片/zhǐ chī shǔpiàn/есть только чипсы`)
const words=parse(`爱好/àihào/хобби
拍照/pāizhào/фотографировать/5
感兴趣/gǎn xìngqù/интересоваться/5
相机/xiàngjī/фотоаппарат/4
特别/tèbié/особенно/4
欢迎/huānyíng/приветствовать/4
除了/chúle/кроме/4
花园/huāyuán/сад/3
用/yòng/использовать/2
方便/fāngbiàn/удобный/2
应该/yīnggāi/следует, должно быть/1
发现/fāxiàn/заметить, обнаружить/1
以前/yǐqián/раньше, до/6
刚刚/gānggāng/только что/18
如果/rúguǒ/если/6
更/gèng/ещё больше/7
为了/wèile/ради, для того чтобы/9
世界/shìjiè/мир/9
主要/zhǔyào/главным образом/9
当然/dāngrán/конечно/10
生活/shēnghuó/жизнь/11
常常/chángcháng/часто/12
来自/láizì/быть родом из/13
文化/wénhuà/культура/13
视频/shìpín/видео/14
然后/ránhòu/затем/14
关于/guānyú/о, насчёт/16
可爱/kě’ài/милый/16
国家/guójiā/страна/17
比如/bǐrú/например/17
了解/liǎojiě/узнать, понимать/17
回答/huídá/отвечать/17
自拍/zìpāi/делать селфи
水培/shuǐpéi/выращивание в воде
牛油果/niúyóuguǒ/авокадо
旅行/lǚxíng/путешествовать
水平/shuǐpíng/уровень/5
难看/nánkàn/некрасивый/5
终于/zhōngyú/наконец/5
比较/bǐjiào/сравнивать, довольно/5
机场/jīchǎng/аэропорт
行李/xíngli/багаж/1
宾馆/bīnguǎn/гостиница/4
搬家/bānjiā/переезжать/3
菜单/càidān/меню/2
照片/zhàopiàn/фотография/1
照相/zhàoxiàng/фотографировать/5
音乐/yīnyuè/музыка/5`)
const extra=parse(`毛毛/Máomao/Мао Мао
你/nǐ/ты
有/yǒu/иметь
什么/shénme/какой, что
老师/lǎoshī/учитель
我/wǒ/я
对/duì/по отношению к
很/hěn/очень
给/gěi/для, кому
您/nín/Вы
照/zhào/сделать снимок
一/yì/один
张/zhāng/счётное слово для фото
吧/ba/давай
这/zhè/этот
怎么/zěnme/как же
没有/méiyǒu/нет
耳朵/ěrduo/уши
的/de/показывает принадлежность
呢/ne/а где же?
太/tài/слишком
长/cháng/длинный
了/le/частица завершения или усиления
再/zài/ещё раз
看/kàn/смотреть
这次/zhè cì/на этот раз
只/zhǐ/только
哈哈/hāha/ха-ха
我们/wǒmen/мы
还是/háishi/лучше уж
一起/yìqǐ/вместе
都/dōu/все, оба
在/zài/находиться
里/lǐ/внутри
好看/hǎokàn/красивый
啊/a/эмоциональная частица`)
const comic=['毛毛 ， 你 有 什么 爱好 ？','老师 ， 我 对 拍照 很 感兴趣 ！','我 给 您 照 一 张 吧 ！','这 张 照片 怎么 没有 耳朵 ？','我 的 耳朵 呢 ？','您 的 耳朵 太 长 了 ！ 再 照 一 张 吧 ！','看 ！ 这次 有 耳朵 了 ！','怎么 只 有 耳朵 啊 ？','哈哈 ， 我们 还是 一起 自拍 吧 ！']
const quiz=parse(`佳佳问了什么？/你有什么爱好？/你什么时候搬家？/你去哪家宾馆？/25
学生给佳佳画了什么？/佳佳和电饭煲/佳佳和小猫/佳佳和飞机/25
佳佳最大的爱好是什么？/拍照/听音乐/游泳/75
她喜欢给谁拍照？/女儿/老师/司机/75
她喜欢自拍吗？/喜欢/不喜欢/没说/75
她为什么买了第二个相机？/学家庭摄影/去机场/学游泳/137
她平时为什么用手机拍照？/又快又方便/没有相机/手机比较大/191
第二个爱好是什么？/水培/爬山/练柔道/191
她最喜欢在水里种什么？/牛油果/土豆/葱/221
她还想在哪儿种菜？/花园里/飞机上/宾馆里/277
第三个爱好是什么？/旅行/玩电脑游戏/做饭/277
她最喜欢中国的哪个省？/云南/甘肃/贵州/361
她去过欧洲吗？/去过/没去过/没说/376
旅行让她了解了什么？/不同的文化/怎么用相机/怎么游泳/376
什么没能变成她的爱好？/运动/旅行/拍照/409
最后她想知道什么？/大家的爱好/大家的名字/大家的工作/409`)
const build=parse(`你 有 什么 爱好/Какие у тебя увлечения
我 对 拍照 很 感兴趣/Я очень интересуюсь фотографией
她 最 喜欢 自拍/Больше всего она любит делать селфи
我 常常 用 手机 拍照/Я часто фотографирую на телефон
这 是 我 的 相机/Это мой фотоаппарат
请 你 给 我 照 一张相/Пожалуйста, сфотографируй меня
你 觉得 哪张 照片 好看/Какой снимок тебе нравится
这张 照片 有点儿 难看/Этот снимок немного неудачный
我 想 再 拍 一张/Хочу снять ещё раз
他 拍照 的 水平 很 高/Он отлично фотографирует
她 的 第二个 爱好 是 水培/Её второе увлечение — выращивание растений в воде
我 也 想 有 一个 花园/Я тоже хочу иметь сад
你 去过 哪些 国家/В каких странах ты бывал
我 想 去 云南 旅行/Я хочу поехать в Юньнань
旅行 让 我 了解 了 不同的文化/Благодаря путешествиям я познакомился с разными культурами
我 一边 听音乐 一边 看照片/Я слушаю музыку и одновременно смотрю фото
我 把 相机 放在 行李箱里 了/Я положил фотоаппарат в чемодан
我们 终于 到 机场 了/Мы наконец добрались до аэропорта
除了 游泳 以外 我 还 喜欢 练柔道/Помимо плавания я люблю заниматься дзюдо
毛毛 总是 睡到 中午/Мао Мао всегда спит до полудня
这只 猫 只 吃 薯片/Этот кот ест только чипсы
老师 也 喜欢 看表情包/Учитель тоже любит смотреть мемы
我们 一起 去 爬山 吧/Давай вместе пойдём в горы
我 想 给 小蜜蜂 拍照/Хочу сфотографировать пчёлку`)
const gaps=parse(`我对拍照很___。/感兴趣/兴趣/水平
这张照片太___了，再拍一张吧！/难看/方便/喜欢
他每天练习，拍照的___越来越高了。/水平/水培/照片
请给我照一___相。/张/双/封
我喜欢看植物在水里长大，我的爱好是___。/水培/水平/音乐
我用手机给自己拍照，这就是___。/自拍/旅行/游泳
___游泳以外，我还喜欢爬山。/除了/为了/关于
等了两个小时，飞机___来了。/终于/以前/正在
我把___放进了行李箱，到了山上就能拍照了。/相机/菜单/机票
我一边听___，一边看照片。/音乐/相机/花园
我想去别的___旅行，了解那里的文化。/国家/照片/视频
___明天天气好，我们就去爬山。/如果/为了/然后
我___一到家就听音乐，每天都这样。/总是/终于/除了
这双___太小了，我穿不了。/鞋/大衣/相机
我刚刚收到一___邮件。/封/张/双
他___吃薯片，别的东西都不吃。/只/也/又`)
const speak=parse(`你有什么爱好？/我的爱好是游泳。
你对拍照感兴趣吗？/我对拍照不太感兴趣。
你喜欢自拍还是给朋友拍照？/我比较喜欢给朋友拍照。
你觉得老师拍照的水平怎么样？/老师拍照的水平很高！
如果照片不好看，你会怎么说？/请再给我照一张吧！
你什么时候练柔道？/我星期六去练柔道。
你觉得练柔道累不累？/累得很，但是很有意思。
除了柔道以外，你还喜欢什么运动？/我还喜欢游泳。
你想去哪里旅行？为什么？/我想去云南，因为我喜欢爬山。
你去旅行的时候带什么？/我带手机和相机。
你喜欢一边听音乐一边做什么？/我喜欢一边听音乐一边画画。
如果你有一个花园，你想种什么？/我想种牛油果。
你想跟毛毛一起做什么？/我想跟它一起玩电脑游戏。
睡到中午算爱好吗？/当然算！这是我最大的爱好。
你觉得只吃薯片好吗？/不好，我还想吃饺子！
如果老师只拍到了你的耳朵，你会说什么？/老师，我的脸呢？`)
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],join=(a,f)=>a.map(f).join(''),mix=a=>{let b=a.slice();for(let i=b.length-1;i;i--){let j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b},key='mao-hobby-2',state=JSON.parse(localStorage.getItem(key)||'{}'),save=()=>localStorage.setItem(key,JSON.stringify(state)),main=$('main'),btn=(x,a,c='')=>`<button class="${c}" onclick="${a}">${x}</button>`,art=i=>`<i style="background-position:${i%4*100/3}% ${Math.floor(i/4)*50}%"></i>`, han=(x,p)=>`<ruby lang="zh">${x}<rt>${p}</rt></ruby>`
const names=['Видео','Словарь','Викторина','Комикс','Собери фразу','Вставь слово','Мемо','Тир-лист','Кроссворд','Поговорим','Переведи','Угадай хобби'],pics=[5,4,0,6,2,7,1,10,8,9,3,11]
let mode,n,limit,selected=-1,epoch=0
function go(i,k){epoch++;mode=i;n=k??state[i]??0;state[i]=n;save();selected=-1;$('#back').href=i<0?'index.html':'#menu';$('#back').textContent=i<0?'‹ Уроки':'‹ Моё хобби';$('#title').textContent=i<0?'我的爱好':names[i];main.className=i===3?'retro':'';main.innerHTML='';if(i<0){main.innerHTML='<div class="tiles">'+join(names,(x,j)=>btn(art(pics[j])+x,'openPart('+j+')'))+'</div>';return}
;[video,dict,question,strip,question,question,memo,tier,cross,question,question,question][i]();window.scrollTo(0,0)}
function openPart(i){location.hash=i}
function route(){let a=location.hash.slice(1);go(names[+a]&&a!==''?+a:-1)}
onhashchange=route
function toggle(){state.py=!state.py;document.body.classList.toggle('py',state.py);$('#py').setAttribute('aria-pressed',!!state.py);save()}
function frame(count,html,step=1){limit=count;main.innerHTML='<article>'+html+'</article><footer>'+btn('‹','go(mode,n-1)','prev')+'<strong>'+(n+1)+' / '+count+'</strong>'+btn(n+1===count?'Готово':'Дальше ›',n+1===count?"location.hash=\'menu\'":'go(mode,n+1)')+'</footer>';$('.prev').disabled=!n}
const stamp=t=>Math.floor(t/60)+':'+String(t%60).padStart(2,'0')
function video(){main.innerHTML='<article class="cinema"><div><video controls playsinline preload="metadata" src="hobby.mp4"></video><p><a href="https://www.youtube.com/watch?v=bKwHWyND8pY" target="_blank" rel="noopener">佳佳 · My hobbies ↗</a></p></div><div class="script" lang="zh">'+join(talk,([t,x])=>btn('<small>'+stamp(t)+'</small> '+x,'seek('+t+')'))+'</div></article>'
let v=$('video');v.currentTime=state.time||0;let last=-1;v.ontimeupdate=()=>{state.time=v.currentTime;save();let idx=talk.findLastIndex(([t])=>t<=v.currentTime);if(last!==idx){last=idx;all('.script button').forEach((b,j)=>{b.classList.toggle('on',idx===j);if(idx===j)b.parentNode.scrollTop=b.offsetTop-8})}}}
function seek(t){$('video').currentTime=t;$('video').play()}
function dict(){let list=words.concat(hobbies,parse('别的/biéde/другой/4\n一样/yíyàng/одинаковый/4\n以后/yǐhòu/после/6\n里面/lǐmiàn/внутри\n风景/fēngjǐng/пейзаж\n摄影/shèyǐng/фотография как искусство'));frame(Math.ceil(list.length/6),'<div class="list">'+join(list.slice(n*6,n*6+6),([x,p,r,l],j)=>'<section>'+(n>=8&&n<10?art((n-8)*6+j):'')+'<b lang="zh">'+x+'</b><small>'+p+'</small>'+r+(l?'<em>Урок '+l+'</em>':'')+'</section>')+'</div>')}
const map=new Map([...words,...extra].map(w=>[w[0],w]))
function strip(){main.innerHTML='<div class="strip">'+join(comic,(line,i)=>'<section><div class="scene" style="background-position:'+i%3*50+'% '+Math.floor(i/3)*50+'%"></div><div class="caption">'+join(line.split(' '),x=>map.has(x)?btn(han(x,map.get(x)[1]),"meaning(\'"+x+"\')"):x)+'</div></section>')+'</div>'}
function meaning(x){let [,p,r]=map.get(x);$('dialog').innerHTML='<b>'+x+'</b><small>'+p+'</small>'+r+'<p>'+btn('好',"this.closest(\'dialog\').close()")+'</p>';$('dialog').showModal()}
function question(){let row=({2:quiz,4:build,5:gaps,9:speak,10:build,11:hobbies})[mode], [q,a,b,c,t]=row[n],guess=mode===11,assemble=mode===4,oral=[9,10].includes(mode)
let opts=guess?[q,...mix(hobbies.filter(w=>w[0]!==q)).slice(0,2).map(w=>w[0])]:[a,b,c]
frame(row.length,(guess?art(n):'')+'<h2>'+(guess?'毛毛在做什么？':assemble||mode===10?a:q)+'</h2>'+(assemble?'<div id="line"></div><div id="bank"></div>':oral?btn('Сверить ответ','reveal()'):'<div class="choices">'+join(mix(opts),x=>btn(x,'pick(this)'))+'</div>')+'<p id="msg" aria-live="polite"></p>'+(t?btn('Послушать · '+stamp(+t),'listen('+t+')'):''))
window.listen=t=>{state.time=t;save();location.hash=0}
window.reveal=()=>$('#msg').textContent=mode===9?a:q.replaceAll(' ','')
window.pick=el=>{let ok=el.textContent===(guess?q:a);el.className=ok?'good':'bad';$('#msg').textContent=ok?(guess?a+' · '+b:'对了！'):'再试试！';if(ok)all('.choices button').forEach(e=>e.disabled=true)}
if(assemble){let tokens=q.split(' '),order=mix(tokens);if(order.join(' ')===q)order.reverse();$('#bank').innerHTML=join(order,x=>btn(x,'move(this)'));window.move=e=>{(e.parentNode.id==='bank'?$('#line'):$('#bank')).append(e);$('#msg').textContent=$('#bank').children.length?'':$('#line').textContent===tokens.join('')?'对了！':'Попробуй другой порядок'}}}
function memo(){let lock=false,first,turn=epoch,deck=words.concat(hobbies).slice(n*5,n*5+5)
frame(12,'<div class="memory">'+join(mix(deck.flatMap(([x,p,r],i)=>[[i,x],[i,r]])),([i,x])=>'<button data-i="'+i+'"><span>'+x+'</span></button>')+'</div><p id="msg"></p>')
all('.memory button').forEach(el=>el.onclick=()=>{if(lock||el.className)return;el.className='open';if(!first){first=el;return}if(first.dataset.i===el.dataset.i){first.className=el.className='good';first=null;if(!$('.memory button:not(.good)'))$('#msg').textContent='太好了！'}else{lock=true;setTimeout(()=>{if(turn!==epoch)return;first.className=el.className='';first=null;lock=false},1050)}})}
function tier(){let ranks=state.ranks??=Array(12).fill(7)
main.innerHTML='<article><p>Выбери хобби и нажми на ряд. Почему именно туда?</p>'+join([...'SABCDEF','↺'],(r,j)=>'<div class="rank" data-r="'+j+'" style="--d:'+['#ff939a','#ffc689','#ffe397','#d1ed92','#96dfce','#a9ceff','#dfb6fe','#fff4da'][j]+'">'+btn(r,'place('+j+')')+join(hobbies,([x,p,y],i)=>ranks[i]===j?'<button draggable="true" data-id="'+i+'" title="'+y+'">'+art(i)+han(x,p)+'</button>':'')+'</div>')+'<p id="msg">我最喜欢……，因为……</p></article>'
all('[data-id]').forEach(e=>e.onclick=e.ondragstart=ev=>{selected=+e.dataset.id;all('[data-id]').forEach(b=>b.classList.toggle('on',e===b));$('#msg').textContent=hobbies[selected].join(' · ');ev.dataTransfer?.setData('text/plain',selected);ev.stopPropagation()})
all('.rank').forEach(e=>{e.ondragover=v=>v.preventDefault();e.ondrop=e.onclick=v=>{if(v.target===e||v.type==='drop')place(+e.dataset.r)}})
window.place=j=>{if(selected<0)return;ranks[selected]=j;save();selected=-1;tier()}}
const boards=[[[0,0,-3,1],[7,-2,0,0],[1,3,-5,1],[3,-6,-2,0],[10,-5,-3,1],[9,-10,3,0],[11,-3,-7,1],[8,-8,0,0]],[[45,-4,0,0],[36,0,-4,1],[5,-3,2,0],[46,-1,-3,0],[39,4,-6,1],[37,3,0,1],[38,0,5,0],[47,6,-5,1]],[[40,-3,0,0],[6,0,-1,1],[12,-2,-3,1],[4,-1,3,0],[42,2,-6,1],[43,-2,-5,0],[41,-7,-2,0],[44,-7,2,0]],[[35,0,-3,1],[17,-4,0,0],[33,-2,-2,0],[24,-2,-2,1],[34,4,-3,1],[32,-6,2,0],[23,0,4,0],[20,2,1,1]]]
function cross(){
let a=boards[n],letters=state['c'+n]??={},grid={},minX=Math.min(...a.map(v=>v[1])),minY=Math.min(...a.map(v=>v[2])),width=0,active=0,inp
let rows=a.map(([id,x,y,d],j)=>{let [,p,r]=words[id],s=p.normalize('NFD').replace(/[^a-z]/g,''),keys=[...s].map((l,i)=>{let X=x-minX+i*(1-d),Y=y-minY+i*d,k=X+'_'+Y;width=Math.max(width,X+1);let cell=grid[k]??={X,Y,num:[],ids:[]};if(!i)cell.num.push(j+1);cell.ids.push(j);return k});return {keys,p,r,s,d}})
frame(4,'<div class="puzzle"><div><div class="grid" style="grid-template-columns:repeat('+width+',1fr)">'+join(Object.entries(grid),([k,v])=>'<button id="c'+k+'" style="grid-area:'+(v.Y+1)+'/'+(v.X+1)+'"><sup>'+v.num.join('/')+'</sup><span></span></button>')+'</div><input id="entry" placeholder="Пиньинь без тонов" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Пиньинь без тонов"></div><div>'+join(rows,(v,j)=>btn((j+1)+(v.d?' ↓ ':' → ')+v.r+' <strong></strong>','focusRow('+j+')','clue'))+'</div></div>')
inp=$('#entry')
const read=v=>v.keys.map(k=>letters[k]||' ').join(''),paint=()=>{Object.keys(grid).forEach(k=>{let b=$('#c'+k);b.classList.toggle('on',rows[active].keys.includes(k));b.lastChild.textContent=letters[k]||''});all('.clue').forEach((b,j)=>{let v=rows[j],done=read(v)===v.s;b.classList.toggle('on',active===j);b.classList.toggle('good',done);b.lastChild.textContent=done?v.p:''});save()}
window.focusRow=(j,focus=true)=>{active=j;let v=rows[j];inp.value=read(v).trimEnd().includes(' ')?'':read(v).trimEnd();inp.maxLength=v.s.length;paint();if(focus){inp.focus({preventScroll:true});inp.select()}}
Object.entries(grid).forEach(([k,v])=>$('#c'+k).onclick=()=>focusRow(v.ids.find(i=>i!==active)??v.ids[0]))
inp.oninput=()=>{let v=rows[active],s=inp.value.toLowerCase().normalize('NFD').replace(/[^a-z]/g,'');inp.value=s;v.keys.forEach((k,i)=>{let other=grid[k].ids.find(j=>j!==active&&read(rows[j])===rows[j].s);if(other===undefined)letters[k]=s[i]||'';else if(s[i])inp.value=inp.value.slice(0,i)+letters[k]+inp.value.slice(i+1)});paint()}
inp.onkeydown=e=>{if(e.key==='Enter')focusRow((active+1)%rows.length)}
focusRow(0,false)}
$('#py').onclick=toggle
document.body.classList.toggle('py',!!state.py);$('#py').setAttribute('aria-pressed',!!state.py);route()

