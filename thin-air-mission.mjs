import {thinAirRoute} from './thin-air-physics.mjs';
export const thinAirSites=Object.freeze({lower:Object.freeze({x:-192,z:-196,height:65}),camp:Object.freeze({x:220,z:-364,height:thinAirRoute.highCamp}),upper:Object.freeze({x:-180,z:-500,height:thinAirRoute.ledge}),base:Object.freeze({x:0,z:0})});
// One continuous massif, cut-in shelves on its flanks, and open western descent.
export function thinAirTerrain(x,z,basePad){
 const smooth=(d,a,b)=>{const t=Math.max(0,Math.min(1,(d-a)/(b-a)));return t*t*(3-2*t);};
 const dx=x+12,dz=z+448;
 const r=Math.hypot(dx/310,dz/248);
 const profile=Math.exp(-r*r)* (1-smooth(r,1.35,2.05));
 const ridgeNoise=(8*Math.sin(dx*.026+dz*.014)+6*Math.cos(dx*.018-dz*.037)+4*Math.sin(dz*.055))*smooth(r,.05,.4);
 let h=basePad-.5+((thinAirRoute.summit+.5)+ridgeNoise)*profile;
 h=basePad-.5+(h-basePad+.5)*smooth(Math.hypot(x,z),26,96);
 for(const [p,flat,edge] of [[thinAirSites.lower,13,52],[thinAirSites.camp,17,65],[thinAirSites.upper,12,48]]){
  const w=1-smooth(Math.hypot(x-p.x,z-p.z),flat,edge);
  h=h*(1-w)+(basePad+p.height)*w;
 }
 return h;
}
export function thinAirState(){return {phase:'lower',safe:0};}
export function thinAirAdvance(state,event){
 const phase=state.phase;
 if(event==='pickup'&&phase==='lower')return {phase:'lowerReturn',safe:0};
 if(event==='base'&&phase==='lowerReturn')return {phase:'supplies',safe:1};
 if(event==='camp'&&phase==='supplies')return {phase:'upper',safe:1};
 if(event==='pickup'&&phase==='upper')return {phase:'upperReturn',safe:1};
 if(event==='base'&&phase==='upperReturn')return {phase:'complete',safe:2};
 return state;
}
export function thinAirPickup(state,heightAboveBase){return state.phase==='lower'||state.phase==='upper'&&heightAboveBase>=thinAirRoute.pickupMin&&heightAboveBase<=thinAirRoute.pickupMax;}
export function thinAirObjective(state){return state.phase==='lower'?thinAirSites.lower:state.phase==='supplies'||state.phase==='upper'?thinAirSites.upper:thinAirSites.base;}
