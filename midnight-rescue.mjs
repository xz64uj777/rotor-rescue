// Midnight Lifeline: one critical patient and one walking survivor.
export const midnightHospital=Object.freeze({x:-125,z:110});
export function midnightState(profile){return {picked:0,delivered:0,onboard:0,critical:0,rough:0,medicalPay:0,capacity:Math.min(2,profile.capacity),medevac:profile.medevac,phase:'search'};}
export function midnightPickup(q){
 if(q.phase!=='search'||q.picked>=2||q.onboard>=q.capacity)return q;
 const s={...q,picked:q.picked+1,onboard:q.onboard+1,critical:q.critical+Number(q.picked===0)};
 return {...s,phase:s.picked===2||s.onboard>=s.capacity?'transfer':'search'};
}
export function midnightDepart(q){return q.phase==='search'&&q.onboard?{...q,phase:'transfer'}:q;}
export function midnightLanding(q,{hospital=false,base=false,sinkRate=0}){
 if(q.phase==='return')return {state:q,complete:base,transferred:false};
 if(!q.onboard||(!hospital&&!base)||(q.critical&&!hospital))return {state:q,complete:false,transferred:false};
 const delivered=q.delivered+q.onboard,quality=Math.max(0,1-q.rough/10-Math.max(0,sinkRate-1.2)*.18);
 const s={...q,delivered,onboard:0,critical:0,rough:0,medicalPay:q.medicalPay+Math.round(q.critical*(q.medevac?650:350)*quality),phase:delivered===2?'return':'search'};
 return {state:s,complete:delivered===2&&base,transferred:true};
}
