/* Estructura de la app: pestañas, bienvenida, pantalla de momento, progreso, hojas y avisos.
   Se apoya en home.js (práctica y semana) y en extras.js (tono, racha y recordatorio). */
(function(){
'use strict';
var B=window.BIB, app=window.FibApp, H=window.FibHome;
var $=function(id){ return document.getElementById(id); };
if(!B||!app||!H) return;
var T=B.T, X=window.FibExtras, root=$('app');
var LEVELS=[1,2,3,5,8,13];
function esc(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;'); }
function ease(p){ return .5-.5*Math.cos(Math.PI*p); }
function get(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }
function set(k,v){ try{ localStorage.setItem(k,v); }catch(e){} }
var CHEV='<svg class="u-chev" width="8" height="14" viewBox="0 0 8 14" fill="none" aria-hidden="true"><path d="m1 1 6 6-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
var BACKI='<svg width="12" height="20" viewBox="0 0 12 20" fill="none" aria-hidden="true"><path d="M10 2 2 10l8 8" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

/* ---------- dibujo del ritmo de cada respiración ---------- */
var IE=function(i,e){ return [['in',i,0,1],['ex',e,1,0]]; };
function rhythm(id){
  var t=T[id];
  if(!t) return [['in',2,0,.35],['ex',2,.35,0],['in',3,0,.65],['ex',3,.65,0],['in',5,0,1],['ex',5,1,0]];
  if(t.ritmo) return t.ritmo;
  var quick=IE(1,1).concat(IE(1,1),IE(1,1));
  if(t.rapida) return quick;
  if(t.retencion) return quick.concat([['rest',3,0,0],['in',1,0,1],['hold',2,1,1],['ex',1,1,0]]);
  if(t.tabla) return [['rest',3,0,0],['in',1,0,1],['hold',3,1,1],['ex',1,1,0],['rest',2,0,0],['in',1,0,1],['hold',3,1,1],['ex',1,1,0]];
  return IE(4,5);
}
function glyph(r,cls,rep){
  var total=r.reduce(function(a,s){ return a+s[1]; },0), pts=[], n=80, k;
  for(k=0;k<=n;k++){
    var u=(total*(rep||1)*k/n)%total; if(k===n) u=total-.001;
    var acc=0, v=0;
    for(var i=0;i<r.length;i++){ var s=r[i]; if(u<acc+s[1]){ v=s[2]+(s[3]-s[2])*ease((u-acc)/s[1]); break; } acc+=s[1]; }
    pts.push((2+k/n*156).toFixed(1)+','+(18-v*16).toFixed(1));
  }
  return '<svg class="'+(cls||'')+'" viewBox="0 0 160 20" preserveAspectRatio="none" aria-hidden="true"><polyline points="'+pts.join(' ')+'" fill="none" stroke="#7ee0ff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>';
}
function name(id){ return id==='fibonacci'?'Fibonacci':T[id].n; }
function row(id,note){
  var tag=id==='fibonacci'?'':({puerta:' · Pide aviso',aviso:' · Con aviso',leer:' · Solo explicada'}[T[id].tipo]||'');
  var line=note||(id==='fibonacci'?'Cada respiración dura más que la anterior.':T[id].que);
  var inner=glyph(rhythm(id),'u-glyph')+'<span class="u-grow"><b>'+esc(name(id))+'</b><small>'+esc(line)+tag+'</small></span>'+CHEV;
  return id==='fibonacci'?'<button class="u-row" data-fib="1">'+inner+'</button>':'<a class="u-row" href="#r/'+id+'">'+inner+'</a>';
}

/* ---------- hojas y avisos ---------- */
root.insertAdjacentHTML('beforeend','<div id="dim"></div><div id="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title"><div class="s-head"><h2 class="title2" id="sheet-title"></h2><button class="u-icon" id="sheet-close" aria-label="Cerrar"><svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="m3 3 10 10M13 3 3 13" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button></div><div id="sheet-body"></div></div><div id="toast" role="status"></div>');
var before=null, onClose=null;
/* mientras haya un diálogo, lo de atrás no recibe foco ni toques */
function behind(off){ Array.prototype.forEach.call(root.querySelectorAll(':scope>.screen,:scope>#tabs'),function(el){ el.inert=off; }); }
function openSheet(title,html,closing){
  before=document.activeElement; onClose=closing||null; behind(true);
  $('sheet-title').textContent=title; $('sheet-body').innerHTML=html; $('sheet-body').scrollTop=0;
  $('sheet').classList.add('on'); $('dim').classList.add('on');
  setTimeout(function(){ $('sheet-close').focus({preventScroll:true}); },60);
}
function closeSheet(){
  if(!$('sheet').classList.contains('on')) return;
  $('sheet').classList.remove('on'); $('dim').classList.remove('on'); behind(false);
  if(onClose) onClose(); onClose=null;
  if(before&&before.focus) before.focus({preventScroll:true});
}
$('sheet-close').addEventListener('click',closeSheet);
$('dim').addEventListener('click',closeSheet);
document.addEventListener('keydown',function(e){ if(e.key==='Escape') closeSheet(); });
var toastT=0;
function toast(msg,ms){ $('toast').textContent=msg; $('toast').classList.add('on'); clearTimeout(toastT); toastT=setTimeout(function(){ $('toast').classList.remove('on'); },ms||4000); }
window.addEventListener('offline',function(){ toast('Sin conexión. Las respiraciones siguen funcionando.'); });

var installPrompt=null;
window.addEventListener('beforeinstallprompt',function(e){ e.preventDefault(); installPrompt=e; });
function standalone(){ return !!(navigator.standalone||(window.matchMedia&&matchMedia('(display-mode: standalone)').matches)); }
function installSheet(){
  openSheet('Agregar a inicio',
    (installPrompt?'<button class="btn btn-primary" id="do-install">Instalar</button>':'')+
    '<h3>En iPhone</h3><ol class="steps"><li>Ábrela en Safari.</li><li>Toca el botón de compartir.</li><li>Elige «Agregar a inicio».</li></ol>'+
    '<h3>En Android</h3><ol class="steps"><li>Ábrela en Chrome.</li><li>Toca el menú de tres puntos.</li><li>Elige «Instalar app».</li></ol>');
  var b=$('do-install');
  if(b) b.addEventListener('click',function(){ installPrompt.prompt(); installPrompt=null; closeSheet(); });
}

/* ---------- pantallas nuevas ---------- */
function screen(id,label,html){
  var s=document.createElement('section');
  s.className='screen'; s.id='screen-'+id; s.setAttribute('aria-label',label); s.innerHTML=html;
  root.appendChild(s); return s;
}
var momentEl=screen('moment','Momento','<div class="nav"><button class="u-back" id="moment-back">'+BACKI+'<span>Hoy</span></button></div><div id="moment-body"></div>');
var progressEl=screen('progress','Progreso','<h1 class="large-title">Progreso</h1><div id="progress-body"></div>'+
  '<div class="u-sec"><h2>Ajustes</h2></div><div class="u-group" id="progress-settings"></div>'+
  '<div class="u-group" style="margin-top:var(--s3)">'+(standalone()?'':'<button class="u-row" id="go-install"><span class="u-grow">Agregar a la pantalla de inicio</span>'+CHEV+'</button>')+'<button class="u-row" id="go-clear"><span class="u-grow u-danger">Borrar mi historial</span></button></div>'+
  '<p class="footnote" style="margin-top:var(--s3)">Todo vive en este teléfono. Si borras los datos del navegador, se pierde.</p>');
if(window.FibSound){
  $('progress-settings').insertAdjacentHTML('beforeend','<button class="u-row" id="go-sound" aria-haspopup="dialog"><span class="u-grow">Sonido y música<small data-sound-summary></small></span>'+CHEV+'</button>');
  $('go-sound').addEventListener('click',function(){ window.FibSound.open(); });
  window.FibSound.paint();
}else if(window.FibAudio){ var sonido=document.createElement('div'); sonido.className='s-audio'; $('progress-settings').appendChild(sonido); window.FibAudio.controls(sonido); }
if(X) X.block($('progress-settings'));

/* momento: una recomendada y las demás debajo */
var RESPALDO=['','Costumbre o tradición','Pocos estudios','Con ensayos'];
var moment=0;
function renderMoment(i){
  var m=B.MOMENTOS[i]; if(!m) return;
  moment=i;
  var soft=m.t.filter(function(r){ return r[0]!=='fibonacci'&&T[r[0]].tipo!=='puerta'; })[0];
  var main=soft?soft[0]:'coherente';
  var rest=m.t.filter(function(r){ return r[0]!==main; });
  var min=T[main].min?T[main].min[0]+' min':(T[main].veces?T[main].veces[0]+' veces':'');
  $('moment-body').innerHTML='<h1 class="large-title">'+esc(m.n)+'</h1><p class="subhead">'+esc(m.s)+'</p>'+
    '<div class="m-pick"><p class="footnote">'+(soft?'Empieza por esta · '+RESPALDO[soft[1]]:'Si prefieres algo suave')+'</p>'+
    '<h2 class="title2">'+esc(T[main].n)+'</h2><p class="footnote">'+esc(soft?soft[2]:'Las de este momento son rápidas. Esta es la opción suave.')+'</p>'+
    glyph(rhythm(main),'',2)+
    '<button class="btn btn-primary" data-start="'+main+'">Empezar'+(min?' · '+min:'')+'</button>'+
    '<button class="plain" data-open="'+main+'">Cómo se hace</button></div>'+
    (rest.length?'<div class="u-sec"><h2>'+(soft?'Otras opciones':'Rápidas, con aviso de seguridad')+'</h2></div><div class="u-group">'+rest.map(function(r){ return row(r[0],r[2]); }).join('')+'</div>':'')+
    '<p class="footnote" style="margin-top:var(--s3)">La etiqueta habla de ese uso. Ningún uso tiene evidencia sólida.</p>';
}
$('moment-back').addEventListener('click',function(){ go(''); });
momentEl.addEventListener('click',function(e){
  var s=e.target.closest('[data-start]'); if(s) return H.start(s.getAttribute('data-start'));
  var o=e.target.closest('[data-open]'); if(o) return go('#r/'+o.getAttribute('data-open'));
  var a=e.target.closest('a[href^="#"]'); if(a){ e.preventDefault(); return go(a.getAttribute('href')); }
  if(e.target.closest('[data-fib]')) startFib();
});
function startFib(){ $('btn-start').click(); }

/* progreso */
function fibSessions(){
  try{ var a=JSON.parse(get('fib.sessions')||'[]'); return Array.isArray(a)?a.filter(function(x){ return x&&x.nivel>=1&&x.nivel<=6&&!isNaN(new Date(x.fecha)); }):[]; }catch(e){ return []; }
}
function weekHtml(){
  var w=H.week();
  return '<div class="w-week" role="img" aria-label="Días con práctica esta semana: '+w.n+'">'+['L','M','M','J','V','S','D'].map(function(d,i){ return '<span class="'+(w.on[i]?'is-on':'')+(i===w.today?' is-today':'')+'"><i></i>'+d+'</span>'; }).join('')+'</div>';
}
function weekHead(){
  var n=H.week().n, s=X?X.streak():0;
  return '<div class="u-sec"><h2>Esta semana</h2><span class="footnote">'+n+(n===1?' día':' días')+(s>1?' · '+s+' semanas seguidas':'')+'</span></div>';
}
function renderProgress(){
  var fib=fibSessions(), rec=LEVELS.indexOf(parseInt(get('fib.record')||'0',10))+1;
  var all=fib.map(function(x){ return {id:'fibonacci',fecha:x.fecha,side:'Nivel '+x.nivel,how:x.guiado>x.nivel?'cómodo, guiado hasta '+x.guiado:(x.completa?'escalera completa':'')}; })
    .concat(H.practice().filter(function(x){ return x.fin; }).map(function(x){ return {id:x.id,fecha:x.fecha,side:'',how:''}; }))
    .sort(function(a,b){ return new Date(b.fecha)-new Date(a.fecha); });
  var html=weekHead()+'<div class="u-group u-pad">'+weekHtml()+'</div>';
  if(rec) html+='<div class="u-sec"><h2>Récord en Fibonacci</h2><span class="footnote">Nivel '+rec+'</span></div><div class="u-group u-pad"><div class="g-ladder">'+LEVELS.map(function(d,i){ return '<span class="'+(i<rec?'on':'')+'">'+d+'</span>'; }).join('')+'</div></div>';
  html+='<div class="u-sec"><h2>Sesiones</h2></div>';
  if(!all.length) html+='<div class="u-group u-empty"><p>Aquí quedan tus sesiones. La primera dura lo que quieras.</p><button class="btn btn-primary" data-fib="1">Empezar Fibonacci · 65&nbsp;s</button></div>';
  else html+='<div class="u-group">'+all.slice(0,20).map(function(s){
    var d=new Date(s.fecha), when=d.toLocaleDateString('es-CO',{weekday:'short',day:'numeric',month:'short'})+' · '+d.toLocaleTimeString('es-CO',{hour:'numeric',minute:'2-digit'});
    var inner='<span class="u-grow"><b>'+esc(name(s.id))+'</b><small>'+esc(when)+(s.how?' · '+esc(s.how):'')+'</small></span><span class="u-side">'+esc(s.side)+'</span>'+CHEV;
    return s.id==='fibonacci'?'<button class="u-row" data-fibcard="1">'+inner+'</button>':'<a class="u-row" href="#r/'+s.id+'">'+inner+'</a>';
  }).join('')+'</div>';
  $('progress-body').innerHTML=html;
  $('go-clear').style.display=(all.length||rec||H.practice().length)?'':'none';
  if(X) X.refresh();
}
progressEl.addEventListener('click',function(e){
  var a=e.target.closest('a[href^="#"]'); if(a){ e.preventDefault(); return go(a.getAttribute('href')); }
  if(e.target.closest('[data-fib]')) return startFib();
  if(e.target.closest('[data-fibcard]')){ go(''); var hoy=$('screen-intro'), card=hoy.querySelector('.practice'); if(card) hoy.scrollTop=card.offsetTop-Math.max(0,(hoy.clientHeight-card.offsetHeight)/2); return; } /* sin scrollIntoView: corre toda la app */
  if(e.target.closest('#go-install')) return installSheet();
  if(e.target.closest('#go-clear')){
    openSheet('¿Borrar tu historial?','<p class="subhead">Se borran tus sesiones, tu récord y tu mapa de este teléfono. No se puede deshacer.</p><button class="btn btn-secondary u-danger" id="do-clear">Borrar historial</button><button class="btn btn-primary" id="no-clear">Cancelar</button>');
    $('no-clear').addEventListener('click',closeSheet);
    $('do-clear').addEventListener('click',function(){
      ['fib.sessions','fib.record','fib.practica'].forEach(function(k){ try{ localStorage.removeItem(k); }catch(e){} });
      if(X) X.forget();
      closeSheet(); renderProgress(); toast('Historial borrado.');
    });
  }
});

/* ---------- biblioteca: buscar y filtrar ---------- */
var FILTROS=['Todas','Suaves','Con aviso','Rápidas y apnea','Solo explicadas'], filtro=0;
function plain(s){ return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''); }
$('lib-body').innerHTML='<div class="l-search"><svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true"><circle cx="8" cy="8" r="5.5" stroke="currentColor" stroke-width="1.8"/><path d="m12.5 12.5 4 4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg><input type="search" id="l-q" placeholder="Buscar" aria-label="Buscar una respiración" autocomplete="off"></div>'+
  '<div class="l-chips" role="group" aria-label="Filtrar">'+FILTROS.map(function(f,i){ return '<button class="u-chip" aria-pressed="'+(!i)+'" data-f="'+i+'">'+f+'</button>'; }).join('')+'</div>'+
  '<div id="l-list" aria-live="polite"></div>'+
  '<h2 class="title2">Donde tradición y estudios no coinciden</h2>'+
  '<p class="subhead">El yoga dice que la fosa derecha activa y la izquierda calma: no está bien establecido. El 4-7-8 es muy popular para dormir y casi no se ha estudiado para eso. Las tradiciones usan la respiración sobre todo para aquietar u observar la mente, no para quitar un síntoma.</p>'+
  '<p class="footnote" style="margin-top:var(--s5)">Es una guía visual de respiración, no un tratamiento ni consejo médico.</p>';
function renderList(){
  var q=plain($('l-q').value.trim()), html='';
  B.TODAS.forEach(function(g,i){
    if(filtro&&filtro!==i+1) return;
    var ids=(i===0?['fibonacci']:[]).concat(g.t).filter(function(id){ return !q||plain(name(id)+' '+(id==='fibonacci'?'escalera':T[id].que)).indexOf(q)>=0; });
    if(ids.length) html+='<div class="u-sec"><h2>'+esc(g.n)+'</h2><span class="footnote">'+ids.length+'</span></div><p class="footnote" style="margin:calc(-1 * var(--s2)) 0 var(--s3)">'+esc(g.s)+'</p><div class="u-group">'+ids.map(function(id){ return row(id); }).join('')+'</div>';
  });
  $('l-list').innerHTML=html||'<div class="u-group u-empty" style="margin-top:var(--s4)"><b>Sin resultados</b><p>Prueba con otra palabra o quita el filtro.</p><button class="btn btn-secondary" id="l-reset">Ver todas</button></div>';
}
function setFilter(i){
  filtro=i;
  Array.prototype.forEach.call($('screen-lib').querySelectorAll('.u-chip'),function(b,k){ b.setAttribute('aria-pressed',String(k===i)); });
  renderList();
}
$('l-q').addEventListener('input',renderList);
$('screen-lib').addEventListener('click',function(e){
  var f=e.target.closest('[data-f]'); if(f) return setFilter(Number(f.getAttribute('data-f')));
  if(e.target.closest('#l-reset')){ $('l-q').value=''; return setFilter(0); }
  if(e.target.closest('[data-fib]')) startFib();
});
renderList();

/* ---------- pestañas y rutas ---------- */
root.insertAdjacentHTML('beforeend','<nav id="tabs" aria-label="Secciones">'+
  '<button data-tab=""><svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3 12c2.2-6 5-6 7 0s4.8 6 7 0c1-2.7 2.4-3 4-1.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>Hoy</button>'+
  '<button data-tab="#respiraciones"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>Respiraciones</button>'+
  '<button data-tab="#progreso"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 19v-5M12 19V9M19 19V5" stroke="currentColor" stroke-width="2.8" stroke-linecap="round"/></svg>Progreso</button></nav>');
var TAB={'screen-intro':'','screen-lib':'#respiraciones','screen-progress':'#progreso'};
function paintTabs(){
  var on=document.querySelector('#app>.screen.is-active'), tab=on&&TAB.hasOwnProperty(on.id);
  $('tabs').classList.toggle('on',!!tab);
  if(tab) Array.prototype.forEach.call($('tabs').children,function(b){ if(b.getAttribute('data-tab')===TAB[on.id]) b.setAttribute('aria-current','page'); else b.removeAttribute('aria-current'); });
}
var seen=new MutationObserver(paintTabs);
Array.prototype.forEach.call(document.querySelectorAll('#app>.screen'),function(s){ seen.observe(s,{attributes:true,attributeFilter:['class']}); });

function go(h){
  closeSheet();
  try{ history.pushState({app:1},'',h||location.pathname+location.search); }catch(e){ return; }
  window.dispatchEvent(new PopStateEvent('popstate',{state:{app:1}}));
}
/* las rutas de la biblioteca las atiende biblioteca.js, que se carga antes */
function route(){
  var h=location.hash;
  if($('screen-run').classList.contains('is-active')) return;
  if(h==='#progreso'){ renderProgress(); app.show('progress'); progressEl.scrollTop=0; }
  else if(/^#m\/[0-6]$/.test(h)){ renderMoment(Number(h.slice(3))); app.show('moment'); momentEl.scrollTop=0; }
  else if(!h&&(momentEl.classList.contains('is-active')||progressEl.classList.contains('is-active'))) app.home();
  paintTabs();
}
window.addEventListener('popstate',function(){ closeSheet(); route(); });
$('tabs').addEventListener('click',function(e){
  var b=e.target.closest('button'); if(!b) return;
  go(b.getAttribute('data-tab'));
});

/* ---------- bienvenida: solo la primera vez ---------- */
function isNew(){ return !get('fib.welcomed')&&!get('fib.sessions')&&!get('fib.practica')&&!get('fib.weeks')&&!location.hash; }
if(isNew()){
  root.insertAdjacentHTML('beforeend','<div id="welcome" role="dialog" aria-modal="true" aria-labelledby="welcome-title">'+glyph(rhythm('fibonacci'))+
    document.querySelector('#screen-intro .brand').outerHTML.replace(/brand-g/g,'brand-g2')+
    '<h1 class="large-title" id="welcome-title">Respira siguiendo la línea</h1><p>Cuando el punto sube, inhalas. Cuando baja, exhalas. Sentado o acostado.</p>'+
    '<button class="btn btn-primary" id="welcome-go">Probar Fibonacci · 65 s</button><button class="plain" id="welcome-skip">Elegir según cómo estoy</button>'+
    '<p class="footnote">Nunca manejando ni en el agua, tampoco en la ducha. Con embarazo o problemas de corazón, pulmón o epilepsia, consulta antes.</p>'+
    '<p class="footnote">Sin cuenta. Nada sale de tu teléfono.</p></div>');
  behind(true);
  $('welcome').tabIndex=-1; $('welcome').focus({preventScroll:true});
  var done=function(){ set('fib.welcomed','1'); $('welcome').hidden=true; behind(false); };
  $('welcome-go').addEventListener('click',function(){ done(); startFib(); });
  $('welcome-skip').addEventListener('click',done);
}

window.FibUI={moment:function(){ return moment; },go:go,glyph:glyph,rhythm:rhythm,row:row,sheet:openSheet,closeSheet:closeSheet,toast:toast,weekHtml:weekHtml,weekHead:weekHead,install:installSheet,standalone:standalone};
route(); paintTabs();
})();
