// Wildfire containment simulation, game units. Bounded spread makes the mission
// achievable in every owned aircraft; property damage affects rewards, not completion.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const fireZones=Object.freeze([
 {name:'West fireline',x:148,z:-345,initial:.65},
 {name:'Ranger station',x:385,z:-405,initial:.50,asset:'Ranger station'},
 {name:'North woods',x:620,z:-670,initial:0},
 {name:'Ground crew camp',x:680,z:-120,initial:0,asset:'Ground crew camp'},
 {name:'Hamlet fireline',x:750,z:380,initial:0,asset:'Pine Hamlet'}
]);
export const fireLakes=Object.freeze([{name:'Pine Lake',x:-95,z:-155},{name:'Black Pine Lake',x:-850,z:-840}]);
export function fireAircraft(craft,rating){const kg=Math.min(Math.floor(rating*.82),[220,320,650,1050,2600,400,650][craft]??220);return {kg,refill:Math.max(1.5,2+kg/300),suppression:.70*Math.pow(kg/220,.65)};}
export function fireState(){return {zones:fireZones.map(p=>({heat:p.initial,burn:0,exposure:0,contained:false,asset:1})),drops:0,done:false};}
export function fireActive(q){return q.zones.map((z,i)=>z.heat>0&&!z.contained?i:-1).filter(i=>i>=0);}
export function fireTick(q,dt,angle=0,wind=1,difficulty=1){
 if(q.done||dt<=0)return q;
 const next=q.zones.map(z=>({...z})),active=fireActive(q);
 for(const i of active){const z=next[i];z.heat=clamp(z.heat+dt*.0018*difficulty*(.65+.35*Math.min(2,wind)),0,1);z.burn=clamp(z.burn+dt*z.heat*.0014*difficulty,0,1);if(fireZones[i].asset)z.asset=clamp(z.asset-dt*z.heat*.0016*difficulty,0,1);}
 for(let i=0;i<next.length;i++){const z=next[i];if(z.contained||z.heat>0)continue;let rate=0;for(const j of active){const a=fireZones[j],b=fireZones[i],dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz);if(d>570)continue;const downwind=(dx*Math.cos(angle)+dz*Math.sin(angle))/Math.max(1,d);rate=Math.max(rate,q.zones[j].heat*(1.05+.65*downwind*Math.min(1,wind))*(1-d/700));}z.exposure+=dt*rate*difficulty;if(z.exposure>=30){z.heat=.34;z.exposure=30;}}
 return {...q,zones:next};
}
export function fireDrop(q,index,profile,accuracy=1){if(!fireActive(q).includes(index))return q;const zones=q.zones.map(z=>({...z})),z=zones[index];z.heat=Math.max(0,z.heat-profile.suppression*clamp(accuracy,.75,1));if(z.heat<.035){z.heat=0;z.contained=true;}const s={...q,zones,drops:q.drops+1};s.done=fireActive(s).length===0;return s;}
export function fireScore(q){const forest=Math.round(100*(1-q.zones.reduce((s,z)=>s+z.burn,0)/q.zones.length)),assets=q.zones.filter((z,i)=>fireZones[i].asset&&z.asset>=.35).length;return {forest,assets,bonus:q.done?Math.round(forest*5)+assets*250:0};}
