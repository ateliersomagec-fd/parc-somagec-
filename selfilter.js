(function(){
 'use strict';
 window.__SELP=window.__SELP||{};
 function $(i){return document.getElementById(i)}
 function e2(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
 function fc(a,b){return String(a).localeCompare(String(b),'fr',{numeric:true})}
 function tl(o){return o.brand?o.m:((o.f||'')+(o.m?' · '+o.m:''))}
 function nk(s){return String(s==null?'':s).toUpperCase().replace(/[^A-Z0-9]/g,'')}
 function key(e){var k=(typeof uKey==='function')?uKey(e.u):'';return k||('c:'+(e.u[0]||'')+'|'+(e.u[1]||''))}
 function pd(s){var m=/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(String(s||'').trim());if(!m)return null;var d=new Date(+m[3],+m[2]-1,+m[1]);return(isNaN(d)||d.getDate()!==+m[1]||d.getMonth()!==+m[2]-1)?null:+d}
 function iso2t(v){if(!v)return null;var m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(v);return m?+new Date(+m[1],+m[2]-1,+m[3]):null}
 function frd(v){var m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(v||'');return m?m[3]+'/'+m[2]+'/'+m[1]:''}
 function getE(){return typeof E!=='undefined'&&E?E:[]}
 function capN(c){var m=/(\d+(?:[.,]\d+)?)\s*([A-Za-z]*)/.exec(String(c||''));if(!m)return Infinity;var n=parseFloat(m[1].replace(',','.')),u=m[2].toUpperCase();if(u==='T'||u==='TONNES')n*=1000;return n}
 function lat(s){return String(s==null?'':s).replace(/[·–—]/g,'-').replace(/[^\x00-\xFF]/g,'')}
 var CSS='.sf{text-align:left;direction:ltr;margin:12px 0;border:1px solid #b8c6e6;border-left:5px solid #1d4ed8;border-radius:12px;background:#f7f9ff;color:#111}.sf>summary{justify-content:flex-start;text-align:left;cursor:pointer;padding:11px 14px;font-weight:800;font-size:1rem;list-style:none;display:flex;gap:10px;align-items:center;flex-wrap:wrap}.sf>summary::-webkit-details-marker{display:none}.sf>summary:before{content:"▸";color:#1d4ed8}.sf[open]>summary:before{content:"▾"}.sf-n{font-size:.8rem;font-weight:700;background:#1d4ed8;color:#fff;border-radius:999px;padding:2px 10px}.sf-body{padding:0 14px 14px}.sf-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:10px}.sf-g label{display:flex;flex-direction:column;gap:3px;font-size:.8rem;font-weight:700;color:#334}.sf-g input,.sf-g select{padding:8px 9px;border:1px solid #9aa7c4;border-radius:8px;font:inherit;font-weight:400;max-width:100%;background:#fff;color:#111}.sf-tb{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:12px 0 8px}.sf-b{padding:9px 14px;border:0;border-radius:9px;background:#1d4ed8;color:#fff;font:inherit;font-weight:700;cursor:pointer}.sf-b.g{background:#e6ebf7;color:#1d2a52}.sf-m{font-size:.88rem}.sf-tot{font-weight:800;margin:4px 0 6px}.sf-wrap{max-height:320px;overflow:auto;border:1px solid #d5dbea;border-radius:8px;background:#fff}.sf-t{width:100%;border-collapse:collapse;font-size:.85rem}.sf-t th,.sf-t td{border-bottom:1px solid #e3e8f4;padding:5px 8px;text-align:left;white-space:nowrap}.sf-t th{position:sticky;top:0;background:#dbe5fb}.sf-t tr:hover td{background:#f0f4ff}.sf-t td:first-child,.sf-t th:first-child{width:28px}';
 function mount(name,title,place,base,onChange,defaultOpen){
  var host=document.createElement('details');host.className='sf';host.id='sf_'+name;if(defaultOpen)host.open=true;
  var P=function(i){return 'sf_'+name+'_'+i};
  host.innerHTML='<summary>Filtres et sélection des engins <span class="sf-n" id="'+P('n')+'"></span></summary><div class="sf-body">'+
   '<div class="sf-g">'+
   '<label>Code de l\'engin<input id="'+P('code')+'" type="search" placeholder="ex. CBD" autocomplete="off"></label>'+
   '<label>Matricule<input id="'+P('mat')+'" type="search" placeholder="N° d\'immatriculation" autocomplete="off"></label>'+
   '<label>Numéro de série<input id="'+P('ser')+'" type="search" placeholder="N° de série constructeur" autocomplete="off"></label>'+
   '<label>Date d\'achat précise<input id="'+P('dx')+'" type="date"></label>'+
   '<label>Période : du<input id="'+P('d1')+'" type="date"></label>'+
   '<label>Période : au<input id="'+P('d2')+'" type="date"></label>'+
   '<label>Domaine<select id="'+P('dom')+'"></select></label>'+
   '<label>Famille<select id="'+P('fam')+'"></select></label>'+
   '<label>Type<select id="'+P('typ')+'"></select></label></div>'+
   '<div class="sf-tb"><button type="button" class="sf-b" id="'+P('pdf')+'">Exporter en PDF</button><button type="button" class="sf-b g" id="'+P('rst')+'">Réinitialiser</button><button type="button" class="sf-b g" id="'+P('all')+'"></button><button type="button" class="sf-b g" id="'+P('none')+'">Tout décocher</button><span class="sf-m" id="'+P('m')+'"></span></div>'+
   '<div class="sf-tot" id="'+P('tot')+'"></div><div class="sf-wrap"><table class="sf-t"><thead><tr><th></th><th>Code</th><th>Famille</th><th>Type</th><th>Matricule</th><th>N° de série</th><th>Date d\'achat</th></tr></thead><tbody id="'+P('b')+'"></tbody></table></div>'+
   '<p class="sf-m" style="margin:6px 0 0">Les critères se combinent. Cochez un ou plusieurs engins pour ne garder qu\'eux ; sans case cochée, tous les engins correspondant aux critères sont retenus. Le résultat s\'applique à l\'état de cette rubrique (affichage, Excel, impression) et au bouton « Exporter en PDF » de cette section.</p></div>';
  place(host);
  var I=function(i){return $(P(i))},S={};
  var sel={},nsel=0,shown=150,lsig='';
  function crit(){return{code:I('code').value.trim().toLowerCase(),mat:nk(I('mat').value),ser:nk(I('ser').value),dx:iso2t(I('dx').value),d1:iso2t(I('d1').value),d2:iso2t(I('d2').value),dom:I('dom').value,fam:I('fam').value,typ:I('typ').value}}
  function match(e,c){var o=e.o,u=e.u;
   if(c.code&&String(u[0]||'').toLowerCase().indexOf(c.code)<0)return false;
   if(c.mat&&nk(u[4]).indexOf(c.mat)<0)return false;
   if(c.ser&&nk(u[1]).indexOf(c.ser)<0)return false;
   if(c.dom&&o.d!==c.dom)return false;if(c.fam&&o.c!==c.fam)return false;if(c.typ&&tl(o)!==c.typ)return false;
   if(c.dx!=null||c.d1!=null||c.d2!=null){var t=pd(u[2]);if(t==null)return false;if(c.dx!=null){if(t!==c.dx)return false}else{if(c.d1!=null&&t<c.d1)return false;if(c.d2!=null&&t>c.d2)return false}}
   return true}
  function active(){var c=crit(),n=0;['code','mat','ser','dom','fam','typ'].forEach(function(k){if(c[k])n++});if(c.dx!=null)n++;else{if(c.d1!=null)n++;if(c.d2!=null)n++}return n}
  function pred(e){var c=crit();if(!match(e,c))return false;if(nsel&&!sel[key(e)])return false;return true}
  window.__SELP[name]=function(e){return pred(e)};
  function fillSel(){var c=crit(),A=getE();
   var ds=[],fs=[],ts=[];A.forEach(function(e){var o=e.o;if(ds.indexOf(o.d)<0)ds.push(o.d);if(!c.dom||o.d===c.dom){if(fs.indexOf(o.c)<0)fs.push(o.c);if(!c.fam||o.c===c.fam){var t=tl(o);if(ts.indexOf(t)<0)ts.push(t)}}});
   fs.sort(fc);ts.sort(fc);
   var set=function(id,lab,arr,cur){var el=I(id);el.innerHTML='<option value="">'+lab+'</option>'+arr.map(function(x){return'<option>'+e2(x)+'</option>'}).join('');el.value=arr.indexOf(cur)>=0?cur:''};
   set('dom','Tous les domaines',(typeof doms!=='undefined'?doms.filter(function(d){return ds.indexOf(d)>=0}):ds),c.dom);set('fam','Toutes les familles',fs,c.fam);set('typ','Tous les types',ts,c.typ)}
  function matches(){var c=crit(),b=base?base:null;return getE().filter(function(e){return(!b||b(e))&&match(e,c)}).sort(function(a,b2){return fc(a.o.d||'',b2.o.d||'')||fc(a.o.c||'',b2.o.c||'')||fc(tl(a.o),tl(b2.o))||(capN(a.u[6])===capN(b2.u[6])?0:capN(a.u[6])-capN(b2.u[6]))||fc(a.u[0]||'',b2.u[0]||'')})}
  function draw(keepList){
   var M=matches(),c=crit(),act=active(),tot=getE().length;
   var vis=M.filter(function(e){return!nsel||sel[key(e)]}).length;
   I('n').textContent=(act||nsel)?((act?act+' critère'+(act>1?'s':''):'')+(act&&nsel?' · ':'')+(nsel?nsel+' coché'+(nsel>1?'s':''):'')):'';I('n').style.display=(act||nsel)?'':'none';
   I('tot').textContent='Engins retenus : '+vis+(vis!==tot?' / '+tot:'')+(nsel?' (sélection de '+nsel+' engin'+(nsel>1?'s':'')+')':'');
   I('all').textContent='Tout cocher ('+M.length+')';
   var sg=M.length+'|'+(M[0]?key(M[0]):'')+'|'+(M[M.length-1]?key(M[M.length-1]):'')+'|'+shown;
   if(!keepList||sg!==lsig){lsig=sg;I('b').innerHTML=M.slice(0,shown).map(function(e){var u=e.u,k=key(e);return'<tr><td><input type="checkbox" data-k="'+e2(k)+'"'+(sel[k]?' checked':'')+'></td><td><b>'+e2(u[0]||'-')+'</b></td><td>'+e2(e.o.c||'')+'</td><td>'+e2(tl(e.o))+'</td><td>'+e2(u[4]||'-')+'</td><td>'+e2(u[1]||'-')+'</td><td>'+e2(u[2]||'-')+'</td></tr>'}).join('')||'<tr><td colspan="7">Aucun engin ne correspond aux critères.</td></tr>';
    if(M.length>shown)I('b').insertAdjacentHTML('beforeend','<tr><td colspan="7"><button type="button" class="sf-b g" data-more="1">Afficher plus (reste '+(M.length-shown)+')</button></td></tr>')}
   else{var cb=I('b').querySelectorAll('input[type=checkbox]');for(var i=0;i<cb.length;i++)cb[i].checked=!!sel[cb[i].getAttribute('data-k')]}
   if(onChange)onChange()}
  function changed(resetList){shown=150;fillSel();draw(false)}
  ['code','mat','ser'].forEach(function(i){I(i).addEventListener('input',function(){changed()})});
  ['dx','d1','d2'].forEach(function(i){I(i).addEventListener('change',function(){if(i==='dx'&&I('dx').value){I('d1').value='';I('d2').value=''}if((i==='d1'||i==='d2')&&I(i).value)I('dx').value='';changed()})});
  I('dom').addEventListener('change',function(){I('fam').value='';I('typ').value='';changed()});
  I('fam').addEventListener('change',function(){I('typ').value='';changed()});
  I('typ').addEventListener('change',function(){changed()});
  I('b').addEventListener('change',function(ev){var t=ev.target;if(!t||t.type!=='checkbox')return;var k=t.getAttribute('data-k');if(t.checked){if(!sel[k]){sel[k]=1;nsel++}}else if(sel[k]){delete sel[k];nsel--}draw(true)});
  I('b').addEventListener('click',function(ev){if(ev.target.getAttribute&&ev.target.getAttribute('data-more')){shown+=300;draw(false)}});
  I('all').onclick=function(){matches().forEach(function(e){var k=key(e);if(!sel[k]){sel[k]=1;nsel++}});draw(true)};
  I('none').onclick=function(){sel={};nsel=0;draw(true)};
  I('rst').onclick=function(){['code','mat','ser','dx','d1','d2'].forEach(function(i){I(i).value=''});I('dom').value='';I('fam').value='';I('typ').value='';sel={};nsel=0;I('m').textContent='';changed()};
  I('pdf').onclick=function(){I('m').textContent='';
   var J=window.jspdf&&window.jspdf.jsPDF;if(!J){I('m').textContent="Export PDF indisponible (bibliothèque non chargée).";return}
   var M=matches().filter(function(e){return!nsel||sel[key(e)]});if(!M.length){I('m').textContent='Rien à exporter : aucun engin ne correspond.';return}
   var c=crit(),d=new Date(),p=function(n){return String(n).padStart(2,'0')},fr=p(d.getDate())+'/'+p(d.getMonth()+1)+'/'+d.getFullYear()+' a '+p(d.getHours())+':'+p(d.getMinutes()),iso=d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate());
   var cl=[];if(c.dom)cl.push('Domaine : '+c.dom);if(c.fam)cl.push('Famille : '+c.fam);if(c.typ)cl.push('Type : '+c.typ);if(I('code').value.trim())cl.push('Code : '+I('code').value.trim());if(I('mat').value.trim())cl.push('Matricule : '+I('mat').value.trim());if(I('ser').value.trim())cl.push('N° de serie : '+I('ser').value.trim());
   if(c.dx!=null)cl.push("Date d'achat : "+frd(I('dx').value));else if(c.d1!=null||c.d2!=null)cl.push("Achat du "+(frd(I('d1').value)||'...')+' au '+(frd(I('d2').value)||'...'));
   if(nsel)cl.push('Selection manuelle : '+nsel+' engin'+(nsel>1?'s':''));
   var doc=new J({orientation:'landscape',unit:'mm',format:'a4'}),W=297,T=lat(title).toUpperCase();
   doc.setFont('helvetica','bold');doc.setFontSize(20);doc.setTextColor(29,78,216);doc.text('PARC SOMAGEC',14,16);
   doc.setFontSize(9);doc.setTextColor(90);doc.setFont('helvetica','normal');doc.text('FDILI YOUSSEF',W-14,16,{align:'right'});
   doc.setDrawColor(29,78,216);doc.setLineWidth(.8);doc.line(14,19,W-14,19);
   doc.setFontSize(13);doc.setTextColor(17);doc.setFont('helvetica','bold');doc.text('ETAT - '+T,W/2,28,{align:'center'});
   doc.setFontSize(9);doc.setFont('helvetica','normal');doc.text("Edite le "+fr+"  -  Nombre d'engins : "+M.length,W/2,34,{align:'center'});
   doc.setFontSize(8.5);doc.setTextColor(70);doc.text(lat(cl.length?cl.join('  |  '):'Aucun filtre (tous les engins de la rubrique)'),W/2,39,{align:'center',maxWidth:W-28});
   var body=[],kinds=[],lg=null;
   M.forEach(function(e){var g=(e.o.d||'')+'|'+(e.o.c||'');if(g!==lg){lg=g;var n=M.filter(function(x){return x.o.d===e.o.d&&x.o.c===e.o.c}).length;body.push([{content:lat((e.o.d||'').toUpperCase()+'  /  '+(e.o.c||'')+'   ('+n+' engin'+(n>1?'s':'')+')'),colSpan:6}]);kinds.push('g')}
    var u=e.u;body.push([lat(e.o.c||''),lat(tl(e.o)||'-'),lat(u[0]||'-'),lat(u[4]||'-'),lat(u[1]||'-'),lat(u[2]||'-')]);kinds.push('r')});
   body.push([{content:'TOTAL : '+M.length+' engin'+(M.length>1?'s':''),colSpan:6}]);kinds.push('t');
   doc.autoTable({startY:43,head:[['Famille','Type','Code','Matricule','N° de serie',"Date d'achat"]],body:body,theme:'grid',repeatHeaders:true,margin:{left:14,right:14,top:24,bottom:16},
    styles:{fontSize:8.5,cellPadding:1.4,lineColor:[170,178,195],lineWidth:.12,overflow:'linebreak'},headStyles:{fillColor:[17,24,39],textColor:255,fontStyle:'bold'},
    columnStyles:{0:{cellWidth:56},1:{cellWidth:50},2:{cellWidth:30,fontStyle:'bold',textColor:[29,78,216]},3:{cellWidth:36},4:{cellWidth:56},5:{cellWidth:'auto'}},
    didParseCell:function(h){if(h.section!=='body')return;var k=kinds[h.row.index];if(k==='g'){h.cell.styles.fillColor=[219,229,251];h.cell.styles.textColor=[20,20,20];h.cell.styles.fontStyle='bold'}else if(k==='t'){h.cell.styles.fillColor=[17,17,17];h.cell.styles.textColor=255;h.cell.styles.fontStyle='bold'}}});
   var n=doc.internal.getNumberOfPages();
   for(var i=1;i<=n;i++){doc.setPage(i);doc.setFontSize(8);doc.setTextColor(110);doc.setFont('helvetica','normal');doc.text('Parc SOMAGEC - '+lat(title),14,205);doc.text('Page '+i+' / '+n,W-14,205,{align:'right'});
    if(i>1){doc.setFontSize(9);doc.setTextColor(29,78,216);doc.setFont('helvetica','bold');doc.text('PARC SOMAGEC - ETAT '+T,14,14);doc.setDrawColor(29,78,216);doc.setLineWidth(.5);doc.line(14,17,W-14,17)}}
   doc.save('Etat_'+name+'_engins_'+iso+'_'+M.length+'.pdf');I('m').textContent='PDF genere : '+M.length+' engin(s).'};
  S.refresh=function(){fillSel();draw(true)};
  fillSel();draw(false);return S}
 var done={};
 function tryMount(){
  if(typeof E==='undefined'||!E||!E.length)return;
  if(!document.getElementById('sf_css')){var st=document.createElement('style');st.id='sf_css';st.textContent=CSS;document.head.appendChild(st)}
  var el;
  if(!done.fam&&(el=$('fm_cards'))){done.fam=mount('fam','Engins par famille',function(h){el.parentNode.insertBefore(h,el)},function(e){var d=$('fm_d').value,f=$('fm_f').value,t=$('fm_t').value,cs=window.__famCodes||[];return(!d||e.o.d===d)&&(!f||e.o.c===f)&&(!t||tl(e.o)===t)&&(!cs.length||cs.indexOf(String(e.u[0]||''))>=0)},function(){if(typeof window.famDraw==='function'&&done.fam)window.famDraw()})}
  if(!done.exp&&(el=document.querySelector('.xbar'))){done.exp=mount('exp','Export du parc',function(h){el.parentNode.insertBefore(h,el.nextSibling)},function(e){var v=$('x_scope').value;return!v||v==='all'||(v.indexOf('d:')===0?e.o.d===v.slice(2):e.o.c===v.slice(2))},null)}
  if(!done.vb&&(el=$('vdtools'))){done.vb=mount('vb',"Valeur d'achat par categorie",function(h){el.parentNode.insertBefore(h,el.nextSibling)},function(e){var c=$('vd_sel')&&$('vd_sel').value;return!c||e.o.c===c},null)}
  if(!done.clf&&(el=$('clf_sum'))){done.clf=mount('clf','Classification du parc materiel',function(h){el.parentNode.insertBefore(h,el)},null,function(){var q=$('clf_q');if(q&&done.clf)q.dispatchEvent(new Event('input'))})}
  if(!done.rcp&&(el=$('rc_tot'))){done.rcp=mount('rcp','Etat recapitulatif des engins',function(h){el.parentNode.insertBefore(h,el)},null,function(){var q=$('rc_d');if(q&&done.rcp)q.dispatchEvent(new Event('input'))})}
  if(done.fam&&done.exp&&done.vb&&done.clf&&done.rcp)clearInterval(timer)}
 var timer=setInterval(tryMount,500);
})();
