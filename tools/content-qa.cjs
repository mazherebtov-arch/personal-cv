/* Content, localisation and dialog behaviour checks for the existing static site. */
const {chromium}=require('C:/Users/Пользователь/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright');
const sharp=require('C:/Users/Пользователь/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/sharp');
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),out=path.join(root,'preview/content');
fs.mkdirSync(out,{recursive:true});
const ids=['about','lessons','prices','progress'];
const sizes=[{width:1920,height:1080},{width:1440,height:900},{width:1024,height:768},{width:768,height:1024},{width:390,height:844},{width:320,height:740},{width:844,height:390}];
const report={layouts:[],checks:{},errors:[],externalRequests:[]};
const assert=(name,value)=>{report.checks[name]=Boolean(value);if(!value)console.error('FAIL',name);};
(async()=>{
 const browser=await chromium.launch({channel:'msedge',headless:true,args:['--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-features=CalculateNativeWinOcclusion']});
 try{
  const context=await browser.newContext({viewport:sizes[0]}),page=await context.newPage();
  page.on('pageerror',e=>report.errors.push(e.message));
  page.on('request',r=>{if(!/^http:\/\/127\.0\.0\.1:8765\//.test(r.url())&&!r.url().startsWith('file:'))report.externalRequests.push(r.url());});
  await page.goto('http://127.0.0.1:8765/?clean',{waitUntil:'networkidle'});await page.evaluate(()=>document.fonts.ready);
  await page.evaluate(()=>maximAnimation.seek(2300));
  const room=await page.screenshot({path:path.join(out,'room-desktop.png'),animations:'disabled'});
  const baseline=path.join(root,'preview/desktop.png');
  if(fs.existsSync(baseline)){
   const area={left:0,top:120,width:1920,height:780};
   const before=await sharp(baseline).extract(area).raw().toBuffer(),after=await sharp(room).extract(area).raw().toBuffer();
   assert('existingRoomPixelsUnchanged',before.equals(after));
  }
  assert('fontFacesLoaded',await page.evaluate(async()=>{await Promise.all([document.fonts.load('16px Manrope','Максим Chinese'),document.fonts.load('16px "Noto Sans SC"','课程价格关于我')]);return document.fonts.check('16px Manrope','Максим Chinese')&&document.fonts.check('16px "Noto Sans SC"','课程价格关于我');}));
  assert('translationStructure',await page.evaluate(()=>{
   const flatten=(v,p='')=>Object.entries(v).flatMap(([k,x])=>x&&typeof x==='object'?flatten(x,p+k+'.'):[p+k]);
   // Source translations may have a different number of list items (pinyin is one item in Chinese).
   return ['ui','about','lessons','prices','progress'].every(k=>k in maximSite.translations.ru&&k in maximSite.translations.zh)&&Object.keys(maximSite.translations.ru.ui).every(k=>maximSite.translations.zh.ui[k]);
  }));
  assert('approvedFactsAndPrices',await page.evaluate(()=>{const t=maximSite.translations;return t.ru.about.intro.includes('22')&&t.zh.about.intro.includes('22')&&t.ru.prices.cards.map(c=>c.amount).join('|')==='2 000|1 300|1 000'&&t.ru.about.education.map(s=>s.year).join('|')==='2026|2025|2024';}));
  assert('noEmDashOrAlignmentSpaces',await page.evaluate(()=>!/[—]| {2,}|\u00a0{2,}/.test(Object.values(maximSite.translations).map(t=>JSON.stringify(t)).join(''))));
  for(const size of sizes){
   await page.setViewportSize(size);await page.waitForTimeout(70);
   for(const language of ['ru','zh']){
    await page.locator(`.room-controls [data-language=${language}]`).click();
    for(const id of ids){
     await page.locator(`[data-section=${id}]`).click();
     await page.locator(`#${id}-window`).waitFor({state:'visible'});
     // Screenshot settling also forces an initial compositor frame in headless Windows.
     await page.screenshot({animations:'disabled'});
     if(id==='lessons'){
      for(const summary of await page.locator('#lessons-window summary').all())await summary.click();
     }
     await page.evaluate(()=>document.fonts.ready);
     await page.evaluate(async()=>{await new Promise(requestAnimationFrame);window.WeightWave?.setPaused(true);});
     const state=await page.locator(`#${id}-window`).evaluate(d=>{
      const rect=d.getBoundingClientRect(),content=d.querySelector('.window-content'),text=content.innerText;
      const clipped=[...content.querySelectorAll('p,h1,h2,h3,li,summary,a')].filter(e=>e.getClientRects().length&&e.scrollWidth>e.clientWidth+2).map(e=>({tag:e.tagName,text:e.textContent.slice(0,55),scroll:e.scrollWidth,width:e.clientWidth}));
      return {id:d.id,lang:document.documentElement.lang,inside:rect.left>=-1&&rect.top>=-1&&rect.right<=innerWidth+1&&rect.bottom<=innerHeight+1,horizontalOverflow:d.scrollWidth>d.clientWidth+1||document.documentElement.scrollWidth>innerWidth,textLength:text.length,cyrillic:/[А-Яа-яЁё]/.test(text),clipped,font:getComputedStyle(content).fontFamily,bodySize:getComputedStyle(content.querySelector('p')).fontSize,closeVisible:d.querySelector('.window-close').getBoundingClientRect().top>=rect.top,links:[...content.querySelectorAll('a')].map(a=>a.href)};
     });
     report.layouts.push({size,...state});
     if((size.width===1440||size.width===390)&&size.height!==390){
      const name=`${language}-${id}-${size.width}`;
      await page.locator(`#${id}-window`).evaluate(d=>d.scrollTop=0);
      await page.evaluate(async()=>{await new Promise(requestAnimationFrame);window.WeightWave?.setPaused(true);});
      await page.screenshot({path:path.join(out,name+'-top.png'),animations:'disabled'});
      await page.locator(`#${id}-window`).evaluate(d=>d.scrollTop=d.scrollHeight);
      await page.evaluate(async()=>{await new Promise(requestAnimationFrame);window.WeightWave?.setPaused(true);});
      await page.screenshot({path:path.join(out,name+'-bottom.png'),animations:'disabled'});
     }
     await page.keyboard.press('Escape');await page.locator(`#${id}-window`).waitFor({state:'hidden'});
    }
   }
  }
  assert('all56LayoutsFit',report.layouts.length===56&&report.layouts.every(s=>s.inside&&!s.horizontalOverflow&&s.clipped.length===0&&s.closeVisible));
  assert('allSectionsPopulated',report.layouts.every(s=>s.textLength>(s.lang==='zh'?200:600)));
  assert('chineseHasNoStrayRussian',report.layouts.filter(s=>s.lang==='zh').every(s=>!s.cyrillic));
  assert('allContactLinksUseApprovedUsername',report.layouts.every(s=>s.links.filter(h=>h.startsWith('https://t.me/')).length===1&&s.links.filter(h=>h.startsWith('https://t.me/')).every(h=>h==='https://t.me/johaneshk')));
  await page.setViewportSize(sizes[1]);
  await page.locator('[data-section=lessons]').click();await page.screenshot({animations:'disabled'});
  const firstCourse=page.locator('#lessons-window details').first();
  await firstCourse.locator('summary').click();
  const expanded=await firstCourse.evaluate(d=>d.open);
  await page.locator('#lessons-window [data-language=ru]').click();
  assert('expandedCourseSurvivesLanguageSwitch',await firstCourse.evaluate(d=>d.open)===expanded);
  assert('languageSwitchKeepsDialogOpen',await page.locator('#lessons-window').evaluate(d=>d.open)&&await page.locator('#lessons-window h1').innerText()==='Направления обучения');
  await page.locator('#lessons-window .window-close').click();await page.locator('#lessons-window').waitFor({state:'hidden'});
  assert('closeButtonRestoresFocus',await page.evaluate(()=>document.activeElement?.dataset.section==='lessons'));
  await page.locator('[data-section=prices]').click();await page.screenshot({animations:'disabled'});
  await page.mouse.click(4,4);await page.locator('#prices-window').waitFor({state:'hidden'});
  assert('backdropCloses',true);
  await page.locator('.room-controls [data-language=zh]').click();await page.reload({waitUntil:'networkidle'});
  assert('languagePersistsAfterReload',await page.locator('html').getAttribute('lang')==='zh');
  await page.locator('[data-section=about]').focus();await page.keyboard.press('Enter');await page.screenshot({animations:'disabled'});
  const modalFocus=await page.evaluate(()=>document.querySelector('dialog[open]').contains(document.activeElement));
  for(let i=0;i<8;i++)await page.keyboard.press('Tab');
  assert('keyboardOpensAndTrapsFocus',modalFocus&&await page.evaluate(()=>document.querySelector('dialog[open]').contains(document.activeElement)));
  await page.keyboard.press('Escape');await page.locator('#about-window').waitFor({state:'hidden'});
  await page.goto('http://127.0.0.1:8765/?clean#progress',{waitUntil:'networkidle'});await page.screenshot({animations:'disabled'});
  assert('deepLinkOpensCorrectSection',await page.locator('#progress-window').evaluate(d=>d.open));
  await page.keyboard.press('Escape');await page.locator('#progress-window').waitFor({state:'hidden'});
  await page.evaluate(()=>{maximSite.telegramUsername='';});
  await page.locator('.room-controls [data-language=ru]').click();
  assert('missingContactHidesLinks',await page.locator('.contact-button').count()===0);
  await page.evaluate(()=>{maximSite.telegramUsername='@johaneshk';});
  await page.locator('.room-controls [data-language=zh]').click();
  assert('contactConfigAcceptsAtPrefix',await page.locator('.contact-button').count()===4);
  await page.evaluate(()=>{maximSite.telegramUsername='https://fake.example/';});
  await page.locator('.room-controls [data-language=ru]').click();
  assert('invalidContactNeverRendersFakeLink',await page.locator('.contact-button').count()===0);
  await page.reload({waitUntil:'networkidle'});
  const uiRussian=await page.evaluate(()=>({unique:[...document.querySelectorAll('[id]')].map(e=>e.id),glyphs:[...document.querySelectorAll('.dock-icon')].map(e=>e.dataset.word)}));
  assert('uniqueIds',new Set(uiRussian.unique).size===uiRussian.unique.length);
  assert('fourRequestedPaperLabels',uiRussian.glyphs.join('|')==='关于我|课程|价格|进步');
  await page.emulateMedia({reducedMotion:'reduce'});await page.reload({waitUntil:'networkidle'});
  await page.locator('[data-section=prices]').click();await page.screenshot({path:path.join(out,'reduced-prices.png'),animations:'disabled'});
  assert('reducedMotionWindowStatic',await page.locator('#prices-window').evaluate(d=>d.getAnimations().length===0&&getComputedStyle(d).opacity==='1'));
  await page.keyboard.press('Escape');await page.locator('#prices-window').waitFor({state:'hidden'});
  await page.goto('file:///'+root.replaceAll('\\','/')+'/index.html?clean#lessons',{waitUntil:'load'});await page.evaluate(()=>document.fonts.ready);await page.screenshot({animations:'disabled'});
  assert('offlineFileContentAndFonts',await page.locator('#lessons-window h1').innerText()==='Направления обучения'&&await page.evaluate(()=>document.fonts.check('16px Manrope','Максим')&&document.fonts.check('16px "Noto Sans SC"','课程')));
  await context.close();
  const touch=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true}),phone=await touch.newPage();
  phone.on('pageerror',e=>report.errors.push(e.message));
  await phone.goto('http://127.0.0.1:8765/?clean',{waitUntil:'networkidle'});
  await phone.screenshot({path:path.join(out,'room-mobile.png'),animations:'disabled'});
  for(const id of ids){await phone.locator(`[data-section=${id}]`).tap();await phone.screenshot({animations:'disabled'});await phone.locator(`#${id}-window [data-language=zh]`).tap();await phone.locator(`#${id}-window`).evaluate(d=>d.scrollTop=d.scrollHeight);assert(`touch${id}ScrollAndSwitch`,await phone.locator(`#${id}-window`).evaluate(d=>d.open&&d.scrollTop>0)&&await phone.locator('html').getAttribute('lang')==='zh');await phone.locator(`#${id}-window .window-close`).tap();await phone.locator(`#${id}-window`).waitFor({state:'hidden'});}
  await touch.close();
  assert('noConsoleErrors',report.errors.length===0);assert('noExternalPageRequests',report.externalRequests.length===0);
 }finally{await browser.close();fs.writeFileSync(path.join(out,'check.json'),JSON.stringify(report,null,2));}
 console.log(JSON.stringify({checks:report.checks,layouts:report.layouts.length,errors:report.errors,failures:Object.entries(report.checks).filter(([,v])=>!v).map(([k])=>k)},null,2));
 if(Object.values(report.checks).some(v=>!v))process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1;});
