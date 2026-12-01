'use strict';
// Adapted from DesignBookmark Scramble Text. Same 55 ms flicker and settle cadence.
// The original component uses timers, not springs. Shared spring presets remain in CSS.
(() => {
  const FLICKER=.055, START=.18, STAGGER=.035, JITTER=.28;
  const GLYPHS='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789#%&*+=/<>';
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const seen=new Set(),active=new Set(),observers=new WeakMap();
  const segmenter=new Intl.Segmenter(undefined,{granularity:'grapheme'});
  let frame=null,last=null,clock=0;
  const random=()=>GLYPHS[(Math.random()*GLYPHS.length)|0];
  function finish(state){
    state.node.classList.remove('scramble-running');
    state.overlay.remove();
    state.source.replaceWith(document.createTextNode(state.original));
    state.node.dataset.scramble='settled';
    seen.add(state.key);active.delete(state);
  }
  function tick(now){
    frame=null;
    if(document.hidden){last=null;return;}
    const dt=last===null?0:Math.min((now-last)/1000,1/30);last=now;clock+=dt;
    for(const state of [...active]){
      if(!state.node.isConnected||!state.node.closest('dialog[open]')){finish(state);continue;}
      let pending=0;
      for(const cell of state.cells){
        if(cell.done)continue;
        if(clock>=cell.at){cell.el.textContent=cell.to;cell.el.classList.add('settled');cell.done=true;}
        else {pending++;if(clock>=cell.tick){cell.el.textContent=random();cell.tick=clock+FLICKER;}}
      }
      if(!pending)finish(state);
    }
    if(active.size)frame=requestAnimationFrame(tick);else last=null;
  }
  function start(node,key){
    if(seen.has(key)||reduce.matches||!node.isConnected)return;
    const original=node.textContent;
    if(!original.trim())return;
    const source=document.createElement('span');source.className='scramble-source';source.textContent=original;
    const overlay=document.createElement('span');overlay.className='scramble-overlay';overlay.setAttribute('aria-hidden','true');
    node.replaceChildren(source);node.classList.add('scramble-node');
    const box=node.getBoundingClientRect(),range=document.createRange(),cells=[];
    // Measure real glyph positions, preserving proportional Manrope, CJK, wraps and kerning.
    const probe=document.createElement('span');probe.textContent='M';probe.className='scramble-probe';node.append(probe);
    range.selectNodeContents(probe);
    const inset=range.getBoundingClientRect().top-probe.getBoundingClientRect().top;
    probe.remove();
    let rowTop=null,column=0;
    for(const item of segmenter.segment(original)){
      const {segment,index}=item;
      range.setStart(source.firstChild,index);range.setEnd(source.firstChild,index+segment.length);
      const r=range.getBoundingClientRect();
      if(rowTop===null||Math.abs(r.top-rowTop)>3){rowTop=r.top;column=0;}
      if(!segment.trim())continue;
      const el=document.createElement('span');el.className='scramble-cell';
      el.style.cssText=`left:${r.left-box.left}px;top:${r.top-box.top-inset}px;width:${Math.max(1,r.width)}px`;
      el.textContent=random();overlay.append(el);
      cells.push({el,to:segment,at:clock+START+column*STAGGER+Math.random()*JITTER,tick:clock+FLICKER,done:false});
      column++;
    }
    range.detach();
    if(!cells.length){source.replaceWith(document.createTextNode(original));return;}
    node.append(overlay);node.classList.add('scramble-running');node.dataset.scramble='running';
    active.add({node,key,original,source,overlay,cells});
    if(frame===null){last=null;frame=requestAnimationFrame(tick);}
  }
  function release(dialog){
    observers.get(dialog)?.disconnect();
    for(const state of [...active])if(dialog.contains(state.node))finish(state);
  }
  async function reveal(dialog,language){
    release(dialog);
    await document.fonts.ready;
    if(!dialog.open)return;
    const observer=new IntersectionObserver(entries=>{
      for(const entry of entries){if(!entry.isIntersecting)continue;observer.unobserve(entry.target);start(entry.target,entry.target.dataset.scrambleKey);}
    },{root:dialog,threshold:.05});
    observers.set(dialog,observer);
    for(const node of dialog.querySelectorAll('.window-content h1,.window-content h2,.window-content h3,.window-content p,.window-content li,.window-content .price strong')){
      if(node.children.length||!node.textContent.trim())continue;
      const key=language+':'+dialog.id+':'+node.textContent;
      node.dataset.scrambleKey=key;
      if(seen.has(key)||reduce.matches){node.dataset.scramble='settled';continue;}
      observer.observe(node);
    }
  }
  reduce.addEventListener('change',()=>{if(reduce.matches)for(const state of [...active])finish(state);});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&active.size&&frame===null){last=null;frame=requestAnimationFrame(tick);}});
  window.addEventListener('resize',()=>{for(const state of [...active])finish(state);});
  document.addEventListener('pointerdown',event=>{for(const state of [...active])if(state.node.contains(event.target))finish(state);});
  window.ScrambleText={reveal,release,settle:()=>{for(const state of [...active])finish(state);},timing:{flicker:FLICKER,start:START,stagger:STAGGER,jitter:JITTER}};
})();
