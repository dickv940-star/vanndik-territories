// Lightweight deterministic rival driver controller. No runtime service or paid API.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const wrap=a=>((a%(Math.PI*2))+Math.PI*2)%(Math.PI*2);
export function createRivalState(seed={}){return {angle:seed.angle??-Math.PI/2,speed:seed.speed??0,lane:seed.lane??0,progress:0,passes:0, ...seed};}
export function stepRival(state,player,dt,settings={}){
 const step=clamp(Number(dt)||0,0,.05),difficulty=settings.difficulty||"medium";
 const pace={easy:.72,medium:.86,hard:.98}[difficulty]||.86;
 const base=Number(settings.maxSpeed)||5.1,accel=Number(settings.acceleration)||2.05;
 const trackScale=clamp(Number(settings.trackScale)||1,.55,2.5);
 const rel=wrap((player?.angle??state.angle)-state.angle);
 const ahead=rel<Math.PI?rel:rel-Math.PI*2;
 const distance=Math.abs(ahead)*30;
 // A predictable speed reduction before tighter portions of the oval racing line.
 const corner=Math.abs(Math.sin(state.angle*2));
 const cornerLimit=base*pace*(1-corner*.19);
 let target=cornerLimit;
 // Avoid contact and look for a clean passing lane when a player is close ahead.
 let targetLane=state.lane*.88;
 if(ahead>0&&distance<15){target=Math.min(target,Math.max(base*.43,(player.speed||0)*.91));targetLane=state.lane>=0?-24:24;}
 else if(ahead<0&&distance<12){targetLane=state.lane>=0?-20:20;}
 else if(Math.abs(state.lane)>28)targetLane=0;
 const laneDelta=clamp(targetLane-state.lane,-1,1);
 state.lane=clamp(state.lane+laneDelta*step*10,-34,34);
 const accelRate=target>state.speed?accel:accel*2.8;
 state.speed=clamp(state.speed+clamp(target-state.speed,-accelRate*step,accelRate*step),0,base);
 const angularRate=state.speed/(45*trackScale);
 state.angle+=angularRate*step;
 state.progress=wrap(state.angle+Math.PI/2)/(Math.PI*2);
 return state;
}
