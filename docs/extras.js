/* Tono opcional, racha semanal y recordatorio en el calendario. Todo vive en el teléfono. */
(function(){
'use strict';
function get(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }
function set(k,v){ try{ localStorage.setItem(k,v); }catch(e){} }

/* ---------- sonido opcional por fase (apagado hasta que la persona lo active) ---------- */
var on=get('fib.tone')==='1', ctx=null, last='', buttons=[];
function nothing(){}
/* En iPhone, «playback» hace que suene aunque el teléfono esté en silencio. Otros navegadores lo ignoran. */
function session(kind){ try{ if(navigator.audioSession) navigator.audioSession.type=kind; }catch(e){} }
function audio(){
  if(!ctx){
    var A=window.AudioContext||window.webkitAudioContext; if(!A) return null;
    session('playback'); ctx=new A();
  }
  /* «suspended» o «interrupted» (iPhone tras bloquear la pantalla o una llamada) */
  if(ctx.state!=='running') ctx.resume().catch(nothing);
  return ctx;
}
/* tonos por encima de 390 Hz: los parlantes de un teléfono casi no dan los graves */
var PITCH={'in':587,'out':392,'hold':494};
function beep(kind,length,delay){
  var a=audio(); if(!a) return;
  var o=a.createOscillator(), g=a.createGain(), t=a.currentTime+(delay||0), d=length||.9;
  o.type='triangle'; o.frequency.value=PITCH[kind]||PITCH.hold;
  g.gain.setValueAtTime(.0001,t);
  g.gain.linearRampToValueAtTime(.6,t+Math.min(.05,d/4));
  g.gain.exponentialRampToValueAtTime(.001,t+d);
  o.connect(g); g.connect(a.destination); o.start(t); o.stop(t+d+.05);
}
/* kind: 'in', 'out' o 'hold'. Suena solo cuando cambia. */
function phase(kind,length){
  if(kind===last) return; last=kind;
  if(!on) return;
  beep(kind,length);
  if(navigator.vibrate) navigator.vibrate(kind==='in'?40:[20,60,20]);
}
/* se llama dentro del toque en «Empezar» (iPhone solo deja sonar así) y da un primer aviso audible */
function arm(){ last=''; if(on){ session('playback'); beep('hold',.5); } }
function end(){ if(on){ beep('hold',.7); beep('in',1.4,.35); } }
/* si el teléfono suspendió el sonido, cualquier toque lo despierta */
document.addEventListener('click',function(){ if(on && ctx && ctx.state!=='running') ctx.resume().catch(nothing); },true);
function paintTone(){
  buttons.forEach(function(b){ b.textContent=on?'Sonido: activado':'Sonido: desactivado'; b.setAttribute('aria-pressed',String(on)); });
}
function toneButton(container){
  if(!container) return;
  var b=document.createElement('button');
  b.type='button'; b.className='plain tone';
  b.addEventListener('click',function(){
    on=!on; set('fib.tone',on?'1':'0'); paintTone();
    if(on){ session('playback'); beep('in',.6); } else session('auto');
  });
  container.appendChild(b); buttons.push(b); paintTone();
}

/* ---------- racha: semanas seguidas (de lunes a domingo) con al menos una sesión ---------- */
function week(date){
  var d=date||new Date();
  return Math.floor((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5+3)/7);
}
function weeks(){
  try{ var a=JSON.parse(get('fib.weeks')||'[]'); return Array.isArray(a)?a:[]; }catch(e){ return []; }
}
function mark(){
  var a=weeks(), w=week();
  if(a.indexOf(w)<0){ a.push(w); set('fib.weeks',JSON.stringify(a.slice(-104))); }
}
function streak(){
  var a=weeks(), w=week(), n=0;
  if(a.indexOf(w)<0) w--;
  while(a.indexOf(w)>=0){ n++; w--; }
  return n;
}
function streakText(){
  var n=streak();
  if(!n) return 'Respira una vez esta semana y empieza tu racha.';
  return n===1?'Llevas 1 semana con práctica. Vuelve la próxima para sumar.':'Llevas '+n+' semanas seguidas con práctica.';
}
function forget(){ set('fib.weeks','[]'); }

/* ---------- recordatorio: un archivo .ics que abre el calendario del teléfono ---------- */
function two(n){ return (n<10?'0':'')+n; }
function local(d){ return ''+d.getFullYear()+two(d.getMonth()+1)+two(d.getDate())+'T'+two(d.getHours())+two(d.getMinutes())+'00'; }
function reminder(url){
  var d=new Date(); d.setDate(d.getDate()+7); d.setMinutes(Math.floor(d.getMinutes()/15)*15,0,0);
  var stamp=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d+Z$/,'Z');
  return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//respiracion-guiada//ES','BEGIN:VEVENT',
    'UID:respirar-'+Date.now()+'@respiracion-guiada','DTSTAMP:'+stamp,'DTSTART:'+local(d),'DURATION:PT5M',
    'RRULE:FREQ=WEEKLY;COUNT=26','SUMMARY:Respirar un momento','DESCRIPTION:'+url,'URL:'+url,
    'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:Respirar un momento','TRIGGER:PT0M','END:VALARM',
    'END:VEVENT','END:VCALENDAR',''].join('\r\n');
}
function addReminder(){
  var url=location.origin+location.pathname.replace(/index\.html$/,'');
  var blob=new Blob([reminder(url)],{type:'text/calendar'});
  var href=URL.createObjectURL(blob), a=document.createElement('a');
  a.href=href; a.download='respirar.ics';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(function(){ URL.revokeObjectURL(href); },60000);
}
/* bloque con la racha y el botón, para pegar al final de una pantalla */
var blocks=[];
function block(container,before){
  if(!container) return;
  var box=document.createElement('div'); box.className='streak';
  var p=document.createElement('p'); p.className='footnote';
  var b=document.createElement('button'); b.type='button'; b.className='plain';
  b.textContent='Recordármelo cada semana en mi calendario';
  b.addEventListener('click',addReminder);
  box.appendChild(p); box.appendChild(b);
  container.insertBefore(box,before||null);
  blocks.push(p); refresh();
}
function refresh(){ blocks.forEach(function(p){ p.textContent=streakText(); }); }

window.FibExtras={
  phase:phase,arm:arm,end:end,toneButton:toneButton,
  done:function(){ mark(); refresh(); },
  block:block,refresh:refresh,streak:streak,forget:function(){ forget(); refresh(); },
  reminder:reminder
};
})();
