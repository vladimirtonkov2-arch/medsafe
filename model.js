'use strict';
const units=['Платежи','Доставка','Мастерская','Бронирование','Ручной разбор'];
const prompts=[
 'Здравствуйте! Уточните, пожалуйста, номер заказа и сумму каждого списания. Данные карты присылать не нужно.',
 'Здравствуйте! Подскажите номер заказа и согласованное время доставки, чтобы можно было проверить задержку.',
 'Пожалуйста, прекратите поездку. Сообщите номер велосипеда и опишите неисправность. Не продолжайте движение до проверки.',
 'Здравствуйте! Подскажите номер брони и желаемые дату и время. Возможность переноса нужно проверить.',
 ''];
function norm(s){return s.toLowerCase().replace(/ё/g,'е').match(/[а-яa-z0-9]+/g)||[]}
function basic(s){
 let i=[/оплат|снял|спис|плат[её]ж|карт|деньг/,/курьер|достав|привез/,/тормоз|педал|цепь|колес|слома|руль|шин[ау]/,/брон|перене|дат[уы]|забра|время/].findIndex(r=>r.test(norm(s).join(' ')));
 return i<0?4:i
}
function fit(data){
 const df=new Map(), corpus=[];
 function grams(s){
  const bag=new Map();
  for(let w of norm(s)){
   w=' '+w+' ';
   for(let k=3;k<=4;k++)for(let j=0;j+k<=w.length;j++){
    let g=w.slice(j,j+k);bag.set(g,(bag.get(g)||0)+1)
   }
  }return bag
 }
 data.forEach((rows,i)=>rows.forEach(text=>{
  let v=grams(text);corpus.push({i,v,text});
  for(let g of v.keys())df.set(g,(df.get(g)||0)+1)
 }));
 function weight(v){
  let z=0;
  for(let [g,n] of v){
   if(!df.has(g)){v.delete(g);continue}
   let a=n*(1+Math.log((1+corpus.length)/(1+df.get(g))));z+=a*a;v.set(g,a)
  }
  for(let [g,n] of v)v.set(g,n/Math.sqrt(z));return v
 }
 for(let c of corpus)weight(c.v);
 return function(text,min,gap){
  let q=weight(grams(text)),best=data.map((_,i)=>({i,score:0,text:''}));
  for(let c of corpus){
   let a=0;for(let [g,n] of c.v)a+=n*(q.get(g)||0);
   if(a>best[c.i].score)best[c.i]={score:a,text:c.text,i:c.i}
  }
  let [a,b]=best.sort((x,y)=>y.score-x.score);
  return {i:!a.score||a.score<min||a.score-b.score<gap?4:a.i,first:a,second:b}
 }
}
function draft(i){return {unit:units[i],ref:i===4?'':('R'+(i+1)),reply:prompts[i]}}
if(typeof module!=='undefined')module.exports={fit,basic,draft};