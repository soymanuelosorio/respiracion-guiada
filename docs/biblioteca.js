/* Biblioteca de respiraciones: momentos, fichas, aviso de seguridad y sesiones guiadas.
   La sesión de Fibonacci vive en index.html y no cambia. */
(function(){
'use strict';
var app=window.FibApp, B=window.BIB;
if(!app||!B) return;
var T=B.T;
var IN='#7ee0ff', EX='#b79bff', PREP='#93a0c0', INK='#ffffff', MUTED='rgba(235,235,245,.6)', FAINT='rgba(235,235,245,.34)';
var still=!!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
var RESPALDO=['','Costumbre o tradición','Pocos estudios','Con ensayos'];

function $(id){ return document.getElementById(id); }
function esc(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;'); }
var ease=function(p){ return .5-.5*Math.cos(Math.PI*Math.max(0,Math.min(1,p))); };
function mmss(s){ s=Math.max(0,Math.round(s)); var m=Math.floor(s/60), r=s%60; return m+':'+(r<10?'0':'')+r; }

/* ---------- pantallas ---------- */
var BACK='<svg width="12" height="20" viewBox="0 0 12 20" fill="none" aria-hidden="true"><path d="M10 2 2 10l8 8" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function screen(id,label,html){
  var s=document.createElement('section');
  s.className='screen'; s.id='screen-'+id; s.setAttribute('aria-label',label); s.innerHTML=html;
  $('app').appendChild(s); return s;
}
var libEl=screen('lib','Respiraciones',
  '<div class="nav"><button class="plain" id="lib-back">'+BACK+'<span>Inicio</span></button></div>'+
  '<h1 class="large-title">Respiraciones</h1>'+
  '<p class="subhead">Elige según tu momento. La línea muestra el ritmo.</p>'+
  '<div class="seg"><button id="tab-mom" aria-pressed="true">Momentos</button><button id="tab-all" aria-pressed="false">Todas</button></div>'+
  '<div id="lib-mom"></div><div id="lib-all" hidden></div>'+
  '<p class="footnote" style="margin-top:24px">Es una guía visual de respiración, no un tratamiento ni consejo médico.</p>');
var techEl=screen('tech','Técnica','<div class="nav"><button class="plain" id="tech-back">'+BACK+'<span>Respiraciones</span></button></div><div id="tech-body" class="lib"></div>');
var gateEl=screen('gate','Aviso de seguridad','<div class="nav"><button class="plain" id="gate-back">'+BACK+'<span>Volver</span></button></div><div id="gate-body" class="lib"></div>');
screen('play','Sesión guiada',
  '<div class="nav"><p class="subhead" id="play-name"></p><button class="exit" id="play-exit">Salir</button></div>'+
  '<div class="stage"><div class="phase" id="play-word" aria-live="polite"></div><div class="count" id="play-count"></div>'+
  '<canvas id="play-canvas" aria-hidden="true"></canvas><canvas id="play-art" aria-hidden="true"></canvas>'+
  '<button class="exit" id="play-skip" hidden>Respirar ya</button></div>'+
  '<div class="run-foot"><span id="play-foot"></span></div>'+
  '<div class="pause" id="play-pause"><h2 class="title2">En pausa</h2><p>La sesión se detuvo porque saliste de la pantalla.</p><button class="btn btn-primary" id="play-resume">Continuar</button><button class="exit" id="play-exit-2">Salir</button></div>'+
  '<div class="pause" id="play-done"><h2 class="title2">Sesión terminada</h2><p id="play-done-text"></p><button class="btn btn-primary" id="play-again">Repetir</button><button class="exit" id="play-close">Volver</button></div>');
libEl.classList.add('lib');
var X=window.FibExtras;
if(X) X.block($('play-done'));
var A=window.FibAudio;
if(A) A.controls(document.querySelector('#screen-play .run-foot'),true);

/* ---------- dibujo ---------- */
function canvas(cv,h){
  var w=cv.clientWidth; h=h||cv.clientHeight;
  if(!w||!h) return null;
  var d=Math.min(window.devicePixelRatio||1,3);
  if(cv.width!==Math.round(w*d)||cv.height!==Math.round(h*d)){ cv.width=Math.round(w*d); cv.height=Math.round(h*d); }
  var x=cv.getContext('2d'); x.setTransform(d,0,0,d,0,0); x.clearRect(0,0,w,h);
  return {x:x,w:w,h:h};
}
function text(x,s,px,py,size,color,align,weight){
  x.font=(weight||600)+' '+size+'px -apple-system,"InterVar",system-ui,sans-serif';
  x.fillStyle=color; x.textAlign=align||'center'; x.textBaseline='middle'; x.fillText(s,px,py);
}
function dot(x,px,py,r,c,a){ x.globalAlpha=a===undefined?1:a; x.beginPath(); x.arc(px,py,Math.max(0,r),0,Math.PI*2); x.fillStyle=c; x.fill(); x.globalAlpha=1; }
function line(x,pts,c,w){
  x.beginPath(); pts.forEach(function(p,i){ i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1]); });
  x.strokeStyle=c; x.lineWidth=w; x.lineCap='round'; x.lineJoin='round'; x.stroke();
}
function colorOf(type){ return type==='in'||type==='top'?IN:(type==='ex'?EX:INK); }

/* estado de la respiración en el segundo t de un ciclo */
function cycleLength(r){ return r.reduce(function(a,s){ return a+s[1]; },0); }
function at(r,t){
  var total=cycleLength(r); t=((t%total)+total)%total;
  var acc=0;
  for(var i=0;i<r.length;i++){
    var s=r[i];
    if(t<acc+s[1]){ var p=(t-acc)/s[1]; return {type:s[0],v:s[2]+(s[3]-s[2])*ease(p),left:Math.ceil(s[1]-(t-acc)),rem:s[1]-(t-acc),k:i,t:t,side:s[4],time:t}; }
    acc+=s[1];
  }
  return {type:'in',v:0,left:1,t:0,time:0};
}

