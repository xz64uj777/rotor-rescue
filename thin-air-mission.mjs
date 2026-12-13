import {thinAirRoute} from './thin-air-physics.mjs?v=20k1';
export const thinAirSites=Object.freeze({"lower":{"x":-408,"z":-208,"height":266.7},"camp":{"x":552,"z":-648,"height":533.4},"upper":{"x":-224,"z":-800,"height":1133.856},"base":{"x":0,"z":0}});
export function thinAirTerrain(x,z,basePad){
 const smooth=(d,a,b)=>{const t=Math.max(0,Math.min(1,(d-a)/(b-a)));return t*t*(3-2*t);};
 const dx=x,dz=z+700,r=Math.hypot(dx/650,dz/500);
 const profile=Math.exp(-r*r)*(1-smooth(r,1.3,2.25));
 const ridges=(22*Math.sin(dx*.008+dz*.006)+16*Math.cos(dx*.012-dz*.008)+10*Math.sin(dz*.025))*smooth(r,.05,.3);
 let h=basePad-.5+(thinAirRoute.summit+.5+ridges)*profile;
 h=basePad-.5+(h-basePad+.5)*smooth(Math.hypot(x,z),32,150);
 for(const [p,flat,edge] of [[thinAirSites.lower,16,72],[thinAirSites.camp,24,90],[thinAirSites.upper,12,64]]){
 const w=1-smooth(Math.hypot(x-p.x,z-p.z),flat,edge);h=h*(1-w)+(basePad+p.height)*w;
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
