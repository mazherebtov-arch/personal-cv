(() => {
  'use strict';
  const base = 'assets/gift23/';
  const icon = '<svg aria-hidden="true" viewBox="0 0 28 28" width="26" height="26"><path d="M5 12h18v13H5z" fill="#e69d57" stroke="#573d33" stroke-width="1.5" stroke-linejoin="round"/><path d="M3 9h22v5H3z" fill="#f1b878" stroke="#573d33" stroke-width="1.5" stroke-linejoin="round"/><path d="M12 9c-9 0-7-8-3-7 2 .3 4 4 5 7 1-3 3-6.7 5-7 4-1 6 7-3 7l.5 16h-5z" stroke="#573d33" stroke-width="1.5" fill="#b95749" stroke-linejoin="round"/><path d="M5.5 10.5h5m8 0h4.5" stroke="#ffdc9b" fill="none" stroke-linecap="round"/></svg>';
  const sound = '<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20"><path d="M5 10v4h4l5 4V6l-5 4H5zm12-.8a4.5 4.5 0 010 5.6m2-8a8 8 0 010 10.4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const lines = {
    liwu:['礼物','lǐwù','подарок'],
    yes:['这是礼物。','Zhè shì lǐwù.','Это подарок'],
    no:['这不是礼物。','Zhè bú shì lǐwù.','Это не подарок'],
    ask:['这是礼物吗？','Zhè shì lǐwù ma?','Это подарок?']
  };
  const sets = [[true, "Гоша вручает Лилу игрушечную акулу в вязаной шапке. Шапку он связал сам."], [false, "Лилу показывает Гоше свой сапог. Она вытряхивает из него снег перед прогулкой."], [false, "Гоша показывает Лилу снеговика из трёх мандаринов. Это украшение для их общего стола."], [true, "Лилу дарит Гоше носки с морковками. Они ему как раз впору."], [true, "Гоша вручает Лилу золотой кубок за самый громкий «гав»."], [false, "Лилу передаёт Гоше швабру. Сегодня его очередь вытирать лужу."], [false, "Гоша показывает Лилу чайник с усами. Они собираются пить чай из него вместе."], [true, "Лилу вручает Гоше смешную подушку в форме пельменя. Теперь он будет на ней спать."], [false, "Гоша возвращает Лилу её расчёску. Она весь вечер искала её."], [true, "Лилу дарит Гоше фонарь-утку. У него даже светится клюв!"], [true, "Гоша вручает Лилу портрет, на котором она королева в короне из макарон."], [false, "Лилу показывает Гоше свой зонт. Она просто сушит его после снега."], [true, "Гоша дарит Лилу тапочки в форме двух сердитых гусей."], [false, "Лилу просит Гошу подержать кастрюлю. В ней они будут варить суп."], [false, "Гоша показывает Лилу ледяную морковку. Он вытащил её из снеговика, чтобы поправить нос."], [true, "Лилу дарит Гоше трактор из вафель. Колёса у него из печенья."]];
  let phase = 'intro', idx = 0, pending = 0, audio, mounted;
  const src = i => base + String(i+1).padStart(2,'0')+'.webp';
  let goWords;
  function play(key) {
    if(audio) audio.pause();
    const src = base + key + '.mp3';
    if(typeof axStop === 'function') axStop();
    audio = new Audio(src);
    const current=audio;
    return audio.play().catch(() => {
      if(audio===current && mounted?.isConnected && typeof axSpeak==='function') axSpeak(lines[key][0],'zh-CN');
    });
  }
  function stop(){
    clearTimeout(pending);
    if(audio){audio.pause();audio=null;}
  }
  window.addEventListener('hashchange',stop);
  function card(key,cls,attrs=''){
    const [zh, py, ru] = lines[key];
    return '<button type="button" class="'+cls+'" '+attrs+'><strong lang="zh-Hans">'+zh+'</strong><span>'+py+'</span><small>'+ru+'</small></button>';
  }
  function frame(i){
    const c=sets[i];
    return '<figure class="axg23-frame"><img src="'+src(i)+'" alt="" width="780" height="520" fetchpriority="high"><figcaption>'+c[1]+'</figcaption></figure>';
  }
  function preload(){
    if(idx+1<sets.length){const img=new Image();img.src=src(idx+1);}
  }
  function draw(focus=false){
    if(!mounted?.isConnected) return;
    if(phase==='intro'){
      mounted.innerHTML='<section class="axg23 axg23-start"><figure class="axg23-frame axg23-hero"><img src="'+base+'cover.webp" alt="" width="780" height="520" fetchpriority="high"></figure><div class="axg23-paper"><button type="button" class="axg23-word" data-audio="liwu" aria-label="Послушать: 礼物"><strong lang="zh-Hans">礼物</strong><span>lǐwù · подарок</span>'+sound+'</button><div class="axg23-two">'+card('yes','axg23-model','data-audio="yes"')+card('no','axg23-model','data-audio="no"')+'</div><p>Гоша и Лилу по очереди показывают друг другу вещи. Скажи по-китайски, подарок это или нет.</p><button class="axg23-action" type="button" data-start>Начать</button></div></section>';
      mounted.querySelectorAll('[data-audio]').forEach(b=>b.onclick=()=>play(b.dataset.audio));
      mounted.querySelector('[data-start]').onclick=()=>{idx=0;phase='quiz';draw(true);play('ask');};
    } else if(phase==='quiz') {
      mounted.innerHTML='<section class="axg23 axg23-round">'+frame(idx)+'<div class="axg23-paper"><button class="axg23-ask" type="button" aria-label="Послушать вопрос">'+sound+'<strong lang="zh-Hans">这是礼物吗？</strong></button><div class="axg23-two">'+card('yes','axg23-choice','data-answer="yes"')+card('no','axg23-choice','data-answer="no"')+'</div><p class="axg23-feedback" aria-live="polite"></p></div></section>';
      const ask=mounted.querySelector('.axg23-ask');
      ask.onclick=()=>play('ask');
      const fb=mounted.querySelector('.axg23-feedback');
      let locked=false;
      mounted.querySelectorAll('[data-answer]').forEach(b=>b.onclick=()=>{
        if(locked)return;
        const key=b.dataset.answer;
        if((key==='yes')!==sets[idx][0]){
          b.classList.remove('axg23-retry');void b.offsetWidth;b.classList.add('axg23-retry');
          fb.textContent='Прочитай под кадром, что происходит, и попробуй ещё раз.';
          return;
        }
        locked=true;
        b.classList.add('axg23-correct');
        fb.textContent='Верно! Повтори вслух.';
        mounted.querySelectorAll('[data-answer]').forEach(btn=>{btn.setAttribute('aria-disabled','true');});
        play(key);
        pending=setTimeout(()=>{
          if(!fb.isConnected)return;
          idx++;if(idx===sets.length)phase='end';
          draw(true);
        },2250);
      });
      if(focus)ask.focus({preventScroll:true});
      preload();
    } else {
      mounted.innerHTML='<section class="axg23 axg23-end"><figure class="axg23-frame axg23-hero"><img src="'+base+'cover.webp" alt="" width="780" height="520"></figure><div class="axg23-paper"><p lang="zh-Hans" class="axg23-finale">太好了！</p><p>А теперь назови одну вещь, которую ты сама подарила бы. Скажи: <strong lang="zh-Hans">这是礼物。</strong></p><button class="axg23-action" type="button" data-next>К словам урока</button><button type="button" class="axg23-replay" data-replay>Сыграть ещё</button></div></section>';
      mounted.querySelector('[data-next]').onclick=goWords;
      mounted.querySelector('[data-replay]').onclick=()=>{stop();idx=0;phase='intro';draw();mounted.querySelector('[data-start]').focus({preventScroll:true});};
      if(focus)mounted.querySelector('[data-next]').focus({preventScroll:true});
    }
  }
  function mount(el,onWords) {
    if(mounted===el&&el.firstElementChild?.classList.contains('axg23'))return;
    stop();goWords=onWords;
    mounted=el;draw();
  }
  window.axGift23={mount,icon};
})();
