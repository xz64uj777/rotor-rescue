import {thinAirRoute} from './thin-air-physics.mjs';
export const thinAirSites=Object.freeze({lower:Object.freeze({x:-16,z:-96,height:20}),camp:Object.freeze({x:44,z:-208,height:thinAirRoute.highCamp}),upper:Object.freeze({x:44,z:-340,height:thinAirRoute.ledge}),base:Object.freeze({x:0,z:0})});
export function thinAirTerrain(x,z,basePad){
 const smooth=(d,a,b)=>{const t=Math.max(0,Math.min(1,(d-a)/(b-a)));return t*t*(3-2*t);};
 let h=basePad-0.5+3*Math.sin(x*.018)*Math.sin(z*.013);
 for(const [p,edge] of [[thinAirSites.lower,42],[thinAirSites.camp,63],[thinAirSites.upper,88]]){const weight=1-smooth(Math.hypot(x-p.x,z-p.z),16,edge);h=Math.max(h,(basePad+p.height)*weight+h*(1-weight));}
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
export function thinAirPickup(state,heightAboveBase){return state.phase==='lower'||state.phase==='upper'&&heightAboveBase>=89&&heightAboveBase<=93;}
export function thinAirObjective(state){return state.phase==='lower'?thinAirSites.lower:state.phase==='supplies'||state.phase==='upper'?thinAirSites.upper:thinAirSites.base;}
