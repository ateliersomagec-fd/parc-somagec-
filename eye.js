(function(){
 var SV='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg>',
 SH='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17.94 17.94A10.9 10.9 0 0 1 12 19C5 19 1 12 1 12a18.9 18.9 0 0 1 5.06-5.94M9.9 4.24A10.9 10.9 0 0 1 12 4c7 0 11 8 11 8a18.9 18.9 0 0 1-2.16 3.19M14.12 14.12a3 3 0 1 1-4.24-4.24"/><path d="M1 1l22 22"/></svg>';
 function wrap(i){
  if(i.dataset.eye)return;i.dataset.eye='1';
  var w=document.createElement('span');w.className='pweye';i.parentNode.insertBefore(w,i);w.appendChild(i);
  var b=document.createElement('button');b.type='button';b.className='pweye-b';b.setAttribute('aria-label','Afficher le mot de passe');b.title='Afficher / masquer';b.innerHTML=SV;
  b.onclick=function(e){e.preventDefault();var h=i.type==='password';i.type=h?'text':'password';b.innerHTML=h?SH:SV;b.setAttribute('aria-label',h?'Masquer le mot de passe':'Afficher le mot de passe');try{i.focus()}catch(x){}};
  w.appendChild(b);
 }
 function scan(r){(r||document).querySelectorAll('input[type=password]').forEach(wrap)}
 function go(){scan();new MutationObserver(function(m){scan()}).observe(document.body,{childList:true,subtree:true})}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();
})();

(function(){var st=document.createElement('style');st.textContent=".pweye{position:relative;display:block;width:100%}.pweye>input{width:100%;padding-right:42px!important;box-sizing:border-box}.pweye-b{position:absolute;right:6px;top:50%;transform:translateY(-50%);background:none;border:0;padding:6px;cursor:pointer;color:#667;line-height:0;border-radius:6px}.pweye-b:hover{color:#111;background:rgba(0,0,0,.06)}";document.head.appendChild(st)})();
