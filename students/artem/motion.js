(()=>{
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
 let last
 const root=document.querySelector('#main,#app,main')
 function enter(){
 if(!root||reduce)return
 const id=location.hash+(root.querySelector('h1,h2')?.textContent||'')+(root.querySelector('.view-switch .active,.number-tabs .active,.exercise-nav select')?.textContent||'')
 if(last===id)return
 last=id
 root.animate([{opacity:.93,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:420,easing:'cubic-bezier(.2,.8,.2,1)'})
 }
 if(root){new MutationObserver(enter).observe(root,{childList:true,subtree:true});enter()}
 const cell=k=>document.querySelector('[data-cross="'+k+'"]')
 function line(el){
 let r=rec(),key=el.dataset.cross,ids=LESSON.cross.map((w,i)=>w.cells.some(c=>c.join()===key)?i:-1).filter(i=>i>=0)
 if(!ids.includes(r.crossWord))r.crossWord=ids[0]
 const keys=LESSON.cross[r.crossWord].cells.map(c=>c.join())
 document.querySelectorAll('[data-cross]').forEach(x=>x.style.background=keys.includes(x.dataset.cross)?'#ffe4a6':'')
 document.querySelectorAll('[data-cross-clue]').forEach(x=>x.classList.toggle('active',+x.dataset.crossClue===r.crossWord))
 return [keys,keys.indexOf(key)]
 }
 function fill(el,text,back=false){
 let [keys,n]=line(el)
 if(back&&!el.value&&n)n--
 for(let ch of (back?['']:text.normalize('NFD').replace(/[^a-z]/gi,'').toUpperCase())){
 const x=cell(keys[n]);rec().cross[keys[n]]=x.value=ch;x.classList.remove('good','bad')
 if(back||n===keys.length-1)break
 n++
 }
 rec().checked=false;save();cell(keys[n]).focus();cell(keys[n]).select()
 }
 for(let type of ['focusin','keydown','beforeinput','input','paste','click'])document.addEventListener(type,e=>{
 const x=e.target
 if(!x.matches?.('input[data-cross]'))return
 if(type==='focusin'||type==='click'){line(x);x.select();return}
 const back=type==='keydown'&&e.key==='Backspace'||type==='beforeinput'&&e.inputType==='deleteContentBackward'
 if(type==='keydown'&&!back)return
 if(type==='beforeinput'&&!back&&!e.data)return
 e.preventDefault();e.stopImmediatePropagation()
 fill(x,type==='paste'?e.clipboardData.getData('text'):e.data||x.value,back)
 },true)
 let lastBoard

 document.addEventListener('click',e=>{
 const item=e.target.closest('.range,.view-switch button,.number-tabs button,.number-ranges button')
 if(!item||reduce)return
 const prev=item.parentNode.querySelector('.active,.on')
 if(!prev||prev===item)return
 const a=prev.getBoundingClientRect(),b=item.getBoundingClientRect()
 const ghost=document.createElement('span')
 ghost.style.cssText='position:fixed;z-index:10;pointer-events:none;border-radius:14px;background:#287b61;opacity:.34;top:'+a.top+'px;left:'+a.left+'px;width:'+a.width+'px;height:'+a.height+'px'
 document.body.append(ghost)
 ghost.animate([{transform:'none'},{transform:'translate('+(b.x-a.x)+'px,'+(b.y-a.y)+'px)',opacity:0}],{duration:440,easing:'ease-in-out'}).onfinish=()=>ghost.remove()
 },true)

 function animateBoard(){
 let board=document.querySelector('.game-board,.number-game-board')
 if(!board){lastBoard=null;return}
 const cells=[...board.querySelectorAll('button')]
 const flags=cells.map(c=>!!c.querySelector('[data-animal],.pet'))
 if(lastBoard&&!reduce)cells.forEach((c,i)=>{
 if(flags[i]&&!lastBoard[i]){
 const piece=c.querySelector('[data-animal],.pet'),r=c.getBoundingClientRect(),p=board.getBoundingClientRect()
 piece.animate([{transform:'translate('+(p.left-r.left)+'px,'+(p.top-r.top)+'px) scale(.55)'},{transform:'translateY(-13px)'},{transform:'none'}],{duration:570,easing:'ease-out'})
 }
 })
 lastBoard=flags
 }
 if(root){new MutationObserver(animateBoard).observe(root,{childList:true,subtree:true});animateBoard()}
})()
