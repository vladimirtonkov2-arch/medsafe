'use strict';
const el=id=>document.getElementById(id), predict=fit(settings.train), classify=s=>predict(s,settings.min,settings.gap);
const examples=['Оплату приняли, заказ до сих пор не привезли','Курьер не приехал и деньги списали дважды','Заказ оплачен, где скачать чек'];
const buttons=[...el('samples').children];
for(let id of ['route','pick'])units.forEach((u,i)=>el(id).add(new Option(u,i)));
function edit(){
 const z=draft(+el('route').value);
 el('guide').textContent=z.ref?'Черновик · инструкция '+z.ref:'Заметка сотрудника';
 el('draft').value=z.reply;
 el('feedback').textContent='Проверьте смысл перед использованием. Смена отдела заменяет текст.';
}
el('route').onchange=edit;
el('draft').oninput=()=>el('feedback').textContent='Текст изменён только в этом окне.';
function clearResult(){
 for(let k of ['mark','verdict','why','feedback'])el(k).textContent='';
 el('draft').value='';el('route').selectedIndex=-1;el('draft').disabled=el('route').disabled=true;
 el('guide').textContent='Черновик';el('verdict').textContent='Нужен новый разбор';
 for(let b of buttons)b.setAttribute('aria-pressed','false')
}
function run(){
 let s=el('msg').value.trim();clearResult();
 if(!norm(s).length){el('verdict').textContent='Введите обращение';return}
 let {i,first,second}=classify(s),k=examples.indexOf(s);
 if(k>=0)buttons[k].setAttribute('aria-pressed','true');
 el('mark').textContent='Словарь → '+units[basic(s)];
 el('verdict').textContent='Помощник → '+units[i];
 el('why').textContent=k===2?'Авторский разбор примера. Ошибка. Клиенту нужен чек. Смените отдел на «Ручной разбор», чтобы убрать лишний вопрос о списании.':
 i===4?(first.score<settings.min?'Слишком мало сходства с известными примерами.':'Два отдела почти одинаково подходят. Уточните, что случилось.'):'Ближайший пример из учебной подборки — «'+first.text+'».';
 el('draft').disabled=el('route').disabled=false;el('route').value=i;edit()
}
buttons.forEach((b,i)=>b.onclick=()=>{el('msg').value=examples[i];run()});
el('msg').oninput=clearResult;el('go').onclick=()=>{run();if(innerWidth<=800)document.querySelector('.tint').scrollIntoView({block:'nearest'})};buttons[0].click();
const tasks=[
 [['Уже два списания по одной аренде',0],['Вчера сняли лишний платёж за заказ',0]],
 [['Никто не привёз велосипед к шести',1],['Курьер задерживается на полчаса',1]],
 [['Тормоза на велосипеде отказали',2],['В пути порвалась цепь велосипеда',2]],
 [['Когда открывается пункт выдачи',4],['Сколько стоит прокат шлема',4]]
];
let queue=[],results=[],startTime=0,active=false,url;
function next(){
 let [s,y,a]=queue[results.length];
 el('stage').textContent=(results.length+1)+' / 8 · '+(a?'С помощником':'Вручную');
 el('problem').textContent=s;
 el('pick').selectedIndex=a?classify(s).i:-1;
 el('confirm').disabled=!a;el('pick').focus();startTime=performance.now()
}
el('pick').onchange=()=>el('confirm').disabled=false;
el('start').onclick=()=>{
 if(url)URL.revokeObjectURL(url);
 results=[];queue=[];el('scores').textContent='';el('export').hidden=true;
 let flip=Math.random()<.5;
 tasks.forEach((t,k)=>{let b=Math.random()<.5?1:0;queue.push([...t[b],(k%2===0)!==flip])});
 tasks.forEach((t,k)=>{let b=queue[k][0]===t[0][0]?1:0;queue.push([...t[b],!queue[k][2]])});
 el('testbox').hidden=false;el('start').hidden=true;active=true;next()
};
function stop(){active=false;el('testbox').hidden=true;el('start').hidden=false;el('start').textContent='Повторить замер'}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&active){stop();el('scores').textContent='Замер остановлен при смене вкладки. Начните заново.'}});
el('confirm').onclick=()=>{
 if(!active||el('pick').selectedIndex<0)return;
 let ms=Math.round(performance.now()-startTime),[s,y,a]=queue[results.length],v=+el('pick').value;
 results.push([s,a?'С помощником':'Вручную',units[y],a?units[classify(s).i]:'',units[v],ms]);
 if(results.length<8)return next();
 stop();
 el('scores').textContent=['Вручную','С помощником'].map(mode=>{
  let r=results.filter(x=>x[1]===mode);
  return mode+' — '+(r.reduce((n,x)=>n+x[5],0)/1000).toFixed(1).replace('.',',')+' с, верно '+r.filter(x=>x[2]===x[4]).length+' из 4.'
 }).join(' ')+' Это проба на разных фразах. Повторное прохождение зависит от запоминания.';
 url=URL.createObjectURL(new Blob(['\ufeff'+[['Текст','Режим','Эталон','Совет','Решение','мс'],...results].map(r=>r.join(';')).join('\r\n')],{type:'text/csv'}));el('export').href=url;el('export').hidden=false
};