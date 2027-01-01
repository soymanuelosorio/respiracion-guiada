/* Tono opcional, racha semanal y recordatorio en el calendario. Todo vive en el teléfono. */
(function(){
'use strict';
function get(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }
function set(k,v){ try{ localStorage.setItem(k,v); }catch(e){} }

/* ---------- tono suave por fase (apagado hasta que la persona lo encienda) ---------- */
var on=get('fib.tone')==='1', ctx=null, last='', buttons=[];
function audio(){
  if(!ctx){ var A=window.AudioContext||window.webkitAudioContext; if(!A) return null; ctx=new A(); }
  if(ctx.state==='suspended') ctx.resume().catch(function(){});
  return ctx;
}
function beep(kind,length){
  var a=audio(); if(!a) return;
  var o=a.createOscillator(), g=a.createGain(), t=a.currentTime, d=length||.9;
  o.type='sine'; o.frequency.value=kind==='in'?392:(kind==='out'?262:330);
  g.gain.setValueAtTime(.0001,t);
  g.gain.linearRampToValueAtTime(.14,t+Math.min(.08,d/4));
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
/* llamar dentro del toque en «Empezar»: iPhone solo deja sonar así */
function arm(){ last=''; if(on) audio(); }
function paintTone(){
  buttons.forEach(function(b){ b.textContent=on?'Tono: encendido':'Tono: apagado'; b.setAttribute('aria-pressed',String(on)); });
}
function toneButton(container){
  if(!container) return;
  var b=document.createElement('button');
  b.type='button'; b.className='plain tone';
  b.addEventListener('click',function(){
    on=!on; set('fib.tone',on?'1':'0'); paintTone();
    if(on) beep('in',.5);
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
  phase:phase,arm:arm,toneButton:toneButton,
  done:function(){ mark(); refresh(); },
  block:block,refresh:refresh,streak:streak,forget:function(){ forget(); refresh(); },
  reminder:reminder
};
})();
