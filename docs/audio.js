/* Guía sonora para respirar con los ojos cerrados. Todo se genera en el teléfono (sin archivos ni conexión).
   Inhalar y exhalar suenan a aire y duran exactamente la fase; retener es un tono suave y quieto.
   Con voz, además se nombra la fase y se dice cada número a la vez que aparece en pantalla. */
(function(){
'use strict';
function get(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }
function set(k,v){ try{ localStorage.setItem(k,v); }catch(e){} }
function nothing(){}

var on=get('fib.tone')==='1', voiceOn=get('fib.voz')!=='0', forced=false;
var vol=parseFloat(get('fib.vol')); if(!(vol>=.1&&vol<=1)) vol=.7;
var ctx=null, master=null, air=null, live=[], lastKey=null, buttons=[], timers=[], demos=[];
function active(){ return on||forced; }
/* música de fondo: opcional, con su propio volumen, independiente de la guía */
var music=get('fib.musica')||'', mvol=parseFloat(get('fib.musica.vol'));
if(music!=='cuencos'&&music!=='handpan'&&music!=='lluvia') music='';
if(!(mvol>=.1&&mvol<=1)) mvol=.25;
var direct=0, last='', turn=0;
var probe=null;
var pending=null, fading=null;
var bus=null, notes=[], next=null, preview=null, running=false, step=0;
/* ---------- mezcla: la voz manda; el aire y la música le hacen sitio ---------- */
var airBus=null, toneBus=null;
function withVoice(){ return voiceOn && (on||forced); }
function airLevel(){ return withVoice()?.22:.5; }    /* el soplo es ruido: fuerte, tapa las palabras */
function toneLevel(){ return withVoice()?.5:.8; }    /* retener, campanas y zumbido */
function musicLevel(){ return mvol*(on&&voiceOn?.6:1); }
function mix(){
  if(airBus) airBus.gain.value=airLevel();
  if(toneBus) toneBus.gain.value=toneLevel();
  if(bus&&running) bus.gain.value=musicLevel();
}
function airOut(){ if(!airBus){ airBus=ctx.createGain(); airBus.gain.value=airLevel(); airBus.connect(master); if(probe) probe('aire',airBus); } return airBus; }
function toneOut(){ if(!toneBus){ toneBus=ctx.createGain(); toneBus.gain.value=toneLevel(); toneBus.connect(master); } return toneBus; }

/* En iPhone, «playback» hace que suene aunque el teléfono esté en silencio. Otros navegadores lo ignoran. */
function session(kind){ try{ if(navigator.audioSession) navigator.audioSession.type=kind; }catch(e){} }
function audio(){
  if(!ctx){
    var A=window.AudioContext||window.webkitAudioContext; if(!A) return null;
    /* «balanced»: poco retraso para que la voz siga a la pantalla, sin quedarse sin colchón */
    session('playback'); try{ ctx=new A({latencyHint:'balanced'}); }catch(e){ ctx=new A(); }
    born=Date.now();
    master=ctx.createGain(); master.gain.value=vol; master.connect(ctx.destination);
    if(probe) probe('guia',master);
  }
  /* «suspended» o «interrupted» (iPhone tras bloquear la pantalla o una llamada) */
  if(ctx.state!=='running') ctx.resume().catch(nothing);
  return ctx;
}

/* ruido «rosa» (suave, como aire): 4 segundos que se repiten */
var samples=null; /* el cálculo se hace una vez; cada sesión solo lo copia */
function noise(){
  if(air) return air;
  var n=Math.floor(ctx.sampleRate*4), buf=ctx.createBuffer(1,n,ctx.sampleRate), d=buf.getChannelData(0);
  if(!samples || samples.length!==n){
    samples=new Float32Array(n);
    var b0=0,b1=0,b2=0, seed=7;
    for(var i=0;i<n;i++){
      seed=(seed*16807)%2147483647; var w=seed/1073741823.5-1;
      b0=.99765*b0+w*.0990460; b1=.96300*b1+w*.2965164; b2=.57000*b2+w*1.0526913;
      samples[i]=(b0+b1+b2+w*.1848)*.18;
    }
  }
  d.set(samples);
  air=buf; return air;
}

/* valor de una curva [[fracción,valor],…] */
function curve(points,f){
  for(var i=1;i<points.length;i++) if(f<=points[i][0]){ var a=points[i-1], b=points[i]; return a[1]+(b[1]-a[1])*(f-a[0])/(b[0]-a[0]); }
  return points[points.length-1][1];
}
/* volumen a lo largo de la fase; «f» = parte ya transcurrida (al reanudar) */
function shape(gain,t,d,points,peak,f){
  var total=d/(1-f);
  gain.setValueAtTime(.0001,t);
  if(f>0) gain.linearRampToValueAtTime(Math.max(.0001,curve(points,f)*peak),t+Math.min(.15,d*.3));
  points.forEach(function(p){ var at=(p[0]-f)*total; if(at>(f>0?Math.min(.15,d*.3):0)) gain.linearRampToValueAtTime(Math.max(.0001,p[1]*peak),t+at); });
}
/* el aire se sostiene toda la fase y solo se apaga al final: así se sabe cuánto falta */
var SWELL=[[0,0],[.08,.7],[.8,1],[.94,.85],[1,0]];   /* inhalar: crece */
var RELEASE=[[0,0],[.06,1],[.75,.85],[.94,.6],[1,0]]; /* exhalar: baja apenas */
var PUFF=[[0,0],[.18,1],[1,0]];

function connect(source,filter,g,pan,out){
  if(filter){ source.connect(filter); filter.connect(g); } else source.connect(g);
  if(pan && ctx.createStereoPanner){ var p=ctx.createStereoPanner(); p.pan.value=pan; g.connect(p); p.connect(out); }
  else g.connect(out);
}
function keep(source,g){ var item={s:source,g:g}; live.push(item); source.onended=function(){ var i=live.indexOf(item); if(i>=0) live.splice(i,1); }; }

/* soplo de aire: el filtro sube al inhalar y baja al exhalar */
function breath(o){
  if(!audio()) return;
  var t=ctx.currentTime+(o.delay||0), d=Math.max(.15,o.dur), f=o.done||0;
  var src=ctx.createBufferSource(), filter=ctx.createBiquadFilter(), g=ctx.createGain();
  src.buffer=noise(); src.loop=true;
  filter.type='bandpass'; filter.Q.value=o.q;
  filter.frequency.setValueAtTime(o.f0+(o.f1-o.f0)*f,t);
  filter.frequency.linearRampToValueAtTime(o.f1,t+d);
  shape(g.gain,t,d,o.shape,o.peak,f);
  connect(src,filter,g,o.pan,airOut());
  src.start(t,Math.random()*3); src.stop(t+d+.05); keep(src,g);
}
/* nota suave (retención y campanas) */
function tone(o){
  if(!audio()) return;
  var t=ctx.currentTime+(o.delay||0), d=Math.max(.2,o.dur);
  var osc=ctx.createOscillator(), g=ctx.createGain();
  osc.type=o.type||'sine'; osc.frequency.setValueAtTime(o.f,t);
  shape(g.gain,t,d,o.shape,o.peak,0);
  connect(osc,null,g,0,toneOut());
  osc.start(t); osc.stop(t+d+.05); keep(osc,g);
}
var STRIKE=[[0,0],[.02,1],[.25,.4],[1,0]];
function bell(freq,delay,peak){ tone({f:freq,dur:1.8,delay:delay,peak:peak||.16,shape:STRIKE}); tone({f:freq*2,dur:1,delay:delay,peak:(peak||.16)*.2,shape:STRIKE}); }
/* retener: dos notas quietas, distintas del sonido del aire */
function pad(freq,d,peak){
  var flat=[[0,0],[Math.min(.4,.5/d),1],[1-Math.min(.4,.6/d),.85],[1,0]];
  tone({f:freq,dur:d,peak:peak,shape:flat}); tone({f:freq*1.5,dur:d,peak:peak*.45,shape:flat});
}
/* zumbido de la abeja */
function hum(d,done){
  if(!audio()) return;
  var t=ctx.currentTime;
  var osc=ctx.createOscillator(), filter=ctx.createBiquadFilter(), g=ctx.createGain(), lfo=ctx.createOscillator(), depth=ctx.createGain();
  osc.type='sawtooth'; osc.frequency.setValueAtTime(196,t);
  filter.type='lowpass'; filter.frequency.value=700; filter.Q.value=.7;
  shape(g.gain,t,d,[[0,0],[.1,1],[.8,.8],[1,0]],.13,done);
  lfo.frequency.value=26; depth.gain.value=.025; lfo.connect(depth); depth.connect(g.gain);
  connect(osc,filter,g,0,toneOut());
  osc.start(t); osc.stop(t+d+.05); lfo.start(t); lfo.stop(t+d+.05); keep(osc,g); keep(lfo,depth);
}

/* calla lo que suene, con un fundido corto para que no haga «clic» */
function silence(){
  timers.splice(0).forEach(clearTimeout);
  if(!ctx) return;
  var t=ctx.currentTime;
  live.splice(0).forEach(function(n){
    try{ n.g.gain.cancelScheduledValues(t); n.g.gain.setTargetAtTime(0,t,.04); n.s.stop(t+.2); }catch(e){}
  });
}
function later(seconds,fn){ timers.push(setTimeout(fn,seconds*1000)); }
/* cómo suena el aire según por dónde pasa */
var AIR={
  nose:{in:[700,1600,.8,1.1],out:[1300,700,.7,1.15]},
  mouth:{in:[2000,2900,1.1,.7],out:[1200,600,.6,1.25]},
  lips:{in:[700,1600,.8,1.1],out:[1900,1300,2,1.2]},
  ocean:{in:[500,1000,2.6,1.9],out:[1000,500,2.6,1.9]}
};
function play(s){
  if(!audio()) return;
  var d=s.dur||1, total=s.total||d, done=Math.max(0,total-d), f=total?done/total:0;
  var k=AIR[s.air]||AIR.nose, a;
  if(s.kind==='in'){ a=k.in; breath({dur:d,done:f,f0:a[0],f1:a[1],q:a[2],peak:1.4*a[3],shape:SWELL,pan:s.pan}); }
  else if(s.kind==='out'){
    if(s.hum) hum(d,f);
    else{ a=k.out; breath({dur:d,done:f,f0:a[0],f1:a[1],q:a[2],peak:1.4*a[3],shape:RELEASE,pan:s.pan}); }
  }
  else if(s.kind==='sip') breath({dur:Math.min(.8,d),f0:1200,f1:2000,q:1,peak:.6,shape:PUFF});
  else if(s.kind==='punch') breath({dur:.25,f0:1500,f1:800,q:.9,peak:.8,shape:PUFF});
  else if(s.kind==='full') pad(528,d,.11);
  else if(s.kind==='empty') pad(396,d,.12);
  else if(s.kind==='waiting') pad(396,d,.055);
  else if(s.kind==='rest') bell(528);
  else if(s.kind==='bell') bell(528);
  else if(s.kind==='prep') for(var i=0;i<d-.25;i++) bell(660,i,.08);
}

/* ---------- música de fondo, sintetizada aquí (sin grabaciones) ---------- */
/* una nota: varios armónicos que se apagan solos */
function note(f,parts,decay,peak,hold){
  var t=ctx.currentTime+.05;
  parts.forEach(function(p){
    var osc=ctx.createOscillator(), g=ctx.createGain(), end=t+decay*p[2];
    osc.type='sine'; osc.frequency.setValueAtTime(f*p[0]+(p[3]||0),t);
    g.gain.setValueAtTime(.0001,t);
    g.gain.linearRampToValueAtTime(peak*p[1],t+.012);
    /* hold: la cola se queda audible hasta el golpe siguiente, sin huecos de silencio */
    if(hold) g.gain.exponentialRampToValueAtTime(peak*p[1]*hold,t+decay*p[2]*.55);
    g.gain.exponentialRampToValueAtTime(.0001,end);
    osc.connect(g); g.connect(bus); osc.start(t); osc.stop(end+.05);
    var item={s:osc,g:g}; notes.push(item);
    osc.onended=function(){ var i=notes.indexOf(item); if(i>=0) notes.splice(i,1); };
  });
}
/* cuencos tibetanos: pocos golpes, muy largos, con el «batido» de dos notas casi iguales */
var BOWL=[[1,1,1],[1,.8,1,1.3],[2.71,.45,.7],[5.1,.16,.4]];
var BOWLS=[220,293.7,261.6,329.6,196,246.9];
/* handpan: notas cortas y redondas de una escala menor, sin compás fijo para no confundir la respiración */
var PAN=[[1,1,1],[2,.5,.6],[3,.22,.4]];
var SCALE=[146.8,220,233.1,261.6,293.7,329.6,349.2,392,440];
var WALK=[0,4,1,5,3,7,2,6,4,8,5,3,1,4,6,2];
/* lluvia: dos soplos de ruido que se repiten a distinto ritmo, y gotas sueltas muy bajas */
function rain(){
  var t=ctx.currentTime;
  [1,.83].forEach(function(rate,i){
    var src=ctx.createBufferSource(), high=ctx.createBiquadFilter(), low=ctx.createBiquadFilter(), g=ctx.createGain();
    src.buffer=noise(); src.loop=true; if(src.playbackRate) src.playbackRate.value=rate;
    high.type='highpass'; high.frequency.value=i?900:350;
    low.type='lowpass'; low.frequency.value=i?6500:2800;
    g.gain.setValueAtTime(.0001,t); g.gain.linearRampToValueAtTime(i?.35:.55,t+2.5);
    src.connect(high); high.connect(low); low.connect(g); g.connect(bus);
    src.start(t,i*1.7); notes.push({s:src,g:g});
  });
}
function playMusic(){
  var wait;
  if(music==='lluvia'){
    if(!step) rain();
    note(1500+Math.random()*2200,[[1,1,1]],.07,.04+Math.random()*.05);
    wait=.12+Math.random()*.4;
  }else if(music==='cuencos'){
    note(BOWLS[step%BOWLS.length],BOWL,13,.18,.3);
    wait=5+(step%3)*.8;
  }else{
    var i=step%WALK.length;
    note(step%8===0?SCALE[0]:SCALE[WALK[i]],PAN,2.6,.24);
    wait=[1.1,.8,1.7,.9,1.3,2.4,.9,1.5][step%8];
  }
  step++;
  next=setTimeout(playMusic,wait*1000);
}
function stopMusic(){
  clearTimeout(next); next=null; clearTimeout(preview); preview=null;
  clearTimeout(pending); pending=null; clearTimeout(fading); fading=null;
  if(!ctx) return;
  var t=ctx.currentTime;
  notes.splice(0).forEach(function(n){ try{ n.g.gain.cancelScheduledValues(t); n.g.gain.setTargetAtTime(0,t,.15); n.s.stop(t+.8); }catch(e){} });
}
function startMusic(){
  stopMusic();
  if(!music) return;
  session('playback'); if(!audio()) return;
  if(!bus){ bus=ctx.createGain(); bus.connect(ctx.destination); if(probe) probe('musica',bus); }
  if(bus.gain.cancelScheduledValues) bus.gain.cancelScheduledValues(ctx.currentTime);
  bus.gain.value=musicLevel();
  step=0; playMusic();
}
/* la música baja durante medio minuto en vez de cortarse */
function fadeMusic(){
  if(!music) return;
  if(!next) startMusic();
  if(!ctx||!bus) return;
  var t=ctx.currentTime;
  bus.gain.cancelScheduledValues(t); bus.gain.setValueAtTime(musicLevel(),t); bus.gain.linearRampToValueAtTime(.0001,t+30);
  fading=setTimeout(stopMusic,30500);
}

/* ---------- final suave para las respiraciones de dormir ---------- */
var gentle=get('fib.final'); /* sin elegir: suave de noche (7 p. m. a 5 a. m.) */
function gentleOn(){ if(gentle==='1') return true; if(gentle==='0') return false; var h=new Date().getHours(); return h>=19||h<5; }
function sleeping(){
  var run=document.getElementById&&document.getElementById('screen-run');
  if(run && run.classList.contains('is-active')) return false;
  var id=window.__bib&&window.__bib.state().current, B=window.BIB;
  if(!id||!B) return false;
  return B.MOMENTOS.some(function(m){ return m.n==='Me voy a dormir' && m.t.some(function(x){ return x[0]===id; }); });
}
function chooseMusic(kind){
  music=kind; set('fib.musica',kind); paintButtons();
  startMusic();
  /* fuera de una sesión suena unos segundos, para elegir */
  if(!running&&music) preview=setTimeout(stopMusic,8000);
}

/* ---------- voz en español ----------
   Grabada de antemano (voz.js dice dónde empieza cada frase) y tocada por el mismo reloj que el resto del sonido,
   así arranca al instante y nada se queda en cola. La voz del teléfono solo se usa si el archivo no carga. */
var clips=null, loading=false, waiting=null, voiceBus=null, talking=null;
function loadVoice(){
  var V=window.VOZ, Off=window.OfflineAudioContext||window.webkitOfflineAudioContext;
  if(clips||loading||!V||!window.fetch||!Off) return;
  loading=true;
  var done=function(buffer){
    clips=buffer; loading=false;
    var w=waiting; waiting=null;
    if(w && Date.now()-w.at<600) say(w.text); /* tarde ya no: la pantalla va por otra cosa */
  };
  var failed=function(){ loading=false; waiting=null; };
  fetch(V.file).then(function(r){ if(!r.ok) throw new Error('voz'); return r.arrayBuffer(); })
    .then(function(data){ return new Promise(function(ok,no){ var p=new Off(1,1,24000).decodeAudioData(data,ok,no); if(p&&p.catch) p.catch(nothing); }); })
    .then(done).catch(failed);
}
function canSpeak(){ return active() && voiceOn; }
/* una frase nueva calla la anterior; un número nunca pisa una frase que aún está sonando: se salta */
function say(text){
  if(!text || !canSpeak()) return;
  var number=/^\d+$/.test(text);
  if(!clips){
    if(loading){ waiting={text:text,at:Date.now()}; return; }
    loadVoice(); phoneVoice(text,number); return;
  }
  var c=window.VOZ.clips[text];
  if(!c){ phoneVoice(text,number); return; }
  if(!audio()) return;
  if(number && talking && talking.phrase && ctx.currentTime<talking.ends-.2) return;
  stopClip();
  if(!voiceBus){ voiceBus=ctx.createGain(); voiceBus.gain.value=1.3; voiceBus.connect(master); if(probe) probe('voz',voiceBus); }
  var src=ctx.createBufferSource(), g=ctx.createGain(), t=ctx.currentTime;
  src.buffer=clips; src.connect(g); g.connect(voiceBus);
  src.start(t,c[0],c[1]);
  var mine=talking={s:src,g:g,phrase:!number,ends:t+c[1]};
  src.onended=function(){ if(talking===mine) talking=null; };
}
function stopClip(){
  if(!talking||!ctx) return;
  var t=ctx.currentTime;
  try{ talking.g.gain.setTargetAtTime(0,t,.015); talking.s.stop(t+.06); }catch(e){}
  talking=null;
}
/* respaldo: la voz del teléfono. Se cancela lo anterior para que nunca haya cola */
var chosen=null, watching=false;
function spanish(synth){
  if(chosen) return chosen;
  if(!watching && synth.addEventListener){ watching=true; synth.addEventListener('voiceschanged',function(){ chosen=null; }); }
  var voices=synth.getVoices?synth.getVoices():[];
  ['es-CO','es-US','es-MX','es-ES','es'].some(function(code){
    chosen=voices.filter(function(v){ return String(v.lang).replace('_','-').indexOf(code)===0; })[0]||null;
    return !!chosen;
  });
  return chosen;
}
function phoneVoice(text,number){
  var synth=window.speechSynthesis;
  if(!synth || !window.SpeechSynthesisUtterance) return;
  try{
    if(number && (synth.speaking||synth.pending)) return;
    var u=new window.SpeechSynthesisUtterance(text), pick=spanish(synth);
    if(pick){ u.voice=pick; u.lang=pick.lang; } else u.lang='es-ES';
    u.rate=1.05; u.volume=vol;
    if(!number) synth.cancel();
    synth.speak(u);
  }catch(e){}
}
function hush(){ waiting=null; stopClip(); try{ if(window.speechSynthesis) window.speechSynthesis.cancel(); }catch(e){} }

/* ---------- la cuenta: la pantalla avisa qué segundo está mostrando y la voz dice ese ---------- */
var counted=null, shownSecond=null;
function tick(left){
  if(left===shownSecond) return; shownSecond=left;
  var s=counted;
  if(!s || !s.tick || !canSpeak()) return;
  if(left>=Math.ceil((s.total||s.dur)-.01)) return; /* el primer segundo es para el nombre de la fase */
  if(s.kind==='prep'||s.count) say(String(left));
  else if(s.soft && left===10) say('Quedan diez');
}

/* ---------- lo que usan las sesiones ---------- */
/* suena solo cuando cambia la clave; dur = segundos que le quedan a la fase */
function cue(key,spec,bridged){
  if(!bridged) direct=Date.now();
  /* tras una pausa, el primer aviso de fase trae de vuelta la música */
  if(!running){ running=true; startMusic(); }
  if(key===lastKey) return; lastKey=key;
  counted=spec; shownSecond=null;
  if(!active()) return;
  silence(); play(spec); say(spec.say);
  if(navigator.vibrate && (spec.kind==='in'||spec.kind==='out')) navigator.vibrate(spec.kind==='in'?40:[20,60,20]);
}
/* dentro del toque en «Empezar»: iPhone solo deja sonar así */
/* iPhone a veces deja mudo o congelado un contexto ya usado: cada sesión estrena uno */
function fresh(){
  if(!ctx) return;
  silence(); stopMusic();
  var old=ctx; ctx=null; master=null; air=null; bus=null; voiceBus=null; airBus=null; toneBus=null; talking=null;
  try{ if(old.close) old.close().catch(nothing); }catch(e){}
}
var seen=0, stuck=0, rescue=null, born=0;
function showRescue(show){
  if(!show){ if(rescue&&rescue.isConnected) rescue.remove(); return; }
  if(!rescue){
    rescue=document.createElement('button'); rescue.type='button'; rescue.id='sound-rescue';
    rescue.textContent='El sonido se cortó. Toca para volver a oírlo';
    rescue.style.cssText='position:fixed;left:16px;right:16px;bottom:96px;z-index:90;min-height:48px;border:0;border-radius:14px;background:#7ee0ff;color:#04121a;font:600 15px system-ui';
    rescue.addEventListener('click',function(){ showRescue(false); stuck=0; fresh(); lastKey=null; audio(); startMusic(); });
  }
  if(!rescue.isConnected) document.body.appendChild(rescue);
}
/* cada segundo: si el reloj del sonido no avanza durante una sesión, se intenta revivir */
setInterval(function(){
  if(!running||!ctx||!(on||music)||document.hidden){ stuck=0; showRescue(false); return; }
  var c=ctx, t=c.currentTime, fine=c.state==='running'&&t>seen; seen=t;
  if(fine){ stuck=0; showRescue(false); return; }
  if(Date.now()-born<3000) return; /* recién creado: todavía puede estar arrancando */
  stuck++;
  if(stuck>=2 && c.suspend) c.suspend().then(function(){ return c.resume(); }).catch(nothing);
  if(stuck>=3) showRescue(true);
},1000);

function arm(){
  clearDemo(); lastKey=null; running=true; seen=0; stuck=0;
  fresh();
  paintButtons();
  startMusic();
  if(!on) return;
  session('playback'); audio();
  if(voiceOn) loadVoice();
  /* por si hiciera falta la voz del teléfono: iPhone solo la deja hablar si se usó una vez dentro del toque */
  if(voiceOn && !clips && window.speechSynthesis && window.SpeechSynthesisUtterance){
    try{ var u=new window.SpeechSynthesisUtterance(' '); u.volume=0; window.speechSynthesis.speak(u); }catch(e){}
  }
}
function quiet(){ clearDemo(); lastKey=null; counted=null; silence(); hush(); }
function stop(){
  running=false; quiet();
  clearTimeout(pending); pending=setTimeout(stopMusic,0); /* si enseguida llega end() suave, la música no se corta */
}
function end(){
  lastKey=null;
  if(sleeping()&&gentleOn()){
    clearTimeout(pending); pending=null; hush(); fadeMusic();
    if(active()){ silence(); bell(396,.4,.07); }
    return;
  }
  if(!active()) return;
  silence(); bell(528); bell(660,.7);
  say('Terminamos. Respira normal antes de levantarte.');
}
/* si el teléfono suspendió el sonido, cualquier toque lo despierta */
document.addEventListener('click',function(){ if((active()||music) && ctx && ctx.state!=='running') ctx.resume().catch(nothing); },true);

/* ---------- «Escuchar las señales» ---------- */
function clearDemo(){ demos.splice(0).forEach(clearTimeout); forced=false; }
function demo(list){
  stop(); forced=true; session('playback'); audio(); mix();
  var at=0;
  list.forEach(function(s,i){
    var run=function(){
      silence(); play(s); say(s.say);
      if(s.tick && (s.count||s.kind==='prep')) for(var k=1;k<s.total;k++) (function(k){ demos.push(setTimeout(function(){ say(String(s.total-k)); },k*1000)); })(k);
    };
    if(!i) run(); else demos.push(setTimeout(run,at*1000));
    at+=(s.dur||1)+.9;
  });
  demos.push(setTimeout(function(){ silence(); forced=false; },at*1000));
}

/* ---------- botones y volumen ---------- */
function paintButtons(){
  buttons=buttons.filter(function(b){ return b.el.isConnected!==false; });
  buttons.forEach(function(b){
    if(b.kind==='volume'){ b.input.value=String(vol); b.el.hidden=!on; return; }
    if(b.kind==='music'){ b.input.value=music; return; }
    if(b.kind==='gentle'){
      var soft=gentleOn(); b.el.hidden=!sleeping();
      b.el.textContent=soft?'Final para dormir: activado':'Final para dormir: desactivado';
      b.el.setAttribute('aria-pressed',String(soft)); return;
    }
    if(b.kind==='mvolume'){ b.input.value=String(mvol); b.el.hidden=!music; return; }
    var value=b.kind==='sound'?on:voiceOn;
    b.el.textContent=b.kind==='sound'?(value?'Sonido: activado':'Sonido: desactivado'):(value?'Voz: activada':'Voz: desactivada');
    b.el.setAttribute('aria-pressed',String(value));
    if(b.kind==='voice') b.el.hidden=!on;
  });
  listeners.forEach(function(fn){ try{ fn(settings()); }catch(e){} });
}

/* ---------- ajustes, para controles dibujados fuera de este archivo ---------- */
var listeners=[];
function settings(){ return {sound:on,voice:voiceOn,guide:vol,music:music,musicVolume:mvol,ending:gentleOn(),endingAvailable:sleeping()}; }
function onChange(fn){ if(typeof fn==='function') listeners.push(fn); }
function setSound(value){
  on=value; set('fib.tone',on?'1':'0'); paintButtons();
  mix();
  quiet(); /* al activarlo a mitad de sesión, la fase actual suena en el acto */
  if(on){ session('playback'); audio(); if(voiceOn) loadVoice(); bell(528); say('Sonido activado'); }
  else session('auto');
}
function setVoice(value){
  voiceOn=value; set('fib.voz',voiceOn?'1':'0'); mix(); paintButtons();
  if(voiceOn){ loadVoice(); say('Voz activada'); } else hush();
}
function setGuide(v){ vol=v>=.1&&v<=1?v:.7; set('fib.vol',String(vol)); if(master) master.gain.value=vol; }
function setMusicVolume(v){ mvol=v>=.1&&v<=1?v:.25; set('fib.musica.vol',String(mvol)); if(bus) bus.gain.value=musicLevel(); }
function setEnding(value){ gentle=value?'1':'0'; set('fib.final',gentle); paintButtons(); }
/* llamar dentro del toque: iPhone solo deja sonar así */
function change(p){
  if(!p) return;
  if('sound' in p && !!p.sound!==on) setSound(!!p.sound);
  if('voice' in p && !!p.voice!==voiceOn) setVoice(!!p.voice);
  if('guide' in p) setGuide(parseFloat(p.guide));
  if('musicVolume' in p) setMusicVolume(parseFloat(p.musicVolume));
  if('music' in p){ var kind=/^(cuencos|handpan|lluvia)$/.test(p.music)?p.music:''; if(kind!==music) chooseMusic(kind); }
  if('ending' in p) setEnding(!!p.ending);
  paintButtons();
}
function button(container,kind,onClick){
  var el=document.createElement('button');
  el.type='button'; el.className='plain tone tone-'+kind;
  el.addEventListener('click',onClick);
  container.appendChild(el); buttons.push({el:el,kind:kind});
}
function slider(container,kind,label,value,onInput){
  var el=document.createElement('label'), text=document.createElement('span'), input=document.createElement('input');
  el.className='volume volume-'+kind; text.textContent=label;
  input.type='range'; input.min='0.1'; input.max='1'; input.step='0.05'; input.value=String(value);
  input.addEventListener('input',function(){ onInput(parseFloat(input.value)); paintButtons(); });
  el.appendChild(text); el.appendChild(input);
  container.appendChild(el); buttons.push({el:el,kind:kind,input:input});
}
function picker(container){
  var el=document.createElement('label'), text=document.createElement('span'), input=document.createElement('select');
  el.className='volume music'; text.textContent='Música';
  [['','Sin música'],['cuencos','Cuencos tibetanos'],['handpan','Handpan'],['lluvia','Lluvia suave']].forEach(function(o){
    var opt=document.createElement('option'); opt.value=o[0]; opt.textContent=o[1]; input.appendChild(opt);
  });
  input.value=music;
  input.addEventListener('change',function(){ chooseMusic(input.value); });
  el.appendChild(text); el.appendChild(input);
  container.appendChild(el); buttons.push({el:el,kind:'music',input:input});
}
/* compact: en la pantalla de la sesión va plegado para no tapar la animación */
function controls(container,compact){
  if(!container) return;
  if(compact){
    var box=document.createElement('details'), title=document.createElement('summary'), body=document.createElement('div');
    box.className='audio-panel'; title.textContent='Sonido y música'; body.className='audio-panel-body';
    box.appendChild(title); box.appendChild(body); container.appendChild(box); container=body;
  }
  button(container,'sound',function(){ setSound(!on); });
  button(container,'voice',function(){ setVoice(!voiceOn); });
  slider(container,'volume','Volumen guía',vol,setGuide);
  picker(container);
  slider(container,'mvolume','Volumen música',mvol,setMusicVolume);
  button(container,'gentle',function(){ setEnding(!gentleOn()); });
  paintButtons();
  setTimeout(paintButtons,0); /* al abrir por enlace directo, la técnica actual aún no está lista */
}

/* puente para pantallas que aún avisan solo el cambio de fase; si ya usan cue(), no hace nada */
function phase(kind){
  if(Date.now()-direct<1500) return;
  if(kind!==last){ last=kind; turn++; }
  cue('p'+turn,{kind:kind==='hold'?'full':kind,dur:4,say:kind==='in'?'Inhala':(kind==='out'?'Exhala':'Sostén')},true);
}

/* ---------- medidor, solo con ?medir en la dirección: muestra el volumen que de verdad sale ---------- */
function meter(){
  var taps={}, peaks={}, second=0, n=0, box=document.createElement('pre'), errors=[];
  box.id='medidor'; box.style.cssText='position:fixed;left:0;top:56px;z-index:99;margin:0;padding:4px;font:10px/12px monospace;color:#0f0;background:rgba(0,0,0,.8);pointer-events:none';
  var lines=[];
  function add(line){ lines.push(line); if(lines.length>45) lines.shift(); if(!box.isConnected) document.body.appendChild(box); box.textContent=lines.join('\n'); }
  window.addEventListener('error',function(e){ add('ERROR '+e.message+' '+(e.lineno||'')); });
  setInterval(function(){
    Object.keys(taps).forEach(function(k){
      var a=taps[k], d=new Float32Array(a.fftSize), sum=0; a.getFloatTimeDomainData(d);
      for(var i=0;i<d.length;i++) sum+=d[i]*d[i];
      var v=Math.round(Math.sqrt(sum/d.length)*1000), p=peaks[k]||(peaks[k]=[v,v]);
      p[0]=Math.min(p[0],v); p[1]=Math.max(p[1],v);
    });
    if(++n%10) return;
    second++;
    var word=(document.querySelector('.screen.is-active .phase, .screen.is-active #play-word')||{}).textContent||'-';
    var show=function(k){ return peaks[k]?peaks[k][0]+'-'+peaks[k][1]:'x'; };
    add(second+'s guia '+show('guia')+' aire '+show('aire')+' voz '+show('voz')+' musica '+show('musica')+' '+(ctx?ctx.state+' t='+ctx.currentTime.toFixed(0):'sin-ctx')+(window.speechSynthesis&&window.speechSynthesis.speaking?' voz':'')+' '+word);
    peaks={};
  },100);
  work(add,box);
  /* desfase voz-pantalla: milisegundos entre que cambia el número y que la voz empieza a sonar */
  var number=null, changed=0, sounding=false, raf=window.requestAnimationFrame.bind(window), data=new Float32Array(256);
  (function lag(){
    var el=document.querySelector('.screen.is-active .count, .screen.is-active #play-count'), now=performance.now();
    var text=el?el.textContent:null;
    if(text!==number){ number=text; changed=now; }
    var a=taps.voz;
    if(a){
      var quiet=true; a.getFloatTimeDomainData(data);
      for(var i=0;i<data.length;i++) if(Math.abs(data[i])>.02){ quiet=false; break; }
      if(!quiet && !sounding) add('V pantalla='+number+' voz +'+Math.round(now-changed)+'ms'+(ctx&&ctx.baseLatency!=null?' salida '+Math.round(((ctx.outputLatency||0)+ctx.baseLatency)*1000)+'ms':''));
      sounding=!quiet;
    }
    raf(lag);
  })();
  return function(name,node){ var a=ctx.createAnalyser(); a.fftSize=name==='voz'?256:2048; node.connect(a); taps[name]=a; };
}
/* trabajo por segundo: cuadros, milisegundos de código por cuadro, cambios en la página y trazos dibujados.
   Son cuentas que no dependen del equipo; los milisegundos sí. */
function work(add,box){
  var frames=0, js=0, worst=0, dom=0, root=0, draws=0, blur=0, long=0, voces=0, second=0;
  var raf=window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame=function(cb){
    return raf(function(t){
      var a=performance.now(); cb(t); var d=performance.now()-a;
      js+=d; if(d>worst) worst=d;
    });
  };
  (function count(){ frames++; raf(count); })();
  new MutationObserver(function(list){
    list.forEach(function(m){ if(m.target===box||box.contains(m.target)) return; dom++; if(m.target===document.documentElement) root++; });
  }).observe(document.documentElement,{subtree:true,childList:true,attributes:true,characterData:true});
  var C=window.CanvasRenderingContext2D&&window.CanvasRenderingContext2D.prototype;
  if(C) ['stroke','fill','fillText','strokeText','fillRect'].forEach(function(n){
    var f=C[n]; C[n]=function(){ draws++; if(this.shadowBlur>0) blur++; return f.apply(this,arguments); };
  });
  var S=window.speechSynthesis;
  if(S&&S.getVoices){ var g=S.getVoices.bind(S); try{ S.getVoices=function(){ voces++; return g(); }; }catch(e){} }
  try{ new PerformanceObserver(function(l){ long+=l.getEntries().length; }).observe({entryTypes:['longtask']}); }catch(e){}
  setInterval(function(){
    second++;
    var heap=performance.memory?Math.round(performance.memory.usedJSHeapSize/1048576)+'MB':'-';
    add('P'+second+' cuadros='+frames+' js/cuadro='+(frames?(js/frames).toFixed(2):0)+' max='+worst.toFixed(1)+' dom='+dom+' raiz='+root+' trazos='+draws+' sombra='+blur+' voces='+voces+' largas='+long+' nodos='+(live.length+notes.length)+' '+heap);
    frames=0; js=0; worst=0; dom=0; root=0; draws=0; blur=0; voces=0;
  },1000);
}
if(/[?&]medir/.test(location.search)) probe=meter();

if(on && voiceOn) loadVoice();
window.FibAudio={tick:tick,phase:phase,cue:cue,arm:arm,stop:stop,end:end,demo:demo,controls:controls,settings:settings,change:change,onChange:onChange,isOn:function(){ return on; }};
})();
