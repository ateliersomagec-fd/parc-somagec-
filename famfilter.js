(function(){
 'use strict';
 window.__famCodes=window.__famCodes||[];
 var built=false,sig='',lsig='',open=false;
 function e2(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
 function $(i){return document.getElementById(i)}
 function sel(){return{d:$('fm_d').value,f:$('fm_f').value,t:$('fm_t').value}}
 function tl(o){return o.brand?o.m:(o.f+(o.m?' · '+o.m:''))}
 function fc(a,b){return String(a).localeCompare(String(b),'fr',{numeric:true})}
 function avail(){var F=sel(),seen={},out=[];
  E.forEach(function(e){var o=e.o,c=String(e.u[0]||'');if(!c)return;
   if(F.d&&o.d!==F.d)return;if(F.f&&o.c!==F.f)return;if(F.t&&tl(o)!==F.t)return;
   if(!seen[c]){seen[c]=1;out.push({c:c,m:(o.c||'')+(e.v&&e.v.t?' · '+e.v.t:'')})}});
  out.sort(function(a,b){return fc(a.c,b.c)});return out}
 function build(){
  var b=$('fm_reset');if(!b||built)return;var bar=b.parentNode;
  var w=document.createElement('div');w.className='fcodes';w.id='fc_wrap';
  w.innerHTML='<button type="button" class="ghost" id="fc_btn" aria-expanded="false"></button>'+
   '<div class="fc-panel" id="fc_panel" hidden><input id="fc_q" type="search" placeholder="Rechercher un code ou une famille…" autocomplete="off">'+
   '<div class="fc-act"><button type="button" class="ghost" id="fc_all"></button><button type="button" class="ghost" id="fc_none">Tout décocher</button><button type="button" class="ghost" id="fc_close">Fermer</button></div>'+
   '<div class="fc-list" id="fc_list"></div><div class="fc-note" id="fc_note"></div></div><div class="fc-chips" id="fc_chips"></div>';
  bar.parentNode.insertBefore(w,bar.nextSibling);
  var st=document.createElement('style');st.textContent='.fcodes{position:relative;margin:0 0 10px;display:flex;flex-wrap:wrap;gap:8px;align-items:flex-start}.fc-panel{position:absolute;z-index:30;top:100%;left:0;margin-top:6px;width:min(460px,94vw);background:#fff;color:#111;border:1px solid #9aa7c4;border-radius:12px;box-shadow:0 12px 30px rgba(0,0,0,.25);padding:10px}.fc-panel[hidden]{display:none}#fc_q{width:100%;box-sizing:border-box;padding:9px 10px;border:1px solid #9aa7c4;border-radius:9px;font:inherit;margin-bottom:8px}.fc-act{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:6px}.fc-list{max-height:280px;overflow:auto;border:1px solid #d5dbea;border-radius:8px}.fc-list label{display:flex;gap:8px;align-items:center;padding:5px 8px;border-bottom:1px solid #eef1f8;cursor:pointer;font-size:.9rem}.fc-list label:hover{background:#eef2fb}.fc-list small{color:#667;margin-left:auto;text-align:right}.fc-note{font-size:.82rem;color:#556;margin-top:6px}.fc-chips{display:flex;flex-wrap:wrap;gap:6px;flex:1 1 100%}.fc-chips span{background:#dbe5fb;color:#1d2a52;border-radius:999px;padding:3px 6px 3px 10px;font-size:.85rem;font-weight:700;display:inline-flex;gap:4px;align-items:center}.fc-chips button{border:0;background:#1d4ed8;color:#fff;border-radius:50%;width:18px;height:18px;line-height:16px;cursor:pointer;padding:0;font-size:.75rem}';
  document.head.appendChild(st);built=true;
  $('fc_btn').onclick=function(){lsig='';open=!open;$('fc_panel').hidden=!open;$('fc_btn').setAttribute('aria-expanded',open?'true':'false');if(open){sig='';render();$('fc_q').focus()}};
  $('fc_close').onclick=function(){open=false;$('fc_panel').hidden=true;$('fc_btn').setAttribute('aria-expanded','false')};
  $('fc_q').addEventListener('input',function(){sig='';lsig='';render()});
  $('fc_all').onclick=function(){var q=$('fc_q').value.trim().toLowerCase(),a=avail().filter(function(x){return!q||(x.c+' '+x.m).toLowerCase().indexOf(q)>=0});
   var s={};window.__famCodes.forEach(function(c){s[c]=1});a.forEach(function(x){s[x.c]=1});setCodes(Object.keys(s))};
  $('fc_none').onclick=function(){setCodes([])};
  $('fc_list').addEventListener('change',function(ev){var t=ev.target;if(!t||t.type!=='checkbox')return;var c=t.value,s=window.__famCodes.filter(function(x){return x!==c});if(t.checked)s.push(c);setCodes(s)});
  $('fc_chips').addEventListener('click',function(ev){var c=ev.target.getAttribute&&ev.target.getAttribute('data-rm');if(c==null)return;setCodes(window.__famCodes.filter(function(x){return x!==c}))});
  b.addEventListener('click',function(){window.__famCodes=[];sig=''},true);
  $('fm_pdf').onclick=pdf;
 }
 function setCodes(a){window.__famCodes=a;sig='';if(typeof window.famDraw==='function')window.famDraw();else render()}
 function render(){
  if(!built)return;var A=avail(),ok={};A.forEach(function(x){ok[x.c]=1});
  var pr=window.__famCodes.filter(function(c){return ok[c]});if(pr.length!==window.__famCodes.length)window.__famCodes=pr;
  var q=$('fc_q').value.trim().toLowerCase(),S=window.__famCodes,n=S.length;
  var s2=A.length+'|'+(A[0]?A[0].c:'')+'|'+q+'|'+S.join(',')+'|'+open;if(s2===sig)return;sig=s2;var l2=A.length+'|'+(A[0]?A[0].c:'')+'|'+(A[A.length-1]?A[A.length-1].c:'')+'|'+q+'|'+open;
  $('fc_btn').textContent='Codes des engins : '+(n?n+' sélectionné'+(n>1?'s':''):'tous')+' ▾';
  $('fc_chips').innerHTML=S.slice().sort(fc).map(function(c){return'<span>'+e2(c)+'<button type="button" data-rm="'+e2(c)+'" aria-label="Retirer '+e2(c)+'">✕</button></span>'}).join('');
  if(!open)return;
  var M=A.filter(function(x){return!q||(x.c+' '+x.m).toLowerCase().indexOf(q)>=0}),set={};S.forEach(function(c){set[c]=1});
  if(l2===lsig){var cbs=$('fc_list').querySelectorAll('input');for(var z=0;z<cbs.length;z++)cbs[z].checked=!!set[cbs[z].value];$('fc_all').textContent='Tout cocher ('+M.length+')';return}
  lsig=l2;var lst=$('fc_list'),top=lst.scrollTop;
  lst.innerHTML=M.slice(0,300).map(function(x){return'<label><input type="checkbox" value="'+e2(x.c)+'"'+(set[x.c]?' checked':'')+'><b>'+e2(x.c)+'</b><small>'+e2(x.m)+'</small></label>'}).join('')||'<div class="fc-note" style="padding:8px">Aucun code.</div>';
  lst.scrollTop=top;$('fc_all').textContent='Tout cocher ('+M.length+')';
  $('fc_note').textContent=A.length+' code'+(A.length>1?'s':'')+' disponible'+(A.length>1?'s':'')+' pour la famille/le type choisi'+(M.length>300?' · 300 premiers affichés, affinez la recherche':'')+'. Cochez un ou plusieurs codes : seuls ces engins sont affichés et exportés.'}
 window.__famUI=function(){build();render()};
 function capN(c){var m=/(\d+(?:[.,]\d+)?)\s*([A-Za-z]*)/.exec(String(c||''));if(!m)return Infinity;var n=parseFloat(m[1].replace(',','.')),u=m[2].toUpperCase();if(u==='T'||u==='TONNES')n*=1000;return n}
 function lat(s){return String(s==null?'':s).replace(/[·–—]/g,'-').replace(/[^\x00-\xFF]/g,'')}
 function money(n){return n==null||n===''?'-':String(Math.round(Number(n))).replace(/\B(?=(\d{3})+(?!\d))/g,' ')+' DH'}
 function pdf(){
  var msg=$('fm_msg'),say=function(t){if(msg)msg.textContent=t};
  var J=window.jspdf&&window.jspdf.jsPDF;if(!J){say("L'export PDF n'est pas disponible (bibliothèque non chargée). Utilisez IMPRIMER.");return}
  var F=sel(),codes=window.__famCodes.slice(),cs={};codes.forEach(function(c){cs[c]=1});
  var rows=E.filter(function(e){var o=e.o;return(!F.d||o.d===F.d)&&(!F.f||o.c===F.f)&&(!F.t||tl(o)===F.t)&&(!codes.length||cs[String(e.u[0]||'')])&&(!window.__SELP||!window.__SELP.fam||window.__SELP.fam(e))});
  if(!rows.length){say('Rien à exporter pour cette sélection.');return}
  rows.sort(function(a,b){return fc(a.o.d||'',b.o.d||'')||fc(a.o.c||'',b.o.c||'')||fc(tl(a.o),tl(b.o))||(capN(a.u[6])===capN(b.u[6])?0:capN(a.u[6])-capN(b.u[6]))||fc(a.u[0]||'',b.u[0]||'')});
  var d=new Date(),p=function(n){return String(n).padStart(2,'0')},fr=p(d.getDate())+'/'+p(d.getMonth()+1)+'/'+d.getFullYear()+' a '+p(d.getHours())+':'+p(d.getMinutes()),iso=d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate());
  var doc=new J({orientation:'landscape',unit:'mm',format:'a4'}),W=297;
  doc.setFont('helvetica','bold');doc.setFontSize(20);doc.setTextColor(29,78,216);doc.text('PARC SOMAGEC',14,16);
  doc.setFontSize(9);doc.setTextColor(90);doc.setFont('helvetica','normal');doc.text('FDILI YOUSSEF',W-14,16,{align:'right'});
  doc.setDrawColor(29,78,216);doc.setLineWidth(.8);doc.line(14,19,W-14,19);
  doc.setFontSize(13);doc.setTextColor(17);doc.setFont('helvetica','bold');doc.text('ENGINS PAR FAMILLE - LISTE DETAILLEE',W/2,28,{align:'center'});
  var crit=[F.d?'Domaine : '+F.d:'Tous les domaines',F.f?'Famille : '+F.f:'Toutes les familles',F.t?'Type : '+F.t:'',codes.length?'Codes ('+codes.length+') : '+codes.slice().sort(fc).join(', '):'Tous les codes'].filter(Boolean).join('  |  ');
  doc.setFontSize(9);doc.setFont('helvetica','normal');doc.text(lat('Edite le '+fr+'  -  Nombre d\'engins : '+rows.length),W/2,34,{align:'center'});
  doc.setFontSize(8.5);doc.setTextColor(70);doc.text(lat(crit),W/2,39,{align:'center',maxWidth:W-28});
  var body=[],kinds=[],lf=null;
  rows.forEach(function(e){var k=(e.o.d||'')+'|'+(e.o.c||'');
   if(k!==lf){lf=k;var n=rows.filter(function(x){return x.o.d===e.o.d&&x.o.c===e.o.c}).length;body.push([{content:lat((e.o.d||'').toUpperCase()+'  /  '+(e.o.c||'')+'   ('+n+' engin'+(n>1?'s':'')+')'),colSpan:8}]);kinds.push('g')}
   var u=e.u;body.push([lat(e.o.c||''),lat(tl(e.o)||''),lat(u[0]||'-'),lat(e.v&&e.v.t||'-'),lat(u[6]||'-'),lat(u[1]||'-'),lat(u[2]||'-'),money(u[3])]);kinds.push('r')});
  body.push([{content:'TOTAL : '+rows.length+' engin'+(rows.length>1?'s':''),colSpan:8}]);kinds.push('t');
  doc.autoTable({startY:43,head:[['Famille','Type','Code','Modele','Capacite','N° de serie',"Date d'achat","Valeur d'achat"]],body:body,theme:'grid',repeatHeaders:true,margin:{left:14,right:14,top:24,bottom:16},
   styles:{fontSize:8,cellPadding:1.3,lineColor:[170,178,195],lineWidth:.12,overflow:'linebreak'},headStyles:{fillColor:[17,24,39],textColor:255,fontStyle:'bold'},
   columnStyles:{0:{cellWidth:50},1:{cellWidth:38},2:{cellWidth:24,fontStyle:'bold',textColor:[29,78,216]},3:{cellWidth:34},4:{cellWidth:20},5:{cellWidth:42},6:{cellWidth:22},7:{cellWidth:'auto',halign:'right'}},
   didParseCell:function(h){if(h.section!=='body')return;var k=kinds[h.row.index];
    if(k==='g'){h.cell.styles.fillColor=[219,229,251];h.cell.styles.textColor=[20,20,20];h.cell.styles.fontStyle='bold'}
    else if(k==='t'){h.cell.styles.fillColor=[17,17,17];h.cell.styles.textColor=255;h.cell.styles.fontStyle='bold'}}});
  var n=doc.internal.getNumberOfPages();
  for(var i=1;i<=n;i++){doc.setPage(i);doc.setFontSize(8);doc.setTextColor(110);doc.setFont('helvetica','normal');doc.text('Parc SOMAGEC - Engins par famille',14,205);doc.text('Page '+i+' / '+n,W-14,205,{align:'right'});
   if(i>1){doc.setFontSize(9);doc.setTextColor(29,78,216);doc.setFont('helvetica','bold');doc.text('PARC SOMAGEC - ENGINS PAR FAMILLE',14,14);doc.setDrawColor(29,78,216);doc.setLineWidth(.5);doc.line(14,17,W-14,17)}}
  var slug=function(x){return String(x||'').normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^A-Za-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,40)};
  doc.save('Engins_par_famille_'+(slug(F.f)||'toutes')+(codes.length?'_'+codes.length+'-codes':'')+'_'+iso+'.pdf');say('PDF genere : '+rows.length+' engin(s).')}
 var t=setInterval(function(){if(typeof E!=='undefined'&&E&&E.length&&$('fm_reset')){clearInterval(t);build();render()}},400);
})();
