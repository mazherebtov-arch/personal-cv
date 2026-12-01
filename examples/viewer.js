'use strict';
(() => {
 const params=new URLSearchParams(location.search),lang=params.get('lang')==='zh'?'zh':'ru';
 const catalog=window.maximExamples,copy=catalog.copy[lang],item=catalog.items.find(x=>x.id===params.get('lesson'));
 const at=id=>document.getElementById(id),material=at('material');
 let mode=params.get('mode')==='homework'?'homework':'lesson',pages=[],index=0,request=0;
 document.documentElement.lang=lang;
 at('back').textContent=copy.back;at('title').textContent=item?.title[lang]||copy.error;document.title=at('title').textContent+' | '+(lang==='zh'?'马克西姆':'Максим');
 at('modes').setAttribute('aria-label',lang==='zh'?'教学资料':'Учебные материалы');
 document.querySelector('[data-mode=lesson]').textContent=copy.presentation;document.querySelector('[data-mode=homework]').textContent=copy.worksheet;
 for(const [id,key] of [['previous','previous'],['next','next'],['page-label','page'],['download','download']])at(id).textContent=copy[key];
 at('status').textContent=copy.loading;
 function display(){
  const page=pages[index];if(!page)return;
  material.replaceChildren();const image=new Image();image.src=`${item.id}/${page.image}`;image.alt=page.text||`${copy.page} ${index+1}`;image.decoding='async';material.append(image);material.scrollTop=0;
  at('previous').disabled=index===0;at('next').disabled=index===pages.length-1;at('page').value=String(index);at('count').textContent=`${index+1} / ${pages.length}`;
 }
 async function load(){
  const token=++request;
  if(!item){material.textContent=copy.error;material.setAttribute('aria-busy','false');at('modes').hidden=true;return;}
  at('paging').hidden=true;at('download').hidden=true;material.classList.toggle('is-interactive',mode==='lesson'&&item.type==='html');
  for(const button of document.querySelectorAll('[data-mode]'))button.setAttribute('aria-pressed',String(button.dataset.mode===mode));
  material.setAttribute('aria-busy','true');material.textContent='';
  if(mode==='lesson'&&item.type==='html'){
   const frame=document.createElement('iframe');frame.src=`${item.id}/index.html`;frame.title=item.title[lang];frame.allowFullscreen=true;frame.setAttribute('sandbox','allow-scripts allow-same-origin allow-forms allow-downloads allow-popups');frame.onload=()=>material.setAttribute('aria-busy','false');material.append(frame);return;
  }
  try{
   if(!window.maximExamplePages?.[item.id])await new Promise((resolve,reject)=>{const script=document.createElement('script');script.src=`${item.id}/manifest.js`;script.onload=resolve;script.onerror=reject;document.head.append(script);});
   if(token!==request)return;pages=window.maximExamplePages[item.id][mode==='homework'?'homework':'lesson'];index=0;
   at('page').replaceChildren(...pages.map((_,i)=>new Option(String(i+1),String(i))));at('paging').hidden=false;
   at('download').href=`${item.id}/${mode==='homework'?'homework':'lesson'}.pdf`;at('download').hidden=false;
   display();material.setAttribute('aria-busy','false');
  }catch{if(token===request){material.textContent=copy.error;material.setAttribute('aria-busy','false');}}
 }
 document.querySelectorAll('[data-mode]').forEach(button=>button.addEventListener('click',()=>{mode=button.dataset.mode;params.set('mode',mode);history.replaceState(null,'','?'+params);load();}));
 at('previous').addEventListener('click',()=>{if(index>0){index--;display();}});at('next').addEventListener('click',()=>{if(index<pages.length-1){index++;display();}});at('page').addEventListener('change',()=>{index=Number(at('page').value);display();});
 document.addEventListener('keydown',event=>{if(at('paging').hidden||event.target.matches('select,button,a'))return;if(event.key==='ArrowRight')at('next').click();if(event.key==='ArrowLeft')at('previous').click();});
 load();
})();