/* onda de un ciclo completo con el punto que viaja */
function drawCycle(c,r,state){
  var x=c.x, w=c.w, h=c.h, total=cycleLength(r), pad=18, base=h-18, top=18;
  var X=function(u){ return pad+u/total*(w-2*pad); }, Y=function(v){ return base-v*(base-top); };
  var all=[], done=[], i, u, p;
  for(i=0;i<=240;i++){ u=total*i/240; p=[X(u),Y(at(r,Math.min(u,total-.001)).v)]; all.push(p); if(u<=state.t) done.push(p); }
  line(x,all,'rgba(255,255,255,.18)',2);
  var g=x.createLinearGradient(pad,0,w-pad,0); g.addColorStop(0,IN); g.addColorStop(1,EX);
  done.push([X(state.t),Y(state.v)]); line(x,done,g,3);
  for(var k=1;k<total;k++){ var on=k<=state.t; dot(x,X(k),Y(at(r,k).v),on?3:2,on?INK:MUTED,on?1:.55); }
  dot(x,X(state.t),Y(state.v),18,colorOf(state.type),.22); dot(x,X(state.t),Y(state.v),8,colorOf(state.type)); dot(x,X(state.t),Y(state.v),3,INK);
}

/* partículas de aire */
function stream(x,a,b,t,color,n){
  for(var i=0;i<n;i++){
    var p=(t*.55+i/n)%1, wob=Math.sin(i*2.4+t*2)*5*(1-p);
    dot(x,a[0]+(b[0]-a[0])*p+wob,a[1]+(b[1]-a[1])*p,3.4-p,color,Math.sin(Math.PI*p));
  }
}
function drawFace(c,kind,st){
  var x=c.x, w=c.w, h=c.h, s=Math.min(1,h/200), t=st.time;
  x.save(); x.translate(w/2,h/2); x.scale(s,s); w=w/s;
  var nose=-4, mouth=36, moving=st.type==='in'||st.type==='top'||st.type==='ex', isIn=st.type==='in'||st.type==='top';
  x.strokeStyle='rgba(255,255,255,.3)'; x.lineWidth=2; x.beginPath(); x.ellipse(0,0,64,84,0,0,Math.PI*2); x.stroke();
  line(x,[[-34,-30],[-17,-30]],'rgba(255,255,255,.45)',2); line(x,[[17,-30],[34,-30]],'rgba(255,255,255,.45)',2);
  line(x,[[0,-22],[-12,nose],[12,nose],[0,-22]],'rgba(255,255,255,.35)',1.5);
  var byMouth=(isIn && kind==='boca') || (!isIn && moving && (kind==='labios'||kind==='suspiro'||kind==='narizboca'));
  if(byMouth){ x.beginPath(); x.arc(0,mouth,kind==='labios'?5:9,0,Math.PI*2); x.strokeStyle=isIn?IN:EX; x.lineWidth=3; x.stroke(); }
  else line(x,[[-17,mouth],[17,mouth]],'rgba(255,255,255,.45)',2.5);
  if(kind==='narinas'){
    var side=st.side==='der'?7:-7, dir=side>0?1:-1, out=[dir*105,nose+46];
    dot(x,-side,nose+3,8,'#ffb4a2');
    if(moving) stream(x,isIn?out:[side,nose+4],isIn?[side,nose+4]:out,t,isIn?IN:EX,7);
    text(x,'Tu izquierda',-w/2+14,86,12,FAINT,'left'); text(x,'Tu derecha',w/2-14,86,12,FAINT,'right');
  }else if(moving){
    if(byMouth){
      if(isIn) stream(x,[0,mouth+70],[0,mouth+6],t,IN,7);
      else stream(x,[10,mouth],[120,mouth+4],t,EX,10);
    }else{
      var a=isIn?[-100,nose+48]:[-7,nose+4], b=isIn?[-7,nose+4]:[-100,nose+48];
      stream(x,a,b,t,isIn?IN:EX,5); stream(x,[-a[0],a[1]],[-b[0],b[1]],t,isIn?IN:EX,5);
    }
  }
  if(kind==='labios'){
    var fx=130, bend=isIn?0:13+Math.sin(t*9)*3;
    line(x,[[fx,mouth+20],[fx,mouth+46]],'#8a8fa8',7);
    x.beginPath(); x.moveTo(fx-6,mouth+14); x.quadraticCurveTo(fx+bend-5,mouth-4,fx+bend,mouth-14);
    x.quadraticCurveTo(fx+bend*.5+9,mouth+2,fx+6,mouth+14); x.closePath(); x.fillStyle='#ffd08a'; x.fill();
  }
  if(kind==='abeja' && st.type==='ex'){
    for(var i=0;i<3;i++){ var p=(t*.9+i/3)%1; x.beginPath(); x.ellipse(0,0,68+p*46,88+p*12,0,0,Math.PI*2); x.strokeStyle='rgba(183,155,255,'+(1-p)*.8+')'; x.lineWidth=2; x.stroke(); }
    text(x,'mmmm',w/2-40,-46,15,EX);
  }
  if(kind==='oceano' && moving){
    var pts=[]; for(var k=0;k<=30;k++) pts.push([-30+k*2,62+Math.sin(k*.6-t*5*(isIn?-1:1))*4]);
    line(x,pts,isIn?IN:EX,3);
  }
  x.restore();
}
function drawBody(c,kind,st){
  var x=c.x, w=c.w, h=c.h, s=Math.min(1,h/210), inv=kind==='inverso';
  var isIn=st.type==='in'||st.type==='top'||st.type==='hold';
  x.save(); x.translate(w/2-14,h/2); x.scale(s,s);
  var belly=(inv?-1:1)*st.v*28, chest=st.v*(inv?7:2);
  x.strokeStyle='rgba(255,255,255,.3)'; x.lineWidth=2; x.beginPath(); x.arc(0,-78,22,0,Math.PI*2); x.stroke();
  x.beginPath(); x.moveTo(-13,-54); x.bezierCurveTo(-46,-28,-38,66,-32,100);
  x.moveTo(13,-54); x.bezierCurveTo(36+chest,-38,44+chest,-8,28,14); x.bezierCurveTo(28+belly,32,32+belly,72,20,100); x.stroke();
  x.beginPath(); x.moveTo(-32,30); x.quadraticCurveTo(0,-12+st.v*20,27,20); x.strokeStyle=isIn?IN:EX; x.lineWidth=3; x.stroke();
  var bx=31+belly*.9;
  dot(x,39+chest,-16,8,FAINT); dot(x,bx,52,10,isIn?IN:EX);
  text(x,'pecho: casi quieto',55+chest,-16,12,MUTED,'left'); text(x,'abdomen',bx+18,52,12,INK,'left');
  x.restore();
}
function drawArt(cv,arte,st){
  var c=canvas(cv); if(!c) return;
  if(arte.rostro) drawFace(c,arte.rostro,st);
  else if(arte.cuerpo) drawBody(c,arte.cuerpo,st);
}
/* dos barras que suben juntas: técnica y placebo */
function drawTrial(c,t,caption){
  var x=c.x, w=c.w, h=c.h, p=ease(Math.min(1,(t%6)/3.5)), base=h-34, bw=64;
  [[w/2-bw-20,IN,'Con la técnica'],[w/2+20,'#7a819c','Placebo']].forEach(function(b){
    x.fillStyle=b[1]; var hh=18+p*70; x.fillRect(b[0],base-hh,bw,hh); text(x,b[2],b[0]+bw/2,base+17,12,MUTED);
  });
  line(x,[[20,base],[w-20,base]],'rgba(255,255,255,.18)',2);
  text(x,caption,w/2,18,13,INK);
}
/* ilustración: el pulso se acelera al inhalar */
function drawHeart(c,t){
  var x=c.x, w=c.w, h=c.h, per=10, span=14;
  var br=function(u){ var k=((u%per)+per)%per; return k<4?ease(k/4):1-ease((k-4)/6); };
  var X=function(u){ return (u-(t-span))/span*w; }, pts=[], i, u;
  for(i=0;i<=140;i++){ u=t-span+span*i/140; pts.push([X(u),h-14-br(u)*36]); }
  line(x,pts,'rgba(126,224,255,.45)',2);
  var e=[[0,48]], b=Math.floor((t-span)/per)*per;
  while(b<=t){ var k=((b%per)+per)%per, px=X(b); if(px>0&&px<w) e.push([px-7,48],[px-3,53],[px,20],[px+3,62],[px+7,48]); b+=k<4?.72:1.08; }
  e.push([w,48]); line(x,e,'#ff9db0',2);
  var k2=((t%per)+per)%per;
  text(x,k2<4?'Inhala: latidos más seguidos':'Exhala: latidos más separados',14,78,12,k2<4?IN:EX,'left');
}

