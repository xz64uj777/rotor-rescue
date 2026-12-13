import {thinAirRoute} from './thin-air-physics.mjs?v=20k3';
export const thinAirPeak=Object.freeze({"x":0,"z":-680});
function mountainRadius(angle){return 1+.13*Math.cos(5*angle)+.055*Math.sin(9*angle)+.035*Math.cos(13*angle);}
function mountainSite(angle,height){const r=1-Math.pow((height+.5)/(thinAirRoute.summit+.5),1/1.38),d=r*mountainRadius(angle);return {x:thinAirPeak.x+1250*d*Math.cos(angle),z:thinAirPeak.z+720*d*Math.sin(angle),height};}
export const thinAirSites=Object.freeze({lower:Object.freeze(mountainSite(2.15,266.7)),camp:Object.freeze(mountainSite(.12,thinAirRoute.highCamp)),upper:Object.freeze(mountainSite(Math.PI,thinAirRoute.ledge)),base:Object.freeze({x:0,z:0})});
export function thinAirTerrain(x,z,basePad){
 const smooth=(d,a,b)=>{const t=Math.max(0,Math.min(1,(d-a)/(b-a)));return t*t*(3-2*t);};
 const dx=(x-thinAirPeak.x)/1250,dz=(z-thinAirPeak.z)/720,angle=Math.atan2(dz,dx),r=Math.hypot(dx,dz)/mountainRadius(angle);
 let relief=-.5+(thinAirRoute.summit+.5)*Math.pow(Math.max(0,1-r),1.38);
 relief=-.5+(relief+.5)*smooth(Math.hypot(x,z),32,112);
 // These shelves are cut into the natural slope at its own contour elevation,
 // rather than adding individual mounds to the terrain.
 for(const [p,flat,edge] of [[thinAirSites.lower,16,62],[thinAirSites.camp,24,84],[thinAirSites.upper,13,47]]){
 const w=1-smooth(Math.hypot(x-p.x,z-p.z),flat,edge);relief=relief*(1-w)+p.height*w;
 }
 return basePad+relief;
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
export function thinAirObjective(state,guide){return state.phase==='lower'?thinAirSites.lower:state.phase==='supplies'&&guide?.primary==='camp'?thinAirSites.camp:state.phase==='supplies'||state.phase==='upper'?thinAirSites.upper:thinAirSites.base;}
export function thinAirGuide(){return {revealed:false,primary:null,candidate:null,seconds:0,showBoth:false};}
export function thinAirGuideReveal(g){return g.revealed?g:{...g,revealed:true,showBoth:true};}
export function thinAirGuideStep(g,{x,z,vx,vz,vy=0,dt}){
 if(!g.revealed)return g;
 const speed=Math.hypot(vx,vz);
 const alignment=p=>{const dx=p.x-x,dz=p.z-z,d=Math.hypot(dx,dz);return speed>=2&&d>=8?(vx*dx+vz*dz)/(speed*d):-1;};
 const c=alignment(thinAirSites.camp),u=alignment(thinAirSites.upper);
 const choice=c>=.65&&c-u>=.15?'camp':u>=.65&&u-c>=.15?'upper':null;
 const showBoth=!g.primary||vy<-.5||!!choice&&choice!==g.primary;
 if(!choice||choice===g.primary)return {...g,candidate:null,seconds:0,showBoth};
 const seconds=(g.candidate===choice?g.seconds:0)+Math.max(0,Math.min(dt,.25));
 return seconds>=5-1e-7?{...g,primary:choice,candidate:null,seconds:0,showBoth:vy<-.5}:{...g,candidate:choice,seconds,showBoth:true};
}
