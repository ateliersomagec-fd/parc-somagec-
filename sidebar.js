(function(){
 'use strict';
 var PERMS=[['consulter','Consulter'],['ajouter','Ajouter'],['modifier','Modifier'],['sortir','Sortir un matériel'],['archiver','Archiver'],['exporter','Exporter les états']];
 var DEF={consulter:true,ajouter:false,modifier:false,sortir:false,archiver:true,exporter:true};
 var lock=0,AG=[],LOGS=[],DOCS=[],collapsed=false,open=false,ready=false,subbed=false;
 function $(i){return document.getElementById(i)}
 function e2(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
 function ses(){try{return typeof SES!=='undefined'?SES:null}catch(x){return null}}
 function isAdmin(){var s=ses();return!!s&&s.role==='admin'}
 window.__can=function(p){var s=ses();if(!s)return false;if(s.role==='admin')return true;var P=Object.assign({},DEF,s.perms||{});return P[p]===true};
 var IC={list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',plus:'<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',edit:'<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',out:'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5M21 12H9"/>',archive:'<rect x="3" y="3" width="18" height="5" rx="1"/><path d="M5 8v11a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8M10 12h4"/>',undo:'<path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-15-6.7L3 13"/>',users:'<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',key:'<circle cx="8" cy="15" r="4"/><path d="M10.8 12.2L21 2M16 7l3 3"/>',shield:'<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>',journal:'<path d="M4 4h12a4 4 0 0 1 4 4v12H8a4 4 0 0 1-4-4z"/><path d="M8 9h8M8 13h8"/>',tree:'<rect x="9" y="2" width="6" height="5" rx="1"/><rect x="2" y="16" width="6" height="5" rx="1"/><rect x="16" y="16" width="6" height="5" rx="1"/><path d="M12 7v4M5 16v-5h14v5"/>',tag:'<path d="M20.6 13.4l-7.2 7.2a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.5"/>',file:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M9 13h6M9 17h6"/>',gear:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',chev:'<path d="M15 18l-6-6 6-6"/>'};
 function ic(n){return'<svg class="sb-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(IC[n]||'')+'</svg>'}
 function go(sel,off){var el=typeof sel==='string'?document.querySelector(sel):sel;if(!el)return false;if(el.hidden)el.hidden=false;if(el.tagName==='DETAILS')el.open=true;el.scrollIntoView({behavior:'smooth',block:'start'});return true}
 function toast(t){var d=$('sb_toast');if(!d){d=document.createElement('div');d.id='sb_toast';d.setAttribute('role','status');document.body.appendChild(d)}d.textContent=t;d.className='on';clearTimeout(d._t);d._t=setTimeout(function(){d.className=''},5000)}
 var MENU=[
  {t:'Gestion du matériel',items:[
   {k:'cons',i:'list',l:'Consultation du parc',tg:'.bar',run:function(){go('.bar')&&$('q')&&setTimeout(function(){$('q').focus({preventScroll:true})},500)}},
   {k:'rcp',i:'tree',l:'État récapitulatif des engins',tg:'#rcp',run:function(){if(!go('#rcp'))toast('État récapitulatif indisponible pour le moment.')}},
   {k:'add',i:'plus',l:'Ajouter un matériel',perm:'ajouter',tg:'#addrow',run:function(){var b=$('addb');if(!b)return;go('#addrow');if($('addp').hidden)b.click()}},
   {k:'mod',i:'edit',l:'Modifier un matériel',perm:'modifier',tg:null,run:function(){go('.bar');if($('q'))setTimeout(function(){$('q').focus({preventScroll:true})},500);toast('Recherchez le matériel par son code, puis cliquez sur « Modifier » dans sa fiche.')}},
   {k:'out',i:'out',l:'Sortie du matériel',perm:'sortir',tg:null,run:function(){pick('Sortie du matériel','Saisissez le code du matériel à sortir du parc (vente, ferraille, réforme…).','Continuer vers la sortie',function(c){if(!window.__sortieOpen||!window.__sortieOpen(c))return'Code introuvable parmi les matériels actifs.'})}},
   {k:'arc',i:'archive',l:'Matériels sortis / archives',perm:'archiver',tg:'#srt',run:function(){if(!go('#srt'))toast('Aucun matériel sorti pour le moment.')}},
   {k:'rei',i:'undo',l:'Réintégration exceptionnelle',admin:true,tg:null,run:function(){if(go('#srt'))toast('Ouvrez « Détail / historique » du matériel sorti, puis « Réintégrer ce matériel » (motif obligatoire).')}}]},
  {t:'Gestion des utilisateurs',admin:true,items:[
   {k:'agt',i:'users',l:'Agents de saisie',tg:'#adm',run:function(){var b=$('uba');if(b&&$('adm').hidden)b.click();go('#adm')}},
   {k:'dro',i:'key',l:'Droits d\'accès',tg:null,run:function(){rights()}},
   {k:'aut',i:'shield',l:'Autorisation de modification',tg:null,run:function(){rights('modifier')}},
   {k:'sor',i:'out',l:'Autorisation de sortie / suppression administrative',tg:null,run:function(){rights('sortir')}},
   {k:'jou',i:'journal',l:'Opérations par agent',tg:null,run:function(){journal()}}]},
  {t:'Paramètres et configuration',items:[
   {k:'doc',i:'file',l:'Documents justificatifs',tg:'#docs',run:function(){go('#docs')}},
   {k:'gen',i:'gear',l:'Paramètres généraux du parc',admin:true,tg:null,run:function(){general()}}]}];
 function css(){var s=document.createElement('style');s.id='sb_css';s.textContent=
 ':root{--sbw:264px}body.sb-on{padding-left:var(--sbw);transition:padding-left .2s}body.sb-on.sb-c{--sbw:68px}'+
 '#sb{position:fixed;z-index:60;left:0;top:0;bottom:0;width:var(--sbw);background:#0f1b3d;color:#dbe4ff;display:flex;flex-direction:column;box-shadow:2px 0 14px rgba(0,0,0,.25);transition:width .2s,transform .2s;font:14px/1.3 system-ui,-apple-system,Segoe UI,Roboto,sans-serif}'+
 '#sb[hidden]{display:none}.sb-h{display:flex;align-items:center;gap:10px;padding:14px 14px;border-bottom:1px solid rgba(255,255,255,.1)}.sb-logo{flex:none;width:36px;height:36px;border-radius:10px;background:#1d4ed8;color:#fff;font-weight:800;display:grid;place-items:center;letter-spacing:.5px}.sb-ti{font-weight:800;color:#fff;line-height:1.15;white-space:nowrap;overflow:hidden}.sb-ti small{display:block;font-weight:500;color:#9db0e6;font-size:11px}'+
 '.sb-nav{flex:1;overflow-y:auto;padding:8px 8px 12px}.sb-g{padding:12px 10px 5px;font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#7f93cf;font-weight:700;white-space:nowrap;overflow:hidden}'+
 '.sb-it{display:flex;align-items:center;gap:12px;width:100%;box-sizing:border-box;padding:10px;border:0;border-radius:10px;background:transparent;color:inherit;font:inherit;cursor:pointer;text-align:left;position:relative}.sb-it:hover{background:rgba(255,255,255,.08)}.sb-it:focus-visible{outline:2px solid #7aa2ff}.sb-it.on{background:#1d4ed8;color:#fff;font-weight:700}.sb-it.on:before{content:"";position:absolute;left:-8px;top:8px;bottom:8px;width:4px;border-radius:0 4px 4px 0;background:#7aa2ff}.sb-i{flex:none;width:20px;height:20px}.sb-l{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
 '.sb-f{border-top:1px solid rgba(255,255,255,.1);padding:8px}.sb-tg{display:flex;align-items:center;gap:12px;width:100%;padding:10px;border:0;border-radius:10px;background:rgba(255,255,255,.07);color:#dbe4ff;font:inherit;cursor:pointer}.sb-tg:hover{background:rgba(255,255,255,.14)}.sb-tg .sb-i{transition:transform .2s}'+
 'body.sb-c .sb-ti,body.sb-c .sb-l,body.sb-c .sb-g span,body.sb-c .sb-tgl{display:none}body.sb-c .sb-g{padding:8px 0 2px;text-align:center}body.sb-c .sb-g:after{content:"•••";letter-spacing:2px;color:#4c5f98}body.sb-c .sb-it,body.sb-c .sb-tg{justify-content:center}body.sb-c .sb-tg .sb-i{transform:rotate(180deg)}body.sb-c .sb-h{justify-content:center}'+
 '#sb_m{display:none;position:fixed;z-index:61;left:10px;top:10px;width:44px;height:44px;border:0;border-radius:12px;background:#0f1b3d;color:#fff;box-shadow:0 4px 14px rgba(0,0,0,.35);cursor:pointer}#sb_m .sb-i{margin:auto}#sb_bd{display:none}'+
 '@media(max-width:900px){body.sb-on,body.sb-on.sb-c{padding-left:0}#sb{width:280px;transform:translateX(-102%)}body.sb-open #sb{transform:none}body.sb-on #sb_m{display:flex;align-items:center}body.sb-open #sb_bd{display:block;position:fixed;inset:0;z-index:59;background:rgba(0,0,0,.45)}body.sb-c .sb-ti,body.sb-c .sb-l,body.sb-c .sb-g span{display:revert}.sb-tgw{display:none}body.sb-c .sb-it{justify-content:flex-start}}'+
 '#sb_toast{position:fixed;z-index:80;left:50%;bottom:24px;transform:translate(-50%,30px);max-width:92vw;background:#0f1b3d;color:#fff;padding:12px 18px;border-radius:12px;box-shadow:0 8px 26px rgba(0,0,0,.35);opacity:0;pointer-events:none;transition:.25s}#sb_toast.on{opacity:1;transform:translate(-50%,0)}'+
 'body.no-export #fm_pdf,body.no-export #fm_print,body.no-export #pe_xl,body.no-export #x_xl,body.no-export #x_pr,body.no-export #vd_print,body.no-export [id$="_pdf"],body.no-export [id$="_xls"],body.no-export [id$="_xl"],body.no-export #rc_print,body.no-export #clf_pdf,body.no-export #clf_xls{display:none!important}'+
 '.sb-dlg{max-width:760px;width:94vw;border:1px solid #bbb;border-radius:14px;padding:18px;font:inherit;color:#111;background:#fff}.sb-dlg::backdrop{background:rgba(0,0,0,.45)}.sb-dlg h3{margin:0 0 6px}.sb-dlg p{margin:0 0 10px;font-size:.9rem;color:#445}.sb-dlg table{width:100%;border-collapse:collapse;font-size:.9rem}.sb-dlg th,.sb-dlg td{border-bottom:1px solid #e0e5f2;padding:7px 8px;text-align:center}.sb-dlg th:first-child,.sb-dlg td:first-child{text-align:left}.sb-dlg th{background:#dbe5fb}.sb-dlg th.hl,.sb-dlg td.hl{background:#fff3c4}.sb-dlg input[type=checkbox]{width:18px;height:18px}.sb-dlg input[type=text],.sb-dlg select{padding:9px 10px;border:1px solid #9aa7c4;border-radius:8px;font:inherit;max-width:100%}.sb-b{padding:9px 14px;border:0;border-radius:9px;background:#1d4ed8;color:#fff;font:inherit;font-weight:700;cursor:pointer}.sb-b.g{background:#e6ebf7;color:#1d2a52}.sb-row{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px;align-items:center}.sb-sc{max-height:56vh;overflow:auto}.sb-ms{font-size:.88rem;min-height:1.2em;margin-top:6px}.sb-ms.err{color:#b42318;font-weight:700}';
  document.head.appendChild(s)}
 function build(){
  css();
  var a=document.createElement('aside');a.id='sb';a.setAttribute('aria-label','Navigation du parc matériel');a.hidden=true;
  var h='<div class="sb-h"><div class="sb-logo">PM</div><div class="sb-ti">Parc Matériel<small>SOMAGEC</small></div></div><nav class="sb-nav">';
  MENU.forEach(function(g,gi){h+='<div class="sb-grp" data-g="'+gi+'"><div class="sb-g"><span>'+e2(g.t)+'</span></div>'+g.items.map(function(it){return'<button type="button" class="sb-it" data-k="'+it.k+'" title="'+e2(it.l)+'">'+ic(it.i)+'<span class="sb-l">'+e2(it.l)+'</span></button>'}).join('')+'</div>'});
  h+='</nav><div class="sb-f sb-tgw"><button type="button" class="sb-tg" id="sb_tg" aria-label="Réduire ou développer la barre latérale">'+ic('chev')+'<span class="sb-tgl">Réduire le menu</span></button></div>';
  a.innerHTML=h;document.body.appendChild(a);
  var m=document.createElement('button');m.id='sb_m';m.type='button';m.setAttribute('aria-label','Ouvrir le menu');m.innerHTML=ic('menu');document.body.appendChild(m);
  var bd=document.createElement('div');bd.id='sb_bd';document.body.appendChild(bd);
  try{collapsed=localStorage.getItem('sb_c')==='1'}catch(x){}
  apply();
  $('sb_tg').onclick=function(){collapsed=!collapsed;try{localStorage.setItem('sb_c',collapsed?'1':'0')}catch(x){}apply()};
  m.onclick=function(){document.body.classList.add('sb-open')};bd.onclick=function(){document.body.classList.remove('sb-open')};
  document.addEventListener('keydown',function(e){if(e.key==='Escape')document.body.classList.remove('sb-open')});
  a.addEventListener('click',function(ev){var b=ev.target.closest('.sb-it');if(!b)return;var it=find(b.getAttribute('data-k'));if(!it)return;
   mark(it.k);lock=Date.now()+1800;document.body.classList.remove('sb-open');try{it.run()}catch(x){toast('Action indisponible.')}});
  window.addEventListener('scroll',spy,{passive:true})}
 function apply(){document.body.classList.toggle('sb-c',collapsed);var t=document.querySelector('.sb-tgl');if(t)t.textContent=collapsed?'Développer':'Réduire le menu'}
 function find(k){var r=null;MENU.forEach(function(g){g.items.forEach(function(i){if(i.k===k)r=i})});return r}
 function mark(k){var bs=document.querySelectorAll('#sb .sb-it');for(var i=0;i<bs.length;i++)bs[i].classList.toggle('on',bs[i].getAttribute('data-k')===k)}
 function spy(){if(Date.now()<lock)return;var best=null,by=-1e9;MENU.forEach(function(g){g.items.forEach(function(it){if(!it.tg)return;var el=document.querySelector(it.tg);if(!el||el.hidden||!el.offsetParent&&el.tagName!=='SECTION')return;var r=el.getBoundingClientRect();if(r.top<=window.innerHeight*.4&&r.top>by){by=r.top;best=it.k}})});if(best)mark(best)}
 /* visibilité selon les droits */
 function refresh(){var s=ses(),sb=$('sb');if(!sb)return;var on=!!s&&!!$('app')&&!$('app').hidden;sb.hidden=!on;document.body.classList.toggle('sb-on',on);if(!on)return;
  MENU.forEach(function(g,gi){var vis=0;g.items.forEach(function(it){var ok=(!g.admin||isAdmin())&&(!it.admin||isAdmin())&&(!it.perm||window.__can(it.perm));var b=sb.querySelector('[data-k="'+it.k+'"]');if(b)b.hidden=!ok;if(ok)vis++});var el=sb.querySelector('[data-g="'+gi+'"]');if(el)el.hidden=!vis});
  document.body.classList.toggle('no-export',!window.__can('exporter'));if(!isAdmin()){var ar=$('addrow');if(ar)ar.hidden=!window.__can('ajouter')}
  var no=$('sb_no');if(!isAdmin()&&s.perms&&s.perms.consulter===false){if(!no){no=document.createElement('div');no.id='sb_no';no.style.cssText='position:fixed;inset:0;z-index:90;background:#fff;color:#111;display:grid;place-items:center;text-align:center;padding:24px;font:16px system-ui';no.innerHTML='<div><h2>Accès désactivé</h2><p>Votre accès en consultation a été désactivé par l\'administrateur.</p></div>';document.body.appendChild(no)}}else if(no)no.remove()}
 /* données */
 async function subs(){try{var db=await window.claude.use('db');if(!db)return;
  db.collection('auth').onSnapshot(function(sn){var docs=sn.docs||[],s=ses();
   if(isAdmin()){AG=docs.filter(function(d){return d.id.indexOf('u_')===0}).map(function(d){return Object.assign({id:d.id},d.data())})}
   else if(s){var me=docs.filter(function(d){return d.id==='u_'+s.id})[0];if(me){var np=me.data().perms||null;if(JSON.stringify(np)!==JSON.stringify(s.perms||null)){s.perms=np;try{render()}catch(x){}try{window.__sortieRefresh&&window.__sortieRefresh()}catch(x){}refresh()}}}},function(){});
  if(isAdmin()){db.collection('logins').onSnapshot(function(sn){LOGS=(sn.docs||[]).map(function(d){return d.data()})},function(){});db.collection('docs').onSnapshot(function(sn){DOCS=(sn.docs||[]).map(function(d){return Object.assign({id:d.id},d.data())})},function(){})}
 }catch(x){}}
 /* dialogues */
 function dlg(id){var d=$(id);if(!d){d=document.createElement('dialog');d.id=id;d.className='sb-dlg';document.body.appendChild(d)}return d}
 function pick(title,txt,btn,fn){var d=dlg('sb_pick');d.innerHTML='<h3>'+e2(title)+'</h3><p>'+e2(txt)+'</p><input id="sb_pc" type="text" list="sb_pl" placeholder="Code du matériel" autocomplete="off" style="width:100%;box-sizing:border-box"><datalist id="sb_pl">'+(typeof E!=='undefined'?E:[]).slice(0,3000).map(function(e){return'<option value="'+e2(e.u[0]||'')+'">'}).join('')+'</datalist><div class="sb-ms err" id="sb_pm"></div><div class="sb-row"><button type="button" class="sb-b" id="sb_pg">'+e2(btn)+'</button><button type="button" class="sb-b g" id="sb_px">Annuler</button></div>';
  d.querySelector('#sb_px').onclick=function(){d.close()};d.querySelector('#sb_pg').onclick=function(){var c=d.querySelector('#sb_pc').value.trim();if(!c){d.querySelector('#sb_pm').textContent='Saisissez un code.';return}var r=fn(c);if(r)d.querySelector('#sb_pm').textContent=r;else d.close()};d.showModal()}
 function rights(focus){if(!isAdmin())return;var d=dlg('sb_rights');
  var rows=AG.slice().sort(function(a,b){return String(a.name||a.id).localeCompare(String(b.name||b.id),'fr')});
  d.innerHTML='<h3>Droits d\'accès des agents</h3><p>Cochez ou décochez chaque autorisation : l\'enregistrement est immédiat. Sans autorisation d\'écriture, un agent reste en lecture seule. Les droits sont contrôlés par le serveur. « Réintégrer » reste réservé à l\'administrateur.</p><div class="sb-sc"><table><thead><tr><th>Agent</th>'+PERMS.map(function(p){return'<th'+(focus===p[0]?' class="hl"':'')+'>'+e2(p[1])+'</th>'}).join('')+'</tr></thead><tbody>'+
   (rows.map(function(a){var P=Object.assign({},DEF,a.perms||{});return'<tr><td><b>'+e2(a.name||a.id)+'</b><br><small>'+e2(a.login||a.id.slice(2))+'</small></td>'+PERMS.map(function(p){return'<td'+(focus===p[0]?' class="hl"':'')+'><input type="checkbox" data-a="'+e2(a.id)+'" data-p="'+p[0]+'"'+(P[p[0]]?' checked':'')+' aria-label="'+e2(p[1]+' - '+(a.name||a.id))+'"></td>'}).join('')+'</tr>'}).join('')||'<tr><td colspan="7">Aucun agent. Créez-en avec « Agents de saisie ».</td></tr>')+'</tbody></table></div><div class="sb-ms" id="sb_rm"></div><div class="sb-row"><button type="button" class="sb-b g" id="sb_rx">Fermer</button></div>';
  d.querySelector('#sb_rx').onclick=function(){d.close()};
  d.querySelector('tbody').addEventListener('change',async function(ev){var t=ev.target;if(!t.getAttribute('data-a'))return;var id=t.getAttribute('data-a'),ag=AG.filter(function(x){return x.id===id})[0];if(!ag)return;
   var P=Object.assign({},DEF,ag.perms||{});P[t.getAttribute('data-p')]=t.checked;var m=d.querySelector('#sb_rm');
   try{var db=await window.claude.use('db');await db.doc('auth/'+id).update({perms:P});ag.perms=P;m.textContent='Enregistré · '+(ag.name||id);m.className='sb-ms'}catch(x){t.checked=!t.checked;m.textContent='Enregistrement impossible.';m.className='sb-ms err'}});
  d.showModal()}
 function ops(){var out=[];
  function add(ts,by,a,code){if(ts||by)out.push({ts:ts||0,by:by||'',a:a||'',code:code||''})}
  try{(ADDED||[]).forEach(function(r){(r.hist||[]).forEach(function(h){add(h.ts,h.by,h.a,r.code)});if(!(r.hist||[]).length)add(r.ts,r.by,'Ajout',r.code)})}catch(x){}
  try{(EDITS||[]).forEach(function(r){(r.hist||[]).forEach(function(h){add(h.ts,h.by,h.a,r.code)})})}catch(x){}
  DOCS.forEach(function(r){(r.hist||[]).forEach(function(h){add(h.ts,h.by,'Document « '+(r.name||'')+' » : '+h.a,r.kl)})});
  try{var S=window.__sorties?window.__sorties():{};Object.keys(S).forEach(function(k){(S[k].hist||[]).forEach(function(h){add(h.ts,h.by,h.a,S[k].code)})})}catch(x){}
  LOGS.forEach(function(l){add(l.ts,l.name,'Connexion ('+(l.role==='admin'?'administrateur':'agent')+')','')});
  return out.sort(function(a,b){return b.ts-a.ts})}
 function journal(){if(!isAdmin())return;var d=dlg('sb_jou'),all=ops(),names=[];all.forEach(function(o){if(o.by&&names.indexOf(o.by)<0)names.push(o.by)});names.sort(function(a,b){return a.localeCompare(b,'fr')});
  d.innerHTML='<h3>Opérations effectuées par agent</h3><p>Ajouts, modifications, sorties, réintégrations, documents et connexions, avec date et heure.</p><div class="sb-row" style="margin:0 0 8px"><select id="sb_ja"><option value="">Tous les utilisateurs</option>'+names.map(function(n){return'<option>'+e2(n)+'</option>'}).join('')+'</select><input id="sb_jq" type="text" placeholder="Code ou opération…"><span class="sb-ms" id="sb_jn"></span></div><div class="sb-sc"><table><thead><tr><th>Date et heure</th><th>Utilisateur</th><th>Code</th><th style="text-align:left">Opération</th></tr></thead><tbody id="sb_jb"></tbody></table></div><div class="sb-row"><button type="button" class="sb-b g" id="sb_jx">Fermer</button></div>';
  function draw(){var u=d.querySelector('#sb_ja').value,q=d.querySelector('#sb_jq').value.trim().toLowerCase(),L=all.filter(function(o){return(!u||o.by===u)&&(!q||(o.code+' '+o.a).toLowerCase().indexOf(q)>=0)});
   d.querySelector('#sb_jn').textContent=L.length+' opération'+(L.length>1?'s':'');d.querySelector('#sb_jb').innerHTML=L.slice(0,300).map(function(o){return'<tr><td style="white-space:nowrap">'+e2(typeof fmtTs==='function'?fmtTs(o.ts):new Date(o.ts).toLocaleString('fr-FR'))+'</td><td>'+e2(o.by)+'</td><td><b>'+e2(o.code)+'</b></td><td style="text-align:left">'+e2(o.a)+'</td></tr>'}).join('')||'<tr><td colspan="4">Aucune opération.</td></tr>'}
  d.querySelector('#sb_ja').onchange=draw;d.querySelector('#sb_jq').oninput=draw;d.querySelector('#sb_jx').onclick=function(){d.close()};draw();d.showModal()}
 function general(){if(!isAdmin())return;var d=dlg('sb_gen'),n=typeof E!=='undefined'?E.length:0,S=window.__sorties?Object.keys(window.__sorties()).length:0;
  d.innerHTML='<h3>Paramètres généraux du parc</h3><p>Raccourcis de configuration. Aucune donnée n\'est modifiée par ce panneau.</p><table><tbody><tr><td style="text-align:left">Matériels actifs</td><td><b>'+n+'</b></td></tr><tr><td style="text-align:left">Matériels sortis (archives)</td><td><b>'+S+'</b></td></tr></tbody></table><div class="sb-row"><button type="button" class="sb-b" id="sb_gp">Changer le mot de passe administrateur</button><button type="button" class="sb-b" id="sb_gt">Outils d\'administration</button><button type="button" class="sb-b" id="sb_ga">Gérer les accès</button><button type="button" class="sb-b g" id="sb_gx">Fermer</button></div>';
  d.querySelector('#sb_gx').onclick=function(){d.close()};
  d.querySelector('#sb_gp').onclick=function(){d.close();var b=$('ubp');if(b)b.click()};
  d.querySelector('#sb_gt').onclick=function(){d.close();go('#tools')};
  d.querySelector('#sb_ga').onclick=function(){d.close();var b=$('uba');if(b&&$('adm').hidden)b.click();go('#adm')};d.showModal()}
 var t=setInterval(function(){if(!ready&&$('app')&&document.body){ready=true;build()}if(ready){if(!subbed&&ses()){subbed=true;subs()}refresh();spy()}},800);
})();