/* respiración rápida: una vez por ciclo. soloSalida = golpe corto hacia afuera */
function quick(u,periodo,soloSalida){
  var f=(u/periodo)%1;
  var out=soloSalida?f<.35:f>=.5;
  var v=soloSalida?(f<.35?1-ease(f/.35):ease((f-.35)/.65)):(f<.5?ease(f*2):1-ease((f-.5)*2));
  return {type:out?'ex':'in',v:v,time:u};
}
/* el mapa de una ronda (o de la tabla), con un punto que la recorre */
function drawPlan(c,d,t){
  var x=c.x, w=c.w, h=c.h, pad=14, base=h-30, top=26, span=w-2*pad, prog=(t%9)/9, i;
  var pts=[], labels=[];
  if(d.tabla){
    var rest=d.tabla.descansos, hold=20, total=rest.reduce(function(a,b){ return a+b+hold; },0), at0=0;
    rest.forEach(function(r){
      x.fillStyle='#3a3a3c'; x.fillRect(pad+at0/total*span,base-10,r/total*span-2,10); at0+=r;
      x.fillStyle=EX; x.fillRect(pad+at0/total*span,top+8,hold/total*span-2,base-top-8); at0+=hold;
    });
    text(x,'Retienes lo mismo, descansas cada vez menos',w/2,12,13,INK);
    text(x,'gris: descanso · violeta: sin aire',w/2,h-12,12,MUTED);
    dot(x,pad+prog*span,base+6,4,INK);
    return;
  }
  var q=d.retencion, parts=q?[.5,.3,.2]:[.65,.35], n=q?12:10, fast=parts[0]*span;
  for(i=0;i<=n*12;i++){
    var s=quick(i/12,1,d.rapida&&d.rapida.soloSalida);
    pts.push([pad+fast*i/(n*12),base-s.v*(base-top)]);
  }
  labels.push([pad+fast/2,(q?q.n:d.rapida.n)+(d.rapida&&d.rapida.soloSalida?' exhalaciones':' rápidas')]);
  if(q){
    var a=pad+fast, b=a+parts[1]*span, e=pad+span;
    pts.push([a+6,base],[b,base],[b+14,top],[e-12,top],[e,base]);
    labels.push([(a+b)/2,'sin aire'],[(b+e)/2,'sostén 10 s']);
  }else{
    pts.push([pad+fast+8,base]);
    for(i=1;i<=40;i++){ var u=i/40; pts.push([pad+fast+8+u*(span-fast-8),base-(.5-.5*Math.cos(u*Math.PI*4))*(base-top)*.35]); }
    labels.push([pad+fast+(span-fast)/2,'respira normal']);
  }
  line(x,pts,'rgba(126,224,255,.55)',2);
  var px=pad+prog*span, py=base;
  for(i=1;i<pts.length;i++) if(pts[i][0]>=px){ var p0=pts[i-1], p1=pts[i], k=p1[0]===p0[0]?0:(px-p0[0])/(p1[0]-p0[0]); py=p0[1]+(p1[1]-p0[1])*k; break; }
  dot(x,px,py,12,IN,.22); dot(x,px,py,5,INK);
  labels.forEach(function(l){ text(x,l[1],l[0],h-12,12,MUTED); });
  text(x,'Una ronda',pad,12,13,INK,'left');
}

