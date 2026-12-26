// Opt-in. Aggregate counts only, no data from forms, no cookies.
(()=>{
 const source=new URLSearchParams(location.search).get('src');
 const tag=['md','sbermed','hh'].includes(source)?source:'direct';
 if(!document.getElementById('counts')){
   if(tag!=='direct')document.querySelectorAll('a[href="medsafe.html"]').forEach(a=>a.search='?src='+tag);
   return;
 }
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
