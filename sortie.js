(function(){
 'use strict';
 var MOTIFS=['Vente du matériel','Mise à la ferraille','Matériel hors service ou irréparable','Matériel accidenté ou gravement endommagé','Réforme du matériel','Don ou cession à un tiers','Autre motif'];
 var NEEDDOC={'Vente du matériel':1,'Mise à la ferraille':1,'Réforme du matériel':1,'Don ou cession à un tiers':1};
 var SM={},DL=[],busy=false,asig='';
 function $(i){return document.getElementById(i)}
 function e2(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
 function fc(a,b){return String(a).localeCompare(String(b),'fr',{numeric:true})}
 function sid(k){return String(k).replace(/[^A-Za-z0-9_\-.~:@+]/g,function(c){return'_'+c.charCodeAt(0).toString(16)+'_'}).slice(0,190)}
 function fk(u){var k=(typeof uKey==='function')?uKey(u):'';return k||('c:'+(u[0]||'')+'|'+(u[1]||''))}
 function can(p){return window.__can?window.__can(p):admin()}
 function admin(){try{return typeof SES!=='undefined'&&!!SES&&SES.role==='admin'}catch(x){return false}}
 function who(){try{return SES&&SES.name||'—'}catch(x){return'—'}}
 function money(n){return n==null||n===''||isNaN(n)?'-':String(Math.round(Number(n))).replace(/\B(?=(\d{3})+(?!\d))/g,' ')+' DH'}
 function ts(t){try{return typeof fmtTs==='function'?fmtTs(t):new Date(t).toLocaleString('fr-FR')}catch(x){return''}}
 function frd(v){var m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(v||'');return m?m[3]+'/'+m[2]+'/'+m[1]:(v||'')}
 function lat(s){return String(s==null?'':s).replace(/[·–—’]/g,function(c){return c==='’'?"'":'-'}).replace(/[^\x00-\xFF]/g,'')}
 function tl(o){return o.brand?o.m:((o.f||'')+(o.m?' · '+o.m:''))}
 function active(){var a={};Object.keys(SM).forEach(function(k){if(SM[k].status==='sorti')a[k]=1});return a}
 /* masque les engins sortis dans la liste active (appelé par merge()) */
 window.__sortFilter=function(X){var a=active();if(!Object.keys(a).length)return X;
  X.forEach(function(o){o.v.forEach(function(v){v.u=v.u.filter(function(u){if(a[sid(fk(u))]){v.q--;o.q--;return false}return true})});o.v=o.v.filter(function(v){return v.u.length})});
  return X.filter(function(o){return o.v.length})};
 function findE(key){return (typeof E!=='undefined'?E:[]).filter(function(e){return fk(e.u)===key})[0]}
 function css(){if($('srt_css'))return;var s=document.createElement('style');s.id='srt_css';s.textContent='.srt-b{background:#fff0f0!important;color:#9b1c1c!important;border-color:#e3a3a3!important}#srt_dlg{max-width:640px;width:94vw;border:1px solid #bbb;border-radius:14px;padding:18px;font:inherit;color:#111;background:#fff}#srt_dlg::backdrop{background:rgba(0,0,0,.45)}#srt_dlg h3{margin:0 0 10px}.srt-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:10px}.srt-g label{display:flex;flex-direction:column;gap:3px;font-size:.8rem;font-weight:700;color:#334}.srt-g input,.srt-g select,.srt-g textarea{padding:8px 9px;border:1px solid #9aa7c4;border-radius:8px;font:inherit;font-weight:400;background:#fff;color:#111;max-width:100%;box-sizing:border-box}.srt-g input[readonly]{background:#eef1f8}.srt-g .w{grid-column:1/-1}.srt-bt{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}.srt-p{padding:9px 14px;border:0;border-radius:9px;background:#1d4ed8;color:#fff;font:inherit;font-weight:700;cursor:pointer}.srt-p.r{background:#b42318}.srt-p.g{background:#e6ebf7;color:#1d2a52}.srt-p:disabled{opacity:.5}.srt-msg{margin-top:8px;font-size:.9rem;min-height:1.2em}.srt-msg.err{color:#b42318;font-weight:700}.srt-sum{border:1px solid #d5dbea;border-radius:10px;padding:10px;background:#f7f9ff;line-height:1.6;font-size:.92rem}.srt-warn{background:#fff4e5;border:1px solid #f0b66b;border-radius:10px;padding:10px;margin:10px 0;font-size:.9rem}#srt .in{padding-bottom:10px}.srt-tb{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0 0 10px}.srt-tb input,.srt-tb select{padding:9px 10px;border:1px solid #9aa7c4;border-radius:9px;font:inherit;max-width:100%}.srt-sumr{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 10px}.srt-sumr span{background:#eef2fb;border-radius:999px;padding:5px 12px;font-size:.9rem}.srt-t{width:100%;border-collapse:collapse;font-size:.88rem}.srt-t th,.srt-t td{border-bottom:1px solid #d5dbea;padding:6px 8px;text-align:left;vertical-align:top}.srt-t th{background:#dbe5fb;white-space:nowrap}.srt-bd{display:inline-block;border-radius:999px;padding:1px 9px;font-size:.78rem;font-weight:700;background:#fde4e4;color:#9b1c1c}.srt-bd.ok{background:#dff5e3;color:#14612b}.srt-hl{list-style:none;padding:0;margin:0 0 12px}.srt-hl li{margin:0 0 8px}';document.head.appendChild(s)}
 function dlg(){var d=$('srt_dlg');if(!d){d=document.createElement('dialog');d.id='srt_dlg';document.body.appendChild(d)}return d}
 window.__sorties=function(){return SM};
 window.__sortieOpen=function(code){var q=String(code||'').trim().toUpperCase(),e=(typeof E!=='undefined'?E:[]).filter(function(x){return String(x.u[0]||'').toUpperCase()===q})[0];if(!e)return false;openForm(e);return true};
 /* ---------- boutons « Sortie du matériel » ---------- */
 function inject(){if(!can('sortir'))return;
  var bs=document.querySelectorAll('button.ed[data-k]');
  for(var i=0;i<bs.length;i++){var b=bs[i];if(b.getAttribute('data-srt')||!b.getAttribute('data-k'))continue;b.setAttribute('data-srt','1');
   var n=document.createElement('button');n.type='button';n.className=b.className+' srt-b';n.setAttribute('data-sk',b.getAttribute('data-k'));n.textContent='Sortie du matériel';b.parentNode.insertBefore(n,b.nextSibling)}}
 document.addEventListener('click',function(ev){var b=ev.target.closest&&ev.target.closest('[data-sk]');if(!b)return;ev.preventDefault();ev.stopPropagation();
  var e=findE(b.getAttribute('data-sk'));if(e)openForm(e);else alert('Engin introuvable.')},true);
 /* ---------- formulaire de sortie ---------- */
 function openForm(e){
  css();var o=e.o,u=e.u,key=fk(u),code=u[0]||'',des=((o.c||'')+' '+(o.m||'')+' '+(e.v&&e.v.t||'')).replace(/\s+/g,' ').trim(),d=dlg(),today=new Date(),iso=today.getFullYear()+'-'+String(today.getMonth()+1).padStart(2,'0')+'-'+String(today.getDate()).padStart(2,'0');
  d.innerHTML='<h3>Sortie du matériel · '+e2(code||'(sans code)')+'</h3><form id="srt_f" autocomplete="off"><div class="srt-g">'+
   '<label>Code du matériel<input value="'+e2(code)+'" readonly></label><label class="w">Désignation<input value="'+e2(des)+'" readonly></label>'+
   '<label>Immatriculation<input value="'+e2(u[4]||'')+'" readonly></label><label>Numéro de série<input value="'+e2(u[1]||'')+'" readonly></label>'+
   '<label>Famille<input value="'+e2(o.c||'')+'" readonly></label><label>Type<input value="'+e2(tl(o))+'" readonly></label>'+
   '<label class="w">Motif de sortie *<select id="sf_motif" required><option value="">— Choisir le motif —</option>'+MOTIFS.map(function(m){return'<option>'+e2(m)+'</option>'}).join('')+'</select></label>'+
   '<label>Date de sortie *<input id="sf_date" type="date" required max="'+iso+'" value="'+iso+'"></label>'+
   '<label id="sf_pl" hidden>Prix de vente (DH) *<input id="sf_prix" type="number" min="0" step="0.01" inputmode="decimal"></label>'+
   '<label id="sf_al" class="w" hidden><span id="sf_alt">Acheteur / bénéficiaire</span><input id="sf_ach" type="text" maxlength="160"></label>'+
   '<label class="w"><span id="sf_ot">Observations et justification</span><textarea id="sf_obs" rows="3" maxlength="1200"></textarea></label>'+
   '<label class="w">Document justificatif (facture de vente, procès-verbal de réforme, certificat de destruction…) <span id="sf_dt"></span><input id="sf_file" type="file" accept="application/pdf,image/jpeg,image/png"></label></div>'+
   '<div class="srt-msg" id="sf_msg"></div><div class="srt-bt"><button type="submit" class="srt-p r">Valider la sortie…</button><button type="button" class="srt-p g" id="sf_x">Annuler</button></div></form>';
  var $s=function(i){return d.querySelector('#'+i)};
  function upd(){var m=$s('sf_motif').value,v=m==='Vente du matériel',don=m==='Don ou cession à un tiers',au=m==='Autre motif';
   $s('sf_pl').hidden=!v;$s('sf_prix').required=v;$s('sf_al').hidden=!(v||don||au);$s('sf_alt').textContent=v?'Nom de l\'acheteur *':(don?'Nom du bénéficiaire *':'Bénéficiaire / acheteur (si applicable)');
   $s('sf_ot').textContent=au?'Observations et justification * (obligatoire pour « Autre motif »)':'Observations et justification';$s('sf_dt').textContent=NEEDDOC[m]?'(obligatoire pour ce motif)':'(recommandé)'}
  $s('sf_motif').onchange=upd;upd();$s('sf_x').onclick=function(){d.close()};
  var msg=function(t,err){var m=$s('sf_msg');if(m){m.textContent=t||'';m.className='srt-msg'+(err?' err':'')}};
  $s('srt_f').addEventListener('submit',function(ev){ev.preventDefault();
   var m=$s('sf_motif').value,date=$s('sf_date').value,prix=$s('sf_prix').value,ach=$s('sf_ach').value.trim(),obs=$s('sf_obs').value.trim(),f=$s('sf_file').files[0];
   if(!m)return msg('Choisissez le motif de sortie.',1);if(!date)return msg('Renseignez la date de sortie.',1);
   if(m==='Vente du matériel'){if(prix===''||isNaN(Number(prix))||Number(prix)<0)return msg('Renseignez le prix de vente.',1);if(!ach)return msg("Renseignez le nom de l'acheteur.",1)}
   if(m==='Don ou cession à un tiers'&&!ach)return msg('Renseignez le nom du bénéficiaire.',1);
   if(m==='Autre motif'&&!obs)return msg('Le commentaire est obligatoire pour « Autre motif ».',1);
   if(NEEDDOC[m]&&!f)return msg('Joignez le document justificatif (facture, procès-verbal, certificat…).',1);
   if(f){if(f.size>8*1024*1024)return msg('Fichier trop volumineux (8 Mo maximum).',1);if(!/^(application\/pdf|image\/jpeg|image\/png)$/.test(f.type))return msg('Format accepté : PDF, JPG ou PNG.',1)}
   confirmStep(e,{m:m,date:date,prix:prix===''?null:Number(prix),ach:ach,obs:obs,f:f},d)});
  d.showModal()}
 function confirmStep(e,P,d){var u=e.u,code=u[0]||'(sans code)';
  var back=d.innerHTML;
  d.innerHTML='<h3>Confirmer la sortie définitive</h3><div class="srt-sum"><b>'+e2(code)+'</b> · '+e2(e.o.c||'')+' · '+e2(tl(e.o))+'<br>Immatriculation : '+e2(u[4]||'-')+' · N° de série : '+e2(u[1]||'-')+'<br>Motif : <b>'+e2(P.m)+'</b> · Date de sortie : <b>'+e2(frd(P.date))+'</b>'+(P.prix!=null?'<br>Prix de vente : <b>'+e2(money(P.prix))+'</b>':'')+(P.ach?'<br>Acheteur / bénéficiaire : '+e2(P.ach):'')+(P.obs?'<br>Observations : '+e2(P.obs):'')+'<br>Document : '+(P.f?e2(P.f.name):'aucun')+'</div>'+
   '<div class="srt-warn">Le matériel sera retiré de la liste des matériels actifs et transféré dans « Matériels sortis / Archives ». <b>Aucune donnée n\'est supprimée</b> : fiche, historique et documents restent conservés. Seul l\'administrateur pourra le réintégrer, à titre exceptionnel.<br>Opération enregistrée au nom de <b>'+e2(who())+'</b>.</div><div class="srt-msg" id="sf_msg"></div>'+
   '<div class="srt-bt"><button type="button" class="srt-p r" id="sf_ok">Confirmer la sortie définitive</button><button type="button" class="srt-p g" id="sf_back">Retour</button></div>';
  d.querySelector('#sf_back').onclick=function(){d.close();openForm(e)};
  d.querySelector('#sf_ok').onclick=function(){commit(e,P,d)}}
 async function commit(e,P,d){if(busy)return;busy=true;var ok=d.querySelector('#sf_ok'),msg=function(t,err){var m=d.querySelector('#sf_msg');if(m){m.textContent=t||'';m.className='srt-msg'+(err?' err':'')}};
  ok.disabled=true;
  try{
   if(!can('sortir'))throw new Error('Vous n\'avez pas l\'autorisation de sortir un matériel.');
   var db=await window.claude.use('db');if(!db)throw new Error('Base de données indisponible.');
   var u=e.u,o=e.o,v=e.v||{},key=fk(u),id=sid(key),cur=SM[id];
   if(cur&&cur.status==='sorti')throw new Error('Ce matériel est déjà sorti du parc.');
   var docId=null,docName='',aid=null;
   if(P.f){msg('Import du justificatif…');
    var buf=await P.f.arrayBuffer(),hx=Array.prototype.map.call(new Uint8Array(await crypto.subtle.digest('SHA-256',buf)),function(x){return x.toString(16).padStart(2,'0')}).join('');
    var dup=DL.filter(function(x){return x.hash===hx})[0];
    if(dup){docId=dup.id;docName=dup.name;aid=dup.aid}
    else{var A=await window.claude.use('assets');if(!A)throw new Error("L'import de fichiers n'est pas disponible.");
     var up=await A.upload(new Blob([buf],{type:P.f.type}));
     docId='d'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);docName='Justificatif de sortie - '+(u[0]||'')+' ('+P.m+')';aid=up.id;
     await db.doc('docs/'+docId).set({type:'sortie',name:docName,supplier:P.ach||'',ref:'',note:P.obs||'',k:key,kt:'engin',kl:u[0]||'',aid:up.id,fname:P.f.name,size:P.f.size,mime:P.f.type,hash:hx,by:who(),ts:Date.now(),hist:[{ts:Date.now(),by:who(),a:'Ajout (sortie du matériel)'}]})}}
   msg('Enregistrement de la sortie…');
   var now=Date.now(),des=((o.c||'')+' '+(o.m||'')+' '+(v.t||'')).replace(/\s+/g,' ').trim();
   var rec={k:key,status:'sorti',code:u[0]||'',des:des,immat:u[4]||'',serie:u[1]||'',dom:o.d||'',fam:o.c||'',typ:tl(o),modele:v.t||'',marque:o.m||'',
    motif:P.m,date:P.date,annee:Number(P.date.slice(0,4)),prix:P.prix,acheteur:P.ach,obs:P.obs,docId:docId,aid:aid,docName:docName,by:who(),ts:now,
    snap:{u:JSON.parse(JSON.stringify(u)),o:{d:o.d,c:o.c,m:o.m,f:o.f||'',l:o.l||'',brand:!!o.brand},v:{t:v.t||'',mq:v.mq||'',i:v.i||[]}},
    hist:((cur&&cur.hist)||[]).concat([{ts:now,by:who(),a:'Sortie définitive : '+P.m+' (date de sortie '+frd(P.date)+')'+(P.prix!=null?', prix '+money(P.prix):'')+(P.ach?', '+P.ach:'')}])};
   await db.doc('sorties/'+id).set(rec);SM[id]=rec;
   d.close();if(typeof applyAdded==='function')applyAdded();renderArch();
   var s=$('srt');if(s)s.scrollIntoView({behavior:'smooth',block:'start'});
  }catch(x){msg('Sortie impossible : '+((x&&x.message)||'erreur')+(x&&x.code?' ('+x.code+')':''),1);ok.disabled=false}
  finally{busy=false}}
 /* ---------- reprise des sorties de l'ancienne application (administrateur) ---------- */
 var IMP0=['PHC156;04/12/2026;Réforme du matériel;04/12/2026 15:25','PHC57;23/11/2026;Réforme du matériel;04/12/2026 15:28','PHC74;23/11/2026;Réforme du matériel;04/12/2026 15:27','PHC108;23/11/2026;Réforme du matériel;04/12/2026 15:26','PHC111;23/11/2026;Réforme du matériel;04/12/2026 15:26','PHC113;23/11/2026;Réforme du matériel;04/12/2026 15:25','PHC175;23/11/2026;Réforme du matériel;04/12/2026 15:24','PHC178;23/11/2026;Réforme du matériel;04/12/2026 15:23','PHC180;23/11/2026;Réforme du matériel;04/12/2026 15:23','PHC182;23/11/2026;Réforme du matériel;04/12/2026 15:21','PHC188;23/11/2026;Mise à la ferraille;04/12/2026 15:19'].join('\n');
 function pdate(s){var m=/^(\d{2})\/(\d{2})\/(\d{4})$/.exec(String(s||'').trim());return m?m[3]+'-'+m[2]+'-'+m[1]:''}
 function pts(s){var m=/^(\d{2})\/(\d{2})\/(\d{4})(?:\s+(\d{1,2}):(\d{2}))?$/.exec(String(s||'').trim());return m?new Date(+m[3],+m[2]-1,+m[1],+(m[4]||12),+(m[5]||0)).getTime():0}
 function impPlan(txt){var out=[],seen={};
  String(txt||'').split(/\r?\n/).forEach(function(l){l=l.trim();if(!l)return;var p=l.split(/\s*[;\t]\s*/),code=(p[0]||'').toUpperCase(),date=pdate(p[1]),mot=(p[2]||'').trim(),t=pts(p[3])||Date.now();
   var r={code:code,date:date,motif:mot,t:t,ok:false,why:''};out.push(r);
   if(!code||!date){r.why='ligne illisible (format : code;date de sortie;motif;date et heure de saisie)';return}
   if(MOTIFS.indexOf(mot)<0){r.why='motif inconnu';return}
   if(seen[code]){r.why='en double dans la liste';return}seen[code]=1;
   var e=(typeof E!=='undefined'?E:[]).filter(function(x){return String(x.u[0]||'').toUpperCase()===code})[0];
   if(!e){var already=recs().filter(function(x){return String(x.code).toUpperCase()===code&&x.status==='sorti'})[0];r.why=already?'déjà sorti du parc':'code introuvable parmi les matériels actifs';return}
   var id=sid(fk(e.u));if(SM[id]&&SM[id].status==='sorti'){r.why='déjà sorti du parc';return}
   r.e=e;r.ok=true});
  return out}
 function imp(){if(!admin())return;var d=dlg();
  d.innerHTML='<h3>Reprendre des sorties de l\'ancienne application</h3><p style="font-size:.9rem">Une ligne par matériel : <b>code;date de sortie;motif;date et heure de saisie</b>. La liste ci-dessous contient les 11 matériels sortis de l\'ancienne application. Seuls les matériels actifs et pas encore sortis sont enregistrés ; rien d\'autre n\'est modifié. Une copie des archives actuelles est téléchargée avant l\'enregistrement.</p>'+
   '<textarea id="si_t" rows="12" style="width:100%;box-sizing:border-box;font:13px ui-monospace,monospace"></textarea><div id="si_p" style="max-height:30vh;overflow:auto;font-size:.88rem;margin:8px 0"></div><div class="srt-msg" id="si_m"></div>'+
   '<div class="srt-bt"><button type="button" class="srt-p" id="si_chk">Vérifier la liste</button><button type="button" class="srt-p r" id="si_go" disabled>Enregistrer les sorties</button><button type="button" class="srt-p g" id="si_x">Fermer</button></div>';
  var $s=function(i){return d.querySelector('#'+i)},plan=[];$s('si_t').value=IMP0;
  function chk(){plan=impPlan($s('si_t').value);var n=plan.filter(function(r){return r.ok}).length;
   $s('si_p').innerHTML='<table style="width:100%;border-collapse:collapse"><tbody>'+plan.map(function(r){return'<tr><td style="padding:3px 6px;border-bottom:1px solid #e0e5f2"><b>'+e2(r.code)+'</b></td><td style="padding:3px 6px;border-bottom:1px solid #e0e5f2">'+e2(frd(r.date))+'</td><td style="padding:3px 6px;border-bottom:1px solid #e0e5f2">'+e2(r.motif)+'</td><td style="padding:3px 6px;border-bottom:1px solid #e0e5f2;color:'+(r.ok?'#15803d':'#b42318')+'">'+(r.ok?'à enregistrer':e2(r.why))+'</td></tr>'}).join('')+'</tbody></table>';
   $s('si_m').textContent=n+' sortie(s) à enregistrer sur '+plan.length+' ligne(s).';$s('si_go').disabled=!n}
  $s('si_chk').onclick=chk;$s('si_t').oninput=function(){$s('si_go').disabled=true};$s('si_x').onclick=function(){d.close()};
  $s('si_go').onclick=async function(){var todo=plan.filter(function(r){return r.ok});if(!todo.length)return;
   if(!confirm('Enregistrer '+todo.length+' sortie(s) définitive(s) ?'))return;
   var b=$s('si_go'),m=$s('si_m');b.disabled=true;
   try{var bk=new Blob([JSON.stringify({ts:Date.now(),sorties:SM},null,1)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(bk);a.download='Sauvegarde_archives_avant_reprise_'+new Date().toISOString().slice(0,10)+'.json';document.body.appendChild(a);a.click();a.remove()}catch(x){}
   try{var db=await window.claude.use('db');if(!db)throw new Error('Base de données indisponible.');var n=0;
    for(var i=0;i<todo.length;i++){var r=todo[i],e=r.e,u=e.u,o=e.o,v=e.v||{},key=fk(u),id=sid(key);
     if(SM[id]&&SM[id].status==='sorti')continue;
     var des=((o.c||'')+' '+(o.m||'')+' '+(v.t||'')).replace(/\s+/g,' ').trim(),now=Date.now();
     var rec={k:key,status:'sorti',code:u[0]||'',des:des,immat:u[4]||'',serie:u[1]||'',dom:o.d||'',fam:o.c||'',typ:tl(o),modele:v.t||'',marque:o.m||'',
      motif:r.motif,date:r.date,annee:Number(r.date.slice(0,4)),prix:null,acheteur:'',obs:'Reprise de l\'ancienne application',docId:null,aid:null,docName:'',by:'Administrateur',ts:r.t,
      snap:{u:JSON.parse(JSON.stringify(u)),o:{d:o.d,c:o.c,m:o.m,f:o.f||'',l:o.l||'',brand:!!o.brand},v:{t:v.t||'',mq:v.mq||'',i:v.i||[]}},
      hist:[{ts:r.t,by:'Administrateur',a:'Sortie définitive : '+r.motif+' (date de sortie '+frd(r.date)+')'},{ts:now,by:who(),a:'Reprise de la sortie depuis l\'ancienne application'}]};
     m.textContent='Enregistrement '+(i+1)+' / '+todo.length+'…';await db.doc('sorties/'+id).set(rec);SM[id]=rec;n++}
    if(typeof applyAdded==='function')applyAdded();renderArch();chk();m.textContent=n+' sortie(s) enregistrée(s). Vous pouvez fermer cette fenêtre.'}
   catch(x){m.textContent='Enregistrement interrompu : '+((x&&x.message)||'erreur');m.className='srt-msg err';b.disabled=false}};
  chk();d.showModal()}
 /* ---------- rubrique Matériels sortis / Archives ---------- */
 function recs(){return Object.keys(SM).map(function(k){return SM[k]})}
 function view(){var c=($('srt_c').value||'').trim().toLowerCase(),f=$('srt_f').value,t=$('srt_t').value,m=$('srt_m').value,d1=$('srt_d1').value,d2=$('srt_d2').value,y=$('srt_y').value,st=$('srt_s').value;
  return recs().filter(function(r){return(st==='all'||(st==='re'?r.status==='reintegre':r.status==='sorti'))&&(!c||(r.code+' '+r.des+' '+r.immat+' '+r.serie).toLowerCase().indexOf(c)>=0)&&(!f||r.fam===f)&&(!t||r.typ===t)&&(!m||r.motif===m)&&(!d1||r.date>=d1)&&(!d2||r.date<=d2)&&(!y||String(r.annee)===y)})
   .sort(function(a,b){return a.date<b.date?1:a.date>b.date?-1:fc(a.code,b.code)})}
 function build(){if($('srt'))return true;var a=$('rcp')||$('clf')||$('fam');if(!a)return false;if(!can('archiver'))return false;css();
  var s=document.createElement('section');s.className='sec';s.id='srt';
  s.innerHTML='<div class="in"><h2>Matériels sortis / Archives <small id="srt_n"></small></h2><p class="rc-leg" style="font-size:.92rem;line-height:1.5;margin:6px 0 12px">Matériels sortis définitivement du parc (vente, ferraille, réforme…). Leurs informations, documents et historique sont conservés ; ils n\'apparaissent plus dans les listes actives ni dans les affectations. <span id="srt_who"></span></p>'+
   '<div class="srt-tb"><input id="srt_c" type="search" placeholder="Code, désignation, matricule, série…"><select id="srt_f"></select><select id="srt_t"></select><select id="srt_m"></select><input id="srt_d1" type="date" title="Date de sortie : du"><input id="srt_d2" type="date" title="Date de sortie : au"><select id="srt_y"></select><select id="srt_s"><option value="sorti">Matériels sortis</option><option value="re">Réintégrés</option><option value="all">Tous</option></select><button type="button" class="srt-p g" id="srt_r">Réinitialiser</button></div>'+
   '<div class="srt-tb"><button type="button" class="srt-p" id="srt_pdf">Exporter en PDF</button><button type="button" class="srt-p" id="srt_xls">Exporter en Excel</button><button type="button" class="srt-p g" id="srt_imp" hidden>Reprendre des sorties de l\'ancienne application…</button><span id="srt_m2"></span></div><div class="srt-sumr" id="srt_sum"></div>'+
   '<div class="dwrap" style="overflow:auto"><table class="srt-t"><thead><tr><th>Code</th><th>Désignation</th><th>Famille</th><th>Type</th><th>Matricule</th><th>N° de série</th><th>Date de sortie</th><th>Motif</th><th>Prix de vente</th><th>Acheteur / bénéficiaire</th><th>Saisi par</th><th></th></tr></thead><tbody id="srt_b"></tbody></table></div></div>';
  a.parentNode.insertBefore(s,a.nextSibling);
  ['srt_c'].forEach(function(i){$(i).addEventListener('input',draw)});
  ['srt_f','srt_t','srt_m','srt_d1','srt_d2','srt_y','srt_s'].forEach(function(i){$(i).addEventListener('change',function(){if(i==='srt_f')$('srt_t').value='';fill();draw()})});
  $('srt_r').onclick=function(){['srt_c','srt_f','srt_t','srt_m','srt_d1','srt_d2','srt_y'].forEach(function(i){$(i).value=''});$('srt_s').value='sorti';fill();draw()};
  $('srt_b').addEventListener('click',function(ev){var b=ev.target.closest('[data-sd]');if(b)openDetail(b.getAttribute('data-sd'))});
  $('srt_pdf').onclick=pdf;$('srt_xls').onclick=xls;$('srt_imp').hidden=!admin();$('srt_imp').onclick=imp;return true}
 function fill(){var R=recs(),f=$('srt_f').value,t=$('srt_t').value,m=$('srt_m').value,y=$('srt_y').value;
  var fs=[],ts_=[],ys=[];R.forEach(function(r){if(fs.indexOf(r.fam)<0)fs.push(r.fam);if((!f||r.fam===f)&&ts_.indexOf(r.typ)<0)ts_.push(r.typ);if(ys.indexOf(String(r.annee))<0)ys.push(String(r.annee))});
  fs.sort(fc);ts_.sort(fc);ys.sort().reverse();
  var set=function(id,lab,arr,cur){var el=$(id);el.innerHTML='<option value="">'+lab+'</option>'+arr.map(function(x){return'<option>'+e2(x)+'</option>'}).join('');el.value=arr.indexOf(cur)>=0?cur:''};
  set('srt_f','Toutes les familles',fs,f);set('srt_t','Tous les types',ts_,t);set('srt_m','Tous les motifs',MOTIFS,m);set('srt_y','Toutes les années',ys,y)}
 function draw(){var V=view(),all=recs().filter(function(r){return r.status==='sorti'}).length;
  $('srt_n').textContent=all+' matériel'+(all>1?'s':'')+' sorti'+(all>1?'s':'');
  var by={},tot=0;V.forEach(function(r){by[r.motif]=(by[r.motif]||0)+1;if(r.motif==='Vente du matériel'&&r.prix!=null)tot+=Number(r.prix)});
  $('srt_sum').innerHTML='<span>Résultat : <b>'+V.length+'</b></span>'+MOTIFS.filter(function(m){return by[m]}).map(function(m){return'<span>'+e2(m)+' : <b>'+by[m]+'</b></span>'}).join('')+(tot?'<span>Total des ventes : <b>'+e2(money(tot))+'</b></span>':'');
  $('srt_b').innerHTML=V.map(function(r){return'<tr><td><b>'+e2(r.code||'-')+'</b>'+(r.status==='reintegre'?' <span class="srt-bd ok">Réintégré</span>':'')+'</td><td>'+e2(r.des)+'</td><td>'+e2(r.fam)+'</td><td>'+e2(r.typ)+'</td><td>'+e2(r.immat||'-')+'</td><td>'+e2(r.serie||'-')+'</td><td>'+e2(frd(r.date))+'</td><td><span class="srt-bd">'+e2(r.motif)+'</span></td><td>'+e2(r.prix!=null?money(r.prix):'-')+'</td><td>'+e2(r.acheteur||'-')+'</td><td>'+e2(r.by||'')+'<br><small>'+e2(ts(r.ts))+'</small></td><td><button type="button" class="srt-p g" data-sd="'+e2(sid(r.k))+'">Détail / historique</button></td></tr>'}).join('')||'<tr><td colspan="12">Aucun matériel sorti pour ces critères.</td></tr>';
  $('srt_who').textContent=admin()?'':'(consultation seule)'}
 function refresh(){var s0=$('srt');if(s0)s0.hidden=!can('archiver');if(!build())return;var s=Object.keys(SM).length+'|'+Object.keys(SM).map(function(k){return(SM[k].status||'')+(SM[k].hist||[]).length}).join(',')+'|'+admin();if(s===asig)return;asig=s;fill();draw()}
 function renderArch(){asig='';refresh()}
 /* ---------- détail / historique / réintégration ---------- */
 async function openBlob(aid,mime){var w=window.open('','_blank');try{var b=await window.__asset(aid);var url=URL.createObjectURL(new Blob([b],{type:mime||b.type}));if(w)w.location.href=url;else location.href=url}catch(x){if(w)w.close();alert('Document introuvable.')}}
 function openDetail(id){var r=SM[id];if(!r)return;css();var d=dlg(),s=r.snap||{u:[],o:{},v:{}},u=s.u||[];
  var docs=DL.filter(function(x){return x.k===r.k}),h=[];try{h=(typeof histOf==='function')?histOf(r.code):[]}catch(x){h=[]}
  var ev=(r.hist||[]).map(function(x){return{ts:x.ts,by:x.by,a:x.a}}).concat((h||[]).map(function(x){return{ts:x.ts,by:x.by,a:'Modification de la fiche : '+x.a}})).sort(function(a,b){return(b.ts||0)-(a.ts||0)});
  var rows=[['Code',r.code],['Désignation',r.des],['Domaine',r.dom],['Famille',r.fam],['Type',r.typ],['Marque',r.marque],['Modèle',r.modele],['Immatriculation',r.immat],['N° de série',r.serie],['Date d\'achat',u[2]],['Valeur d\'achat',u[3]!=null?money(u[3]):''],['Capacité',u[6]],['Motif de sortie',r.motif],['Date de sortie',frd(r.date)],['Prix de vente',r.prix!=null?money(r.prix):''],['Acheteur / bénéficiaire',r.acheteur],['Observations',r.obs],['Statut',r.status==='sorti'?'Sorti du parc':'Réintégré'],['Opération saisie par',(r.by||'')+' · '+ts(r.ts)]].filter(function(x){return x[1]});
  d.innerHTML='<h3>Matériel sorti · '+e2(r.code||'')+'</h3><div class="srt-sum">'+rows.map(function(x){return'<b>'+e2(x[0])+' :</b> '+e2(x[1])}).join('<br>')+'</div>'+
   '<h4 style="margin:12px 0 6px">Documents justificatifs associés au code ('+docs.length+')</h4><ul class="srt-hl">'+(docs.map(function(x){return'<li>'+e2(x.name)+' <button type="button" class="srt-p g" data-v="'+e2(x.aid)+'" data-m="'+e2(x.mime||'')+'">Consulter</button></li>'}).join('')||'<li>Aucun document.</li>')+'</ul>'+
   '<h4 style="margin:12px 0 6px">Historique complet</h4><ul class="srt-hl" style="max-height:200px;overflow:auto">'+(ev.map(function(x){return'<li><b>'+e2(ts(x.ts))+'</b> · '+e2(x.by||'')+'<br>'+e2(x.a)+'</li>'}).join('')||'<li>—</li>')+'</ul><div class="srt-msg" id="sd_msg"></div>'+
   (admin()&&r.status==='sorti'?'<div id="sd_re"><button type="button" class="srt-p r" id="sd_rb">Réintégrer ce matériel (exceptionnel)…</button></div>':'')+
   '<div class="srt-bt"><button type="button" class="srt-p g" id="sd_x">Fermer</button></div>';
  d.querySelector('#sd_x').onclick=function(){d.close()};
  d.querySelectorAll('[data-v]').forEach(function(b){b.onclick=function(){openBlob(b.getAttribute('data-v'),b.getAttribute('data-m'))}});
  var rb=d.querySelector('#sd_rb');if(rb)rb.onclick=function(){d.querySelector('#sd_re').innerHTML='<div class="srt-warn">Réintégration exceptionnelle : le matériel redevient actif dans le parc. L\'historique de la sortie reste conservé.</div><label style="display:block;font-weight:700;font-size:.85rem">Motif de la réintégration *<textarea id="sd_why" rows="2" style="width:100%;box-sizing:border-box;padding:8px;border:1px solid #9aa7c4;border-radius:8px;font:inherit"></textarea></label><div class="srt-bt"><button type="button" class="srt-p r" id="sd_go">Confirmer la réintégration</button></div>';
   d.querySelector('#sd_go').onclick=async function(){var why=d.querySelector('#sd_why').value.trim(),m=d.querySelector('#sd_msg');if(!why){m.textContent='Indiquez le motif de la réintégration.';m.className='srt-msg err';return}
    try{if(!admin())throw new Error('Réservé à l\'administrateur.');var db=await window.claude.use('db'),cur=SM[id],now=Date.now();
     var nr=Object.assign({},cur,{status:'reintegre',reint:{ts:now,by:who(),motif:why},hist:(cur.hist||[]).concat([{ts:now,by:who(),a:'Réintégration exceptionnelle dans le parc : '+why}])});
     await db.doc('sorties/'+id).set(nr);SM[id]=nr;d.close();if(typeof applyAdded==='function')applyAdded();renderArch()}
    catch(x){m.textContent='Réintégration impossible : '+((x&&x.message)||'erreur');m.className='srt-msg err'}}};
  d.showModal()}
 /* ---------- exports ---------- */
 function stamp(){var d=new Date(),p=function(n){return String(n).padStart(2,'0')};return{fr:p(d.getDate())+'/'+p(d.getMonth()+1)+'/'+d.getFullYear(),iso:d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())}}
 function crit(){var a=[],g=function(i){return $(i).value};if(g('srt_c').trim())a.push('Recherche : '+g('srt_c').trim());if(g('srt_f'))a.push('Famille : '+g('srt_f'));if(g('srt_t'))a.push('Type : '+g('srt_t'));if(g('srt_m'))a.push('Motif : '+g('srt_m'));if(g('srt_d1'))a.push('Du '+frd(g('srt_d1')));if(g('srt_d2'))a.push('Au '+frd(g('srt_d2')));if(g('srt_y'))a.push('Annee : '+g('srt_y'));a.push(g('srt_s')==='re'?'Statut : reintegres':g('srt_s')==='all'?'Statut : tous':'Statut : sortis');return a.join(' | ')}
 function synth(V){var by={};V.forEach(function(r){var b=by[r.motif]=by[r.motif]||{n:0,p:0};b.n++;if(r.prix!=null&&r.motif==='Vente du matériel')b.p+=Number(r.prix)});return MOTIFS.filter(function(m){return by[m]}).map(function(m){return[m,by[m].n,by[m].p||'']})}
 function xls(){var X=window.XLSX,V=view(),m=$('srt_m2');m.textContent='';if(!X){m.textContent='Export Excel indisponible.';return}if(!V.length){m.textContent='Rien à exporter.';return}
  var s=stamp(),H=['Code','Désignation','Famille','Type','Matricule','N° de série','Date de sortie','Année','Motif','Prix de vente (DH)','Acheteur / bénéficiaire','Observations','Saisi par','Date et heure de saisie','Statut'];
  var w1=X.utils.aoa_to_sheet([['ÉTAT RÉCAPITULATIF DES MATÉRIELS SORTIS DU PARC'],['Édité le '+s.fr],[crit()],['Nombre de matériels : '+V.length],[],H].concat(V.map(function(r){return[r.code,r.des,r.fam,r.typ,r.immat,r.serie,frd(r.date),r.annee,r.motif,r.prix==null?'':r.prix,r.acheteur,r.obs,r.by,ts(r.ts),r.status==='sorti'?'Sorti':'Réintégré']})));
  w1['!cols']=[{wch:12},{wch:40},{wch:28},{wch:28},{wch:14},{wch:22},{wch:13},{wch:7},{wch:34},{wch:16},{wch:28},{wch:36},{wch:16},{wch:20},{wch:11}];
  var w2=X.utils.aoa_to_sheet([['Motif','Nombre','Total des ventes (DH)']].concat(synth(V)).concat([['TOTAL',V.length,V.reduce(function(a,r){return a+(r.motif==='Vente du matériel'&&r.prix!=null?Number(r.prix):0)},0)]]));w2['!cols']=[{wch:40},{wch:10},{wch:22}];
  var wb=X.utils.book_new();X.utils.book_append_sheet(wb,w1,'Matériels sortis');X.utils.book_append_sheet(wb,w2,'Synthèse par motif');X.writeFile(wb,'Materiels_sortis_'+s.iso+'.xlsx')}
 function pdf(){var J=window.jspdf&&window.jspdf.jsPDF,V=view(),m=$('srt_m2');m.textContent='';if(!J){m.textContent='Export PDF indisponible.';return}if(!V.length){m.textContent='Rien à exporter.';return}
  var s=stamp(),doc=new J({orientation:'landscape',unit:'mm',format:'a4'}),W=297;
  doc.setFont('helvetica','bold');doc.setFontSize(20);doc.setTextColor(29,78,216);doc.text('PARC SOMAGEC',14,16);doc.setFontSize(9);doc.setTextColor(90);doc.setFont('helvetica','normal');doc.text('FDILI YOUSSEF',W-14,16,{align:'right'});
  doc.setDrawColor(29,78,216);doc.setLineWidth(.8);doc.line(14,19,W-14,19);doc.setFontSize(13);doc.setTextColor(17);doc.setFont('helvetica','bold');doc.text('ETAT RECAPITULATIF DES MATERIELS SORTIS DU PARC',W/2,28,{align:'center'});
  doc.setFontSize(9);doc.setFont('helvetica','normal');doc.text('Edite le '+s.fr+' - Nombre de materiels : '+V.length,W/2,34,{align:'center'});doc.setFontSize(8.5);doc.setTextColor(70);doc.text(lat(crit()),W/2,39,{align:'center',maxWidth:W-28});
  var common={theme:'grid',margin:{left:14,right:14,top:24,bottom:16},styles:{fontSize:7.5,cellPadding:1.2,lineColor:[170,178,195],lineWidth:.12,overflow:'linebreak'},headStyles:{fillColor:[17,24,39],textColor:255,fontStyle:'bold'},repeatHeaders:true};
  var tv=V.reduce(function(a,r){return a+(r.motif==='Vente du matériel'&&r.prix!=null?Number(r.prix):0)},0);
  doc.autoTable(Object.assign({startY:43,head:[['Motif de sortie','Nombre','Total des ventes']],body:synth(V).map(function(r){return[lat(r[0]),String(r[1]),r[2]===''?'-':money(r[2])]}).concat([[{content:'TOTAL',styles:{fontStyle:'bold'}},{content:String(V.length),styles:{fontStyle:'bold'}},{content:tv?money(tv):'-',styles:{fontStyle:'bold'}}]]),tableWidth:140},common));
  var y=doc.lastAutoTable.finalY+6;doc.setFontSize(11);doc.setTextColor(17);doc.setFont('helvetica','bold');doc.text('DETAIL DES MATERIELS SORTIS',14,y);
  doc.autoTable(Object.assign({startY:y+3,head:[['Code','Designation','Famille','Type','Matricule','N° de serie','Date sortie','Motif','Prix de vente','Acheteur / beneficiaire']],body:V.map(function(r){return[r.code,r.des,r.fam,r.typ,r.immat||'-',r.serie||'-',frd(r.date),r.motif,r.prix!=null?money(r.prix):'-',r.acheteur||'-'].map(lat)}),columnStyles:{0:{fontStyle:'bold',textColor:[29,78,216],cellWidth:18}}},common));
  var n=doc.internal.getNumberOfPages();for(var i=1;i<=n;i++){doc.setPage(i);doc.setFontSize(8);doc.setTextColor(110);doc.setFont('helvetica','normal');doc.text('Parc SOMAGEC - Materiels sortis / Archives',14,205);doc.text('Page '+i+' / '+n,W-14,205,{align:'right'});if(i>1){doc.setFontSize(9);doc.setTextColor(29,78,216);doc.setFont('helvetica','bold');doc.text('PARC SOMAGEC - MATERIELS SORTIS',14,14);doc.setDrawColor(29,78,216);doc.setLineWidth(.5);doc.line(14,17,W-14,17)}}
  doc.save('Materiels_sortis_'+s.iso+'.pdf')}
 /* ---------- abonnements ---------- */
 (async function(){try{var db=await window.claude.use('db');if(!db)return;
  db.collection('sorties').onSnapshot(function(s){var m={};(s.docs||[]).forEach(function(d){m[d.id]=d.data()});SM=m;if(typeof applyAdded==='function')applyAdded();renderArch()},function(){});
  db.collection('docs').onSnapshot(function(s){DL=(s.docs||[]).map(function(d){return Object.assign({id:d.id},d.data())})},function(){})}catch(x){}})();
 setInterval(function(){try{inject();refresh()}catch(x){}},1200);
})();