/* ---------- lista ---------- */
function row(id,right,cls,note){
  var name=id==='fibonacci'?'Fibonacci':T[id].n;
  var href=id==='fibonacci'?'#':'#r/'+id;
  return '<li><a href="'+href+'"><b>'+esc(name)+'</b><em class="'+cls+'">'+esc(right)+'</em>'+(note?'<span>'+esc(note)+'</span>':'')+'</a></li>';
}
(function buildLibrary(){
  var mom=$('lib-mom');
  B.MOMENTOS.forEach(function(m,i){
    mom.insertAdjacentHTML('beforeend','<details class="moment"'+(i?'':' open')+'><summary><strong>'+esc(m.n)+'</strong><small>'+esc(m.s)+'</small><canvas class="pace" data-i="'+i+'" aria-hidden="true"></canvas></summary><ul class="rows">'+
      m.t.map(function(r){ return row(r[0],RESPALDO[r[1]],'s'+r[1],r[2]); }).join('')+'</ul></details>');
  });
  mom.insertAdjacentHTML('beforeend',
    '<p class="footnote" style="margin-top:16px">La etiqueta dice cuánto respaldo hay para ese uso, no para la técnica en general. Ningún uso tiene evidencia sólida.</p>'+
    '<h3>Donde tradición y estudios no coinciden</h3>'+
    '<p class="subhead">El yoga dice que la fosa derecha activa y la izquierda calma: no está bien establecido. El 4-7-8 es muy popular para dormir y casi no se ha estudiado para eso. Las tradiciones usan la respiración sobre todo para aquietar u observar la mente, no para quitar un síntoma.</p>');
  var all=$('lib-all');
  B.TODAS.forEach(function(g){
    all.insertAdjacentHTML('beforeend','<h2 class="title2">'+esc(g.n)+' · '+g.t.length+'</h2><p class="footnote">'+esc(g.s)+'</p><ul class="group rows" style="margin-top:12px">'+
      g.t.map(function(id){ return row(id,T[id].evt.split(',')[0],'',T[id].que); }).join('')+'</ul>');
  });
})();
function tab(all){
  $('lib-mom').hidden=all; $('lib-all').hidden=!all;
  $('tab-mom').setAttribute('aria-pressed',String(!all)); $('tab-all').setAttribute('aria-pressed',String(all));
}

/* ---------- ficha ---------- */
var current=null, choice=0;
function meter(t){
  var h='<div class="meter'+(t.mix?' mix':'')+'" role="img" aria-label="Evidencia: '+esc(t.evt)+'">';
  for(var i=0;i<4;i++) h+='<i class="'+(i<t.ev?'on':'')+'" style="--d:'+i*.15+'s"></i>';
  return h+'</div><p class="footnote">Evidencia: '+esc(t.evt)+'.</p>';
}
function options(t){
  if(t.min) return {list:t.min,label:function(v){ return v+' min'; }};
  if(t.veces) return {list:t.veces,label:function(v){ return v+' veces'; }};
  if(t.rondas) return {list:t.rondas,label:function(v){ return v+' rondas'; }};
  if(t.aguantes) return {list:t.aguantes,label:function(v){ return 'Retener '+v+' s'; }};
  return null;
}
function openTech(id){
  var t=T[id]; if(!t) return;
  current=id;
  var o=options(t); choice=o?o.list[0]:0;
  var h='<h1 class="large-title">'+esc(t.n)+'</h1><p class="subhead">'+esc(t.que)+'</p>'+meter(t);
  if(t.tipo!=='leer'){
    if(t.ritmo) h+='<canvas class="viz" id="viz-wave" style="height:130px" aria-hidden="true"></canvas>';
    if(t.rapida||t.retencion||t.tabla) h+='<canvas class="viz" id="viz-plan" style="height:140px" aria-hidden="true"></canvas>';
    if(t.arte.rostro||t.arte.cuerpo) h+='<canvas class="viz" id="viz-art" style="height:210px" aria-hidden="true"></canvas>';
    h+='<h3>Cómo se hace</h3><ol class="steps">'+t.como.map(function(s){ return '<li>'+esc(s)+'</li>'; }).join('')+'</ol>';
    if(o){ h+='<div class="seg" id="tech-seg">'+o.list.slice().sort(function(a,b){ return a-b; }).map(function(v){ return '<button data-v="'+v+'" aria-pressed="'+(v===choice)+'">'+o.label(v)+'</button>'; }).join('')+'</div>'; }
    h+='<div class="sound" id="tech-sound"><p class="footnote">Para practicar con los ojos cerrados: activa el sonido. La música es opcional.</p></div>';
    h+='<button class="btn btn-primary" id="tech-start">Empezar</button>';
    h+='<div class="care"><p>'+esc(t.cuidado)+'</p><p style="margin-top:8px">Sentado o acostado. Nunca manejando ni en el agua, tampoco en la ducha.'+(t.cuidado.indexOf('consulta antes')<0?' Con embarazo o problemas de corazón, pulmón o epilepsia, consulta antes.':'')+'</p></div>';
  }
  h+='<h3>Qué dicen los estudios</h3><p class="subhead">'+esc(t.estudios)+'</p>';
  if(t.placebo) h+='<canvas class="viz" id="viz-trial" style="height:150px" role="img" aria-label="'+esc(t.placebo)+'"></canvas><p class="footnote">Alturas ilustrativas.</p>';
  if(t.pulso) h+='<canvas class="viz" id="viz-heart" style="height:92px" aria-hidden="true"></canvas><p class="footnote">Ilustración de lo que pasa al respirar lento. No es tu pulso.</p>';
  if(t.tipo==='leer') h+='<h3>Por qué no la guiamos</h3><p class="subhead">'+esc(t.porque)+'</p>';
  h+='<h3>Fuentes</h3><ul class="sources">'+t.src.map(function(k){ var s=B.SRC[k]; return '<li><a href="'+s[1]+'" target="_blank" rel="noopener">'+esc(s[0])+'</a></li>'; }).join('')+'</ul>';
  $('tech-body').innerHTML=h;
  var seg=$('tech-seg');
  if(seg) seg.addEventListener('click',function(e){
    var b=e.target.closest('button'); if(!b) return;
    choice=Number(b.getAttribute('data-v'));
    Array.prototype.forEach.call(seg.children,function(x){ x.setAttribute('aria-pressed',String(x===b)); });
  });
  var sound=$('tech-sound');
  if(sound && A){
    A.controls(sound);
    var test=document.createElement('button');
    test.type='button'; test.className='plain tone'; test.id='tech-demo'; test.textContent='Escuchar las señales';
    test.addEventListener('click',function(){ A.demo(signals(t)); });
    sound.appendChild(test);
  }
  var start=$('tech-start');
  if(start) start.addEventListener('click',function(){ if(t.tipo==='puerta') openGate(); else startPlay(); });
  app.show('tech'); $('screen-tech').scrollTop=0;
  app.track('lib_ficha',{tecnica:id});
}

