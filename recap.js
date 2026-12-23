(function(){
 'use strict';
 var ETATS=['Disponible','En exploitation','En panne','En stand-by','Entreposé'],NR='Non renseigné';
 var MAP={},ALL=[],shown=200,sig='',admin=false;
 function e2(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
 function nf(n){return String(n).replace(/\B(?=(\d{3})+(?!\d))/g,' ')}
 function key(e){var k=(typeof uKey==='function')?uKey(e.u):'';k=k||('c:'+(e.u[0]||'x'));return k.replace(/[^A-Za-z0-9_\-.~:@+]/g,function(c){return'_'+c.charCodeAt(0).toString(16)+'_'}).slice(0,190)}
 function fc(a,b){return String(a).localeCompare(String(b),'fr',{numeric:true})}
 function build(){
  return E.map(function(e){var o=e.o||{},k=key(e),m=MAP[k]||{};
   var typ=o.brand?(o.m||''):((o.f||'')+(o.m?' · '+o.m:''));
   return{e:e,k:k,code:e.u[0]||'—',des:((o.c||'')+' '+(o.m||'')).trim(),fam:o.c||'—',typ:typ||'—',dom:o.d||'',ch:m.chantier||'',et:m.etat||''}})}
 function etl(r){return r.et||NR}
 function init(){
  if(document.getElementById('rcp'))return;
  var fam=document.getElementById('fam');if(!fam)return;
  var sec=document.createElement('section');sec.className='sec';sec.id='rcp';
  sec.innerHTML='<div class="in"><h2>État récapitulatif des engins par famille, par type et par code matériel <small id="rc_n"></small></h2>'+
  '<p class="rc-leg">Filtres combinables : famille, type (limité à la famille choisie), code matériel, désignation, chantier et état. Les données des engins ne sont pas modifiées : le chantier d\'affectation et l\'état sont enregistrés à part'+'<span id="rc_adm"></span>.</p>'+
  '<div class="rc-tb"><select id="rc_f" aria-label="Famille"></select><select id="rc_t" aria-label="Type"></select>'+
  '<input id="rc_c" list="rc_cl" type="search" placeholder="Code matériel…" autocomplete="off"><datalist id="rc_cl"></datalist>'+
  '<input id="rc_d" type="search" placeholder="Désignation…"><select id="rc_h" aria-label="Chantier"></select><select id="rc_e" aria-label="État"></select>'+
  '<button type="button" class="rc-b g" id="rc_reset">Réinitialiser les filtres</button></div>'+
  '<div class="rc-tb"><button type="button" class="rc-b" id="rc_xls">Exporter Excel</button><button type="button" class="rc-b" id="rc_pdf">Exporter PDF</button><button type="button" class="rc-b g" id="rc_print">Imprimer</button><span class="rc-m" id="rc_m"></span></div>'+
  '<div class="rc-tot" id="rc_tot"></div><div class="rc-sum" id="rc_sum"></div>'+
  '<div class="rc-adm" id="rc_bulk" hidden><b>Appliquer aux engins filtrés :</b> <input id="rc_bh" list="rc_hl" placeholder="Chantier d\'affectation"><datalist id="rc_hl"></datalist><select id="rc_be"></select><button type="button" class="rc-b" id="rc_apply">Appliquer</button></div>'+
  '<h3 class="rc-h3">Récapitulatif par famille et par type</h3><div class="dwrap"><table class="rc-t"><thead><tr><th>Famille</th><th>Type</th><th class="n">Total</th><th class="n">En exploitation</th><th class="n">En panne</th><th class="n">En stand-by</th><th class="n">Entreposés</th><th class="n">Disponibles</th><th class="n">Non renseigné</th></tr></thead><tbody id="rc_gb"></tbody></table></div>'+
  '<h3 class="rc-h3">Détail des engins</h3><div class="dwrap"><table class="rc-t"><thead><tr><th>Famille</th><th>Type</th><th>Code matériel</th><th>Désignation</th><th>Chantier d\'affectation</th><th>État actuel</th></tr></thead><tbody id="rc_b"></tbody></table></div>'+
  '<p class="rc-more"><button type="button" class="rc-b g" id="rc_more" hidden>Afficher plus</button></p></div>';
  fam.parentNode.insertBefore(sec,fam.nextSibling);
  var st=document.createElement('style');st.textContent='.rc-leg{font-size:.92rem;line-height:1.5;margin:6px 0 12px}.rc-tb{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin:0 0 12px}.rc-tb select,.rc-tb input,.rc-adm input,.rc-adm select{padding:9px 10px;border:1px solid #9aa7c4;border-radius:9px;font:inherit;max-width:100%}.rc-b{padding:9px 14px;border:0;border-radius:9px;background:#1d4ed8;color:#fff;font:inherit;font-weight:700;cursor:pointer}.rc-b.g{background:#e6ebf7;color:#1d2a52}.rc-m{font-size:.9rem}.rc-tot{font-size:1.05rem;font-weight:800;margin:6px 0}.rc-sum{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 12px}.rc-sum span{background:#eef2fb;border-radius:999px;padding:5px 12px;font-size:.9rem}.rc-sum b{margin-left:4px}.rc-adm{margin:0 0 12px;padding:10px;border:1px dashed #1d4ed8;border-radius:10px;display:flex;flex-wrap:wrap;gap:8px;align-items:center}.rc-h3{margin:16px 0 6px;font-size:1rem}.rc-t{width:100%;border-collapse:collapse;font-size:.9rem}.rc-t th,.rc-t td{border-bottom:1px solid #d5dbea;padding:6px 8px;text-align:left}.rc-t th{background:#dbe5fb}.rc-t .n{text-align:right}.rc-t td.n{font-variant-numeric:tabular-nums}.rc-t tr.tt td{font-weight:800;background:#eef2fb}.rc-t select,.rc-t input{padding:4px 6px;border:1px solid #9aa7c4;border-radius:6px;font:inherit;max-width:180px}';
  document.head.appendChild(st);
  var $=function(i){return document.getElementById(i)};
  function opts(l,all){return'<option value="">'+all+'</option>'+l.map(function(x){return'<option>'+e2(x)+'</option>'}).join('')}
  function view(skip){var f=$('rc_f').value,t=$('rc_t').value,c=$('rc_c').value.trim().toLowerCase(),d=$('rc_d').value.trim().toLowerCase(),h=$('rc_h').value,e=$('rc_e').value;
   return ALL.filter(function(r){return(!window.__SELP||!window.__SELP.rcp||window.__SELP.rcp(r.e))&&(!f||r.fam===f)&&(!t||r.typ===t)&&(!c||r.code.toLowerCase().indexOf(c)>=0)&&(!d||(r.des+' '+r.typ).toLowerCase().indexOf(d)>=0)&&
    (!h||(h==='__none'?!r.ch:r.ch===h))&&(!e||etl(r)===e)})}
  function fill(){
   var f=$('rc_f').value,t=$('rc_t').value,h=$('rc_h').value,e=$('rc_e').value;
   var fs=[],ts=[],hs=[];ALL.forEach(function(r){if(fs.indexOf(r.fam)<0)fs.push(r.fam);if((!f||r.fam===f)&&ts.indexOf(r.typ)<0)ts.push(r.typ);if(r.ch&&hs.indexOf(r.ch)<0)hs.push(r.ch)});
   fs.sort(fc);ts.sort(fc);hs.sort(fc);
   $('rc_f').innerHTML=opts(fs,'Toutes les familles');$('rc_f').value=fs.indexOf(f)>=0?f:'';
   $('rc_t').innerHTML=opts(ts,'Tous les types');$('rc_t').value=ts.indexOf(t)>=0?t:'';
   $('rc_h').innerHTML='<option value="">Tous les chantiers</option><option value="__none">Sans chantier</option>'+hs.map(function(x){return'<option>'+e2(x)+'</option>'}).join('');$('rc_h').value=(h==='__none'||hs.indexOf(h)>=0)?h:'';
   $('rc_e').innerHTML=opts(ETATS.concat([NR]),'Tous les états');$('rc_e').value=e;
   $('rc_be').innerHTML=opts(ETATS,'— état inchangé —');$('rc_hl').innerHTML=hs.map(function(x){return'<option value="'+e2(x)+'">'}).join('');
   var ff=$('rc_f').value,tt=$('rc_t').value;
   $('rc_cl').innerHTML=ALL.filter(function(r){return(!ff||r.fam===ff)&&(!tt||r.typ===tt)}).slice(0,3000).map(function(r){return'<option value="'+e2(r.code)+'">'}).join('')}
  function cell(r){
   if(!admin)return{h:e2(r.ch||'—'),e:e2(etl(r))};
   return{h:'<input data-k="'+e2(r.k)+'" data-w="h" value="'+e2(r.ch)+'" list="rc_hl" placeholder="—">',e:'<select data-k="'+e2(r.k)+'" data-w="e">'+['',].concat(ETATS).map(function(x){return'<option value="'+e2(x)+'"'+(x===r.et?' selected':'')+'>'+(x||NR)+'</option>'}).join('')+'</select>'}}
  function counts(v){var c={n:v.length};ETATS.concat([NR]).forEach(function(x){c[x]=0});v.forEach(function(r){c[etl(r)]++});return c}
  function groups(v){var g={},o=[];v.forEach(function(r){var k=r.fam+'\u0001'+r.typ;if(!g[k]){g[k]={fam:r.fam,typ:r.typ,l:[]};o.push(g[k])}g[k].l.push(r)});
   o.sort(function(a,b){return fc(a.fam,b.fam)||fc(a.typ,b.typ)});return o}
  function draw(){
   var v=view(),n=ALL.length,c=counts(v);
   $('rc_n').textContent=(v.length===n?nf(n):nf(v.length)+' / '+nf(n))+' engins';
   $('rc_tot').textContent='Nombre total d\'engins correspondant aux critères : '+nf(v.length);
   $('rc_sum').innerHTML=['<span>Total <b>'+nf(c.n)+'</b></span>','<span>En exploitation <b>'+c['En exploitation']+'</b></span>','<span>En panne <b>'+c['En panne']+'</b></span>','<span>En stand-by <b>'+c['En stand-by']+'</b></span>','<span>Entreposés <b>'+c['Entreposé']+'</b></span>','<span>Disponibles <b>'+c['Disponible']+'</b></span>','<span>Non renseigné <b>'+c[NR]+'</b></span>'].join('');
   var g=groups(v);
   $('rc_gb').innerHTML=g.map(function(x){var k=counts(x.l);return'<tr><td>'+e2(x.fam)+'</td><td>'+e2(x.typ)+'</td><td class="n">'+k.n+'</td><td class="n">'+k['En exploitation']+'</td><td class="n">'+k['En panne']+'</td><td class="n">'+k['En stand-by']+'</td><td class="n">'+k['Entreposé']+'</td><td class="n">'+k['Disponible']+'</td><td class="n">'+k[NR]+'</td></tr>'}).join('')+
    (v.length?'<tr class="tt"><td colspan="2">TOTAL</td><td class="n">'+c.n+'</td><td class="n">'+c['En exploitation']+'</td><td class="n">'+c['En panne']+'</td><td class="n">'+c['En stand-by']+'</td><td class="n">'+c['Entreposé']+'</td><td class="n">'+c['Disponible']+'</td><td class="n">'+c[NR]+'</td></tr>':'<tr><td colspan="9">Aucun engin pour ces critères.</td></tr>');
   $('rc_b').innerHTML=v.slice(0,shown).map(function(r){var x=cell(r);return'<tr><td>'+e2(r.fam)+'</td><td>'+e2(r.typ)+'</td><td>'+e2(r.code)+'</td><td>'+e2(r.des)+'</td><td>'+x.h+'</td><td>'+x.e+'</td></tr>'}).join('')||'<tr><td colspan="6">Aucun engin pour ces critères.</td></tr>';
   $('rc_more').hidden=v.length<=shown;$('rc_bulk').hidden=!admin;
   $('rc_adm').textContent=admin?' (vous pouvez les modifier ci-dessous)':' (lecture seule : seul l\'administrateur peut les modifier)'}
  function refresh(force){if(typeof E==='undefined'||!E||!E.length)return;
   try{var s=window.SES||(typeof SES!=='undefined'?SES:null);admin=!!s&&s.role==='admin'}catch(x){admin=false}
   var s2=E.length+'|'+E[0].u[0]+'|'+E[E.length-1].u[0]+'|'+E.reduce(function(a,e){return a+(e.u[6]||'').length+(e.o.c||'').length+(e.o.m||'').length},0)+'|'+admin+'|'+Object.keys(MAP).length+'|'+JSON.stringify(MAP).length;
   if(!force&&s2===sig)return;
   if(document.activeElement&&/^rc_(b|gb)$/.test((document.activeElement.closest('tbody')||{}).id||''))return;
   sig=s2;ALL=build();fill();draw()}
  ['rc_f','rc_t','rc_h','rc_e'].forEach(function(i){$(i).addEventListener('change',function(){if(i==='rc_f')$('rc_t').value='';shown=200;fill();draw()})});
  ['rc_c','rc_d'].forEach(function(i){$(i).addEventListener('input',function(){shown=200;draw()})});
  $('rc_reset').onclick=function(){['rc_f','rc_t','rc_c','rc_d','rc_h','rc_e'].forEach(function(i){$(i).value=''});shown=200;fill();draw()};
  $('rc_more').onclick=function(){shown+=400;draw()};
  async function put(k,patch){
   var cur=MAP[k]||{},nv=Object.assign({},cur,patch,{ts:Date.now()});
   try{var db=await window.claude.use('db');await db.collection('etats').doc(k).set(nv);MAP[k]=nv;sig='';$('rc_m').textContent='Enregistré.'}
   catch(e){$('rc_m').textContent="Enregistrement refusé : seul l'administrateur peut modifier."}}
  $('rc_b').addEventListener('change',function(ev){var t=ev.target,k=t.getAttribute('data-k');if(!k)return;
   put(k,t.getAttribute('data-w')==='h'?{chantier:t.value.trim()}:{etat:t.value}).then(function(){sig='';refresh(true)})});
  $('rc_apply').onclick=async function(){var v=view(),h=$('rc_bh').value.trim(),e=$('rc_be').value;if(!v.length||(!h&&!e)){$('rc_m').textContent='Renseignez un chantier et/ou un état.';return}
   if(!confirm('Appliquer à '+v.length+' engin(s) ?'))return;
   $('rc_m').textContent='Enregistrement…';var p={};if(h)p.chantier=h;if(e)p.etat=e;
   try{var db=await window.claude.use('db');for(var i=0;i<v.length;i+=8){await Promise.all(v.slice(i,i+8).map(function(r){var k=r.k,nv=Object.assign({},MAP[k]||{},p,{ts:Date.now()});MAP[k]=nv;return db.collection('etats').doc(k).set(nv)}));$('rc_m').textContent='Enregistrement… '+Math.min(i+8,v.length)+' / '+v.length}
    $('rc_m').textContent=v.length+' engin(s) mis à jour.'}catch(x){$('rc_m').textContent='Enregistrement interrompu : '+(x&&x.message||'refusé')}
   sig='';refresh(true)};
  (async function(){try{var db=await window.claude.use('db');if(!db)return;db.collection('etats').onSnapshot(function(s){var m={};
    (s.docs||[]).forEach(function(d){m[d.id]=d.data()});MAP=m;refresh(false)})}catch(x){}})();
  setInterval(function(){refresh(false)},3000);refresh(true);
  function stamp(){var d=new Date(),p=function(n){return String(n).padStart(2,'0')};return{fr:p(d.getDate())+'/'+p(d.getMonth()+1)+'/'+d.getFullYear(),iso:d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())}}
  function crit(){var a=[],f=$('rc_f').value,t=$('rc_t').value,c=$('rc_c').value.trim(),d=$('rc_d').value.trim(),h=$('rc_h').value,e=$('rc_e').value;
   if(f)a.push('Famille : '+f);if(t)a.push('Type : '+t);if(c)a.push('Code : '+c);if(d)a.push('Désignation : '+d);if(h)a.push('Chantier : '+(h==='__none'?'Sans chantier':h));if(e)a.push('État : '+e);return a.length?a.join(' | '):'Aucun filtre (tous les engins)'}
  function noacc(s){return String(s).normalize('NFD').replace(/[̀-ͯ]/g,'')}
  var GH=['Famille','Type','Total','En exploitation','En panne','En stand-by','Entreposés','Disponibles','Non renseigné'],DH=['Famille','Type','Code matériel','Désignation',"Chantier d'affectation",'État actuel'];
  function gRows(v){var c0=counts(v);return groups(v).map(function(x){var k=counts(x.l);return[x.fam,x.typ,k.n,k['En exploitation'],k['En panne'],k['En stand-by'],k['Entreposé'],k['Disponible'],k[NR]]}).concat([['TOTAL','',c0.n,c0['En exploitation'],c0['En panne'],c0['En stand-by'],c0['Entreposé'],c0['Disponible'],c0[NR]]])}
  function dRows(v){return v.map(function(r){return[r.fam,r.typ,r.code,r.des,r.ch||'—',etl(r)]})}
  $('rc_xls').onclick=function(){$('rc_m').textContent='';var X=window.XLSX;if(!X){$('rc_m').textContent='Export Excel indisponible (bibliothèque non chargée).';return}
   var v=view();if(!v.length){$('rc_m').textContent='Rien à exporter.';return}
   var s=stamp(),w1=X.utils.aoa_to_sheet([['ÉTAT RÉCAPITULATIF DES ENGINS PAR FAMILLE ET PAR TYPE'],['Édité le '+s.fr],[crit()],['Nombre total d\'engins : '+v.length],[]].concat([GH]).concat(gRows(v)));
   w1['!cols']=[{wch:34},{wch:34},{wch:9},{wch:16},{wch:10},{wch:12},{wch:12},{wch:12},{wch:14}];
   var w2=X.utils.aoa_to_sheet([DH].concat(dRows(v)));w2['!cols']=[{wch:34},{wch:34},{wch:18},{wch:40},{wch:28},{wch:18}];w2['!autofilter']={ref:'A1:F'+(v.length+1)};
   var wb=X.utils.book_new();X.utils.book_append_sheet(wb,w1,'Récapitulatif');X.utils.book_append_sheet(wb,w2,'Détail');X.writeFile(wb,'Etat_recapitulatif_engins_'+s.iso+'.xlsx')};
  $('rc_pdf').onclick=function(){$('rc_m').textContent='';var J=window.jspdf&&window.jspdf.jsPDF;if(!J){$('rc_m').textContent='Export PDF indisponible (bibliothèque non chargée).';return}
   var v=view();if(!v.length){$('rc_m').textContent='Rien à exporter.';return}
   var doc=new J({orientation:'landscape',unit:'mm',format:'a4'}),W=297,s=stamp();
   doc.setFont('helvetica','bold');doc.setFontSize(20);doc.setTextColor(29,78,216);doc.text('PARC SOMAGEC',14,16);
   doc.setFontSize(9);doc.setTextColor(90);doc.setFont('helvetica','normal');doc.text('FDILI YOUSSEF',W-14,16,{align:'right'});
   doc.setDrawColor(29,78,216);doc.setLineWidth(.8);doc.line(14,19,W-14,19);
   doc.setFontSize(13);doc.setTextColor(17);doc.setFont('helvetica','bold');doc.text('ETAT RECAPITULATIF DES ENGINS PAR FAMILLE ET PAR TYPE',W/2,28,{align:'center'});
   doc.setFontSize(9);doc.setFont('helvetica','normal');doc.text(noacc('Edite le '+s.fr+' - Nombre total d\'engins : '+v.length),W/2,34,{align:'center'});
   doc.setFontSize(8.5);doc.setTextColor(70);doc.text(noacc(crit()),W/2,39,{align:'center',maxWidth:W-28});
   var common={theme:'grid',margin:{left:14,right:14,top:24,bottom:16},styles:{fontSize:8,cellPadding:1.3,lineColor:[170,178,195],lineWidth:.12,overflow:'linebreak'},headStyles:{fillColor:[17,24,39],textColor:255,fontStyle:'bold'},repeatHeaders:true};
   var gb=gRows(v).map(function(r,i,a){return r.map(function(x,j){var o=noacc(x);return i===a.length-1?{content:o,styles:{fillColor:[17,17,17],textColor:255,fontStyle:'bold',halign:j>1?'right':'left'}}:{content:o,styles:{halign:j>1?'right':'left'}}})});
   doc.autoTable(Object.assign({startY:44,head:[GH.map(noacc)],body:gb},common));
   doc.addPage();doc.setFontSize(11);doc.setTextColor(17);doc.setFont('helvetica','bold');doc.text('DETAIL DES ENGINS',14,23);
   doc.autoTable(Object.assign({startY:27,head:[DH.map(noacc)],body:dRows(v).map(function(r){return r.map(noacc)}),columnStyles:{2:{fontStyle:'bold',textColor:[29,78,216],cellWidth:34}}},common));
   var n=doc.internal.getNumberOfPages();
   for(var i=1;i<=n;i++){doc.setPage(i);doc.setFontSize(8);doc.setTextColor(110);doc.setFont('helvetica','normal');doc.text('Parc SOMAGEC - Etat recapitulatif des engins',14,205);doc.text('Page '+i+' / '+n,W-14,205,{align:'right'});
    if(i>1){doc.setFontSize(9);doc.setTextColor(29,78,216);doc.setFont('helvetica','bold');doc.text('PARC SOMAGEC - ETAT RECAPITULATIF DES ENGINS',14,14);doc.setDrawColor(29,78,216);doc.setLineWidth(.5);doc.line(14,17,W-14,17)}}
   doc.save('Etat_recapitulatif_engins_'+s.iso+'.pdf')};
  $('rc_print').onclick=function(){var v=view();if(!v.length){$('rc_m').textContent='Rien à imprimer.';return}
   var s=stamp(),tr=function(a,h){return'<tr>'+a.map(function(x,j){return'<'+(h?'th':'td')+(j>1&&a.length===9?' class="n"':'')+'>'+e2(x)+'</'+(h?'th':'td')+'>'}).join('')+'</tr>'};
   var g=gRows(v),html='<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>État récapitulatif des engins</title><style>@page{size:A4 landscape;margin:14mm}body{font:10pt Arial,sans-serif;color:#111;margin:0}.hd{display:flex;justify-content:space-between;border-bottom:3px solid #1d4ed8;margin-bottom:8px}.hd b{font-size:18pt}h1{font-size:13pt;text-align:center;text-transform:uppercase;margin:8px 0}h2{font-size:11pt;margin:14px 0 4px}.meta{border:1px solid #999;padding:5px 9px;margin-bottom:8px;line-height:1.5}table{width:100%;border-collapse:collapse;font-size:9pt}th,td{border:1px solid #777;padding:3px 6px;text-align:left}th{background:#dbe5fb}thead{display:table-header-group}tr{break-inside:avoid}.n{text-align:right}tr.t td{background:#111;color:#fff;font-weight:700}@media screen{body{padding:12px;max-width:297mm;margin:auto}.pb{margin-bottom:10px;padding:8px 16px;background:#1d4ed8;color:#fff;border:0;font-weight:700;cursor:pointer}}@media print{.pb{display:none}}</style></head><body><button class="pb" onclick="window.print()">Imprimer ou enregistrer en PDF</button><div class="hd"><b>PARC SOMAGEC</b><span>FDILI YOUSSEF</span></div><h1>État récapitulatif des engins par famille et par type</h1><div class="meta">Édité le '+e2(s.fr)+'<br>'+e2(crit())+'<br><b>Nombre total d\'engins : '+v.length+'</b></div><table><thead>'+tr(GH,1)+'</thead><tbody>'+g.map(function(r,i){var x=tr(r);return i===g.length-1?x.replace('<tr>','<tr class="t">'):x}).join('')+'</tbody></table><h2>Détail des engins</h2><table><thead>'+tr(DH,1)+'</thead><tbody>'+dRows(v).map(function(r){return tr(r)}).join('')+'</tbody></table><script>addEventListener("load",function(){setTimeout(function(){print()},400)})<\/script></body></html>';
   var w=window.open('','_blank');if(w){w.document.open();w.document.write(html);w.document.close()}else{var b=new Blob([html],{type:'text/html'}),a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='Etat_recapitulatif_engins_'+s.iso+'.html';document.body.appendChild(a);a.click();a.remove()}};
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
