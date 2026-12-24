(() => {
  'use strict';
  const base = 'assets/l12/';
  const A = name => base + name + '.webp';
  const words = [
    {han:'好吃',py:'hǎochī',ru:'вкусный (о еде)',img:A('dumplings')},
    {han:'好喝',py:'hǎohē',ru:'вкусный (о напитках)',img:A('tea')},
    {han:'香',py:'xiāng',ru:'ароматный',img:A('rice')},
    {han:'辣',py:'là',ru:'острый',img:A('chili')},
    {han:'甜',py:'tián',ru:'сладкий',img:A('sweet')},
    {han:'酸',py:'suān',ru:'кислый',img:A('lemon')},
    {han:'咸',py:'xián',ru:'солёный',img:A('salt')},
    {han:'苦',py:'kǔ',ru:'горький',img:A('coffee')}
  ];
  const by = Object.fromEntries(words.map(w=>[w.han,w]));
  const foods = [
    {id:'dumplings',name:'Пельмени',han:'饺子',img:A('dumplings'),answer:'好吃'},
    {id:'tea',name:'Чай',han:'茶',img:A('tea'),answer:'好喝'},
    {id:'rice',name:'Ароматный рис',han:'米饭',img:A('rice'),answer:'香'},
    {id:'chili',name:'Перчик',img:A('chili'),answer:'辣'},
    {id:'sweet',name:'Сахар и конфета',img:A('sweet'),answer:'甜'},
    {id:'lemon',name:'Лимон',img:A('lemon'),answer:'酸'},
    {id:'salt',name:'Соль',img:A('salt'),answer:'咸'},
    {id:'coffee',name:'Чёрный кофе',img:A('coffee'),answer:'苦'}
  ];
  const get = id=>foods.find(f=>f.id===id);
  const esc = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  // A small illustrated service desk. A plate can be tapped, or dragged into
  // the tray with a mouse. The exact Chinese cue determines what to serve.
  const orders = [
    {prompt:'饺子很好吃。',py:'Jiǎozi hěn hǎochī.',a:'dumplings',options:['rice','dumplings','tea'],hint:'Ищи блюдо 饺子 — пельмени.',success:'饺子很好吃！'},
    {prompt:'茶很好喝。',py:'Chá hěn hǎohē.',a:'tea',options:['chili','rice','tea'],hint:'茶 — чай. 好喝 описывает напиток.',success:'茶很好喝！'},
    {prompt:'米饭很香。',py:'Mǐfàn hěn xiāng.',a:'rice',options:['rice','lemon','salt'],hint:'米饭 — рис. 香 — ароматный.',success:'米饭很香！'},
    {prompt:'这个很辣。',py:'Zhège hěn là.',a:'chili',options:['sweet','chili','lemon'],hint:'辣 — острый. Ищи перчик.',success:'很辣！'},
    {prompt:'这个很甜。',py:'Zhège hěn tián.',a:'sweet',options:['salt','lemon','sweet'],hint:'甜 — сладкий.',success:'很甜！'},
    {prompt:'这个很酸。',py:'Zhège hěn suān.',a:'lemon',options:['coffee','lemon','sweet'],hint:'酸 — кислый.',success:'很酸！'},
    {prompt:'这个很咸。',py:'Zhège hěn xián.',a:'salt',options:['salt','chili','sweet'],hint:'咸 — солёный.',success:'很咸！'},
    {prompt:'这个很苦。',py:'Zhège hěn kǔ.',a:'coffee',options:['sweet','coffee','lemon'],hint:'苦 — горький.',success:'很苦！'}
  ];
  function stampBar(n,total){
    return '<div class="taste-stamps" aria-label="Выполнено '+n+' из '+total+'">'+Array.from({length:total},(_,i)=>'<span class="taste-stamp '+(i<n?'earned':'')+'">'+(i<n?'<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M7 16l6 7 12-15" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>':'')+'</span>').join('')+'</div>';
  }
  function cafe(container,ctx){
    let i=0, served=null, miss=false, ended=false;
    const root=document.createElement('section');
    root.className='taste12 cafe-game';root.setAttribute('aria-label','Кафе: обслужи гостей');container.replaceChildren(root);
    function paint(){
      const r=orders[i];
      root.innerHTML=`
        <div class="taste-game-head">
          <div class="taste-kicker">Кафе кота · заказ ${i+1} из ${orders.length}</div>
          ${stampBar(i+(served?1:0),orders.length)}
        </div>
        <div class="taste-cafe-stage">
          <img class="taste-scene" src="${A('cover')}" alt="Кот в домашнем кафе за стойкой">
          <div class="taste-order"><small>Заказ гостя</small><span lang="zh-Hans">${r.prompt}</span><small>${r.py}</small><span class="taste-speech-tip">Поставь нужное блюдо на поднос.</span></div>
          <div class="taste-tray ${served?'loaded':''}" tabindex="0" role="group" aria-label="Поднос для заказа">
            ${served?`<img src="${get(served).img}" alt="${get(served).name}"><span class="taste-tray-text" lang="zh-Hans">${r.success}</span>`:`<div class="taste-tray-inner"><svg viewBox="0 0 100 48" aria-hidden="true"><path d="M8 9h84l-7 22H15Z" fill="#e1a56f" stroke="#925a3e" stroke-width="3"/><path d="M14 13h72l-5 13H19Z" fill="#ffd7a3"/><path d="M8 31h84v6H8z" fill="#ad6b45"/></svg><span>Поднос свободен</span></div>`}
          </div>
        </div>
        <div class="taste-food-row" aria-label="Блюда для заказа">
          ${r.options.map(id=>{const f=get(id);return `<button draggable="${!served}" class="taste-food-button extra-option ${served===id?'served':''}" data-food="${id}" ${served?'disabled':''} type="button" aria-label="${f.name}"><img src="${f.img}" alt=""><span>${f.name}${f.han?` <b lang="zh-Hans">${f.han}</b>`:''}</span></button>`}).join('')}
        </div>
        <div class="taste-feedback ${served?'ok':miss?'oops':''}" aria-live="polite">${served?'Заказ готов! Гость доволен.':miss?r.hint:'Прочитай заказ и нажми на блюдо. На компьютере его можно перетащить.'}</div>
        ${served?`<button class="extra-action taste-next" type="button" data-next>${i===orders.length-1?'Закрыть кафе':'Следующий гость'} <svg viewBox="0 0 28 24" aria-hidden="true"><path d="M3 12h19m-8-8 9 8-9 8" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`:''}
      `;
      root.querySelectorAll('[data-food]').forEach(btn=>{
        btn.addEventListener('click',()=>choose(btn.dataset.food));
        btn.addEventListener('dragstart',e=>{if(served){e.preventDefault();return;}e.dataTransfer.setData('text/plain',btn.dataset.food);e.dataTransfer.effectAllowed='move';root.querySelector('.taste-tray').classList.add('receiving')});
        btn.addEventListener('dragend',()=>root.querySelector('.taste-tray')?.classList.remove('receiving'));
      });
      const tray=root.querySelector('.taste-tray');
      tray.addEventListener('dragover',e=>{if(!served){e.preventDefault();e.dataTransfer.dropEffect='move'}});
      tray.addEventListener('drop',e=>{e.preventDefault();choose(e.dataTransfer.getData('text/plain'))});
      root.querySelector('[data-next]')?.addEventListener('click',()=>{
        if(ended||!served)return;
        if(i===orders.length-1){ended=true;root.innerHTML=`<div class="taste-finale"><img src="${A('finale')}" alt="Кот рад успешному дню в кафе"><h3>Кафе закрыто!</h3><p>Все 8 заказов выполнены.</p>${stampBar(8,8)}<button class="extra-action" type="button" data-finish>Завершить игру</button></div>`;root.querySelector('[data-finish]').addEventListener('click',()=>ctx.finish());return}
        i++;served=null;miss=false;paint();
      });
    }
    function choose(id){
      if(served||ended||!orders[i].options.includes(id))return;
      if(id===orders[i].a){served=id;miss=false;paint()}
      else{miss=true;const el=root.querySelector('[data-food="'+id+'"]');el?.classList.add('wrong');const status=root.querySelector('.taste-feedback');status.className='taste-feedback oops';status.textContent=orders[i].hint;setTimeout(()=>el?.classList.remove('wrong'),400)}
    }
    paint();
  }

  // Taste experiment: students reveal evidence by pressing the cloche, then
  // identify the adjective and place the coloured label on their tasting journal.
  const experiments=[
    {id:'dumplings',cue:'Кот откусил пельмешку. Ему понравилась еда.',answer:'好吃',alts:['好喝','好吃','苦'],scene:'dumpling-scene'},
    {id:'tea',cue:'Кот попробовал напиток и улыбнулся. Чай ему понравился.',answer:'好喝',alts:['好吃','辣','好喝'],scene:'tea-scene'},
    {id:'rice',cue:'Кот ещё не пробовал рис — он сначала понюхал его.',answer:'香',alts:['香','酸','咸'],scene:'cover'},
    {id:'chili',cue:'Кот откусил перец. Во рту будто огонь!',answer:'辣',alts:['甜','辣','苦'],scene:'spicy-scene'},
    {id:'sweet',cue:'Кот попробовал сахар. Какой у него вкус?',answer:'甜',alts:['酸','咸','甜'],scene:'finale'},
    {id:'lemon',cue:'Кот попробовал лимон и сморщился.',answer:'酸',alts:['甜','酸','香'],scene:'sour-scene'},
    {id:'salt',cue:'Кот попробовал щепотку соли. Какой вкус?',answer:'咸',alts:['咸','苦','辣'],scene:'finale'},
    {id:'coffee',cue:'Кот понюхал кофе, попробовал без сахара. Вкус совсем не сладкий.',answer:'苦',alts:['咸','好吃','苦'],scene:'finale'}
  ];
  function lab(container,ctx){
    const root=document.createElement('section');
    root.className='taste12 lab-game';container.replaceChildren(root);
    let i=0,revealed=false,solved=false,records=[],ended=false,fail='';
    function render(){
      const r=experiments[i],f=get(r.id);
      root.innerHTML=`
      <div class="taste-game-head"><div class="taste-kicker">Лаборатория вкуса · опыт ${i+1} из ${experiments.length}</div>${stampBar(records.length,experiments.length)}</div>
      <div class="taste-lab-grid">
        <div class="taste-worktop">
          <img class="taste-lab-art" src="${A(r.scene)}" alt="Кот проводит вкусовой опыт">
          <div class="taste-lab-note"><small>Образец № ${i+1}</small><strong>${revealed?f.name:'Что под крышкой?'}</strong></div>
          <div class="taste-sample ${revealed?'reveal':''}">
            ${revealed?`<img src="${f.img}" alt="${f.name}">`:`<button class="taste-cloche" data-reveal type="button" aria-label="Открыть крышку"><svg viewBox="0 0 240 158" aria-hidden="true"><ellipse cx="120" cy="140" rx="103" ry="12" fill="#5a3e36" opacity=".22"/><rect x="14" y="126" width="212" height="13" rx="6" fill="#bc8557" stroke="#694839" stroke-width="3"/><path d="M34 123q2-101 86-101t86 101z" fill="#bacede" stroke="#5d7786" stroke-width="4"/><path d="M47 111q4-67 58-77m-50 72 8-24" stroke="#f4fbff" stroke-width="12" stroke-linecap="round" fill="none" opacity=".8"/><path d="M104 21v-6a16 10 0 0 1 32 0v6" fill="#e1ab76" stroke="#735640" stroke-width="4"/></svg><span>Открыть крышку</span></button>`}
          </div>
          <div class="taste-evidence" aria-live="polite">${revealed?r.cue:'Нажми на крышку, чтобы провести опыт.'}</div>
        </div>
        <div class="taste-log">
          <h3>Журнал дегустатора</h3>
          ${records.length?records.map((s,k)=>`<div class="taste-record"><img src="${get(experiments[k].id).img}" alt=""><span lang="zh-Hans">${s}</span><span>${by[s].ru}</span></div>`).join(''):'<p class="taste-log-empty">Здесь будут собираться результаты опытов.</p>'}
        </div>
      </div>
      ${revealed?`<div class="taste-label-row" aria-label="Выбери вкус">${r.alts.map(h=>`<button class="extra-option taste-label ${solved&&h===r.answer?'picked':''}" type="button" data-label="${h}" ${solved?'disabled':''}><span lang="zh-Hans">${h}</span><small>${by[h].py}</small></button>`).join('')}</div>`:''}
      <div class="taste-feedback ${solved?'ok':fail?'oops':''}" aria-live="polite">${solved?`Отлично! Записали: 很${r.answer}。`:fail||'Выбери подходящую надпись.'}</div>
      ${solved?`<button type="button" data-next class="extra-action taste-next">${i===experiments.length-1?'Закрыть журнал':'Следующий опыт'} <svg viewBox="0 0 28 24" aria-hidden="true"><path d="M3 12h19m-8-8 9 8-9 8" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`:''}`;
      root.querySelector('[data-reveal]')?.addEventListener('click',()=>{revealed=true;render()});
      root.querySelectorAll('[data-label]').forEach(b=>b.addEventListener('click',()=>{
        if(solved||!revealed||ended)return;
        if(b.dataset.label!==r.answer){fail='Не совсем! Вспомни: '+by[b.dataset.label].ru+'. Попробуй другую надпись.';const st=root.querySelector('.taste-feedback');st.textContent=fail;st.className='taste-feedback oops';b.classList.add('wrong');setTimeout(()=>b.classList.remove('wrong'),350);return}
        solved=true;fail='';records.push(r.answer);render()
      }));
      root.querySelector('[data-next]')?.addEventListener('click',()=>{
        if(ended||!solved)return;
        if(i===experiments.length-1){ended=true;root.innerHTML=`<div class="taste-finale"><img src="${A('finale')}" alt="Кот празднует окончание экспериментов"><h3>Дегустатор вкусов!</h3><p>Все восемь опытов записаны в журнал.</p><div class="taste-badges">${records.map(s=>`<div><img src="${by[s].img}" alt=""><b lang="zh-Hans">${s}</b></div>`).join('')}</div><button class="extra-action" type="button" data-finish>Завершить игру</button></div>`;root.querySelector('[data-finish]').addEventListener('click',()=>ctx.finish());return}
        i++;revealed=false;solved=false;fail='';render()
      });
    }
    render();
  }

  (window.VASYA_EXTRA ||= []).push({
    id:'taste12',number:12,title:'Какой вкус?',subtitle:'В кафе у кота',cover:A('cover'),words,
    rules:[
      {title:'Еда или напиток?',example:'饺子很好吃。茶很好喝。',py:'Jiǎozi hěn hǎochī. Chá hěn hǎohē.',ru:'Пельмени вкусные. Чай вкусный.',note:'好吃 говорим о еде, 好喝 — о напитке. Ставим 很 перед характеристикой.'},
      {title:'Какой вкус и запах?',example:'米饭很香。茶很苦。',py:'Mǐfàn hěn xiāng. Chá hěn kǔ.',ru:'Рис ароматный. Чай горький.',note:'Предмет + 很 + характеристика: 很香、很辣、很甜、很酸、很咸、很苦. 很 может усиливать значение «очень», но часто просто связывает предмет с прилагательным. 是 не нужно.'},
      {title:'Не острый',example:'米饭不辣。我不喜欢喝茶。',py:'Mǐfàn bú là. Wǒ bù xǐhuan hē chá.',ru:'Рис не острый. Я не люблю пить чай.',note:'Отрицание: 不 + характеристика. Для предпочтений используем 喜欢 или 不喜欢.'}
    ],
    story:[
      {img:A('cover'),han:'我喜欢吃饭。今天我很高兴！',py:'Wǒ xǐhuan chīfàn. Jīntiān wǒ hěn gāoxìng!',ru:'Я люблю есть. Сегодня я очень рад!'},
      {img:A('dumpling-scene'),han:'我喜欢吃饺子。饺子很好吃。',py:'Wǒ xǐhuan chī jiǎozi. Jiǎozi hěn hǎochī.',ru:'Я люблю есть пельмени. Пельмени вкусные.'},
      {img:A('tea-scene'),han:'我喜欢喝茶。茶很香。茶很好喝。',py:'Wǒ xǐhuan hē chá. Chá hěn xiāng. Chá hěn hǎohē.',ru:'Я люблю пить чай. Чай ароматный. Чай вкусный.'},
      {img:A('spicy-scene'),han:'这个很辣！我喜欢喝水。',py:'Zhège hěn là! Wǒ xǐhuan hē shuǐ.',ru:'Это очень острое! Я люблю пить воду.'},
      {img:A('sour-scene'),han:'这个很酸。我不喜欢。',py:'Zhège hěn suān. Wǒ bù xǐhuan.',ru:'Это кислое. Мне не нравится.'},
      {img:A('finale'),han:'饺子很好吃。茶很好喝。我很高兴！',py:'Jiǎozi hěn hǎochī. Chá hěn hǎohē. Wǒ hěn gāoxìng!',ru:'Пельмени вкусные. Чай вкусный. Я очень рад!'}
    ],
    practices:[
      {rule:0,title:'Подбери вкус еды или напитка',items:[
        {prompt:'饺子很……。 (Пельмени вкусные.)',choices:['好喝','好吃'],answer:1},
        {prompt:'茶很……。 (Чай вкусный.)',choices:['好喝','好吃'],answer:0},
        {prompt:'米饭很……。 (Рис вкусный.)',choices:['好吃','好喝'],answer:0},
        {prompt:'水很……。 (Вода вкусная.)',choices:['好吃','好喝'],answer:1}
      ]},
      {rule:1,title:'Опиши вкус или аромат',items:[
        {prompt:'米饭……香。 (Рис ароматный.)',choices:['是','很','在'],answer:1},
        {prompt:'茶很……。 (Чай горький.)',choices:['甜','辣','苦'],answer:2},
        {prompt:'茶很……。 (Чай сладкий.)',choices:['甜','酸','咸'],answer:0},
        {prompt:'米饭很……。 (Рис солёный.)',choices:['酸','咸','辣'],answer:1}
      ]},
      {rule:2,title:'Скажи, что вкус не такой',items:[
        {prompt:'米饭……辣。 (Рис не острый.)',choices:['是','很','不'],answer:2},
        {prompt:'茶……酸。 (Чай не кислый.)',choices:['不','很','在'],answer:0},
        {prompt:'我……喝茶。 (Я не люблю пить чай.)',choices:['喜欢','不喜欢','很'],answer:1},
        {prompt:'饺子……咸。 (Пельмени не солёные.)',choices:['很','是','不'],answer:2}
      ]}
    ],
    builds:[
      {rule:1,ru:'Рис ароматный.',tokens:['米饭','很','香','。']},
      {rule:0,ru:'Пельмени очень вкусные.',tokens:['饺子','很','好吃','。']},
      {rule:0,ru:'Чай вкусный (напиток).',tokens:['茶','很','好喝','。']},
      {rule:2,ru:'Рис не острый.',tokens:['米饭','不','辣','。']},
      {rule:1,ru:'Чай сладкий.',tokens:['茶','很','甜','。']},
      {rule:2,ru:'Чай не кислый.',tokens:['茶','不','酸','。']},
      {rule:1,ru:'Рис солёный.',tokens:['米饭','很','咸','。']},
      {rule:1,ru:'Чай горький.',tokens:['茶','很','苦','。']},
      {rule:2,ru:'Я не люблю пить чай.',tokens:['我','不喜欢','喝','茶','。']}
    ],
    games:[
      {id:'cafe',title:'Кафе кота',description:'Прочитай заказ гостя, выбери блюдо и поставь его на поднос.',cover:A('cover'),mount:cafe},
      {id:'taste-lab',title:'Лаборатория вкуса',description:'Открой крышку, проведи опыт и заполни журнал дегустатора.',cover:A('sour-scene'),mount:lab}
    ],
    homework:'homework/lesson-12.pdf'
  });
})();