/* ---------- aviso de seguridad (se contesta cada vez) ---------- */
var RIESGOS=['Embarazo','Epilepsia','Problemas de corazón, presión alta o un derrame (ACV)','Neumotórax previo, EPOC o asma grave','Trastorno de pánico, psicosis o trauma reciente','Glaucoma, hernia, o cirugía o fractura reciente'];
function openGate(){
  var t=T[current];
  $('gate-body').innerHTML='<h1 class="large-title">Antes de empezar</h1><p class="subhead">'+esc(t.n)+'. Marca lo que te aplique.</p>'+
    '<div class="group checks" style="margin-top:16px">'+RIESGOS.map(function(r,i){ return '<label><input type="checkbox" class="risk" id="risk'+i+'">'+esc(r)+'</label>'; }).join('')+'</div>'+
    '<div class="group checks" style="margin-top:12px"><label><input type="checkbox" id="risk-none">Tengo 18 años o más y nada de la lista me aplica. Estoy sentado o acostado, lejos del agua y no voy a manejar.</label></div>'+
    '<button class="btn btn-primary" id="gate-go" disabled>Continuar</button>'+
    '<div class="care"><p id="gate-msg" role="status">'+esc(t.cuidado)+'</p></div>';
  var none=$('risk-none'), risks=Array.prototype.slice.call(document.querySelectorAll('#gate-body .risk'));
  function check(){
    var any=risks.some(function(r){ return r.checked; });
    $('gate-go').disabled=any||!none.checked;
    $('gate-msg').textContent=any?'Con eso marcado, esta práctica no es para ti. En la biblioteca hay respiraciones lentas.':t.cuidado;
  }
  none.addEventListener('change',function(){ if(none.checked) risks.forEach(function(r){ r.checked=false; }); check(); });
  risks.forEach(function(r){ r.addEventListener('change',function(){ if(r.checked) none.checked=false; check(); }); });
  $('gate-go').addEventListener('click',startPlay);
  app.show('gate'); $('screen-gate').scrollTop=0;
}

/* ---------- plan de cada sesión: una lista de pasos ---------- */
function buildSteps(t,v){
  var steps=[{k:'prep',d:3}], i, j;
  if(t.libre){ steps.push({k:'libre',d:v*60}); }
  else if(t.ritmo){
    var n=t.veces?v:Math.max(1,Math.round(v*60/cycleLength(t.ritmo)));
    for(i=0;i<n;i++) steps.push({k:'ciclo',d:cycleLength(t.ritmo),i:i,n:n});
  }else if(t.rapida){
    for(i=0;i<v;i++){
      steps.push({k:'rapida',d:t.rapida.n*t.rapida.periodo,periodo:t.rapida.periodo,total:t.rapida.n,r:i,rondas:v,soloSalida:t.rapida.soloSalida});
      if(i<v-1) steps.push({k:'descanso',d:t.rapida.descanso,r:i,rondas:v});
    }
  }else if(t.retencion){
    var q=t.retencion;
    for(i=0;i<v;i++){
      steps.push({k:'rapida',d:q.n*q.periodo,periodo:q.periodo,total:q.n,r:i,rondas:v,hondo:true});
      steps.push({k:'sin-aire',d:q.maximo,r:i,rondas:v,saltar:true});
      steps.push({k:'sostener',d:q.recupera,r:i,rondas:v,saltar:true});
      steps.push({k:'descanso',d:15,r:i,rondas:v});
    }
  }else if(t.tabla){
    var rest=t.tabla.descansos;
    for(j=0;j<rest.length;j++){
      steps.push({k:'descanso',d:rest[j],r:j,rondas:rest.length});
      steps.push({k:'retener',d:v,r:j,rondas:rest.length,saltar:true});
    }
    steps.push({k:'descanso',d:30,r:rest.length-1,rondas:rest.length});
  }
  return steps;
}

