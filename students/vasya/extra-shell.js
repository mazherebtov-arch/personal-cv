(() => {
  'use strict';
  const lessons = (window.VASYA_EXTRA || []).slice().sort((a,b) => a.number-b.number);
  const known = window.VASYA_LESSONS;
  lessons.forEach(l => {
    l.extra = true;
    l.next = true;
    l.scene = 'read';
    l.sentences = (l.builds || []).map((s,i)=>({id:l.id+'-'+i,han:s.tokens.join(''),ru:s.ru,tokens:s.tokens,py:s.py||''}));
    known.push(l);
  });
  const panels = [
    ['words','Слова','Словарик и тренировка'],['reading','Текст','Иллюстрированная история'],
    ['grammar','Правила','Новые конструкции'],['build','Задания','От простого к самостоятельному'],
    ['games','Игры','Учимся в действии'],['homework','Домашнее задание','Лист для печати']
  ];
  const esc = s => String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const zh = t => '<span lang="zh-Hans" class="extra-han">'+esc(t)+'</span>';
  const pic = (src,alt='',cls='') => '<img draggable="false" class="'+cls+'" src="'+esc(src)+'" alt="'+esc(alt)+'" decoding="async">';
  const art = (name,cls='') => pic('assets/extra-ui/'+name+'.svg','',cls||'extra-icon');
  const arrow = (left=false) => art('arrow','extra-arrow'+(left?' extra-arrow-back':''));
  const check = () => art('check','extra-check');
  const button = (label,attrs='',cls='') => '<button type="button" class="extra-action '+cls+'" '+attrs+'>'+label+'</button>';
  const allWords = () => {
    const m = new Map(known.flatMap(l=>l.words||[]).map(w=>[w.han,w]));
    [
      ['过','guò','отмечать; проводить'],['新年','xīnnián','Новый год'],['过生日','guò shēngrì','отмечать день рождения'],
      ['哥哥','gēge','старший брат'],['姐姐','jiějie','старшая сестра'],['弟弟','dìdi','младший брат'],
      ['我们','wǒmen','мы'],['都','dōu','все'],['猫','māo','кот'],['一块','yí kuài','одни (часы)'],['一部','yí bù','один (телефон)'],
      ['一辆','yí liàng','одна (машина)'],['一个','yí ge','одна штука'],['上课','shàngkè','быть на уроке'],
      ['课','kè','урок'],['这个','zhège','это; этот'],['去','qù','идти'],['个','ge','счётное слово'],['也','yě','тоже'],['很','hěn','связка перед признаком'],['不','bù','не'],
      ['今天','jīntiān','сегодня'],['是','shì','быть'],['我','wǒ','я'],['你','nǐ','ты'],['有','yǒu','есть']
    ].forEach(([han,py,ru])=>{if(!m.has(han))m.set(han,{han,py,ru})});
    return [...m.values()].filter(w=>w.han).sort((a,b)=>b.han.length-a.han.length);
  };
  function tokens(text){
    const words=allWords();let i=0,out='';
    while(i<text.length){const match=words.find(w=>text.startsWith(w.han,i));
      if(match){out+='<button type="button" class="extra-word-hint" data-word="'+esc(match.han)+'" aria-label="Подсказка: '+esc(match.han)+'">'+esc(match.han)+'</button>';i+=match.han.length;}
      else {out+=esc(text[i]);i++;}
    }return out;
  }
  function bindHint(node,place){
    node.querySelectorAll('[data-word]').forEach(b=>b.onclick=()=>{
      const w=allWords().find(x=>x.han===b.dataset.word);if(!w)return;
      node.querySelectorAll('[data-word]').forEach(x=>x.classList.toggle('hinted',x===b));
      place.hidden=false;place.innerHTML=zh(w.han)+' <span class="extra-pinyin">'+esc(w.py)+'</span> <span>'+esc(w.ru)+'</span>';
    });
  }
  const navLabel = (l,k,label) => l.number===11&&k==='reading'?'Комикс':label;
  const sectionArt = k => art(k);
  let pageToken=0;
  function render(ctx){
    const {app,state,l,mark,save,say,shuffle,mix,section} = ctx;
    const token=++pageToken;
    const valid=()=>token===pageToken && app.querySelector('.extra-shell')?.isConnected;
    const active=state.view==='activity'?state.section:null;
    const actual=active==='questions'||active==='errors'||active==='translate'||active==='fill'||active==='scenes'?'build':active;
    const header='<header class="extra-bar">'+button(arrow(true)+'<span>'+(active?'К уроку':'Все уроки')+'</span>', 'data-act="'+(active?'parts':'lessons')+'"','extra-back')+'<span class="extra-lesson-label">Урок '+l.number+'</span></header>';
    const nav=actual?'<nav class="extra-nav" aria-label="Разделы урока">'+panels.map(([k,label])=>button(sectionArt(k)+'<span>'+navLabel(l,k,label)+'</span>','data-act="section" data-section="'+k+'" '+(actual===k?'aria-current="page"':''),'extra-tab '+(actual===k?'extra-current':''))).join('')+'</nav>':'';
    app.innerHTML='<div class="extra-shell" data-extra="'+esc(l.id)+'">'+header+(actual?'<div class="extra-page-head"><div><p class="extra-eyebrow">'+esc(l.title)+'</p><h1>'+esc(navLabel(l,actual,panels.find(x=>x[0]===actual)?.[1]||'Урок'))+'</h1></div>'+pic(l.cover,'','extra-mini-cover')+'</div>'+nav:'')+'<div id="extra-content" class="extra-content"></div></div>';
    const c=app.querySelector('#extra-content');
    const announce=t=>{say(t);};
    const saveMark=k=>{mark(k);save();};
    const feedback=(node,msg,ok)=>{node.innerHTML=(ok?check():'')+'<span>'+esc(msg)+'</span>';node.className='extra-feedback '+(ok?'extra-ok':'extra-oops');announce(msg);};
    const title = (t,sub='') => '<div class="extra-section-title"><h2>'+esc(t)+'</h2>'+(sub?'<p>'+esc(sub)+'</p>':'')+'</div>';
    const progress=(a,b)=>'<div class="extra-progress" role="progressbar" aria-valuenow="'+a+'" aria-valuemax="'+b+'" aria-label="Прогресс"><span style="width:'+Math.round(a/Math.max(1,b)*100)+'%"></span></div>';
    if(!actual){
      const cover=pic(l.cover,l.title,'extra-hero-image');
      c.innerHTML='<section class="extra-hero">'+cover+'<div class="extra-hero-copy"><span class="extra-hero-kicker">Китайский вместе с котом</span><h1>'+esc(l.title)+'</h1><p>'+esc(l.subtitle||'Продолжай приключение с котом')+'</p>'+button('Начать со слов '+arrow(),'data-act="section" data-section="words"','extra-primary')+'</div></section><div class="extra-chapters">'+panels.map(([k,label,desc])=>button((k==='reading'?pic(l.story?.[0]?.img||l.cover,'','extra-lesson-picture'):sectionArt(k))+'<span><strong>'+esc(navLabel(l,k,label))+'</strong><small>'+esc(desc)+'</small></span>'+arrow(),'data-act="section" data-section="'+k+'"','extra-chapter')).join('')+'</div>';
      return;
    }
    function words(){
      let mode='learn',round=0,quiz=mix(l.words.map((_,i)=>i));
      function show(){
        c.innerHTML=title('Слова урока '+l.number,'Сначала познакомься со словами. Потом проверь, что запомнил.')+'<div class="extra-switch">'+button('Словарик','data-extra-mode="learn" aria-pressed="'+(mode==='learn')+'"','extra-secondary')+button('Проверить себя','data-extra-mode="quiz" aria-pressed="'+(mode==='quiz')+'"','extra-secondary')+'</div><div class="extra-word-area"></div>';
        c.querySelectorAll('[data-extra-mode]').forEach(b=>b.onclick=()=>{mode=b.dataset.extraMode;show();});
        const area=c.querySelector('.extra-word-area');
        if(mode==='learn'){
          area.innerHTML='<div class="extra-word-grid">'+l.words.map((w,i)=>'<article class="extra-word-card">'+(w.img?pic(w.img,w.ru,'extra-word-picture'):art('words','extra-word-drawing'))+'<div class="extra-word-copy">'+zh(w.han)+'<span class="extra-pinyin">'+esc(w.py)+'</span><span class="extra-meaning">'+esc(w.ru)+'</span>'+button('Прописи','data-act="write" data-word="'+i+'"','extra-small extra-secondary')+'</div></article>').join('')+'</div>';
        }else if(round>=quiz.length){
          area.innerHTML='<div class="extra-finale">'+pic(l.cover,'','extra-finale-art')+check()+'<h2>Все слова найдены!</h2><p>Ты готов к истории и правилам.</p>'+button('К тексту '+arrow(),'data-act="section" data-section="reading"')+button('Повторить','data-repeat','extra-secondary')+'</div>';
          area.querySelector('[data-repeat]').onclick=()=>{round=0;quiz=mix(quiz);show();};
        }else{
          const index=quiz[round],w=l.words[index],options=mix([index,...shuffle(l.words.map((_,i)=>i).filter(i=>i!==index)).slice(0,3)]);
          area.innerHTML='<div class="extra-quiz extra-card"><div class="extra-quiz-top"><span>Слово '+(round+1)+' из '+quiz.length+'</span>'+progress(round,quiz.length)+'</div><div class="extra-quiz-visual">'+(w.img?pic(w.img,'','extra-quiz-image'):art('words','extra-word-drawing'))+'<div>'+zh(w.han)+'<p class="extra-pinyin">'+esc(w.py)+'</p></div></div><div class="extra-choices">'+options.map(i=>button(esc(l.words[i].ru),'data-choice="'+i+'"','extra-option')).join('')+'</div><div class="extra-feedback" role="status"></div></div>';
          let locked=false;area.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>{if(locked)return;let correct=+b.dataset.choice===index;feedback(area.querySelector('.extra-feedback'),correct?'Верно! Следующее слово.':'Не совсем. Попробуй ещё раз.',correct);b.classList.add(correct?'chosen-good':'chosen-bad');if(correct){locked=true;area.querySelectorAll('[data-choice]').forEach(x=>x.disabled=true);saveMark('wordtrain:'+index);setTimeout(()=>{if(valid()&&area.isConnected){round++;show();}},550);}});
        }
      } show();
    }
    function reading(){
      const stories=l.story||[];let i=0,py=false,ru=false,finished=false;
      function paint(){
        const s=stories[i];
        if(finished){c.innerHTML='<div class="extra-finale">'+pic(l.cover,'','extra-finale-art')+check()+'<h2>История прочитана!</h2><p>Теперь разберём, как построены фразы.</p>'+button('К правилам '+arrow(),'data-act="section" data-section="grammar"')+button('Прочитать снова','data-restart','extra-secondary')+'</div>';c.querySelector('[data-restart]').onclick=()=>{i=0;finished=false;paint();};return;}
        c.innerHTML=title(l.number===11?'Новогодний комикс':'История с котом','Листай сцены и нажимай на китайские слова, если нужна подсказка.')+'<div class="extra-comic extra-card"><div class="extra-comic-top"><span>Сцена '+(i+1)+' / '+stories.length+'</span>'+progress(i,stories.length)+'</div>'+pic(s.img,s.alt||('Сцена '+(i+1)),'extra-comic-art')+'<section class="extra-comic-caption"><div class="extra-comic-han" lang="zh-Hans">'+tokens(s.han)+'</div><div class="extra-inline-hint" hidden role="status"></div><div class="extra-switch extra-text-switch">'+button('Pinyin','data-toggle-py aria-pressed="'+py+'"','extra-secondary extra-small')+button('Перевод','data-toggle-ru aria-pressed="'+ru+'"','extra-secondary extra-small')+'</div><p class="extra-pinyin comic-py" '+(!py?'hidden':'')+'>'+esc(s.py)+'</p><p class="comic-ru" '+(!ru?'hidden':'')+'>'+esc(s.ru)+'</p></section><div class="extra-comic-controls">'+button(arrow(true)+' Назад','data-prev '+(i===0?'disabled':''),'extra-secondary')+button((i===stories.length-1?'Я прочитал':'Дальше')+' '+arrow(),'data-next','extra-primary')+'</div><div class="extra-comic-strip">'+stories.map((v,n)=>'<button type="button" class="extra-strip-frame '+(i===n?'current':'')+'" data-frame="'+n+'" aria-label="Сцена '+(n+1)+'">'+pic(v.img,'')+'<span>'+String(n+1).padStart(2,'0')+'</span></button>').join('')+'</div></div>';
        bindHint(c.querySelector('.extra-comic-han'),c.querySelector('.extra-inline-hint'));
        c.querySelector('[data-toggle-py]').onclick=e=>{py=!py;e.currentTarget.setAttribute('aria-pressed',py);c.querySelector('.comic-py').hidden=!py};
        c.querySelector('[data-toggle-ru]').onclick=e=>{ru=!ru;e.currentTarget.setAttribute('aria-pressed',ru);c.querySelector('.comic-ru').hidden=!ru};
        c.querySelector('[data-prev]').onclick=()=>{if(i>0){i--;paint();}};
        c.querySelector('[data-next]').onclick=()=>{saveMark('story:'+i);if(i+1<stories.length)i++;else{finished=true;saveMark('reading');}paint();};
        c.querySelectorAll('[data-frame]').forEach(b=>b.onclick=()=>{i=+b.dataset.frame;paint();});
      } paint();
    }
    const ruleMarkup=(r,index,compact=false)=>'<article class="extra-rule '+(compact?'extra-rule-compact':'')+'"><div class="extra-rule-index">'+art('grammar')+'<span>Правило '+(index+1)+'</span></div><h3>'+esc(r.title)+'</h3>'+(r.formula?'<div class="extra-formula">'+esc(r.formula)+'</div>':'')+'<div class="extra-rule-example">'+zh(r.example)+'<p class="extra-pinyin">'+esc(r.py||'')+'</p><p>'+esc(r.ru||'')+'</p></div><p class="extra-rule-note">'+esc(r.note||'')+'</p></article>';
    function grammar(){
      c.innerHTML=title('Как устроены фразы','Посмотри на примеры и прочитай короткое объяснение.')+'<div class="extra-grammar-layout"><figure>'+pic(l.story?.[0]?.img||l.cover,l.title,'extra-grammar-picture')+'</figure><div>'+l.rules.map((r,i)=>ruleMarkup(r,i)).join('')+'</div></div><div class="extra-end-action">'+button('Перейти к заданиям '+arrow(),'data-act="section" data-section="build"','extra-primary')+'</div>';
    }
    function practice(){
      const groups=l.rules.map((r,n)=>{
        const set=(l.practices||[]).filter(p=>(p.rule??0)===n);
        return {r,index:n,choices:set.flatMap(p=>p.items||[]),builds:(l.builds||[]).filter(b=>(b.rule??0)===n)};
      });
      const steps=groups.flatMap(g=>[...g.choices.map((q,i)=>({kind:'choice',q,g,i})),...g.builds.map((q,i)=>({kind:'build',q,g,i}))]);
      let i=0,selected=[],bank=[],locked=false,shownHint=false;
      function prepare(){selected=[];locked=false;shownHint=false;const s=steps[i];bank=s?.kind==='build'?mix(s.q.tokens.map((t,j)=>({t,j}))):[];}
      function next(){if(i<steps.length){i++;prepare();paint();}}
      const qTitle=s=>s.kind==='choice'?'Выбери правильный вариант':'Собери предложение';
      function paint(){
        if(i>=steps.length){c.innerHTML='<div class="extra-finale">'+pic(l.cover,'','extra-finale-art')+check()+'<h2>Задания выполнены!</h2><p>Теперь можно использовать новые фразы в играх.</p>'+button('К играм '+arrow(),'data-act="section" data-section="games"')+button('Повторить','data-repeat','extra-secondary')+'</div>';c.querySelector('[data-repeat]').onclick=()=>{i=0;prepare();paint()};return;}
        const s=steps[i],q=s.q;
        c.innerHTML=title('От правила к фразе','В каждом блоке сначала вспомни правило, а затем примени его.')+'<div class="extra-practice-top"><span>Задание '+(i+1)+' из '+steps.length+'</span>'+progress(i,steps.length)+'</div>'+ruleMarkup(s.g.r,s.g.index,true)+'<div class="extra-card extra-task"><h3>'+qTitle(s)+'</h3><div class="extra-prompt">'+esc(s.kind==='choice'?q.prompt:q.ru)+'</div><div class="extra-task-body"></div><div class="extra-feedback" role="status"></div><div class="extra-task-controls">'+button(arrow(true)+' Назад','data-prev '+(i===0?'disabled':''),'extra-secondary')+'<div>'+button('Подсказка','data-help','extra-secondary')+button('Дальше '+arrow(),'data-next disabled','extra-primary')+'</div></div></div>';
        const body=c.querySelector('.extra-task-body'), fb=c.querySelector('.extra-feedback'),advance=c.querySelector('[data-next]');
        c.querySelector('[data-prev]').onclick=()=>{if(i){i--;prepare();paint();}};
        advance.onclick=next;
        const success=()=>{if(locked)return;locked=true;saveMark('practice:'+s.g.index+':'+s.kind+':'+s.i);feedback(fb,'Верно! Теперь следующая фраза.',true);advance.disabled=false;body.querySelectorAll('button').forEach(b=>b.disabled=true);};
        if(s.kind==='choice'){
          const options=q.choices||[];
          body.innerHTML='<div class="extra-choices">'+options.map((t,j)=>button(esc(t),'data-choice="'+j+'"','extra-option')).join('')+'</div>';
          body.querySelectorAll('[data-choice]').forEach(b=>b.onclick=()=>{if(locked)return;const ok=+b.dataset.choice===Number(q.answer);b.classList.add(ok?'chosen-good':'chosen-bad');if(ok)success();else feedback(fb,'Посмотри на правило выше и попробуй снова.',false);});
          c.querySelector('[data-help]').onclick=()=>feedback(fb,q.hint||'Сравни с примером: '+s.g.r.example,false);
        }else{
          function tray(){
            body.innerHTML='<div class="extra-sentence-answer" aria-label="Твой ответ">'+(selected.length?selected.map(k=>button(zh(bank[k].t),'data-remove="'+k+'"','extra-token extra-selected')).join(''):'<span class="extra-tray-empty">Нажимай на слова снизу по порядку</span>')+'</div><div class="extra-sentence-bank">'+bank.map((t,k)=>button(zh(t.t),'data-add="'+k+'" '+(selected.includes(k)?'disabled':''),'extra-token')).join('')+'</div><div class="extra-check-row">'+button('Очистить','data-clear','extra-secondary')+button('Проверить','data-check','extra-primary')+'</div>';
            body.querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>{if(!locked){selected.push(+b.dataset.add);tray()}});
            body.querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>{if(!locked){selected=selected.filter(k=>k!==+b.dataset.remove);tray()}});
            body.querySelector('[data-clear]').onclick=()=>{selected=[];tray();fb.innerHTML='';};
            body.querySelector('[data-check]').onclick=()=>{if(selected.length!==bank.length){feedback(fb,'Используй все слова.',false);return;}const actual=selected.map(k=>bank[k].t).join('').replace(/\s/g,''),want=q.tokens.join('').replace(/\s/g,'');if(actual===want)success();else feedback(fb,'Проверь порядок слов. Начни с '+q.tokens[0]+'.',false);};
          }
          c.querySelector('[data-help]').onclick=()=>{if(!locked){shownHint=true;feedback(fb,'Начало: '+q.tokens[0],false);}};
          tray();
        }
      }
      prepare();paint();
    }
    function games(){
      function list(){
        c.innerHTML=title('Игры с котом','Выбери приключение. Ошибка не отнимает баллы: можно попробовать снова.')+'<div class="extra-game-grid">'+l.games.map((g,i)=>button(pic(g.cover||l.cover,'','extra-game-cover')+'<span class="extra-game-caption"><strong>'+esc(g.title)+'</strong><small>'+esc(g.description||'')+'</small><span class="extra-play-label">'+(state.solved[l.id+':game:'+g.id]?'Играть ещё раз':'Играть')+' '+arrow()+'</span></span>','data-game-index="'+i+'"','extra-game-select')).join('')+'</div>';
        c.querySelectorAll('[data-game-index]').forEach(b=>b.onclick=()=>open(+b.dataset.gameIndex));
      }
      function open(i){const g=l.games[i];c.innerHTML='<div class="extra-game-head">'+button(arrow(true)+' К играм','data-exit','extra-secondary')+'<strong>'+esc(g.title)+'</strong></div><div class="extra-game-viewport"></div><div class="extra-game-complete" hidden></div>';
        const view=c.querySelector('.extra-game-viewport'),end=c.querySelector('.extra-game-complete');c.querySelector('[data-exit]').onclick=list;
        g.mount(view,{finish:()=>{if(!view.isConnected)return;saveMark('game:'+g.id);end.hidden=false;end.innerHTML=check()+'<span>Игра пройдена!</span>'+button('Ещё раз','data-replay','extra-secondary')+button('К играм','data-return','extra-primary');end.querySelector('[data-replay]').onclick=()=>open(i);end.querySelector('[data-return]').onclick=list;},exit:list});
      } list();
    }
    function homework(){
      c.innerHTML='<section class="extra-homework extra-card">'+art('homework','extra-homework-art')+'<div><h2>Домашнее задание. Урок '+l.number+'</h2><p>Повтори восемь слов, пропиши иероглифы и составь фразы по новым правилам.</p><a class="extra-action extra-primary extra-link" href="'+esc(l.homework)+'" target="_blank" rel="noopener">Открыть PDF '+arrow()+'</a></div></section>';
    }
    ({words,reading,grammar,build:practice,games,homework}[actual]||words)();
  }
  window.VasyaExtra = {render,lessons};
})();
