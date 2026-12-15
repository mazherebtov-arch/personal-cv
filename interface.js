'use strict';
(() => {
  const site = window.maximSite;
  const ids = ['about', 'lessons', 'prices', 'progress', 'students'];

  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let language = 'ru';
  try { if (localStorage.getItem('maxim-language') === 'zh') language = 'zh'; } catch {}
  const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const text = key => site.translations[language].ui[key];
  const icons = {
    book: '<path d="M4 5c4-2 7-1 10 1 3-2 6-3 10-1v17c-4-2-7-1-10 1-3-2-6-3-10-1Z"/><path d="M14 6v17M7 10h3M18 10h3M7 14h3M18 14h3"/>',
    exam: '<path d="M7 3h12l4 4v18H7Z M19 3v5h4M11 12h8M11 16h6M11 20l2 2 5-5"/>',
    talk: '<path d="M4 5h20v14H13l-6 5v-5H4ZM9 11h0M14 11h0M19 11h0"/>',
    one: '<circle cx="14" cy="8" r="4"/><path d="M5 25v-3a9 9 0 0 1 18 0v3M5 25h18"/>',
    pair: '<circle cx="9" cy="9" r="3"/><circle cx="21" cy="9" r="3"/><path d="M2 25v-3a7 7 0 0 1 14 0v3M17 16a7 7 0 0 1 11 6v3"/>',
    group: '<circle cx="14" cy="7" r="3"/><circle cx="4" cy="11" r="2"/><circle cx="24" cy="11" r="2"/><path d="M7 25v-4a7 7 0 0 1 14 0v4M1 24v-4a4 4 0 0 1 4-4M27 24v-4a4 4 0 0 0-4-4"/>',
    arrow: '<path d="M5 14h18M16 7l7 7-7 7"/>',
    gift: '<path d="M4 12h20v5H4ZM6 17v9h16v-9M14 12v14M14 12C3 12 4 3 9 5c3 1 5 7 5 7Zm0 0s2-6 5-7c5-2 6 7-5 7Z"/>'
  };
  const icon = name => `<svg class="content-icon" viewBox="0 0 30 30" aria-hidden="true">${icons[name] || icons.book}</svg>`;
  const list = items => `<ul class="skill-list">${items.map(item => `<li>${escape(item)}</li>`).join('')}</ul>`;
  const languageButtons = () => `<div class="language-switch" role="group" aria-label="${text('language')}"><button type="button" data-language="ru" lang="ru" aria-pressed="false" aria-label="Русский">RU</button><button type="button" data-language="zh" lang="zh-Hans" aria-pressed="false" aria-label="中文">中文</button></div>`;
  function telegram() {
    const username = String(site.telegramUsername || '').trim().replace(/^@/, '');
    return /^[a-zA-Z][a-zA-Z0-9_]{4,31}$/.test(username) ? `https://t.me/${username}` : null;
  }
  function contact(about = false) {
    const href = telegram();
    return href ? `<footer class="contact-row"><a class="contact-button" href="${href}" target="_blank" rel="noopener noreferrer">${text(about ? 'contact' : 'book')}${icon('arrow')}</a></footer>` : '';
  }
  function header(id, section) {
    const lead = id === 'lessons' || id === 'progress' ? `<p class="section-lead">${escape(section.intro)}</p>` : '';
    return `<header class="section-intro"><h1 id="${id}-heading">${escape(section.title)}</h1>${lead}</header>`;
  }
  // The brush lettering is the same artwork as on the five paper buttons.
  function mark(id) {
    return document.querySelector(`.dock-item[data-section="${id}"] .dock-icon>svg:not(.paper-creases)`).cloneNode(true);
  }
  function screenMark(id) {
    const glyph=mark(id);
    for (const [key,value] of Object.entries({x:673,y:481,width:61,height:39})) glyph.setAttribute(key,value);
    document.getElementById('monitor-mark').replaceChildren(glyph);
  }
  function navigation(id) {
    const nav = document.createElement('nav');
    nav.className = 'section-index';
    nav.setAttribute('aria-label',text('navigation'));
    nav.append(mark(id));
    for (const item of ids) {
      const link = document.createElement('a');
      link.href = '#' + item;
      link.textContent = text(item);
      if (item===id) link.setAttribute('aria-current','page');
      nav.append(link);
    }
    return nav;
  }
  function renderProgress(s) {
    return `<p class="body-intro">${escape(s.body)}</p><div class="note-grid progress-grid">${s.cards.map((card, i) => `<article class="paper-note"><div class="note-top">${icon(card.icon)}<span class="direction-number">0${i + 1}</span></div><h2>${escape(card.title)}</h2><p>${escape(card.text)}</p>${list(card.items)}</article>`).join('')}</div><p class="closing-note">${escape(s.conclusion)}</p>${contact()}`;
  }
  function renderLessons(s) {
    return `<div class="note-grid course-grid">${s.cards.map((card, i) => `<details class="paper-note course-note" data-course="${i}"><summary><span class="note-top">${icon(card.icon)}<svg class="expand-icon" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h12M10 4v12"/></svg></span><h2>${escape(card.title)}</h2><span class="course-tag"${i === 0 || i === 2 ? ' lang="zh-Hans"' : ''}>${escape(card.tag)}</span><p>${escape(card.text)}</p></summary><div class="course-detail"><h3>${text('program')}</h3>${list(card.items)}${card.foot ? `<p>${escape(card.foot)}</p>` : ''}</div></details>`).join('')}</div><section class="learning-process"><h2>${escape(s.processTitle)}</h2><ol class="process-steps">${s.steps.map((step, i) => `<li${i === 1 || i === 2 ? ' class="key-step"' : ''}><span class="step-number" aria-hidden="true">${i + 1}</span><div><h3>${escape(step[0])}</h3><p>${escape(step[1])}</p></div></li>`).join('')}</ol></section>${contact()}`;
  }
  function renderPrices(s) {
    return `<div class="note-grid price-grid">${s.cards.map(card => `<article class="paper-note price-note"><div class="note-top">${icon(card.icon)}</div><h2>${escape(card.title)}</h2><p class="price"><strong>${escape(card.amount)}</strong><span>${escape(card.unit)}</span></p><p>${escape(card.text)}</p><h3>${text('included')}</h3>${list(card.items)}</article>`).join('')}</div><div class="offer-notes"><section class="trial-note"><h2>${text('trial')}</h2><p>${text('trialText')}</p></section><section class="referral-note">${icon('gift')}<div><h2>${text('referral')}</h2><p>${text('referralText')}</p></div></section></div>${contact()}`;
  }
  function renderAbout(s) {
    return `<section class="teacher-intro"><h2>${escape(s.name)}<span lang="zh-Hans" aria-hidden="true">中文</span></h2><div><p class="teacher-greeting">${escape(s.intro)}</p><p>${escape(s.body)}</p></div></section><section class="education"><h2>${escape(s.educationTitle)}</h2><div class="note-grid education-grid">${s.education.map(school => `<article class="paper-note education-note"><div class="education-year">${icon('book')}<time datetime="${school.year}">${school.year}</time></div><h3>${escape(school.name)}</h3><p>${escape(school.subject)}</p></article>`).join('')}</div></section><section class="teaching-approach"><h2>${escape(s.approachTitle)}</h2>${s.approach.map(p => `<p>${escape(p)}</p>`).join('')}<h3>${escape(s.toolsTitle)}</h3>${list(s.tools)}<p>${escape(s.end)}</p></section><section class="principle-note"><h2>${escape(s.principleTitle)}</h2><p class="principle">${escape(s.principle)}</p><p>${escape(s.goal)}</p></section>${contact(true)}`;
  }
  function renderStudents(s) {
    return `<ul class="student-materials" role="list">${s.items.map(item => `<li><a class="student-trainer" href="students/${item.id}/" target="_blank" rel="noopener"><span>${escape(item.label)}</span>${icon('arrow')}</a></li>`).join('')}</ul>`;
  }
  const renderers = {about: renderAbout, lessons: renderLessons, prices: renderPrices, progress: renderProgress, students: renderStudents};
  function examples(){
    const copy=window.maximExamples.copy[language];
    return `<section class="lesson-examples" aria-labelledby="examples-heading"><h2 id="examples-heading">${escape(copy.heading)}</h2><ol class="example-register">${window.maximExamples.items.map((item,i)=>`<li><span class="specimen-number" aria-hidden="true">${String(i+1).padStart(2,'0')}</span><a class="example-preview" href="examples/viewer.html?lesson=${item.id}&lang=${language}" target="_blank" rel="noopener"><img loading="lazy" src="examples/${item.id}/cover.webp" alt="${escape(item.title[language])}" width="200" height="120"></a><div class="example-description"><span class="example-level">${escape(item.level)}</span><h3>${escape(item.title[language])}</h3><p>${escape(item.description[language])}</p><div class="example-actions"><a href="examples/viewer.html?lesson=${item.id}&lang=${language}" target="_blank" rel="noopener">${escape(copy.lesson)}${icon('arrow')}</a><a href="examples/viewer.html?lesson=${item.id}&mode=homework&lang=${language}" target="_blank" rel="noopener">${escape(copy.homework)}${icon('arrow')}</a></div></div></li>`).join('')}</ol></section>`;
  }
  function renderWindows() {
    const translations = site.translations[language];
    for (const id of ids) {
      const dialog = document.getElementById(id + '-window');
      const scroll = dialog.scrollTop;
      const expanded = [...dialog.querySelectorAll('details[open]')].map(node => node.dataset.course);
      dialog.removeAttribute('aria-label');
      dialog.setAttribute('aria-labelledby', id + '-heading');
      dialog.querySelector('.section-index')?.remove();
      dialog.prepend(navigation(id));
      const bar=dialog.querySelector('.window-bar');
      bar.querySelector('svg.mobile-mark')?.remove();
      const glyph=mark(id);
      glyph.classList.add('mobile-mark');
      bar.prepend(glyph);
      dialog.querySelector('.window-content').innerHTML = header(id, translations[id]) + renderers[id](translations[id]);
      if(id==='lessons')dialog.querySelector('.learning-process').insertAdjacentHTML('beforebegin',examples());
      for (const course of expanded) dialog.querySelector(`[data-course="${course}"]`)?.setAttribute('open', '');
      dialog.querySelector('.window-close').setAttribute('aria-label', text('close'));
      dialog.scrollTop = scroll;
    }
  }
  function labels() {
    const set = (selector, attribute, value) => document.querySelectorAll(selector).forEach(node => node.setAttribute(attribute, value));
    document.documentElement.lang = language;
    document.title = site.translations[language].pageTitle;
    document.querySelector('meta[name=description]').content = site.translations[language].description;
    set('.language-switch', 'aria-label', text('language'));
    for (const button of document.querySelectorAll('[data-language]')) button.setAttribute('aria-pressed', String(button.dataset.language === language));
    set('.studio-dock', 'aria-label', text('navigation'));
    for (const link of document.querySelectorAll('.dock-item')) {
      link.setAttribute('aria-label', `${text(link.dataset.section)}; ${text('movable')}`);
      link.title = text(link.dataset.section);
      link.setAttribute('aria-haspopup', 'dialog');
      let label = link.querySelector('.dock-label');
      if (!label) {
        label = document.createElement('span');
        label.className = 'dock-label';
        label.setAttribute('aria-hidden', 'true');
        link.querySelector('.dock-icon').append(label);
      }
      label.textContent = text(link.dataset.section);
    }
    set('.paper-litter', 'aria-label', text('litter'));
    set('.paper-scrap', 'aria-label', text('scrap'));
    set('#floor-plant', 'aria-label', text('tree'));
    set('.preview-tools', 'aria-label', text('preview'));
    for (const [id, key] of [['mobile-preview','mobile'],['toggle-settings','settings']]) {
      set('#' + id, 'aria-label', text(key));
      set('#' + id, 'title', text(key));
    }
    document.getElementById('settings-heading').textContent = text('workshop');
    document.querySelector('#settings p').textContent = text('mood');
    for (const [id,key] of [['wall-color','wall'],['light-color','light'],['motion-range','movement']]) document.querySelector(`label[for="${id}"]`).firstChild.textContent = text(key) + ' ';
    document.getElementById('reset-settings').textContent = text('reset');
    document.getElementById('scene-title').textContent = text('sceneTitle');
    document.getElementById('scene-description').textContent = text('sceneDescription');
    syncMotionButton();
  }
  function syncMotionButton() {
    const source = document.getElementById('toggle-motion');
    const stopped = source.getAttribute('aria-pressed') === 'true';
    const label = text(motion.matches ? 'reduced' : stopped ? 'play' : 'pause');
    source.setAttribute('aria-label', label);
    source.title = label;
    const visitor = document.getElementById('visitor-motion');
    visitor.setAttribute('aria-label', label);
    visitor.title = label;
    visitor.setAttribute('aria-pressed', String(stopped));
    visitor.disabled = source.disabled;
  }
  function setLanguage(next) {
    if (!site.translations[next] || language === next) return;
    language = next;
    try { localStorage.setItem('maxim-language', language); } catch {}
    const dialog=document.querySelector('.studio-window[open]');
    const change=()=>{renderWindows();labels();};
    if(dialog&&document.startViewTransition&&!motion.matches)document.startViewTransition(change);
    else change();
  }
  function open(dialog) {
    document.body.classList.add('window-open');
    dialog.scrollTop = 0;
  }
  function close(dialog) {
    if (dialog.open) dialog.close();
  }
  const controls = document.createElement('div');
  controls.className = 'room-controls';
  controls.innerHTML = `${languageButtons()}<button id="visitor-motion" type="button" aria-pressed="false"><svg viewBox="0 0 20 20" aria-hidden="true"><path class="visitor-pause" d="M7 5v10M13 5v10"/><path class="visitor-play" d="m7 4 9 6-9 6Z"/></svg></button>`;
  document.querySelector('.workspace').prepend(controls);
  for (const dialog of document.querySelectorAll('.studio-window')) {
    const host = document.createElement('div');
    host.innerHTML = languageButtons();
    dialog.querySelector('.window-bar').prepend(host.firstElementChild);
    dialog.querySelector('.window-close').setAttribute('autofocus', '');
    dialog.addEventListener('keydown', event => {
      if (event.key !== 'Tab') return;
      const stops = [...dialog.querySelectorAll('button:not([disabled]),a[href],summary,[tabindex]:not([tabindex="-1"])')].filter(node => node.getClientRects().length);
      const first = stops[0], last = stops.at(-1);
      if ((event.shiftKey && document.activeElement === first) || (!event.shiftKey && document.activeElement === last)) {
        event.preventDefault();
        (event.shiftKey ? last : first)?.focus();
      }
    });
    dialog.addEventListener('close', () => {
      if (!document.querySelector('.studio-window[open]')) document.body.classList.remove('window-open');
    });
  }
  document.addEventListener('click', event => {
    const button = event.target.closest('[data-language]');
    if (button) setLanguage(button.dataset.language);
  });
  document.getElementById('visitor-motion').addEventListener('click', () => document.getElementById('toggle-motion').click());
  new MutationObserver(syncMotionButton).observe(document.getElementById('toggle-motion'), {attributes:true,attributeFilter:['aria-pressed','disabled']});
  screenMark('about');
  for (const link of document.querySelectorAll('.dock-item')) {
    for (const event of ['pointerenter','focus']) link.addEventListener(event,()=>screenMark(link.dataset.section));
  }
  window.maximInterface = {open, close, text, screenMark, getLanguage: () => language};
  renderWindows(); labels();
})();
