// VANNDIK deterministic lightweight racing dynamics, adapted from open racing-simulation principles.
const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
const approach=(current,target,amount)=>current+(target-current)*clamp(amount,0,1);

export function stepVehicle(state,input,dt,setup={}) {
  const step=clamp(Number.isFinite(dt)?dt:0,0,0.05);
  const steer=clamp((input.right?1:0)-(input.left?1:0),-1,1);
  const throttle=input.gas?1:0;
  const braking=input.brake?1:0;
  const handbrake=!!input.handbrake;
  const grip=clamp(Number(setup.grip??0.92),0.55,1);
  const handling=clamp(Number(setup.handling??1),0.5,1.6);
  const maxSpeed=Math.max(0.5,Number(setup.maxSpeed??5));
  const acceleration=Math.max(0.1,Number(setup.acceleration??2.2));
  const brakePower=Math.max(0.1,Number(setup.brakePower??5.5));
  const boost=clamp(Number(setup.boost??1),1,1.8);

  state.speed=Number.isFinite(state.speed)?state.speed:0;
  state.lane=Number.isFinite(state.lane)?state.lane:0;
  state.lateralVelocity=Number.isFinite(state.lateralVelocity)?state.lateralVelocity:0;
  state.tireWear=Number.isFinite(state.tireWear)?state.tireWear:0;
  state.tireTemperature=Number.isFinite(state.tireTemperature)?state.tireTemperature:0.35;

  const wearGrip=1-clamp(state.tireWear*0.22,0,0.22);
  const effectiveGrip=grip*wearGrip*(handbrake?0.76:1);
  const drive=throttle*acceleration*boost;
  const brake=braking*brakePower;
  const drag=throttle?0.12:0.72;
  state.speed=clamp(state.speed+(drive-brake-drag)*step,0,maxSpeed*boost);

  // A small, damped lateral-velocity model gives steering weight and predictable drift.
  const speedFactor=0.18+state.speed*0.42;
  const targetLateral=steer*speedFactor*handling*(handbrake?1.55:1);
  const response=(handbrake?3.2:7.4)*effectiveGrip;
  state.lateralVelocity=approach(state.lateralVelocity,targetLateral,response*step);
  state.lateralVelocity*=Math.exp(-step*(handbrake?0.35:1.15)*effectiveGrip);
  state.lane=clamp(state.lane+state.lateralVelocity*step*2.6,-42,42);

  const slip=clamp(Math.abs(state.lateralVelocity)/(0.5+state.speed),0,1.5);
  state.slip=slip;
  state.tireWear=clamp(state.tireWear+step*(slip*0.00075+braking*0.00012),0,1);
  state.tireTemperature=approach(state.tireTemperature,clamp(0.28+slip*0.48+braking*0.08,0.2,1),step*0.7);
  return state;
}

export function createVehicleState(seed={}) {
  return {speed:0,lane:0,lateralVelocity:0,slip:0,tireWear:0,tireTemperature:0.35,...seed};
}

if(typeof window!=="undefined") window.VanndikRacingDynamics={stepVehicle,createVehicleState};
