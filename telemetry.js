// Opt-in. Aggregate counts only, no data from forms, no cookies.
(()=>{
 const source=new URLSearchParams(location.search).get('src') ??
   new URLSearchParams(location.hash.slice(1)).get('src');
 const tag=['md','sbermed','hh','habr','tg','getmatch'].includes(source)?source:'direct';
 if(tag!=='direct'){
   const links='a[href="medsafe.html"],a[href="desk.html"],a[href="index.html#work"]';
   document.querySelectorAll(links).forEach(a=>a.search='?src='+tag);
 }
 if(!document.getElementById('counts'))return;
 if(location.origin!=='https://vladimirtonkov2-arch.github.io'||navigator.globalPrivacyControl||navigator.doNotTrack==='1')return;
 const panel=document.getElementById('counts');
 panel.hidden=false;
 let active=false;
 function send(action){
  if(!active)return;
  fetch('https://medsafe-count-vt.medsafe-channel-count.workers.dev/count',{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',keepalive:true,headers:{'Content-Type':'application/json'},body:JSON.stringify({source:tag,action})}).catch(()=>{});
 }
 document.getElementById('yes').onclick=()=>{if(active)return;active=true;panel.hidden=true;send('view')};
 document.getElementById('no').onclick=()=>{active=false;panel.hidden=true};
 document.querySelectorAll('.story').forEach(s=>s.previousElementSibling.addEventListener('click',e=>{if(e.target.closest('button'))send('sample')}));
 document.querySelectorAll('a[download]').forEach(a=>a.addEventListener('click',()=>send('csv')));
})();
