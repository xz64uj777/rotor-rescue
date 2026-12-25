// Fictional, mission-only exposure zones: no weapons, targeting or opponents.
import {medevacPads,medevacHospital} from './medevac-chain.mjs';

const a=medevacPads[0];
export const medevacThreatZones=Object.freeze([
 Object.freeze({id:'hot-lz',name:'Hot LZ',x:a.x,z:a.z,radius:38,ceiling:32,phases:Object.freeze(['pickupA','hospital']),damageRate:.8,fuelRate:.55}),
 Object.freeze({id:'corridor',name:'Threat corridor',x:(a.x+medevacHospital.x)/2,z:(a.z+medevacHospital.z)/2,radius:58,ceiling:38,phases:Object.freeze(['hospital']),damageRate:.5,fuelRate:.35})
]);
const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
export const activeMedevacThreats=phase=>medevacThreatZones.filter(z=>z.phases.includes(phase));
export function medevacThreatState(){return {damage:0,exposure:0,fuelLost:0};}
export function medevacThreatStep(state,{phase,x,z,aboveGround,dt,difficulty='Normal'}){
 const scale=({Casual:.6,Normal:1,Advanced:1.2,Simulation:1.45})[difficulty]??1;
 const zones=activeMedevacThreats(phase);
 let zone=null,intensity=0;
 if([x,z,aboveGround,dt].every(Number.isFinite)){
  for(const candidate of zones){
   const range=Math.hypot(x-candidate.x,z-candidate.z);
   if(range>=candidate.radius||aboveGround>=candidate.ceiling)continue;
   const weight=clamp(1-range/candidate.radius,.3,1)*clamp(1-Math.max(0,aboveGround)/candidate.ceiling,.25,1);
   if(weight>intensity){zone=candidate;intensity=weight;}
  }
 }
 const seconds=zone?Math.max(0,dt):0;
 const damage=zone?zone.damageRate*intensity*seconds*scale:0;
 const fuelLoss=zone?zone.fuelRate*intensity*seconds*scale:0;
 const next={damage:clamp(state.damage+damage,0,100),exposure:state.exposure+seconds,fuelLost:state.fuelLost+fuelLoss};
 return {state:next,zone,intensity,fuelLoss,disabled:next.damage>=100};
}
