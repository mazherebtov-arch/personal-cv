(() => {
  'use strict';
  const base='assets/p10/';
  const A=n=>base+n+'.webp';
  const key='polina.lesson10.shop.v1';
  const items={
    bluecup:{han:'蓝色的杯子',py:'lánsè de bēizi',ru:'Синяя чашка',img:A('bluecup'),price:30},
    goldcup:{han:'黄色的杯子',py:'huángsè de bēizi',ru:'Жёлтая чашка',img:A('goldcup'),price:50},
    redbook:{han:'红色的书',py:'hóngsè de shū',ru:'Красная книга',img:A('redbook'),price:40,original:60},
    bluebook:{han:'蓝色的书',py:'lánsè de shū',ru:'Синяя книга',img:A('bluebook'),price:35},
    redfan:{han:'红色的扇子',py:'hóngsè de shànzi',ru:'Красный веер',img:A('redfan'),price:65},
    bluefan:{han:'蓝色的扇子',py:'lánsè de shànzi',ru:'Синий веер',img:A('bluefan'),price:35},
    bluebox:{han:'蓝色的盒子',py:'lánsè de hézi',ru:'Синяя коробка',img:A('bluebox'),price:25},
    goldbox:{han:'黄色的盒子',py:'huángsè de hézi',ru:'Жёлтая коробка',img:A('goldbox'),price:50}
  };
  const rounds=[
    {title:'Две чашки',scene:'compare',options:['bluecup','goldcup'],target:'bluecup',prompt:'请买便宜的杯子。',py:'Qǐng mǎi piányi de bēizi.',ru:'Купи более дешёвую чашку.',result:'蓝色的杯子比黄色的杯子便宜。',resultPy:'Lánsè de bēizi bǐ huángsè de bēizi piányi.',resultRu:'Синяя чашка дешевле жёлтой.'},
    {title:'Две книги',scene:'ask',options:['bluebook','redbook'],target:'redbook',prompt:'请买打折的书。',py:'Qǐng mǎi dǎzhé de shū.',ru:'Купи книгу со скидкой.',result:'红色的书打折，现在四十元。',resultPy:'Hóngsè de shū dǎzhé, xiànzài sìshí yuán.',resultRu:'Красная книга со скидкой, сейчас 40 юаней.'},
    {title:'Два веера',scene:'shop',options:['redfan','bluefan'],target:'bluefan',prompt:'我有四十元。哪个价格合适？',py:'Wǒ yǒu sìshí yuán. Nǎ ge jiàgé héshì?',ru:'У меня 40 юаней. Выбери то, что подходит по цене.',budget:40,result:'蓝色的扇子三十五元，价格很合适。',resultPy:'Lánsè de shànzi sānshíwǔ yuán, jiàgé hěn héshì.',resultRu:'Синий веер стоит 35 юаней. Цена подходит.'},
    {title:'Две подарочные коробки',scene:'pay',options:['bluebox','goldbox'],target:'goldbox',prompt:'请买贵的盒子。',py:'Qǐng mǎi guì de hézi.',ru:'Купи более дорогую коробку.',result:'黄色的盒子比蓝色的盒子贵。',resultPy:'Huángsè de hézi bǐ lánsè de hézi guì.',resultRu:'Жёлтая коробка дороже синей.'}
  ];
  const initial=()=>({version:1,index:0,revealed:[],selected:null,receipts:[],solved:false,done:false});
  function read(){
    try{
      const s=JSON.parse(localStorage.getItem(key));
      if(!s||s.version!==1||!Number.isInteger(s.index)||s.index<0||s.index>=rounds.length)return initial();
      const r=rounds[s.index];
      if(!Array.isArray(s.revealed)||!s.revealed.every(x=>r.options.includes(x)))return initial();
      if(s.selected!==null&&!r.options.includes(s.selected))return initial();
      if(!Array.isArray(s.receipts)||!s.receipts.every((x,i)=>x===rounds[i]?.target))return initial();
      if(s.receipts.length!==(s.index+(s.solved?1:0)))return initial();
      if(s.solved&&(s.selected!==r.target||s.revealed.length!==2))return initial();
      if(s.done&&(!s.solved||s.index!==rounds.length-1))return initial();
      return s;
    }catch(_){return initial()}
  }
  function save(s){try{localStorage.setItem(key,JSON.stringify(s))}catch(_){}}
  function mount(el){
    if(!(el instanceof HTMLElement))return;
    let s=read(),hint=false,error='';
    const root=document.createElement('section');root.className='p10-game';root.setAttribute('aria-label','Покупки в подарочной лавке');el.replaceChildren(root);
    const img=(n,alt='')=>`<img src="${A(n)}" alt="${alt}" loading="eager">`;
    const list=()=>rounds.map((r,i)=>{
      const purchased=s.receipts.includes(r.target);
      return `<span class="p10-pass ${purchased?'checked':''}" title="${r.title}">${purchased?img(r.target,items[r.target].ru):`<svg viewBox="0 0 42 46" aria-hidden="true"><path d="M7 17h28l3 25H4Z" fill="#ead4a6" stroke="#a27c38" stroke-width="2"/><path d="M14 18v-6a7 7 0 0 1 14 0v6" stroke="#a27c38" stroke-width="3" fill="none"/><path d="M8 24h26v14H8z" fill="#fff0cd" opacity=".8"/></svg>`}</span>`
    }).join('');
    function render(){
      const r=rounds[s.index];
      if(s.done){
        const spent=s.receipts.reduce((n,id)=>n+items[id].price,0);
        root.innerHTML=`<div class="p10-end">${img('finish','Героиня и подруга в кафе')}<h3>Все подарки куплены!</h3><p lang="zh-Hans">我们先看价格，再买礼物。</p><p>Ты сравнила цены, нашла скидку и выбрала четыре подарка.</p><div class="p10-bag-results">${s.receipts.map(id=>`<div>${img(id,items[id].ru)}<strong lang="zh-Hans">${items[id].han}</strong><span>${items[id].price} 元</span></div>`).join('')}</div><div class="p10-total">一共 · Итого: ${spent} 元</div><button class="p10-button" data-reset type="button">Сыграть заново</button></div>`;
        root.querySelector('[data-reset]').onclick=()=>{s=initial();hint=false;error='';save(s);render()};
        return;
      }
      root.innerHTML=`
      <div class="p10-header"><div><span class="p10-kicker">礼物商店 · Подарочная лавка</span><h3>${r.title}</h3></div><div class="p10-progress" aria-label="Подарков куплено ${s.receipts.length} из ${rounds.length}">${list()}</div></div>
      <div class="p10-shop-scene">
        ${img(r.scene,'Сцена в подарочной лавке')}
        <div class="p10-order"><small>Поручение ${s.index+1} из ${rounds.length}</small><strong lang="zh-Hans">${r.prompt}</strong><span class="p10-pinyin">${r.py}</span>${r.budget?`<span class="p10-budget">Бюджет: ${r.budget} 元</span>`:''}<button class="p10-subtle" type="button" data-hint>${hint?'Скрыть перевод':'Показать перевод'}</button>${hint?`<span class="p10-translation">${r.ru}</span>`:''}</div>
      </div>
      <div class="p10-step"><span class="${s.revealed.length===2?'passed':'current'}">1 · 多少钱？</span><span class="${s.revealed.length===2&&!s.solved?'current':''} ${s.solved?'passed':''}">2 · 选择礼物</span><span class="${s.solved?'current':''}">3 · 买礼物</span></div>
      <div class="p10-shelves" aria-label="Два подарка">
      ${r.options.map(id=>{
        const item=items[id],shown=s.revealed.includes(id),selected=s.selected===id;
        return `<div class="p10-product ${selected?'selected':''} ${s.solved&&selected?'sold':''}">
            <div class="p10-object">${img(id,item.ru)}</div>
            <div class="p10-product-name"><strong lang="zh-Hans">${item.han}</strong><span>${item.ru}</span></div>
            ${shown?`<div class="p10-price" aria-label="Цена ${item.price} юаней">${item.original?`<s>${item.original} 元</s><span class="p10-sale" lang="zh-Hans">打折</span>`:''}<strong>${item.price} <span>元</span></strong></div>`:`<button class="p10-button p10-price-ask" data-reveal="${id}" type="button">多少钱？</button>`}
            ${s.revealed.length===2?`<button class="p10-button p10-choose" data-choose="${id}" type="button" aria-pressed="${selected}" ${s.solved?'disabled':''}>${s.solved&&selected?'已买 · Куплено':selected?'已选 · Выбрано':'选择 · Выбрать'}</button>`:''}
          </div>`;
      }).join('')}
      </div>
      <div class="p10-feedback ${s.solved?'success':error?'try':''}" aria-live="polite">
        ${s.solved?`<strong lang="zh-Hans">${r.result}</strong><span>${r.resultPy}</span><span>${r.resultRu}</span>`:error|| (s.revealed.length<2?'Спроси цену обоих подарков, чтобы сравнить.':s.selected?'Выбор сделан. Проверь поручение и нажми «Купить».':'Теперь сравни цены и выбери подарок по поручению.')}
      </div>
      <div class="p10-actions">${s.solved?`<button class="p10-button main" type="button" data-next>${s.index===rounds.length-1?'Открыть сумку с подарками':'Следующий подарок'}<svg viewBox="0 0 28 24" aria-hidden="true"><path d="M3 12h19m-8-8 9 8-9 8" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`:`<button class="p10-button main" data-buy type="button" ${!s.selected?'disabled':''}>我决定买这个 · Купить</button>`}</div>`;
      root.querySelector('[data-hint]').onclick=()=>{hint=!hint;render()};
      root.querySelectorAll('[data-reveal]').forEach(btn=>btn.onclick=()=>{if(s.revealed.includes(btn.dataset.reveal)||s.solved)return;s.revealed.push(btn.dataset.reveal);error='';save(s);render()});
      root.querySelectorAll('[data-choose]').forEach(btn=>btn.onclick=()=>{if(s.solved||s.revealed.length!==2)return;s.selected=btn.dataset.choose;error='';save(s);render()});
      root.querySelector('[data-buy]')?.addEventListener('click',()=>{
        if(s.solved||s.revealed.length!==2||!s.selected)return;
        if(s.selected!==r.target){error=s.index===2?'Этот подарок дороже бюджета. Посмотри на сумму ещё раз.':s.index===1?'Ищи подарок со скидкой (打折), а не обязательно самый дешёвый.':'Не совсем! Вспомни слова 便宜 и 贵 и сравни цены.';render();return}
        s.solved=true;s.receipts.push(r.target);error='';save(s);render()
      });
      root.querySelector('[data-next]')?.addEventListener('click',()=>{
        if(!s.solved)return;
        if(s.index===rounds.length-1)s.done=true;
        else{s.index++;s.revealed=[];s.selected=null;s.solved=false}
        hint=false;error='';save(s);render()
      });
    }
    render();
  }
  window.PolinaGame10={mount};
})();
