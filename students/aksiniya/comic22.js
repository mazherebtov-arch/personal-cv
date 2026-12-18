'use strict';

const showComic22 = (() => {
  const words = {
    新年:'xīnnián', 准备:'zhǔnbèi', 树:'shù', 装饰:'zhuāngshì', 灯:'dēng', 圣诞树:'shèngdànshù',
    苹果:'píngguǒ', 妈妈:'māma', 爸爸:'bàba', 我:'wǒ', 我们:'wǒmen', 拿:'ná', 给你:'gěi nǐ',
    上面:'shàngmian', 下面:'xiàmian', 旁边:'pángbiān', 桌子:'zhuōzi', 在:'zài',
    拿灯:'ná dēng', 放在圣诞树旁边:'fàng zài shèngdànshù pángbiān',
    放在桌子下面:'fàng zài zhuōzi xiàmian', 放在桌子上面:'fàng zài zhuōzi shàngmian',
    '桌子在灯上面。':'Zhuōzi zài dēng shàngmian.', '灯在桌子上面。':'Dēng zài zhuōzi shàngmian.',
    '灯在桌子下面。':'Dēng zài zhuōzi xiàmian.', '灯在桌子旁边。':'Dēng zài zhuōzi pángbiān.',
    '灯在圣诞树旁边。':'Dēng zài shèngdànshù pángbiān.', '灯在圣诞树上面。':'Dēng zài shèngdànshù shàngmian.',
    '灯在圣诞树下面。':'Dēng zài shèngdànshù xiàmian.', '灯在哪儿？':'Dēng zài nǎr?', '给你！':'Gěi nǐ!'
  };
  const photos = {
    night:'За окном салют. Друзья открывают коробку у неукрашенного дерева.',
    decorate:'Гоша вешает шарик. Лилу подаёт украшения.',
    mix:'У Лилу в одной лапе яблоко с листиком, в другой шарик с крючком.',
    secret:'Из-за занавеса торчит красный колпак с помпоном.',
    mystery:'На стене огромная тень с рогами и пушистым хвостом.',
    switch:'Лилу нажимает кнопку. Под колпаком видны рога Кирина.',
    sad:'Кирин опустил голову у занавеса.',
    return:'Гоша отводит занавес и зовёт Кирина обратно.',
    pass:'Лилу передаёт жёлтую лампу Гоше.',
    laugh:'Гоша прикрывает рот лапкой. Лилу смеётся.',
    'apple-end':'Лилу угощает Кирина надкусанным яблоком. Гоша хлопает в лапки.'
  };
  const photo=(name,cls='')=>'<img class="'+cls+'" src="assets/comic22/'+name+'.webp" alt="'+(photos[name]||'')+'">';
  const han=w=>'<span class="c-han" lang="zh-Hans">'+w+'</span><span class="c-py" lang="zh-Latn">'+words[w]+'</span>';
  const positions=['下面','旁边','上面'];
  function table(pos,tree=false) {
    return '<div class="c-set c-pos'+pos+'" role="img" aria-label="Лампа '+['под столом','рядом со столом','на столе','рядом с ёлкой'][pos]+'">'+
      photo('drape','c-wing')+photo('desk','c-table')+(tree?photo('fir','c-tree'):'')+photo('lamp','c-light')+'</div>';
  }
  function show(mode) {
    return '<div class="c-set c-theatre '+mode+'" role="img" aria-label="В луче лампы тень с рогами соединяется с силуэтом ёлки.">'+
      '<div class="c-beam"></div>'+photo('lamp','c-projector')+
      '<div class="c-puppet"><img class="c-horns" src="assets/kirin.webp" alt="">'+photo('fir','c-silhouette')+'</div>'+
      photo('drape','c-left')+photo('drape','c-right')+'</div>';
  }
  const scene=(art,text,go,effect='')=>({art,text,go,effect});
  const pick=(art,text,options,key,hint,effect='')=>({art,text,options,key,hint,effect});
  const build=(text,parts,order)=>({art:'secret',text,parts,options:order.map(i=>parts[i])});
  const place=(pos,options)=>pick(table(pos),['Лилу заметила жёлтый абажур. Где лампа?','Гоша вытащил лампу. Где она теперь?','Скажи, где теперь лампа, и Лилу включит свет.'][pos],options,positions[pos],
    ['Видишь ножки стола по обе стороны от лампы? Она внизу.','Лампа стоит на полу сбоку от стола.','Основание лампы касается столешницы.'][pos],pos===2?'shine':'');
  const story=[
    // Пролог и подготовка
    scene('mystery','«Лилу, у нашей ёлки выросли рога?»','Что было раньше?','close'),
    pick('night','За окном салют. Какой праздник встречают друзья?',
      ['树','新年','灯'],'新年','Выбери слово, в котором 年 значит «год».'),
    pick('night','Лилу достала коробку. Шарики ещё внутри. Как сказать «готовиться»?',
      ['准备','装饰','新年'],'准备','Украшать начнут потом. Сейчас они готовятся. Ищи 准.'),
    pick('night','«Как назвать одним иероглифом то, что мы будем украшать?»',
      ['灯','新年','树'],'树','У дерева есть ствол. Посмотри на левую часть 木.'),
    pick('decorate','Гоша вешает первый шарик. Какое действие он показывает?',
      ['树','装饰','准备'],'装饰','Шарик уже на ветке. Как сказать «украшать»? Начни с 装.'),
    pick('decorate','«А как назвать именно праздничную ёлку?»',
      ['圣诞树','树','装饰'],'圣诞树','Дерево по-китайски 树. Перед ним добавь 圣诞.'),
    pick(table(1),'В углу что-то жёлтое. «Пригодится для спектакля!» Как назвать лампу?',
      ['新年','树','灯'],'灯','Слева в этом знаке есть огонь 火.'),
    // Яблоко и репетиция
    pick('mix','«Гоша, у какого шарика можно откусить бочок?» Выбери яблоко для угощения.',
      ['ball','apple'],'apple','У шарика петелька, а у яблока листик.','snack'),
    scene('laugh','«У этого шарика косточки!» Лилу откладывает яблоко. За занавесом кто-то кашляет.','Заглянуть за кулисы'),
    scene('secret','«Тс-с! Я Дед Мороз. Готовлю театр теней. Поможете мне с репликами? Сначала скажите кто, потом что делает и с чем».','Репетировать'),
    build('Мама готовит яблоки.',['妈妈','准备','苹果'],[1,2,0]),
    build('Я украшаю ёлку.',['我','装饰','圣诞树'],[2,0,1]),
    build('Папа берёт лампу.',['爸爸','拿','灯'],[0,2,1]),
    build('Мы берём яблоки.',['我们','拿','苹果'],[2,1,0]),
    // Поиск света
    scene('secret','«Куда делась моя лампа? Без неё тени не появятся!»','Искать лампу'),
    place(0,['上面','下面','旁边']),
    place(1,['下面','上面','旁边']),
    place(2,['上面','旁边','下面']),
    scene('mystery','Вспыхнул свет. «Дедушка, у вас на стене… рога!»','Посмотреть, кто в колпаке','reveal'),
    scene('switch','Лилу узнала усы. «Кирин! Так вы и есть Дед Мороз?»','Услышать ответ'),
    scene('sad','«Я хотел показать вам летающую ёлку. А показал свои рога…»','Подождать','close'),
    // Второй шанс
    scene(show('c-merge'),'«Гоша, смотри! Если сдвинуть тень к ёлке, рога растут прямо из веток!»','Позвать Кирина'),
    scene('return','«Кирин, без ваших рогов у нас просто ёлка. А с ними она сможет кланяться!»','Начать репетицию','open'),
    pick(table(2),'Как Кирин просит Лилу взять лампу со стола?',
      ['给你','拿灯','装饰'],'拿灯','拿 значит «брать». Добавь то, что нужно взять.','take'),
    pick('pass','Лилу передаёт лампу Гоше. Что она говорит?',
      ['拿灯','准备','给你'],'给你','给 значит «давать», 你 значит «ты».','give'),
    pick(table(2,true),'Как попросить Гошу поставить лампу возле ёлки?',
      ['放在桌子下面','放在圣诞树旁边','放在桌子上面'],'放在圣诞树旁边','Найди ёлку 圣诞树 и слово 旁边, «рядом».','move'),
    pick(table(3,true),'Гоша записал, что лампа над ёлкой. Исправь его запись по рисунку.',
      ['灯在圣诞树上面。','灯在圣诞树下面。','灯在圣诞树旁边。'],'灯在圣诞树旁边。','Лампа стоит сбоку от веток. Для «рядом» нужно 旁边.'),
    pick(table(0),'«Лампа на столе!» Лилу ищет её на столешнице. Поправь Гошу.',
      ['灯在桌子下面。','灯在桌子上面。','灯在桌子旁边。'],'灯在桌子下面。','Посмотри вниз, между ножками стола. Внизу будет 下面.'),
    pick(table(2),'«Стол на лампе!» Гоша перепутал предметы. Скажи, где лампа.',
      ['桌子在灯上面。','灯在桌子上面。','灯在桌子下面。'],'灯在桌子上面。','Начни с предмета, который ищем, 灯. Он стоит на столе.','shine'),
    // Поклон и озвучка
    scene(show('c-bow'),'Кирин наклоняет голову. Ёлка кланяется вместе с ним. «Ещё раз!»','Озвучить спектакль'),
    scene('pass','Сыграй за Лилу. Что она говорит, протягивая лампу Гоше?','Я озвучила Лилу'),
    scene(table(2,true),'Теперь за Гошу. Скажи целой фразой, где лампа.','Я озвучила Гошу'),
    {art:table(2,true),text:'Куда перенесём лампу для поклона на бис?',options:['Под стол','К ёлке'],move:true},
    scene('moved','Где теперь лампа? Измени фразу Гоши и произнеси её целиком.','Ещё один поклон','shine'),
    scene(show('c-bow'),'«А за лучший поклон полагается приз!» Что Лилу отложила в самом начале?','Вручить приз'),
    scene('apple-end','«Вот шарик, который можно съесть!» Кирин хрустит яблоком. Гоша проверяет, не растут ли на ёлке ещё такие.','Сыграть снова')
  ];

  function option(label) {
    if(label==='apple'||label==='ball')return photo(label).replace('alt=""','alt="'+(label==='apple'?'Яблоко':'Ёлочный шар')+'"');
    return words[label]?han(label):label;
  }
  function draw(focus=false){
    const progress=S.shadowPlay??={page:0,part:0,spot:3};
    const frame=story[progress.page];
    const main=$('content');
    const art=frame.art==='moved'?table(progress.spot,true):frame.art;
    const picture=photos[art]?photo(art,'c-photo'):art;
    const accent=art==='night'?'<span class="c-fireworks"></span>':
      art==='mystery'?'<span class="c-dark"></span>':
      art==='switch'?'<span class="c-glow"></span>':'';
    const inPlace=positions.includes(frame.key);
    const buttons=frame.options||[frame.go];
    const caption=frame.parts?'<div class="c-line" aria-label="Собери фразу"></div>':
      frame.effect==='snack'?han('苹果'):
      inPlace?han('灯在哪儿？'):'';
    main.innerHTML='<section id="comic22" aria-label="Дед Мороз и тень с рогами">'+
      '<div class="c-art">'+picture+accent+'</div>'+
      '<div class="c-talk">'+(!progress.page?'<h1>Дед Мороз и тень с рогами</h1>':'')+
      '<p tabindex="-1" class="c-prompt">'+frame.text+'</p>'+caption+
      '<div class="c-answers">'+buttons.map((x,i)=>'<button type="button" class="c-option" data-choice="'+i+'">'+option(x)+'</button>').join('')+'</div>'+
      '<div class="c-note" role="status"></div></div></section>';
    const root=$('comic22'),note=root.querySelector('.c-note'),choices=[...root.querySelectorAll('button')];
    const prompt=root.querySelector('.c-prompt');
    if(focus){
      prompt.focus({preventScroll:true});
      const top=root.getBoundingClientRect().top;
      if(innerWidth>720&&scrollY>0)window.scrollTo({top:0,behavior:"instant"});
      else if(top<0)root.scrollIntoView({block:'start',behavior:'instant'});
    }
    const line=root.querySelector('.c-line');
    function updateLine(){
      line.innerHTML=frame.parts.map((x,i)=>'<span class="c-word">'+(i<progress.part?han(x):['Кто?','Действие','Что?'][i])+'</span>').join('');
      choices.forEach((b,i)=>b.disabled=frame.parts.indexOf(buttons[i])<progress.part);
    }
    if(frame.parts)updateLine();
    function advance(effect,wait,reply){
      for(const b of choices)b.disabled=true;
      if(effect)root.classList.add('c-'+effect);
      if(inPlace&&frame.key!=='上面'){
        const here=positions.indexOf(frame.key);
        root.querySelector('.c-set').classList.add('c-shift'+here);
      }
      if(reply){
        note.innerHTML=reply;
        if(note.getBoundingClientRect().bottom>innerHeight-(innerWidth<=720?90:8)){
          note.scrollIntoView({block:'nearest',behavior:reduce()?'instant':'smooth'});
        }
      }
      progress.page=(progress.page+1)%story.length;
      progress.part=0;
      save();
      setTimeout(()=>{
        if(root.isConnected&&S.started&&S.lesson===22&&S.section==='comic22')draw(true);
      },reduce()?(reply?1050:140):wait);
    }
    function mistake(b,hint){
      b.setAttribute('aria-invalid','true');
      note.textContent=hint;
      note.classList.add('c-help');
      if(note.getBoundingClientRect().bottom>innerHeight-(innerWidth<=720?90:8)){
        note.scrollIntoView({block:'nearest',behavior:reduce()?'instant':'smooth'});
      }
    }
    for(const [i,b] of choices.entries())b.onclick=()=>{
      if(b.disabled)return;
      note.textContent='';note.classList.remove('c-help');
      choices.forEach(el=>el.removeAttribute('aria-invalid'));
      const value=buttons[i];
      if(frame.parts){
        if(value!==frame.parts[progress.part]){
          mistake(b,['Начни с того, кто это делает.','Теперь выбери действие. Что делает герой?','Осталось назвать предмет.'][progress.part]);return;
        }
        progress.part++;
        updateLine();
        if(progress.part<3){
          save();choices.find(el=>!el.disabled).focus({preventScroll:true});return;
        }
        advance('',1800,'<span lang="zh-Hans">'+frame.parts.join('')+'。</span>');return;
      }
      if(frame.key&&value!==frame.key){mistake(b,frame.hint);return}
      if(frame.move){
        progress.spot=i?3:0;
        root.querySelector('.c-set').classList.replace('c-pos2','c-pos'+progress.spot);
      }
      b.classList.add('c-right-answer');
      let reply='';
      if(inPlace)reply=han('灯在桌子'+value+'。');
      else if(frame.key)reply=words[value]?han(value):han('苹果');
      advance(frame.effect,frame.key?1850:frame.move?1350:frame.effect?1100:160,reply);
    };
  }
  return draw;
})();