/* ---------- reproductor ---------- */
var P={on:false,paused:false,raf:0,last:0,i:0,t:0,steps:[],elapsed:0,wake:null};
function wakeOn(){
  if(!navigator.wakeLock) return;
  navigator.wakeLock.request('screen').then(function(l){ if(!P.on){ l.release().catch(function(){}); return; } P.wake=l; }).catch(function(){});
}
function wakeOff(){ if(P.wake){ P.wake.release().catch(function(){}); P.wake=null; } }
function startPlay(){
  var t=T[current];
  P.steps=buildSteps(t,choice); P.i=0; P.t=0; P.elapsed=0; P.on=true; P.paused=false;
  $('play-name').textContent=t.n;
  $('play-pause').classList.remove('show'); $('play-done').classList.remove('show');
  $('play-art').classList.toggle('off',!(t.arte.rostro||t.arte.cuerpo));
  app.show('play'); if(A) A.arm(); wakeOn();
  app.track('lib_empezo',{tecnica:current});
  cancelAnimationFrame(P.raf);
  P.last=performance.now(); paint(); P.raf=requestAnimationFrame(tick);
}
function stopPlay(){ P.on=false; cancelAnimationFrame(P.raf); wakeOff(); if(A) A.stop(); }
function finish(){
  stopPlay();
  if(X) X.done();
  if(A) A.end();
  $('play-done-text').textContent=T[current].n+' · '+mmss(P.elapsed)+' min. Respira normal un momento antes de levantarte.';
  $('play-done').classList.add('show');
  app.track('lib_termino',{tecnica:current});
}
function next(){
  P.i++; P.t=0;
  if(P.i>=P.steps.length){ finish(); return false; }
  return true;
}
function tick(now){
  if(!P.on) return;
  var dt=Math.min(120,Math.max(0,now-P.last))/1000; P.last=now;
  if(!P.paused){
    P.t+=dt; P.elapsed+=dt;
    if(P.t>=P.steps[P.i].d){ if(!next()) return; }
    paint();
  }
  P.raf=requestAnimationFrame(tick);
}
var WORD={in:'Inhala',top:'Otro sorbo',hold:'Sostén',ex:'Exhala',rest:'Sostén sin aire'};
var painted={word:'',count:''};
function put(word,count,foot,accent){
  if(painted.word!==word){ $('play-word').textContent=word; painted.word=word; }
  if(painted.count!==count){ $('play-count').innerHTML=count; painted.count=count; }
  $('play-foot').textContent=foot;
  $('screen-play').style.setProperty('--accent',accent);
}
function paint(){
  var t=T[current], s=P.steps[P.i], left=Math.max(1,Math.ceil(s.d-P.t));
  var c=canvas($('play-canvas')), st={type:'rest',v:0,time:P.elapsed};
  var ronda=s.rondas?'Ronda '+(s.r+1)+' de '+s.rondas:'';
  var skip=$('play-skip'); if(skip.hidden===!!s.saltar) skip.hidden=!s.saltar;
  var label=s.k==='sostener'?'Soltar ya':'Respirar ya'; if(skip.textContent!==label) skip.textContent=label;
  if(!c) return;
  var x=c.x, cx=c.w/2, cy=c.h/2;
  if(s.k==='prep'){
    put('Prepárate',left+'<small>s</small>',t.n,PREP);
    if(A) A.cue('prep',{kind:'prep',dur:s.d-P.t,total:s.d,say:'Prepárate',tick:true});
    dot(x,cx,cy,26+8*Math.sin(P.t*2),PREP,.25);
    if(t.ritmo) st={type:'rest',v:0,time:0,side:'izq'};
  }else if(s.k==='ciclo'){
    var a=at(t.ritmo,P.t); st=a; st.time=P.elapsed;
    var word=t.ritmo.length===3&&a.type==='rest'?'Pausa':WORD[a.type];
    put(word,a.left+'<small>s</small>',(s.i+1)+' de '+s.n,colorOf(a.type));
    if(A) A.cue(P.i+':'+a.k,cycleCue(t,a.type,a.side,a.rem,t.ritmo[a.k][1],s.i<2));
    drawCycle(c,t.ritmo,a);
  }else if(s.k==='libre'){
    put('Observa el aire',mmss(s.d-P.t),'Sin cambiar el ritmo',PREP);
    if(A){ var min=Math.floor(P.t/60); A.cue(P.i+':m'+min,{kind:'bell',dur:1.3,say:min?'':'Observa el aire sin cambiarlo'}); }
    dot(x,cx,cy,30,PREP,.18); dot(x,cx,cy,8,PREP,.8);
  }else if(s.k==='rapida'){
    var n=Math.min(s.total,Math.floor(P.t/s.periodo)+1);
    st=quick(P.t,s.periodo,s.soloSalida); st.time=P.elapsed;
    var out=st.type==='ex', v=st.v;
    if(A){
      var voz='';
      if(n===1 && !out) voz='Ronda '+(s.r+1)+' de '+s.rondas+'. '+(s.soloSalida?'Saca el aire con cada golpe.':(s.hondo?'Respira hondo con el sonido.':'Respira con el sonido.'));
      else if(!out) voz=n===s.total?'Última':((s.periodo>=2||n%5===0)?String(n):'');
      A.cue(P.i+':'+n+(out?'x':'i'),{kind:s.soloSalida?(out?'punch':''):(out?'out':'in'),dur:s.periodo/2,say:voz}); }
    put(s.soloSalida?(out?'Saca':'Suelta'):(out?'Exhala':'Inhala'),String(n),ronda+' · '+s.total+' respiraciones',out?EX:IN);
    var r=22+v*Math.min(70,cy-24);
    dot(x,cx,cy,r+14,IN,.1); dot(x,cx,cy,r,out?EX:IN,.38);
    for(var i=0;i<s.total&&i<40;i++) dot(x,cx+(i-(s.total-1)/2)*Math.min(12,(c.w-30)/s.total),c.h-8,3,i<n?INK:'#3a3a3c');
  }else if(s.k==='sin-aire'||s.k==='retener'){
    var up=s.k==='sin-aire';
    if(A) A.cue(P.i+':h',up?{kind:'waiting',dur:s.d-P.t,total:s.d,tick:true,soft:true,say:'Suelta el aire y quédate sin él mientras estés cómodo. Toca la pantalla para respirar.'}
      :{kind:'full',dur:s.d-P.t,total:s.d,tick:true,count:true,say:'Retén, '+s.d+' segundos'});
    put(up?'Quédate sin aire':'Retén',up?Math.floor(P.t)+'<small>s</small>':left+'<small>s</small>',ronda+(up?' · solo mientras estés cómodo':''),EX);
    var R=Math.min(70,cy-10), ang=P.t*.9;
    x.lineWidth=6; x.lineCap='round'; x.beginPath(); x.arc(cx,cy,R,0,Math.PI*2); x.strokeStyle='#2c2c2e'; x.stroke();
    x.beginPath(); x.arc(cx,cy,R,ang,ang+1.4); x.strokeStyle=EX; x.stroke();
  }else if(s.k==='sostener'){
    put('Inhala hondo y sostén',left+'<small>s</small>',ronda,IN);
    if(A) A.cue(P.i+':s',{kind:'full',dur:s.d-P.t,total:s.d,tick:true,count:true,say:'Inhala hondo y sostén'});
    dot(x,cx,cy,30+Math.min(60,cy-30)*ease(P.t/2),IN,.35);
  }else if(s.k==='descanso'){
    put('Respira normal',left+'<small>s</small>',ronda,PREP);
    if(A){
      var sigue=P.steps[P.i+1];
      if(sigue && sigue.k!=='descanso' && s.d-P.t<=3) A.cue(P.i+':p',{kind:'prep',dur:s.d-P.t,total:3,say:'Prepárate',tick:true});
      else A.cue(P.i+':d',{kind:'rest',dur:s.d-P.t-(sigue?3:0),total:s.d-(sigue?3:0),tick:true,soft:true,say:'Respira normal'});
    }
    dot(x,cx,cy,34+10*Math.sin(P.t*1.6),PREP,.25);
  }
  drawArt($('play-art'),t.arte,st);
}
function pausePlay(){ if(P.on&&!P.paused){ P.paused=true; $('play-pause').classList.add('show'); if(A) A.stop(); } }
function resumePlay(){ if(P.on&&P.paused){ P.paused=false; P.last=performance.now(); $('play-pause').classList.remove('show'); wakeOn(); if(A) A.arm(); } }
function leavePlay(){ stopPlay(); openTech(current); }

