/* Controles de sonido y música: una barra grande al alcance del pulgar y una hoja con los ajustes.
   El sonido en sí vive en audio.js; aquí solo se muestra y se cambia su estado. */
(function(){
'use strict';
var A=window.FibAudio;
if(!A||!A.settings||!A.change||!A.onChange) return; /* sin esa interfaz quedan los botones de audio.js */

var MUSICA=[['','Sin música'],['cuencos','Cuencos'],['handpan','Handpan'],['lluvia','Lluvia']];
var bars=[];
function get(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }
function set(k,v){ try{ localStorage.setItem(k,v); }catch(e){} }
function musicName(id){ for(var i=0;i<MUSICA.length;i++) if(MUSICA[i][0]===id) return MUSICA[i][1]; return ''; }
function lastMusic(){ var m=get('fib.musica.ultima'); return musicName(m)&&m?m:'cuencos'; }
function icon(d){ return '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="'+d+'" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'; }
var SPEAKER=icon('M4 9.5v5h3.5L12 18.5v-13L7.500 9.500zM15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11');
var NOTE=icon('M9 17.500V6l10-2v11.500M9 17.500a2.500 2.500 0 1 1-5 0a2.500 2.500 0 0 1 5 0zM19 15.500a2.500 2.500 0 1 1-5 0a2.500 2.500 0 0 1 5 0z');
var TUNE=icon('M4 7h9M17 7h3M4 17h3M11 17h9M13 7a2 2 0 1 0 4 0a2 2 0 1 0-4 0M7 17a2 2 0 1 0 4 0a2 2 0 1 0-4 0');

function summary(){
  var s=A.settings();
  return (s.sound?'Sonido activado':'Sonido apagado')+' · '+(s.music?musicName(s.music):'sin música');
}
function toggle(key){
  var s=A.settings();
  if(key==='sound') A.change({sound:!s.sound});
  else A.change({music:s.music?'':lastMusic()});
}

/* ---------- barra: dos interruptores grandes y el botón de ajustes ---------- */
function tile(key,ico,label){ return '<button type="button" class="snd-t" data-s="'+key+'" aria-pressed="false">'+ico+'<span><b>'+label+'</b><small></small></span></button>'; }
function bar(container){
  if(!container) return;
  var el=document.createElement('div');
  el.className='snd'; el.setAttribute('role','group'); el.setAttribute('aria-label','Sonido y música');
  el.innerHTML=tile('sound',SPEAKER,'Sonido')+tile('music',NOTE,'Música')+'<button type="button" class="snd-more" data-s="more" aria-label="Ajustes de sonido y música" aria-haspopup="dialog">'+TUNE+'</button>';
  el.addEventListener('click',function(e){
    var b=e.target.closest('button'); if(!b) return;
    var k=b.getAttribute('data-s');
    if(k==='more') openSheet(); else toggle(k);
    paint();
  });
  container.appendChild(el); bars.push(el); paint();
}

/* ---------- hoja de ajustes ---------- */
function sw(key,title,sub){ return '<button type="button" class="snd-row" role="switch" aria-checked="false" data-s="'+key+'"><span><b>'+title+'</b><small>'+sub+'</small></span><i aria-hidden="true"></i></button>'; }
function range(key,label){ return '<label class="snd-range" data-r="'+key+'"><span>'+label+'</span><input type="range" min="0.1" max="1" step="0.05" data-s="'+key+'"></label>'; }
function sheetHtml(){
  return '<div class="snd-sheet" id="snd-sheet">'+
    '<div class="u-group">'+sw('sound','Guía para ojos cerrados','Suena el aire al inhalar y exhalar')+sw('voice','Voz','Nombra la fase y cuenta los segundos')+range('guide','Volumen de la guía')+'</div>'+
    '<h3 id="snd-music-title">Música de fondo</h3>'+
    '<div class="snd-grid" role="radiogroup" aria-labelledby="snd-music-title">'+MUSICA.map(function(m){ return '<button type="button" role="radio" aria-checked="false" data-music="'+m[0]+'">'+m[1]+'</button>'; }).join('')+'</div>'+
    '<div class="u-group snd-gap">'+range('musicVolume','Volumen de la música')+'</div>'+
    '<div class="u-group snd-gap" data-ending>'+sw('ending','Final suave para dormir','La música baja sola al terminar')+'</div>'+
    '<button type="button" class="btn btn-secondary" data-s="done">Listo</button></div>';
}
function openSheet(){
  if(!window.FibUI) return;
  window.FibUI.sheet('Sonido y música',sheetHtml());
  var box=document.getElementById('snd-sheet');
  box.addEventListener('click',function(e){
    var b=e.target.closest('button'); if(!b||b.getAttribute('aria-disabled')==='true') return;
    var m=b.getAttribute('data-music'), k=b.getAttribute('data-s'), s=A.settings(), c={};
    if(k==='done') return window.FibUI.closeSheet();
    if(m!==null) c.music=m; else c[k]=!s[k];
    A.change(c); paint();
  });
  box.addEventListener('input',function(e){
    var k=e.target.getAttribute('data-s'), c={}; if(!k) return;
    c[k]=parseFloat(e.target.value); A.change(c); paint();
  });
  paint();
}

/* ---------- pintar el estado ---------- */
function paint(){
  var s=A.settings();
  if(s.music) set('fib.musica.ultima',s.music);
  bars=bars.filter(function(el){ return el.isConnected; });
  bars.forEach(function(el){
    var a=el.querySelector('[data-s="sound"]'), m=el.querySelector('[data-s="music"]');
    a.setAttribute('aria-pressed',String(!!s.sound)); a.querySelector('small').textContent=s.sound?'Activado':'Apagado';
    m.setAttribute('aria-pressed',String(!!s.music)); m.querySelector('small').textContent=s.music?musicName(s.music):'Apagada';
  });
  Array.prototype.forEach.call(document.querySelectorAll('[data-sound-summary]'),function(el){ el.textContent=summary(); });
  var box=document.getElementById('snd-sheet'); if(!box) return;
  ['sound','voice','ending'].forEach(function(k){
    var b=box.querySelector('[role="switch"][data-s="'+k+'"]');
    b.setAttribute('aria-checked',String(!!s[k]));
  });
  box.querySelector('[data-s="voice"]').setAttribute('aria-disabled',String(!s.sound));
  [['guide',!s.sound],['musicVolume',!s.music]].forEach(function(p){
    var i=box.querySelector('input[data-s="'+p[0]+'"]');
    if(document.activeElement!==i) i.value=String(s[p[0]]);
    i.disabled=p[1];
    i.style.setProperty('--fill',((i.value-.1)/.9*100)+'%');
  });
  Array.prototype.forEach.call(box.querySelectorAll('[data-music]'),function(b){ b.setAttribute('aria-checked',String(b.getAttribute('data-music')===s.music)); });
  box.querySelector('[data-ending]').hidden=!s.endingAvailable;
}
A.onChange(paint);

window.FibSound={bar:bar,open:openSheet,summary:summary,paint:paint};
})();
