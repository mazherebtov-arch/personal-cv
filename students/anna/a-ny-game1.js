(() => {
  'use strict';
  const base='assets/anya-ny/';
  const A=n=>base+'p1-'+n+'.webp';
  const key='anya.ny1.giftshop.v1';
  const goods={
    purplecoat:{name:'Фиолетовая зимняя куртка',zh:'外套',img:A('purple-coat')},
    tshirt:{name:'Лёгкая футболка',zh:'短袖',img:A('tshirt')},
    bluesweater:{name:'Синий свитер',zh:'蓝色的毛衣',img:A('blue-sweater'),price:40,original:80},
    redsweater:{name:'Красный свитер',zh:'红色的毛衣',img:A('red-sweater'),price:60},
    redcoat:{name:'Красная куртка',zh:'红色的外套',img:A('red-coat'),price:60,original:80},
    bluecoat:{name:'Синяя куртка',zh:'蓝色的外套',img:A('blue-coat'),price:90}
  };
  const rounds=[
    {type:'buy',title:'Собираемся на улицу',scene:'01',prompt:'今天下雪了，天气很冷。小猫需要穿外套。',py:'Jīntiān xiàxuě le, tiānqì hěn lěng. Xiǎomāo xūyào chuān wàitào.',ru:'Сегодня идёт снег и очень холодно. Котёнку нужно надеть куртку.',options:['tshirt','purplecoat','bluesweater'],target:'purplecoat',result:'小猫穿上外套了，很暖和！',resultRu:'Котик надел куртку, ему тепло!',error:'На улице холодно. Найди 外套 — зимнюю куртку.'},
    {type:'buy',title:'Подарок маме',scene:'04',prompt:'给妈妈买一件蓝色的毛衣。这件毛衣半价。',py:'Gěi māma mǎi yí jiàn lánsè de máoyī. Zhè jiàn máoyī bànjià.',ru:'Купи маме синий свитер. Он продаётся за полцены.',options:['redsweater','bluesweater'],target:'bluesweater',prices:true,result:'给妈妈买蓝色的毛衣，四十块。',resultRu:'Маме — синий свитер за 40 юаней.',error:'Маме нужен именно 蓝色的毛衣, синий свитер. Найди цену со скидкой 半价.'},
    {type:'buy',title:'Подарок папе',scene:'05',prompt:'给爸爸买一件红色的外套，六十块。',py:'Gěi bàba mǎi yí jiàn hóngsè de wàitào, liùshí kuài.',ru:'Купи папе красную куртку за 60 юаней.',options:['bluecoat','redcoat'],target:'redcoat',prices:true,result:'给爸爸买红色的外套，六十块。',resultRu:'Папе — красная куртка за 60 юаней.',error:'Вспомни 红色 — красный, 外套 — куртка. Ищи цену 六十块.'},
    {type:'total',title:'На кассе',scene:'05',prompt:'一共多少钱？',py:'Yígòng duōshao qián?',ru:'Сколько всего стоят подарки?',options:['八十块','一百块','一百二十块'],target:'一百块',result:'一共一百块。',resultRu:'Всего 100 юаней.',error:'Сложи 40 и 60 юаней. Вспомни 一百 — сто.'},
    {type:'card',title:'Открытка маме',scene:'08',prompt:'给妈妈写贺卡。怎么写？',py:'Gěi māma xiě hèkǎ. Zěnme xiě?',ru:'Помоги котику написать поздравление маме.',options:['祝爸爸新年快乐！','妈妈祝我新年快乐！','祝妈妈新年快乐！'],target:'祝妈妈新年快乐！',result:'祝妈妈新年快乐！',resultRu:'Мама, с Новым годом!',error:'Сначала 祝, затем 妈妈, потом 新年快乐.'}
  ];
  const initial=()=>({version:1,index:0,done:false,selected:null,solved:false,revealed:[],receipts:[],draft:''});
  function read(){
   try{
    const s=JSON.parse(localStorage.getItem(key)),r=rounds[s?.index];
    if(!s||s.version!==1||!Number.isInteger(s.index)||!r||!Array.isArray(s.revealed)||!Array.isArray(s.receipts))return initial();
    if(s.selected!==null&&!r.options.includes(s.selected))return initial();
    if(!s.revealed.every(x=>r.options.includes(x)))return initial();
    const bought=(s.index>1||s.index===1&&s.solved?['bluesweater']:[]).concat(s.index>2||s.index===2&&s.solved?['redcoat']:[]);
    if(JSON.stringify(s.receipts)!==JSON.stringify(bought))return initial();
    if(s.solved&&s.selected!==r.target)return initial();
    if(s.done&&(!s.solved||s.index!==rounds.length-1))return initial();
    s.draft=typeof s.draft==='string'?s.draft.slice(0,200):'';
    return s
   }catch(_){return initial()}
  }
  function save(s){try{localStorage.setItem(key,JSON.stringify(s))}catch(_){}}
  function mount(el){
    if(!(el instanceof HTMLElement))return;
    const root=document.createElement('section');root.className='a1-game';root.setAttribute('aria-label','Подарочная мастерская');el.replaceChildren(root);
    let s=read(),hint=false,error='';
    const img=(n,alt='')=>`<img src="${A(n)}" alt="${alt}">`;
    const steps=()=>`<div class="a1-steps" aria-label="Пройдено ${s.index+(s.solved?1:0)} из ${rounds.length}">${['purple-coat','blue-sweater','red-coat','bag','card'].map((n,i)=>`<span class="a1-step ${i<s.index||i===s.index&&s.solved?'complete':i===s.index?'current':''}">${img(n,'')}${i<s.index||i===s.index&&s.solved?`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5 9-10" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`:''}</span>`).join('')}</div>`;
    const bag=()=>`<div class="a1-bag"><div class="a1-bag-illustration">${img('bag','Подарочная сумка')}</div><div class="a1-bag-caption"><strong>Подарочная сумка</strong><span>Подарков: ${s.receipts.length} из 2</span></div><div class="a1-receipts">${s.receipts.map(id=>`<span title="${goods[id].name}"><img src="${goods[id].img}" alt="${goods[id].name}"><small>${goods[id].price} 块</small></span>`).join('')}</div></div>`;
    function final(){
      root.innerHTML=`<article class="a1-finale">${img('08','Друзья написали открытку маме')}<h3>Подарки и открытка готовы!</h3><div class="a1-summary">${bag()}</div><div class="a1-result-card"><h4 lang="zh-Hans">祝妈妈新年快乐！</h4><p>Мама, с Новым годом!</p></div><p>Ты помогла котику выбрать тёплую одежду и купить два подарка за 一百块. Теперь напиши своё пожелание маме.</p><label class="a1-draft"><strong>给妈妈 · Моя открытка</strong><small>Напиши поздравление и добавь ещё одно пожелание. Например: 祝妈妈每天都高兴！</small><textarea data-a1-draft lang="zh-Hans" rows="4" maxlength="200" placeholder="祝妈妈……"></textarea><span>Текст сохраняется на этом устройстве.</span></label><button class="a1-button main" type="button" data-a1-reset>Сыграть заново</button></article>`;
      const draft=root.querySelector('[data-a1-draft]');draft.value=s.draft||'';draft.addEventListener('input',()=>{s.draft=draft.value.slice(0,200);save(s)});
      root.querySelector('[data-a1-reset]').onclick=()=>{s=initial();hint=false;error='';save(s);render()};
    }
    function render(){
      const r=rounds[s.index];
      if(s.done){final();return}
      root.innerHTML=`
      <div class="a1-head"><div><span class="a1-kicker">Новогодняя мастерская</span><h3>${r.title}</h3></div>${steps()}</div>
      <div class="a1-stage">${img(r.scene,r.title)}<div class="a1-task"><small>Миссия ${s.index+1} из ${rounds.length}</small><strong lang="zh-Hans">${r.prompt}</strong><span class="a1-pinyin">${r.py}</span><button type="button" class="a1-hint" data-a1-hint>${hint?'Скрыть перевод':'Показать перевод'}</button>${hint?`<span class="a1-translation">${r.ru}</span>`:''}</div></div>
      ${r.type==='buy'?`<div class="a1-goods ${r.options.length===3?'three':''}">
        ${r.options.map(id=>{
          const g=goods[id],selected=s.selected===id,seen=s.revealed.includes(id);
          return `<div class="a1-product ${selected?'selected':''} ${selected&&s.solved?'correct':''}"><img class="a1-object" src="${g.img}" alt="${g.name}"><div class="a1-product-name"><strong lang="zh-Hans">${g.zh}</strong><small>${g.name}</small></div>
          ${r.prices?`<div class="a1-tag">${seen?`${g.original?`<s>${g.original} 块</s>`:''}<strong>${g.price} 块</strong>${g.original===80&&g.price===40?'<span>半价</span>':g.original?'<span>打折</span>':''}`:`<button class="a1-button ask" type="button" data-a1-reveal="${id}">多少钱？</button>`}</div>`:''}
          <button class="a1-button choose" data-a1-pick="${id}" type="button" aria-pressed="${selected}" ${s.solved||r.prices&&s.revealed.length<r.options.length?'disabled':''}>${s.solved&&selected?'Готово':selected?'Выбрано':'Выбрать'}</button></div>`
        }).join('')}
      </div>`:`<div class="a1-answer-zone">${r.type==='total'?bag():`<div class="a1-postcard">${img('card','Пустая открытка для мамы')}<div><strong>给妈妈</strong><span>Открытка для мамы</span></div></div>`}
        <div class="a1-answer-list">${r.options.map(text=>`<button class="a1-button a1-answer ${s.selected===text?'selected':''} ${s.solved&&s.selected===text?'correct':''}" data-a1-pick="${text}" aria-pressed="${s.selected===text}" ${s.solved?'disabled':''} type="button"><span lang="zh-Hans">${text}</span></button>`).join('')}</div></div>`}
      ${r.type==='buy'&&s.index>0?bag():''}
      <div class="a1-feedback ${s.solved?'ok':error?'try':''}" aria-live="polite">${s.solved?`<strong lang="zh-Hans">${r.result}</strong><span>${r.resultRu}</span>`:error|| (r.prices&&s.revealed.length<r.options.length?'Сначала узнай цены двух вещей.':r.type==='buy'?'Выбери предмет по подсказке.':r.type==='total'?'Посчитай стоимость двух подарков.':'Выбери правильное пожелание.')}</div>
      <div class="a1-actions">${s.solved?`<button type="button" class="a1-button main" data-a1-next>${s.index===rounds.length-1?'Открыть готовые подарки':'Дальше'}<svg viewBox="0 0 28 24" aria-hidden="true"><path d="M3 12h19m-8-8 9 8-9 8" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`:`<button class="a1-button main" type="button" data-a1-check ${!s.selected?'disabled':''}>${r.type==='buy'?(s.index===0?'Надеть одежду':'Положить в сумку'):r.type==='total'?'Оплатить покупки':'Написать на открытке'}</button>`}</div>`;
      root.querySelector('[data-a1-hint]').onclick=()=>{hint=!hint;render()};
      root.querySelectorAll('[data-a1-reveal]').forEach(btn=>btn.onclick=()=>{const id=btn.dataset.a1Reveal;if(!r.options.includes(id)||s.revealed.includes(id)||s.solved)return;s.revealed.push(id);save(s);render()});
      root.querySelectorAll('[data-a1-pick]').forEach(btn=>btn.onclick=()=>{const id=btn.dataset.a1Pick;if(s.solved||!r.options.includes(id)||r.prices&&s.revealed.length<r.options.length)return;s.selected=id;error='';save(s);render()});
      root.querySelector('[data-a1-check]')?.addEventListener('click',()=>{
        if(s.solved||!s.selected)return;
        if(s.selected!==r.target){error=r.error;render();return}
        s.solved=true;error='';
        if(s.index===1||s.index===2)s.receipts.push(r.target);
        save(s);render()
      });
      root.querySelector('[data-a1-next]')?.addEventListener('click',()=>{
        if(!s.solved)return;
        if(s.index===rounds.length-1)s.done=true;
        else{s.index++;s.selected=null;s.solved=false;s.revealed=[]}
        hint=false;error='';save(s);render()
      });
    }
    render()
  }
  window.AnyaGame1={mount};
})();