/* ---------- qué se oye en cada fase ---------- */
/* palabras de cada fase según el método; «detalle» = las dos primeras respiraciones dicen además cómo */
function cycleCue(t,type,side,dur,total,detalle){
  var face=t.arte.rostro, body=t.arte.cuerpo;
  var spec={dur:dur,total:total,tick:type!=='top',count:type!=='top'};
  /* por dónde pasa el aire cambia cómo suena */
  if(face==='oceano') spec.air='ocean';
  else if(type==='in' && face==='boca') spec.air='mouth';
  else if(type==='ex' && face==='labios') spec.air='lips';
  else if(type==='ex' && (face==='suspiro'||face==='narizboca')) spec.air='mouth';
  var lado=face==='narinas'?(side==='der'?'derecha':'izquierda'):'';
  if(lado) spec.pan=side==='der'?.9:-.9;
  if(type==='in'){
    spec.kind='in';
    spec.say='Inhala';
    if(lado) spec.say+=' por la '+lado;
    else if(detalle && face==='boca') spec.say+=' por la boca';
    else if(detalle && (face==='nariz'||face==='abeja'||face==='suspiro'||face==='narizboca'||face==='labios')) spec.say+=' por la nariz';
    else if(detalle && body) spec.say+=body==='inverso'?', el abdomen entra':', llena el abdomen';
  }else if(type==='top'){
    spec.kind='sip'; spec.say='Un poco más';
  }else if(type==='ex'){
    spec.kind='out'; spec.say='Exhala';
    if(face==='abeja'){ spec.hum=true; if(detalle) spec.say+=' zumbando, con la boca cerrada'; }
    else if(lado) spec.say+=' por la '+lado;
    else if(face==='labios' && detalle) spec.say+=' como soplando una vela';
    else if((face==='suspiro'||face==='narizboca') && detalle) spec.say+=' por la boca';
    else if(face==='boca' && detalle) spec.say+=' por la nariz';
    else if(body && detalle) spec.say+=body==='inverso'?', el abdomen sale':', el abdomen baja';
  }else if(type==='hold'){
    spec.kind='full'; spec.say='Sostén';
  }else{
    spec.kind='empty'; spec.say=t.ritmo.length===3?'Pausa':'Sin aire';
  }
  return spec;
}
/* las señales de esta técnica, una tras otra, para aprenderlas antes de cerrar los ojos */
function signals(t){
  var list=[];
  if(t.ritmo){
    t.ritmo.forEach(function(seg,i){
      var corto=Math.min(seg[1],3), spec=cycleCue(t,seg[0],seg[4],corto,corto,i<2);
      list.push(spec);
    });
  }else if(t.rapida){
    list.push({kind:t.rapida.soloSalida?'punch':'in',dur:1,say:t.rapida.soloSalida?'Cada golpe es una exhalación':'Sube: inhala'});
    if(!t.rapida.soloSalida) list.push({kind:'out',dur:1,say:'Baja: exhala'});
    list.push({kind:'rest',dur:1.3,say:'Respira normal'});
  }else if(t.retencion){
    list.push({kind:'in',dur:1.5,say:'Sube: inhala'},{kind:'out',dur:1.5,say:'Baja: exhala'},
      {kind:'waiting',dur:4,total:4,tick:true,soft:true,say:'Sin aire. Toca la pantalla para respirar'},{kind:'full',dur:3,total:3,tick:true,count:true,say:'Inhala hondo y sostén'},{kind:'rest',dur:1.3,say:'Respira normal'});
  }else if(t.tabla){
    list.push({kind:'rest',dur:1.3,say:'Respira normal'},{kind:'prep',dur:3,total:3,tick:true,say:'Prepárate'},{kind:'full',dur:3,total:3,tick:true,count:true,say:'Retén'});
  }else{
    list.push({kind:'bell',dur:1.3,say:'Una campana cada minuto'});
  }
  return list;
}
/* con los ojos cerrados: tocar cualquier parte de la sesión corta una retención */
$('screen-play').addEventListener('click',function(e){
  if(!P.on||P.paused||e.target.closest('button, input, label, select, details')) return;
  var s=P.steps[P.i];
  if(s && s.saltar && next()) paint();
});

