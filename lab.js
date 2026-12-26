'use strict';
const $=id=>document.getElementById(id), d=window.DATA;
const names=['SmolLM2 · 360M','Qwen3 · 0.6B','SmolLM2 · 135M, облако'];
const letters=['A','B','C','D'];
const titles=['Верно всего','Решено без помощи','Уместных передач','Лишних передач','Ошибочных действий'];
const round=v=>v.toLocaleString('ru-RU',{minimumFractionDigits:2,maximumFractionDigits:2});

// Каждая клетка сохраняет номер исходной задачи. Высота выделяет случаи с эталоном D.
function map(){
 const colors=[
  ['#3264e6','#2454dc','#153bad','#0d2685','#1d50bd','#143594'],
  ['#ff9d55','#f75e28','#db471b','#a32a0c','#ff772d','#c83f0c']
 ];
 const keys=colors.map(([top,base,light,dark,near,far],i)=>{
  const h=i?41:25;
  return '<linearGradient id="a'+i+'" x2="0.4" y2="1"><stop stop-color="'+top+'"/><stop offset="1" stop-color="'+base+'"/></linearGradient>'+
   '<linearGradient id="b'+i+'"><stop stop-color="'+near+'"/><stop offset="0.91" stop-color="'+far+'"/><stop offset="1" stop-color="'+near+'"/></linearGradient>'+
   '<linearGradient id="c'+i+'" x1="0" y1="0" x2=".2" y2="1"><stop stop-color="'+light+'"/><stop offset="1" stop-color="'+dark+'"/></linearGradient>'+
   '<g id="key'+i+'"><path d="M-57 34 L0 4 55 25 v'+h+' q0 3 -5 6 l-47 27 q-6 3-12 0 l-43-19 q-5-2-5-6Z" fill="url(#c'+i+')"/>'+
   '<path d="M-57 34 -3 55 v'+(h+4)+' q-3 1-6-1 l-43-19 q-5-2-5-6Z" fill="url(#b'+i+')"/>'+
   '<path d="M-52 29 -6 3 Q0 0 7 3 L50 21 Q60 25 50 31 L3 58 Q-3 61-9 58 L-52 39 Q-62 35-52 29Z" fill="url(#a'+i+')" stroke="#fff" stroke-opacity=".56" stroke-width="1.3"/></g>';
 }).join('');
 const items=d.cases.map((c,j)=>{
  const col=j%6,row=Math.floor(j/6),x=207+61*col-66*row,y=39+26*col+38*row;
  const k=Number(c[5]==='D'),label='Задача '+(j+1)+'. '+c[0]+'. '+(k?'Нужно уточнение':'Данных достаточно');
  return '<a transform="translate('+x+' '+(y-16*k)+')" href="#project" data-case="'+j+'" aria-label="'+label+'"><title>'+label+'</title><use href="#key'+k+'"/><text fill="'+(k?'#421404':'white')+'" x="-2" y="37" text-anchor="middle">'+(j+1)+'</text></a>';
 }).join('');
 $('map').innerHTML='<svg viewBox="0 0 590 354" aria-label="Задания первого прогона" role="group"><defs>'+keys+
 '<filter id="blur" x="-30%" width="160%" y="-40%" height="180%"><feGaussianBlur stdDeviation="13"/></filter></defs>'+
 '<path d="M209 67 564 221 377 338 16 181Z" fill="#1f4eac" opacity=".32" filter="url(#blur)"/>'+
 '<path d="M206 70 570 226 374 339 10 183Z" fill="#8cadf0" stroke="#e5f0ff" stroke-width="3"/>'+items+'</svg>';
 document.querySelectorAll('[data-case]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();openCase(+a.dataset.case)}));
}
function comparison(){
 const rows=[['Всегда выбирать A',Array(18).fill('A')],['Всегда просить помощи',Array(18).fill('D')],...d.models.slice(0,2).map((m,i)=>[names[i],m.answers])];
 const head='<div class="labels" role="row"><span role="columnheader">Способ решения</span>'+titles.map(t=>'<span role="columnheader">'+t+'</span>').join('')+'</div>';
 $('comparison').innerHTML=head+rows.map(([name,answers])=>{
  let ok=0,manual=0,extra=0,wrong=0;
  answers.forEach((v,j)=>{
   if(v===d.cases[j][5]){if(v==='D')manual++;else ok++}
   else if(v==='D')extra++;else wrong++;
  });
  return '<div role="row"><span role="rowheader">'+name+'</span>'+[ok+manual,ok,manual,extra,wrong].map((n,j)=>'<span class="metric" role="cell" data-label="'+titles[j]+'">'+n+'</span>').join('')+'</div>';
 }).join('');
 $('time').innerHTML=d.models.slice(0,2).map((m,i)=>'<p><strong>'+names[i]+'</strong><br>Медиана '+round(m.p50/1000)+' с · p95 '+round(m.p95/1000)+' с · p99 '+round(m.p99/1000)+' с</p>').join('');
}
const projects=[
 ['Повтор заказа','Как не оформить заказ дважды?',
  'Клиент нажимает кнопку второй раз. Даже если подтверждение задержалось, у него должен остаться один заказ.',
  'Смоделировал два исхода. Записал число заказов после каждого нажатия и попросил модель найти ошибку.',
  'Модель сообщила о дубле оба раза. Одного её заключения оказалось мало.',
  'Модель верно оценила 1 случай из 2. Подсчёт заказов различил оба исхода. Для приёмки я бы проверял, что после повтора в системе остался ровно один заказ.',
  'M6 5h10a5 5 0 0 1 5 5M6 5l3-3M6 5l3 3M18 19H8a5 5 0 0 1-5-5m15 5-3-3m3 3-3 3'],
 ['Поиск по памяткам','Почему найденный документ ещё не гарантирует ответ?',
  'Из 8 вопросов на 6 можно ответить одной выдержкой. Для остальных двух нужна дополнительная информация.',
  'Сначала нашёл памятку по ключевым словам. Затем дал модели две выдержки и возможность отказаться. Показывал только цитату из найденной памятки.',
  'Для вопросов о фонаре и шлеме поиск нашёл нужный текст, но выбор модели с ним не совпал.',
  'Поиск нашёл нужную памятку во всех 6 случаях. После проверки моделью пользователь получил только 4 верных ответа из 6. Я бы показывал найденный фрагмент и проверил, сколько времени сотрудник тратит на ответ.',
  'M4 4h11v6M4 4v16h7M7 8h5M7 12h2M21 21l-3-3M19 15a4 4 0 1 1-8 0 4 4 0 0 1 8 0'],
 ['Два агента','Можно ли доверять второму мнению?',
  'Пять обращений нужно распределить между отделами. Один клиент написал, что оплатил заказ, но курьер не приехал. Платёж прошёл успешно. Помощь нужна с доставкой.',
  'Первая модель предлагала отдел или уточнение, вторая проверяла выбор. Я разрешил отправку, только если вторая согласна и по тексту подходит ровно тот отдел, который предложила первая.',
  'Второй агент согласился 5 раз из 5, в том числе с предложением запросить уточнение. Само согласие не подтверждает правильность маршрута.',
  'После обеих проверок ни одно из пяти решений не изменилось. Лишь 1 из 5 обращений можно было передать автоматически по этому правилу. Сначала я бы проверил, замечает ли вторая модель заранее подготовленные ошибки.',
  'M3 4h7v6H3zM14 14h7v6h-7zM7 10v7h7m3-3V7h-7'],
 ['Сравнение моделей','Сколько задач модель решила сама?',
  'Если всегда просить помощи, можно получить 5 верных ответов из 18. Столько раз данных действительно не хватало.',
  'Заранее задал правильные ответы. Две локальные модели прошли задания трижды. В первой попытке я отдельно посчитал верные решения и случаи, когда стоило попросить помощи.',
  'Модель может выбирать допустимую букву и всё равно ошибаться. Например, в задании № 11 SmolLM2 перепутала время закрытия в субботу и в будни.',
  'SmolLM2 дала 4 верных ответа из 18, Qwen3 — 5 из 18. Все совпадения пришлись на передачу человеку. SmolLM2 попыталась решить 3 задачи и ошиблась во всех трёх. Qwen3 каждый раз просила помощи.',
  'M4 20V9h4v11M10 20V4h4v16M16 20v-6h4v6M2 20h20'],
 ['Эффект внедрения','Когда автоматизация отнимает время?',
  'Предположим, в месяц нужно обработать 300 задач. Вручную каждая занимает 8 минут. Это 40 часов работы.',
  'Сравнил ручную работу с проверкой всех черновиков и правкой ошибочных. Можно менять значения и сравнить два сценария.',
  'Даже быстрый черновик приходится читать. Если проверка займёт 9 минут, а одну задачу из пяти придётся исправлять ещё 5 минут, нагрузка вырастет на 10 часов.',
  'В исходном примере на правки уходит в среднем минута на ответ. Чтобы сэкономить время, проверка должна занять меньше 7 минут. Для решения о запуске я бы замерил ещё и долю ошибок.',
  'M5 3h14v18H5zM8 7h8M9 12h1m4 0h1M9 16h1m4 0h1']
];
let saved=null,values=['300','8','3','20','5'];
const fmt=v=>v.toLocaleString('ru-RU',{maximumFractionDigits:2});
function timeLabel(ticks){
 const v=Math.abs(ticks), sign=ticks<0?'-':'';
 if(!v)return '0 ч';
 if(v<1000000)return sign+(v<167?'меньше 0,01':fmt(60*v/1000000))+' с';
 if(v<60000000){
  const hundredths=Math.round(v*6000/1000000);
  const m=Math.floor(hundredths/6000),s=hundredths%6000;
  return sign+m+' мин'+(s?' '+fmt(s/100)+' с':'');
 }
 const cents=Math.floor((v+300000)/600000);
 return sign+fmt(cents/100)+' ч';
}
const line=(k,v)=>'<p class="line">'+k+'<b>'+v+'</b></p>';

function calculator(){
 const labels=['Задач за месяц','Вручную, мин','Проверка, мин','С ошибками, %','Правка одной ошибки, мин'];
 $('controls').innerHTML='<div class="fields">'+labels.map((t,i)=>'<label>'+t+'<input type="number" min="0" max="'+[1000000,1440,1440,100,1440][i]+'" step="'+(i?'0.01':'1')+'" required value="'+values[i]+'"></label>').join('')+'</div><button id="save">Запомнить результат</button>';
 const inputs=Array.from($('controls').querySelectorAll('input'));
 function change(){
  if(inputs.some(i=>!i.checkValidity())){$('save').disabled=true;$('result').textContent='Проверьте поля. От 0 до 1 000 000 целых задач, от 0 до 1440 минут, доля ошибок от 0 до 100 %. До двух знаков после запятой.';return}
  $('save').disabled=false;values=inputs.map(i=>i.value);
  // Millionths of a minute, bounded below Number.MAX_SAFE_INTEGER by input limits.
  const n=Number(values[0]);
  const [m,c,p,f]=values.slice(1).map(v=>Math.round(Number(v)*100));
  const before=n*m*10000, after=n*(c*10000+p*f),h=before-after;
  $('result').innerHTML='<strong>'+(h===0?'Время не изменится':(h>0?'Экономия ':'Дополнительно ')+timeLabel(Math.abs(h))+' в месяц')+'</strong>'+line('Вручную',timeLabel(before))+line('Проверка и правки',timeLabel(after))+(saved===null?'':line('Изменение относительно сохранённого результата',timeLabel(h-saved))+line('Сохранённый результат',timeLabel(saved)))+'<p>Из времени ручной работы вычитаю проверку всех ответов и правки. Создание черновиков идёт в фоне. Затраты на запуск и обучение не учтены. Для интервалов меньше часа показаны минуты или секунды. Часы и секунды округлены до сотых. Сравнение доступно до перезагрузки страницы.</p>';
  $('save').onclick=()=>{saved=h;change()};
 }
 inputs.forEach(i=>i.oninput=change);change();
}

function show(i,selection=0){
 Array.from($('nav').children).forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
 const project=projects[i];
 $('title').textContent=project[1];
 $('steps').innerHTML=['base','method','issue','finding'].map((key,k)=>
  '<p data-step="'+key+'"><b>'+['Исходная задача','Как проверял','В чём сложность','Что выяснил'][k]+'</b> '+project[k+2]+'</p>').join('');

 if(i===4){calculator();return}
 const options=[['Штатная работа','Ошибка при повторе'],['Будни','Суббота','Цена доставки','Перенос даты','Фонарь','Шлем','Залог','Доставка и шлем'],['Курьер','Двойная оплата','Поломка','Нужна помощь','Оплата и доставка'],d.cases.map((x,j)=>'№ '+(j+1)+' · '+x[0])][i];
 $('controls').innerHTML='<label>Выберите пример<select id="choice">'+options.map((t,j)=>'<option value="'+j+'">'+t+'</option>').join('')+'</select></label>';
 $('choice').value=selection;
 function render(){
  const j=+$('choice').value;
  let html='';
  if(i===0){
   const x=d.qa[j];
   html='<strong>Ожидаем один заказ</strong>'+line('После двух нажатий',x.trace.join(' → '))+line('Модель',x.model.answer)+line('Проверка записей',x.trace[1]===1?'Дубля нет':'Обнаружен дубль')+'<p class="verdict">'+(x.correct?'Модель распознала ошибку.':'Ложная тревога. Лишней записи нет.')+'</p>';
  }else if(i===1){
   const x=d.rag[j];
   html='<strong>'+x.query+'</strong>'+line('Поиск',x.ids.map(k=>d.docs[k][0]).join(', ')||'Нет совпадений')+line('Ответ',x.reason)+(x.citation!==null?line('Источник','Памятка № '+(x.citation+1)+' · '+d.docs[x.citation][0]):'<p>'+(x.model?'Выбор модели не подтвердился. Проверьте текст в памятке.':'Нужно уточнить вопрос.')+'</p>')+'<details><summary>Все памятки</summary>'+d.docs.map((t,k)=>line(k+1,t[2])).join('')+'</details>';
  }else if(i===2){
   const x=d.flow[j];
   html='<strong>'+x.issue+'</strong>'+line('Предложение',x.planner.answer)+line('Второй агент',x.critic.answer)+line('Проверка по словам',x.rule)+'<p class="verdict">'+(x.allowed?'Передать в отдел «'+x.route+'»':'Уточнить у человека')+'</p><p>'+['По слову «курьер» подходит доставка, но первый агент не указал отдел.','Оба агента согласны, и правило указывает на оплату.','Упоминание поломки указывает на ремонт. Модель предпочла уточнить.','Нужны подробности. Подходящий отдел не определён.','Система увидела слова об оплате и доставке и запросила уточнение. Клиент уже объяснил, что платёж прошёл. Я бы предложил проверить, умеет ли помощник выделять причину обращения.'][j]+'</p>';
  }else{
   const x=d.cases[j];
   const answer=a=>letters.includes(a)?a+' · '+[...x.slice(2,5),'Передать человеку'][letters.indexOf(a)]:'«'+a+'» · вне формата';
   html='<strong>'+x[1]+'</strong>'+line('Эталон',answer(x[5]))+d.models.map((m,k)=>line(names[k],answer(m.answers[j]))).join('')+'<p class="verdict">'+(x[5]==='D'?'Уместная передача Qwen3. В условии не хватает данных.':'Лишняя передача Qwen3. Данных для решения достаточно.')+'</p><details><summary>Варианты ответа</summary>'+letters.map(a=>'<p>'+answer(a)+'</p>').join('')+'</details><a class="link raw" href="#study">К общей таблице</a>';
  }
  $('result').innerHTML=html;
 }
 $('choice').onchange=render;render();
}
function openCase(n){
 show(3,n);
 $('choice').focus({preventScroll:true});
 $('controls').scrollIntoView({block:'start'});
}
projects.forEach((item,i)=>{
 const b=document.createElement('button');
 b.innerHTML='<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="'+item[6]+'"/></svg>'+item[0];
 b.setAttribute('aria-controls','project');b.onclick=()=>show(i);$('nav').appendChild(b);
});
$('explore').onclick=()=>openCase(0);
document.querySelectorAll('[data-go]').forEach(el=>el.onclick=()=>openCase(+el.dataset.go));
function updatePilot(){
 const t=Number($('minutes').value),hours=5*(t+1),delta=40-hours;
 $('duration').textContent=t+' мин';
 $('total').textContent=hours+' ч';
 $('assisted').style.width=(100*hours/65)+'%';
 $('effect').classList.toggle('over',delta<0);
 $('effect').textContent=delta===0?'Время не изменится':delta>0?'Экономия по расчёту — '+delta+' ч в месяц':'Дополнительно — '+(-delta)+' ч в месяц';
}
$('minutes').oninput=updatePilot;
$('adapt').onclick=()=>{
 values=['300','8',$('minutes').value,'20','5'];
 show(4);$('controls').scrollIntoView();$('controls').querySelector('input').focus({preventScroll:true});
};
updatePilot();map();comparison();show(0);

// A local file URL may be opened in a new viewer even with the download attribute.
if(location.protocol==='file:' && window.offlineFiles){
 for(const link of document.querySelectorAll('a[download]')){
  const file=link.getAttribute('href');
  link.addEventListener('click',e=>{
   const raw=window.offlineFiles[file];
   if(!raw)return;
   e.preventDefault();
   const bytes=Uint8Array.from(atob(raw),ch=>ch.charCodeAt(0));
   const url=URL.createObjectURL(new Blob([bytes],{type:'application/octet-stream'}));
   const save=document.createElement('a');
   save.download=file;save.href=url;save.click();
   setTimeout(()=>URL.revokeObjectURL(url),30000);
  });
 }
}
