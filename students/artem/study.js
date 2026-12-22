const topics={
 ma:['Общий вопрос с ma','Можно ответить «да» или «нет». Сохрани порядок слов и добавь ma в самый конец.','Кто + действие + что + ma?','Nǐ shì xuésheng. → Nǐ shì xuésheng ma?|Nǐ xǐhuan shàngxué ma? Ты любишь ходить в школу?|Nǐ yǒu shū ma? У тебя есть книга?','ma','Ты ученик?|У тебя есть портфель?|Ты любишь ходить в школу?|Мама читает газету?','Nǐ shì xuésheng ma?|Nǐ yǒu shūbāo ma?|Nǐ xǐhuan shàngxué ma?|Māma kàn bào ma?'],
 alt:['Второй способ спросить','Поставь рядом «да» и «нет». В конце ma уже не нужно.','Кто + yǒu méiyǒu + что?','Nǐ yǒu méiyǒu shū? У тебя есть книга?|Nǐ shì bu shì xuésheng? Ты ученик?|Nǐ kàn bu kàn shū? Ты читаешь книги?','повтор','У тебя есть линейка?|Он ученик?|У сестры есть пенал?|Это твоя книга?','Nǐ yǒu méiyǒu chǐzi?|Tā shì bu shì xuésheng?|Jiějie yǒu méiyǒu qiānbǐhé?|Zhè shì bu shì nǐ de shū?'],
 what:['Специальный вопрос с shénme','Хочешь узнать, что именно? Замени ответ на shénme прямо на его месте. В конце ma не ставим.','Nǐ yǒu shū. → Nǐ yǒu shénme?','Zhè shì shénme? Что это?|Nǐ chī shénme? Что ты ешь?|Xuésheng yǒu shénme? Что есть у ученика?','shénme','Что у тебя есть?|Что любит Фэнфэн?|Что пьёт папа?|Что это?|Что читает мама?','Nǐ yǒu shénme?|Fēngfēng xǐhuan shénme?|Bàba hē shénme?|Zhè shì shénme?|Māma kàn shénme?'],
 who:['Кто, чей, сколько','Shéi заменяет человека. Shéi de спрашивает, чей предмет. Jǐ заменяет число перед счётным словом.','Māma hē chá. → Shéi hē chá?','Zhè shì shéi de shū? Чья это книга?|Nǐ yǒu jǐ běn shū? Сколько у тебя книг?|Shéi shàngxué? Кто ходит в школу?','вопрос','Кто любит пельмени?|Чей это портфель?|Сколько у тебя карандашей?|Кто читает книгу?','Shéi xǐhuan jiǎozi?|Zhè shì shéi de shūbāo?|Nǐ yǒu jǐ zhī qiānbǐ?|Shéi kàn shū?'],
 order:['Порядок слов','Сначала назови того, кто действует. Потом скажи, что он делает и с чем. Вопросительное слово стоит на месте ответа.','Кто + действие + что','Bàba hē chá. Папа пьёт чай.|Shéi hē chá? Кто пьёт чай?|Bàba hē shénme? Что пьёт папа?','порядок','Мама читает книгу.|Кто читает книгу?|Что читает мама?|Мама читает книгу?','Māma kàn shū.|Shéi kàn shū?|Māma kàn shénme?|Māma kàn shū ma?'],
 shi:['Shì и bú shì','Когда называешь, кто это или что это, ставь shì. Для отрицания скажи bú shì. Перед kàn и yǒu лишнее shì не нужно.','Кто + shì + кто','Tā shì xuésheng. Он ученик.|Tā bú shì wǒ de tóngxué. Он не мой одноклассник.|Tā kàn shū. Он читает книгу.','shì','Она ученица.|Это не портфель.|Он мой друг.|Это не моя книга.','Tā shì xuésheng.|Zhè bú shì shūbāo.|Tā shì wǒ de péngyou.|Zhè bú shì wǒ de shū.'],
 have:['Yǒu и méiyǒu','Yǒu значит «есть». Если вещи нет, перед yǒu поставь méi. В ответе на вопрос выбери один вариант.','У кого + yǒu или méiyǒu + что','Nǐ yǒu méiyǒu bǐ? У тебя есть ручка?|Wǒ yǒu bǐ. У меня есть ручка.|Wǒ méiyǒu bǐ. У меня нет ручки.','есть или нет','У меня нет пенала.|У него есть словарь.|У папы нет машины.|У брата есть линейка.','Wǒ méiyǒu qiānbǐhé.|Tā yǒu cídiǎn.|Bàba méiyǒu chē.|Gēge yǒu chǐzi.'],
 ye:['Куда поставить yě','Yě значит «тоже». Поставь его после того, о ком говоришь, перед shì, yǒu или действием.','Кто + yě + действие','Wǒ yě shì xuésheng. Я тоже ученик.|Tā yě yǒu shū. У него тоже есть книга.|Māma yě kàn bào. Мама тоже читает газету.','тоже','У него тоже есть линейка.|Я тоже ученик.|Сестра тоже любит кошек.|У меня тоже нет ручки.','Tā yě yǒu chǐzi.|Wǒ yě shì xuésheng.|Jiějie yě xǐhuan māo.|Wǒ yě méiyǒu bǐ.'],
 de:['Чья вещь?','Назови владельца, добавь de, затем назови вещь.','Кто + de + предмет','wǒ de shū — моя книга|nǐ de bǐ — твоя ручка|bàba de chē — папина машина','de','Это моя книга.|Это твой пенал.|Ты мой хороший друг.|Это мамина сумка.','Zhè shì wǒ de shū.|Zhè shì nǐ de qiānbǐhé.|Nǐ shì wǒ de hǎo péngyou.|Zhè shì māma de bāo.'],
 count:['Счётные слова','После числа поставь слово, которое подходит предмету. Для двух предметов перед ним скажи liǎng.','Число + счётное слово + предмет','běn для книг, gè для портфелей, wèi для людей|bǎ для линеек, kuài для ластиков, zhī для ручек и животных|liàng для машин, bēi для чашек, wǎn для мисок','счёт','Три книги|Две машины|Четыре ластика|Два карандаша|Три линейки|Два господина|Пять портфелей|Две кошки|Три чашки чая|Две миски риса','sān běn shū|liǎng liàng chē|sì kuài xiàngpí|liǎng zhī qiānbǐ|sān bǎ chǐzi|liǎng wèi xiānsheng|wǔ gè shūbāo|liǎng zhī māo|sān bēi chá|liǎng wǎn mǐfàn'],
 give:['Просьба с qǐng gěi','Сначала скажи «дай, пожалуйста», потом назови получателя и предмет.','Qǐng gěi + кому + что','Qǐng gěi wǒ shū. Дай мне книгу, пожалуйста.|Qǐng gěi tā chá. Дай ему чай, пожалуйста.','просьбы','Дай мне ручку, пожалуйста.|Дай маме воду, пожалуйста.|Дай ему две книги, пожалуйста.','Qǐng gěi wǒ bǐ.|Qǐng gěi māma shuǐ.|Qǐng gěi tā liǎng běn shū.']
}
const questionDrill=[
 ['Ты любишь ходить в школу?','Nǐ xǐhuan shàngxué ___?','ma','Можно ответить «да» или «нет».'],
 ['Что есть у ученика?','Xuésheng yǒu ___?','shénme','В ответе назови вещь.'],
 ['Ты ученик?','Nǐ shì xuésheng ___?','ma','Спросили, так ли это.'],
 ['Что ты любишь есть?','Nǐ xǐhuan chī ___?','shénme','На месте пропуска можно назвать блюдо.'],
 ['У тебя есть пенал?','Nǐ yǒu méiyǒu qiānbǐhé ___?','','Вопрос уже собран из yǒu и méiyǒu.'],
 ['Что это?','Zhè shì ___?','shénme','Вместо ответа ставим shénme.'],
 ['У него есть книга?','Tā yǒu shū ___?','ma','Ответить можно yǒu или méiyǒu.'],
 ['Он ученик?','Tā shì bu shì xuésheng ___?','','Вопрос уже есть в shì bu shì.']
]
function topicPairs(key){let t=topics[key];return t[6].split('|').map((x,i)=>[x,t[5].split('|')[i]])}
function reader(el,key,pairs,back=''){
 let n=0,picked=[],deck=[],ok=false,choice=null
 function start(){picked=[];choice=null;ok=false;deck=key==='quiz'?['ma','shénme','']:pairs[n][0].replace(/[.?!]/g,'').split(' ')
 let orig=deck.join();for(let i=0;i<8&&deck.join()===orig;i++)deck=mix(deck);paint()}
 function paint(){
 const quiz=key==='quiz', q=pairs[n],str=picked.map(i=>deck[i]).join(' ')
 el.innerHTML='<div class="paper">'+back+'<small>'+(n+1)+' / '+pairs.length+'</small><h2>'+q[quiz?0:1]+'</h2>'+
 (quiz?'<h2>'+q[1].replace('___',choice===null?'___':deck[choice])+'</h2>':'<div class="tray">'+picked.map(i=>'<button data-out="'+i+'">'+deck[i]+'</button>').join('')+'</div>')+
 '<div class="chips">'+deck.map((w,i)=>'<button data-in="'+i+'" '+(picked.includes(i)?'disabled':'')+' class="'+(choice===i?'sel':'')+'">'+(w||'Без слова')+'</button>').join('')+'</div><p aria-live="polite"></p><div class="chips"><button data-prev '+(!n?'disabled':'')+'>Назад</button><button class="sel" data-checkit>Проверить</button><button data-next>'+(n===pairs.length-1?'Заново':'Далее')+'</button></div></div>'
 el.querySelectorAll('[data-in]').forEach(x=>x.onclick=()=>{if(quiz)choice=+x.dataset.in;else picked.push(+x.dataset.in);paint()})
 el.querySelectorAll('[data-out]').forEach(x=>x.onclick=()=>{picked=picked.filter(i=>i!=x.dataset.out);paint()})
 el.querySelector('[data-checkit]').onclick=()=>{ok=quiz?deck[choice]===q[2]:str===q[0].replace(/[.?!]/g,'');el.querySelector('p').textContent=ok?'Верно! '+(quiz?q[3]:q[0]):quiz?q[3]:'Попробуй ещё раз. Нажми на слово, чтобы вернуть его.'}
 el.querySelector('[data-prev]').onclick=()=>{n--;start()};el.querySelector('[data-next]').onclick=()=>{n=(n+1)%pairs.length;start()}
 }start()
}
function explain(el,k){
 const t=topics[k]
 el.innerHTML='<article class="paper"><h2>'+t[0]+'</h2><p>'+t[1]+'</p><strong>'+t[2]+'</strong>'+t[3].split('|').map(x=>'<p>'+x+'</p>').join('')+'<button class="sel">К заданиям</button></article>'
 el.querySelector('button').onclick=()=>{reader(el,k,topicPairs(k),'<button id="ruleback">К правилу</button> ');el.onclick=e=>{if(e.target.id==='ruleback')explain(el,k)}}
}