/* ---------- animación de lista y ficha ---------- */
var t0=performance.now();
function idle(now){
  var t=still?2.5:(now-t0)/1000+2.5;
  if(libEl.classList.contains('is-active')){
    Array.prototype.forEach.call(libEl.querySelectorAll('canvas.pace'),function(cv){
      var c=canvas(cv,44); if(!c) return;
      var m=B.MOMENTOS[cv.getAttribute('data-i')], inh=m.r[0], exh=m.r[1], per=inh+exh, span=18, pts=[];
      var val=function(u){ var q=((u%per)+per)%per; return q<inh?ease(q/inh):1-ease((q-inh)/exh); };
      for(var k=0;k<=220;k++){ var u=t+span*k/220-span*.6; pts.push([c.w*k/220,36-val(u)*28]); }
      line(c.x,pts,'rgba(126,224,255,.5)',2);
      dot(c.x,c.w*.6,36-val(t)*28,5,((t%per)+per)%per<inh?IN:EX);
    });
  }else if(techEl.classList.contains('is-active') && current){
    var d=T[current], c, a=d.ritmo?at(d.ritmo,t):at([['in',4,0,1],['ex',6,1,0]],t);
    if($('viz-wave') && (c=canvas($('viz-wave')))) drawCycle(c,d.ritmo,a);
    if($('viz-art')) drawArt($('viz-art'),d.arte,d.rapida?quick(t,d.rapida.periodo,d.rapida.soloSalida):a);
    if($('viz-plan') && (c=canvas($('viz-plan')))) drawPlan(c,d,t);
    if($('viz-trial') && (c=canvas($('viz-trial')))) drawTrial(c,t,d.placebo);
    if($('viz-heart') && (c=canvas($('viz-heart')))) drawHeart(c,t);
  }
  requestAnimationFrame(idle);
}
requestAnimationFrame(idle);

/* ---------- rutas: #respiraciones y #r/<técnica> ----------
   La pantalla cambia de una vez al tocar; la dirección se anota aparte para que «atrás» funcione.
   Así sigue sirviendo en visores que no avisan cuando cambia la dirección. */
function route(h){
  if(P.on) stopPlay();
  if(A) A.stop();
  if(h==='#respiraciones'){ app.show('lib'); }
  else if(h.indexOf('#r/')===0 && T.hasOwnProperty(h.slice(3))){ openTech(h.slice(3)); }
  else if(libEl.classList.contains('is-active')||techEl.classList.contains('is-active')||gateEl.classList.contains('is-active')||$('screen-play').classList.contains('is-active')){ app.home(); }
}
function go(h){
  try{ history.pushState(null,'',h||location.pathname+location.search); }catch(e){}
  route(h);
}
window.addEventListener('popstate',function(){ route(location.hash); });
libEl.addEventListener('click',function(e){
  var a=e.target.closest('a[href^="#"]'); if(!a) return;
  e.preventDefault();
  var h=a.getAttribute('href'); go(h==='#'?'':h);
});

var home=$('screen-intro').querySelector('.practice');
home.insertAdjacentHTML('afterend','<button class="btn btn-secondary" id="btn-library">Más respiraciones, según tu momento</button>');
$('btn-library').addEventListener('click',function(){ go('#respiraciones'); app.track('lib_abrio',{}); });
$('lib-back').addEventListener('click',function(){ go(''); });
$('tech-back').addEventListener('click',function(){ go('#respiraciones'); });
$('gate-back').addEventListener('click',function(){ openTech(current); });
$('tab-mom').addEventListener('click',function(){ tab(false); });
$('tab-all').addEventListener('click',function(){ tab(true); });
$('play-exit').addEventListener('click',leavePlay);
$('play-exit-2').addEventListener('click',leavePlay);
$('play-close').addEventListener('click',leavePlay);
$('play-again').addEventListener('click',function(){ if(T[current].tipo==='puerta') openGate(); else startPlay(); });
$('play-resume').addEventListener('click',resumePlay);
$('play-skip').addEventListener('click',function(){ if(P.on&&next()) paint(); });
document.addEventListener('visibilitychange',function(){ if(document.hidden) pausePlay(); });
window.addEventListener('blur',pausePlay);

route(location.hash);

window.__bib={buildSteps:buildSteps,startPlay:startPlay,openTech:openTech,openGate:openGate,state:function(){ return {on:P.on,i:P.i,t:P.t,steps:P.steps.length,current:current}; },
  advance:function(sec){ if(!P.on) return; P.t+=sec; P.elapsed+=sec; while(P.on&&P.t>=P.steps[P.i].d){ if(!next()) return; } paint(); }};
})();
