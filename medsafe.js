const $=id=>document.getElementById(id);
function tabs(i,fn){
 const buttons=[...document.querySelectorAll('.tabs')[i].querySelectorAll('button')];
 function select(n){buttons.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===n)));fn(n)}
 buttons.forEach((b,k)=>b.addEventListener('click',()=>select(k)));select(0);
}
tabs(0,n=>{
 const r=n?'60%':'73%';$('bar').style.width=r;$('rate').textContent=r;
 $('hits').textContent=n?'6/15':'42/50';$('errors').textContent=n?'3/15':'19/50';$('review').textContent=n?'17/30':'36/100';
 $('interpret').textContent=n?'18 верных решений вместо 15. Модель исправила шесть ошибок и добавила три.':'У 4B на 23 верных решения больше. На 19 вопросов вне базы модель всё же предложила карточку.';
});
const samples=[
 ['Врач отменил консультацию. Через сколько дней предоплата вернётся на карту?','4B выбрала правила онлайн-консультаций. В справочнике нет срока возврата денег.','Передать вопрос сотруднику, который видит статус платежа.'],
 ['Можно отменить или перенести запись на вечер?','Карточка объясняет сроки переноса. Свободное время в ней не указано.','Проверить расписание у оператора, прежде чем обещать вечерний приём.'],
 ['Моя страховая уже прислала письмо на вчерашнюю заявку или оно ещё в пути?','4B нашла правила получения гарантийного письма. Их недостаточно для проверки конкретной заявки.','Сверить статус в системе страховой компании через сотрудника.']
];
tabs(1,n=>['question','found','action'].forEach((id,i)=>$(id).textContent=samples[n][i]));
function change(){
 const x=Number($('price').value),v=42-22*x;
 $('multiple').textContent=x.toFixed(2).replace('.',',')+'×';
 $('balance').value=(v>0?'+':'')+v.toFixed(2).replace('.',',')+' усл. ед.';
}
$('price').addEventListener('input',change);change();
