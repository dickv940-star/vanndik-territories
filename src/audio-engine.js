// Original synthesized engine ambience; no external audio API or paid assets.
let context=null, oscillator=null, harmonic=null, filter=null, engineGain=null, masterGain=null, active=false;
let settings={master:.8,engine:.9};
function boot(){
 if(context)return;
 const AudioCtx=window.AudioContext||window.webkitAudioContext;
 if(!AudioCtx)return;
 context=new AudioCtx();
 oscillator=context.createOscillator();oscillator.type="sawtooth";
 harmonic=context.createOscillator();harmonic.type="triangle";
 filter=context.createBiquadFilter();filter.type="lowpass";filter.frequency.value=420;
 engineGain=context.createGain();engineGain.gain.value=0;
 masterGain=context.createGain();masterGain.gain.value=settings.master;
 oscillator.connect(filter);harmonic.connect(filter);filter.connect(engineGain);engineGain.connect(masterGain);masterGain.connect(context.destination);
 oscillator.start();harmonic.start();
}
function applySettings(next={}){settings={...settings,...next};if(context&&masterGain)masterGain.gain.setTargetAtTime(settings.master??.8,context.currentTime,.08);}
window.addEventListener("vanndik-settings-change",e=>applySettings(e.detail));
window.addEventListener("vanndik-race-start",()=>{boot();if(!context)return;context.resume();active=true;engineGain.gain.setTargetAtTime((settings.engine??.9)*.16,context.currentTime,.18);});
function stop(){active=false;if(context&&engineGain)engineGain.gain.setTargetAtTime(0,context.currentTime,.22);}
window.addEventListener("vanndik-race-pause",stop);
window.addEventListener("vanndik-race-end",stop);
function tick(){
 if(context&&active){
  const state=window.__vanndikGetRaceState?.()||{},speed=state.speed||0;
  const hz=48+Math.min(6,speed)*34;
  oscillator.frequency.setTargetAtTime(hz,context.currentTime,.06);
  harmonic.frequency.setTargetAtTime(hz*2.01,context.currentTime,.08);
  filter.frequency.setTargetAtTime(240+speed*125,context.currentTime,.08);
  const vol=(settings.engine??.9)*(.055+Math.min(1,speed/6)*.12);
  engineGain.gain.setTargetAtTime(vol,context.currentTime,.08);
 }
 requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
