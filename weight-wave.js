'use strict';
// Weight Wave, adapted from DesignBookmark. The original component's constants
// are letter spring 260/22, focus spring 150/22, spread .13 and a 4.6 s sweep.
(() => {
  const LIGHT=300,BOLD=820,SPREAD=.13,CYCLE=4.6;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const segments=new Intl.Segmenter(undefined,{granularity:'grapheme'});
  const active=new Set(),observers=new WeakMap();
  const S=(x,k,c)=>({x,v:0,t:x,k,c});
  const step=(s,dt)=>{const a=-s.k*(s.x-s.t)-s.c*s.v;s.v+=a*dt;s.x+=s.v*dt;};
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  let paused=false,selectionHold=false,frame=null,last=null;
  function values(name,fallback){return (getComputedStyle(document.documentElement).getPropertyValue(name).trim()||fallback).split(/\s+/).map(Number);}
  function stop(state){
    state.node.classList.remove('weight-wave-active');
    state.overlay.remove();active.delete(state);
  }
  function wake(){if(frame===null&&active.size&&!paused&&!selectionHold&&!reduce.matches&&!document.hidden)frame=requestAnimationFrame(tick);}
  function tick(now){
    frame=null;
    if(paused||selectionHold||reduce.matches||document.hidden){last=null;return;}
    const dt=last===null?0:Math.min((now-last)/1000,1/30);last=now;
    for(let i=0;i<4;i++)for(const state of active){
      if(!state.hover){state.t+=dt/4;state.focus.t=-.06+1.12*(.5-.5*Math.cos(state.t*Math.PI*2/CYCLE));}
      step(state.focus,dt/4);for(const cell of state.cells)step(cell.w,dt/4);
    }
    for(const state of [...active]){
      if(!state.node.isConnected||!state.node.closest('dialog[open]')){stop(state);continue;}
      for(const cell of state.cells){
        const d=(cell.centre-state.focus.x)/SPREAD;
        cell.w.t=LIGHT+(BOLD-LIGHT)*Math.exp(-d*d);
        const weight=clamp(cell.w.x,100,900),strength=clamp((weight-LIGHT)/(BOLD-LIGHT),0,1);
        cell.el.style.fontWeight=weight.toFixed(1);
        // Wayward is a static face: keep its file untouched and vary rendered ink.
        if(state.staticFont)cell.el.style.webkitTextStrokeWidth=(strength*.65).toFixed(3)+'px';
        cell.el.style.opacity=(state.opacityFloor+(1-state.opacityFloor)*strength).toFixed(3);
      }
    }
    if(active.size)wake();else last=null;
  }
  function mount(node,language){
    if(paused||selectionHold||reduce.matches||!node.isConnected)return;
    let source=node.querySelector(':scope>.weight-wave-source');
    if(!source){source=document.createElement('span');source.className='weight-wave-source';source.textContent=node.textContent;node.replaceChildren(source);}
    const text=source.textContent;if(!text.trim())return;
    node.classList.add('weight-wave-node');
    const overlay=document.createElement('span');overlay.className='weight-wave-overlay';overlay.setAttribute('aria-hidden','true');
    const box=node.getBoundingClientRect(),range=document.createRange(),cells=[],rows=new Map();
    const lineHeight=parseFloat(getComputedStyle(node).lineHeight)||parseFloat(getComputedStyle(node).fontSize)*1.5;
    const probe=document.createElement('span');probe.className='weight-wave-probe';probe.textContent='M';node.append(probe);
    range.selectNodeContents(probe);const inset=range.getBoundingClientRect().top-probe.getBoundingClientRect().top;probe.remove();
    const [letterK,letterC]=values('--wave-letter-spring','260 22'),[focusK,focusC]=values('--wave-focus-spring','150 22');
    const opacityFloor=node.matches('h1,h2,h3,strong')?.82:.94;
    for(const {segment,index} of segments.segment(text)){
      if(!segment.trim())continue;
      range.setStart(source.firstChild,index);range.setEnd(source.firstChild,index+segment.length);
      const r=range.getBoundingClientRect(),el=document.createElement('span');el.className='weight-wave-glyph';el.textContent=segment;
      el.style.cssText=`left:${r.left-box.left}px;top:${r.top-box.top-inset}px;font-weight:${LIGHT};opacity:${opacityFloor}`;
      const left=r.left-box.left,rowIndex=Math.round((r.top-box.top-inset)/lineHeight);
      if(!rows.has(rowIndex))rows.set(rowIndex,{left,right:left+r.width,top:rowIndex*lineHeight,height:lineHeight});
      const row=rows.get(rowIndex);row.left=Math.min(row.left,left);row.right=Math.max(row.right,left+r.width);
      overlay.append(el);cells.push({el,w:S(LIGHT,letterK,letterC),left,width:r.width,rowIndex,centre:0});
    }
    range.detach();
    for(const cell of cells){const row=rows.get(cell.rowIndex);cell.centre=(cell.left+cell.width/2-row.left)/Math.max(1,row.right-row.left);}
    node.append(overlay);node.classList.add('weight-wave-active');
    active.add({node,source,overlay,cells,rows:[...rows.values()],staticFont:language==='ru'||node.matches('.price strong'),opacityFloor,focus:S(-.2,focusK,focusC),t:0,hover:false});
    wake();
  }
  function release(dialog){
    observers.get(dialog)?.disconnect();
    for(const state of [...active])if(dialog.contains(state.node))stop(state);
    if(!active.size&&frame!==null){cancelAnimationFrame(frame);frame=null;last=null;}
  }
  async function reveal(dialog,language){
    release(dialog);
    await document.fonts.ready;
    if(!dialog.open||paused||selectionHold||reduce.matches)return;
    const observer=new IntersectionObserver(entries=>{
      for(const entry of entries){
        const current=[...active].find(s=>s.node===entry.target);
        if(entry.isIntersecting){if(!current)mount(entry.target,language);}else if(current)stop(current);
      }
    },{root:dialog,threshold:.05});
    observers.set(dialog,observer);
    for(const node of dialog.querySelectorAll('.window-content h1,.window-content h2,.window-content h3,.window-content p,.window-content li,.window-content .price strong')){
      if(!node.textContent.trim()||node.closest('.font-credit'))continue;
      if(node.children.length&&!(node.children.length===1&&node.firstElementChild.classList.contains('weight-wave-source')))continue;
      observer.observe(node);
    }
  }
  function reset(){
    for(const state of [...active])stop(state);
    if(frame!==null){cancelAnimationFrame(frame);frame=null;}last=null;
    const dialog=document.querySelector('.studio-window[open]');if(dialog)reveal(dialog,document.documentElement.lang);
  }
  function setPaused(value){paused=Boolean(value);reset();window.dispatchEvent(new Event('weightwavechange'));}
  document.addEventListener('pointermove',event=>{
    for(const state of active){const r=state.node.getBoundingClientRect(),hover=event.clientX>=r.left&&event.clientX<=r.right&&event.clientY>=r.top&&event.clientY<=r.bottom;if(state.hover&&!hover)state.t=0;state.hover=hover;if(hover){const row=state.rows.find(row=>event.clientY-r.top>=row.top&&event.clientY-r.top<=row.top+row.height)||state.rows[0];state.focus.t=(event.clientX-r.left-row.left)/Math.max(1,row.right-row.left);}}
  },{passive:true});
  document.addEventListener('pointerleave',()=>{for(const state of active){state.hover=false;state.t=0;}});
  document.addEventListener('pointerdown',event=>{if(event.pointerType==='mouse')return;for(const state of active){const r=state.node.getBoundingClientRect();if(event.clientY>=r.top&&event.clientY<=r.bottom){const row=state.rows.find(row=>event.clientY-r.top>=row.top&&event.clientY-r.top<=row.top+row.height)||state.rows[0];state.hover=true;state.focus.t=(event.clientX-r.left-row.left)/Math.max(1,row.right-row.left);}}},{passive:true});
  document.addEventListener('pointerup',event=>{if(event.pointerType!=='mouse')for(const state of active){state.hover=false;state.t=0;}},{passive:true});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){if(frame!==null)cancelAnimationFrame(frame);frame=null;last=null;}else wake();});
  document.addEventListener('selectionchange',()=>{const selection=getSelection(),hold=Boolean(selection&&!selection.isCollapsed&&selection.anchorNode?.parentElement?.closest('.studio-window'));if(hold!==selectionHold){selectionHold=hold;reset();}});
  reduce.addEventListener('change',()=>{reset();window.dispatchEvent(new Event('weightwavechange'));});
  let resizeFrame=null;window.addEventListener('resize',()=>{if(resizeFrame!==null)cancelAnimationFrame(resizeFrame);resizeFrame=requestAnimationFrame(()=>{resizeFrame=null;reset();});});
  window.WeightWave={reveal,release,setPaused,getState:()=>({paused,reduced:reduce.matches,active:active.size,letters:[...active].reduce((n,s)=>n+s.cells.length,0),letterSpring:[260,22],focusSpring:[150,22],cycle:CYCLE,spread:SPREAD})};
})();
