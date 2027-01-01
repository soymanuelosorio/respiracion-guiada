/* Inicio: momentos, práctica de la semana, mapa de respiraciones suaves, descubrimiento y compartir.
   Mecánicas de Octalysis explicadas en DESIGN.md. Sin rachas que se pierden, sin cuentas regresivas
   y sin premios por aguantar más, respirar más rápido o subir de nivel. */
(function(){
'use strict';
var B=window.BIB, app=window.FibApp;
var $=function(id){ return document.getElementById(id); };
var intro=$('screen-intro');
if(!B||!app||!intro||!$('btn-library')) return;
var T=B.T, SUAVES=B.TODAS[0].t, KEY='fib.practica', DAY_KEYS=['L','M','M','J','V','S','D'];
function esc(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;'); }
function known(id){ return Object.prototype.hasOwnProperty.call(T,id); }

/* ---------- datos, solo en este teléfono ---------- */
function read(key){ try{ var a=JSON.parse(localStorage.getItem(key)||'[]'); return Array.isArray(a)?a:[]; }catch(e){ return []; } }
function practice(){ return read(KEY).filter(function(x){ return x&&known(x.id)&&!isNaN(new Date(x.fecha)); }); }
function log(id,fin){
  if(!known(id)) return;
  var a=practice(); a.unshift({id:id,fecha:new Date().toISOString(),fin:!!fin});
  try{ localStorage.setItem(KEY,JSON.stringify(a.slice(0,300))); }catch(e){}
}
/* la biblioteca avisa cuando empieza y termina una sesión. Para el mapa basta con empezar (no empuja a terminar);
   los días de la semana cuentan sesiones terminadas, igual que la racha de extras.js */
var track=app.track;
app.track=function(ev,props){
  if(props&&(ev==='lib_empezo'||ev==='lib_termino')) log(props.tecnica,ev==='lib_termino');
  return track.apply(this,arguments);
};

function dayStart(d){ return new Date(d.getFullYear(),d.getMonth(),d.getDate()).getTime(); }
function week(){
  var now=new Date(), today=(now.getDay()+6)%7, on=[false,false,false,false,false,false,false];
  var monday=new Date(now.getFullYear(),now.getMonth(),now.getDate()-today);
  var start=monday.getTime(), end=new Date(monday.getFullYear(),monday.getMonth(),monday.getDate()+7).getTime();
  practice().filter(function(x){ return x.fin; }).concat(read('fib.sessions')).forEach(function(x){
    var d=new Date(x&&x.fecha); if(isNaN(d)) return;
    var t=dayStart(d); if(t>=start&&t<end) on[(d.getDay()+6)%7]=true;
  });
  return {on:on,today:today,n:on.filter(Boolean).length};
}

/* ---------- moverse a la biblioteca ---------- */
function openTech(id){
  try{ history.pushState(null,'','#r/'+id); }catch(e){ return; }
  window.dispatchEvent(new PopStateEvent('popstate'));
}
function openLibrary(moment){
  $('btn-library').click(); $('tab-mom').click();
  var list=document.querySelectorAll('#lib-mom details.moment'), screen=$('screen-lib');
  Array.prototype.forEach.call(list,function(d,i){ d.open=i===(moment===undefined?0:moment); });
  screen.scrollTop=moment===undefined?0:Math.max(0,list[moment].offsetTop-16);
}

/* ---------- respirar ahora: siempre una lenta y sin retenciones ---------- */
function nowPick(h){ return h>=20||h<5?'coherente':'exhalacion'; }
function momentForHour(h){ return h>=21||h<5?1:(h<11?2:(h<18?3:2)); }
function firstMinutes(id){ return T[id].min?T[id].min[0]:0; }
var quick=false; /* si se empezó desde aquí, al salir se vuelve al inicio y no a la ficha */
$('h-now').addEventListener('click',function(){
  openTech(nowPick(new Date().getHours()));
  var start=$('tech-start'); if(start){ quick=true; start.click(); }
});
['play-exit','play-exit-2','play-close'].forEach(function(id){
  var b=$(id); if(!b) return;
  b.addEventListener('click',function(){
    if(!quick) return; quick=false;
    try{ history.pushState(null,'',location.pathname+location.search); }catch(e){ return; }
    window.dispatchEvent(new PopStateEvent('popstate'));
  });
});

/* ---------- pintar ---------- */
function ease(p){ return .5-.5*Math.cos(Math.PI*p); }
function glyph(inh,exh){
  var per=inh+exh, span=per*(per<3?7:2), pts=[], k, u, q, v;
  for(k=0;k<=80;k++){
    u=span*k/80; q=u%per; v=q<inh?ease(q/inh):1-ease((q-inh)/exh);
    pts.push((2+k*1.95).toFixed(1)+','+(18-v*16).toFixed(1));
  }
  return '<svg viewBox="0 0 160 20" preserveAspectRatio="none" aria-hidden="true"><polyline points="'+pts.join(' ')+'" fill="none" stroke="#7ee0ff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>';
}
function moments(){
  var now=momentForHour(new Date().getHours());
  var order=[now].concat(B.MOMENTOS.map(function(m,i){ return i; }).filter(function(i){ return i!==now; }));
  $('h-moments').innerHTML=order.map(function(i){
    var m=B.MOMENTOS[i];
    return '<button class="h-moment'+(i===now?' is-now':'')+'" data-moment="'+i+'"><span>'+(i===now?'<em>Para esta hora</em>':'')+'<b>'+esc(m.n)+'</b><small>'+m.t.length+' respiraciones</small></span>'+glyph(m.r[0],m.r[1])+'</button>';
  }).join('');
}
function progress(){
  var log_=practice(), w=week(), tried={};
  log_.forEach(function(x){ tried[x.id]=true; });
  var n=SUAVES.filter(function(id){ return tried[id]; }).length;
  var semanas=window.FibExtras?window.FibExtras.streak():0;
  var html='<h2 class="h-title">Tu práctica</h2><div class="h-box">'+
    '<div class="h-week" role="img" aria-label="Días con práctica esta semana: '+w.n+'">'+DAY_KEYS.map(function(d,i){ return '<span class="'+(w.on[i]?'is-on':'')+(i===w.today?' is-today':'')+'"><i></i>'+d+'</span>'; }).join('')+'</div>'+
    '<p class="footnote" style="margin-top:var(--s3)">'+(w.n?'Respiraste '+w.n+(w.n===1?' día':' días')+' esta semana.':'Aquí se marcan los días en que respiras.')+
    (semanas>1?' Van '+semanas+' semanas seguidas con práctica.':'')+'</p>'+
    '<div class="h-sep"></div><div class="h-row"><b>Tu mapa</b><span class="footnote">'+n+' de '+SUAVES.length+' suaves probadas</span></div>'+
    '<div class="h-map">'+SUAVES.map(function(id){ return '<button class="h-dot'+(tried[id]?' is-on':'')+'" data-tech="'+id+'" aria-label="'+esc(T[id].n)+(tried[id]?', ya la probaste':', sin probar')+'"><i></i></button>'; }).join('')+'</div></div>';
  if(log_.length){
    var last=log_[0].id;
    html+='<button class="h-card" data-tech="'+last+'"><span><small>Lo último que respiraste</small><b>'+esc(T[last].n)+'</b></span><svg width="8" height="14" viewBox="0 0 8 14" fill="none" aria-hidden="true"><path d="m1 1 6 6-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>';
  }
  $('h-progress').innerHTML=html;
  return tried;
}
function discover(tried){
  var pending=SUAVES.filter(function(id){ return !tried[id]; });
  var pool=pending.length?pending:SUAVES;
  var id=pool[Math.floor(dayStart(new Date())/864e5)%pool.length];
  $('h-discover').innerHTML='<button class="h-card" data-tech="'+id+'"><span><em>'+(pending.length?'Descubre hoy':'Para volver hoy')+'</em><b>'+esc(T[id].n)+'</b><small>'+esc(T[id].que)+'</small></span><svg width="8" height="14" viewBox="0 0 8 14" fill="none" aria-hidden="true"><path d="m1 1 6 6-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>';
}
function render(){
  var id=nowPick(new Date().getHours()), min=firstMinutes(id);
  $('h-now-note').textContent=T[id].n+(min?' · '+min+' min':'')+' · sentado o acostado';
  moments();
  discover(progress());
}

/* ---------- compartir la app ---------- */
$('h-share').addEventListener('click',function(){
  var url=location.origin+location.pathname, note=$('h-share-note'), data={title:'Respira',text:'Respira un momento conmigo.',url:url};
  function copy(){
    if(!navigator.clipboard){ note.textContent='Copia este enlace: '+url; return; }
    navigator.clipboard.writeText(url).then(function(){ note.textContent='Enlace copiado. Pégalo en el chat que quieras.'; },function(){ note.textContent='Copia este enlace: '+url; });
  }
  if(navigator.share) navigator.share(data).catch(function(e){ if(!e||e.name!=='AbortError') copy(); });
  else copy();
});

intro.addEventListener('click',function(e){
  if(!e.target.closest('#h-now')) quick=false;
  var m=e.target.closest('[data-moment]'); if(m) return openLibrary(Number(m.getAttribute('data-moment')));
  var t=e.target.closest('[data-tech]'); if(t) return openTech(t.getAttribute('data-tech'));
});
$('h-all').addEventListener('click',function(){ openLibrary(); });
/* el historial solo ofrece borrar si hay sesiones de Fibonacci: aquí también cuentan las demás */
var historial=$('screen-history');
if(historial) new MutationObserver(function(){
  if(historial.classList.contains('is-active')&&practice().length) $('btn-clear').style.display='';
}).observe(historial,{attributes:true,attributeFilter:['class']});
var clear=$('btn-clear-yes');
if(clear) clear.addEventListener('click',function(){ try{ localStorage.removeItem(KEY); }catch(e){} });
new MutationObserver(function(){ if(intro.classList.contains('is-active')) render(); }).observe(intro,{attributes:true,attributeFilter:['class']});
render();
})();
