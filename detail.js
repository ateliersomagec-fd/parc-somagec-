(function(){
 function init(){
  var vb=document.getElementById('vb');if(!vb||document.getElementById('vdtools'))return;
  var bar=document.createElement('div');bar.id='vdtools';bar.className='vdtools';
  bar.innerHTML='<label>Catégorie <select id="vd_sel"><option value="">Toutes les catégories</option></select></label><button type="button" id="vd_print" class="vdbtn">Imprimer le détail</button><span id="vd_msg" class="vdmsg"></span>';
  vb.parentNode.appendChild(bar);
  var st=document.createElement('style');st.textContent='.vdtools{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:14px}.vdtools label{font-weight:600;font-size:.9rem;display:flex;gap:8px;align-items:center}.vdtools select{padding:8px 10px;border-radius:8px;border:1px solid #b8c2d8;font:inherit;max-width:60vw}.vdbtn{padding:9px 16px;border-radius:9px;border:0;background:#1d4ed8;color:#fff;font:inherit;font-weight:700;cursor:pointer}.vdbtn:hover{filter:brightness(1.1)}.vdmsg{font-size:.85rem;color:#b42318}';
  document.head.appendChild(st);
  var sel=document.getElementById('vd_sel'),msg=document.getElementById('vd_msg');
  function fill(){var cur=sel.value,cs={};E.forEach(function(e){var c=e.o.c;cs[c]=(cs[c]||0)+(e.u[3]||0)});
   var l=Object.keys(cs).sort(function(a,b){return cs[b]-cs[a]});
   sel.innerHTML='<option value="">Toutes les catégories</option>'+l.map(function(c){return '<option value="'+esc(c)+'">'+esc(c)+'</option>'}).join('');
   if(l.indexOf(cur)>=0)sel.value=cur}
  sel.addEventListener('mousedown',fill);sel.addEventListener('focus',fill);
  var f=function(n){return Math.round(n).toLocaleString('fr-FR').replace(/[  ]/g,' ')};
  var e2=function(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
  document.getElementById('vd_print').onclick=function(){
   msg.textContent='';
   var only=sel.value,cats={};
   E.forEach(function(e){var c=e.o.c;if(only&&c!==only)return;if(window.__SELP&&window.__SELP.vb&&!window.__SELP.vb(e))return;(cats[c]=cats[c]||{dom:e.o.d,rows:[],tot:0,val:0});var g=cats[c];var v=e.u[3]||0;g.rows.push({code:e.u[0]||'',m:e.o.m,t:e.v.t,s:e.u[1]||'',d:e.u[2]||'',cap:e.u[6]||'',v:e.u[3]});g.tot++;g.val+=v});
   var names=Object.keys(cats).sort(function(a,b){return cats[b].val-cats[a].val});
   if(!names.length){msg.textContent='Rien à imprimer.';return}
   var T=0,Q=0;names.forEach(function(c){T+=cats[c].val;Q+=cats[c].tot});
   var d=new Date(),p=function(n){return String(n).padStart(2,'0')},fr=p(d.getDate())+'/'+p(d.getMonth()+1)+'/'+d.getFullYear()+' à '+p(d.getHours())+':'+p(d.getMinutes());
   var rec=names.map(function(c){var g=cats[c];return '<tr><td>'+e2(c)+'</td><td>'+e2(g.dom)+'</td><td class="n">'+g.tot+'</td><td class="n">'+f(g.val)+'</td><td class="n">'+(T?(g.val/T*100).toFixed(1):'0.0')+' %</td></tr>'}).join('');
   var det=names.map(function(c){var g=cats[c];
    g.rows.sort(function(a,b){return String(a.code).localeCompare(String(b.code),'fr',{numeric:true})});
    return '<h2>'+e2(c)+' <small>'+e2(g.dom)+' · '+g.tot+' engin'+(g.tot>1?'s':'')+'</small></h2><table><thead><tr><th>Code</th><th>Marque</th><th>Modèle</th><th>Capacité</th><th>N° de série</th><th>Date d\'achat</th><th class="n">Valeur d\'achat (DH)</th></tr></thead><tbody>'+
     g.rows.map(function(r){return '<tr><td><b>'+e2(r.code)+'</b></td><td>'+e2(r.m)+'</td><td>'+e2(r.t)+'</td><td>'+e2(r.cap)+'</td><td>'+e2(r.s)+'</td><td>'+e2(r.d)+'</td><td class="n">'+(r.v?f(r.v):'—')+'</td></tr>'}).join('')+
     '<tr class="sf"><td colspan="6">Sous-total · '+e2(c)+'</td><td class="n">'+f(g.val)+'</td></tr></tbody></table>'}).join('');
   var html='<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Valeur d\'achat par catégorie - détail</title><style>@page{size:A4 landscape;margin:12mm 10mm 14mm;@bottom-center{content:"Parc SOMAGEC · Page " counter(page) " / " counter(pages);font:9pt Arial,sans-serif;color:#444}}*{box-sizing:border-box}body{font:10pt Arial,Helvetica,sans-serif;color:#111;margin:0}.hd{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:3px solid #1d4ed8;padding-bottom:6px;margin-bottom:8px}.hd b{font-size:18pt;letter-spacing:.04em}.hd span{font-size:9.5pt;color:#444}h1{font-size:13pt;text-align:center;margin:8px 0;text-transform:uppercase}h2{font-size:11.5pt;margin:16px 0 5px;background:#1d4ed8;color:#fff;padding:5px 8px;break-after:avoid}h2 small{font-weight:400;opacity:.9;font-size:9pt}table{width:100%;border-collapse:collapse;font-size:9pt}th,td{border:1px solid #888;padding:3px 6px}th{background:#dbe5fb;text-align:left}thead{display:table-header-group}tr{break-inside:avoid}td.n,th.n{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}tr.sf td{background:#eef2fb;font-weight:800}tr.tot td{background:#111;color:#fff;font-weight:800;font-size:11pt}.meta{font-size:10pt;margin-bottom:8px}.pg{break-before:page}.pb{display:none}@media screen{body{padding:12px 16px}.pb{display:block;margin:0 0 12px;padding:8px 16px;background:#1d4ed8;color:#fff;border:0;font-size:12pt;font-weight:700;cursor:pointer}}@media print{.pb{display:none}}</style></head><body><button class="pb" onclick="window.print()">Imprimer ou enregistrer en PDF</button><div class="hd"><b>PARC SOMAGEC</b><span>FDILI YOUSSEF</span></div><h1>Valeur d\'achat par catégorie — état détaillé</h1><div class="meta">Édité le '+e2(fr)+(only?' · Catégorie : '+e2(only):' · Toutes les catégories')+'</div><table><thead><tr><th>Catégorie</th><th>Domaine</th><th class="n">Engins</th><th class="n">Valeur d\'achat (DH)</th><th class="n">Part</th></tr></thead><tbody>'+rec+'<tr class="tot"><td colspan="2">TOTAL DU PARC</td><td class="n">'+Q+'</td><td class="n">'+f(T)+' DH</td><td class="n">100 %</td></tr></tbody></table><div class="pg"></div>'+det+'<table style="margin-top:14px"><tbody><tr class="tot"><td>TOTAL GÉNÉRAL · '+Q+' engins</td><td class="n">'+f(T)+' DH</td></tr></tbody></table><script>addEventListener("load",function(){setTimeout(function(){print()},500)})<\/script></body></html>';
   var w=window.open('','_blank');
   if(!w){msg.textContent='Fenêtre bloquée : autorisez les pop-ups pour ce site, puis recommencez.';return}
   w.document.open();w.document.write(html);w.document.close();
  };
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
