// Broken Ridge: independent rescue mission state and route, no cargo or Skycrane dependency.
export const rescuePatients=Object.freeze([
 Object.freeze({x:-118,z:-225,dx:19,dz:16,name:'Critical pilot'}),
 Object.freeze({x:-226,z:-350,dx:-18,dz:17,name:'Injured passenger'}),
 Object.freeze({x:-56,z:-422,dx:15,dz:-18,name:'Missing passenger'})
]);
export const rescueHospital=Object.freeze({x:145,z:-90});
export const lastKnown=Object.freeze({x:-70,z:-380,radius:90});
export const missingSites=Object.freeze([[-122,-425],[-14,-430],[-124,-337],[-12,-333]].map(([x,z])=>Object.freeze({x,z,name:'Missing passenger'})));
export function rescueState(random=Math.random){return {delivered:0,phase:'search',scan:0,criticalTime:null,missingSite:Math.max(0,Math.min(missingSites.length-1,Math.floor(random()*missingSites.length)))};}
export function rescuePatient(q){return q.delivered===2?missingSites[q.missingSite]??missingSites[0]:rescuePatients[q.delivered];}
export function rescueSignal(range){return range<=16?'Strong signal':range<=35?'Moderate signal':range<=65?'Weak signal':'No signal';}
export function rescueDestination(q){
 if(q.phase==='return')return {x:0,z:0};
 if(q.phase==='medical')return rescueHospital;
 const p=rescuePatient(q);
 return q.phase==='search'?(q.delivered===2?lastKnown:{x:p.x+p.dx,z:p.z+p.dz}):p;
}
export function rescueScan(q,{range,above,speed,dt}){
 if(q.phase!=='search')return q;
 const scan=range<=(q.delivered===2?16:32)&&above>=8&&above<=40&&speed<=8?Math.min(2,q.scan+Math.max(0,dt)):Math.max(0,q.scan-Math.max(0,dt));
 return {...q,scan,phase:scan>=2-1e-9?'pickup':'search'};
}
export function rescueHoisted(q){return q.phase==='pickup'?{...q,phase:'medical'}:q;}
export function rescueLanding(q,{hospital,base,clock}){
 if(q.phase==='medical'&&hospital){
  const delivered=q.delivered+1;
  return {state:{...q,delivered,phase:delivered===rescuePatients.length?'return':'search',scan:0,criticalTime:q.delivered===0?clock:q.criticalTime},transferred:true,complete:false};
 }
 return {state:q,transferred:false,complete:q.phase==='return'&&base};
}
export function rescueBonus(q){return q.delivered===rescuePatients.length&&Number.isFinite(q.criticalTime)&&q.criticalTime<=180?400:0;}
