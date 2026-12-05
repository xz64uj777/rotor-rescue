// Broken Ridge: independent rescue mission state and route, no cargo or Skycrane dependency.
export const rescuePatients=Object.freeze([
 Object.freeze({x:-118,z:-225,dx:19,dz:16,name:'Critical pilot'}),
 Object.freeze({x:-226,z:-350,dx:-18,dz:17,name:'Injured passenger'}),
 Object.freeze({x:-56,z:-422,dx:15,dz:-18,name:'Missing passenger'})
]);
export const rescueHospital=Object.freeze({x:145,z:-90});
export function rescueState(){return {delivered:0,phase:'search',scan:0,criticalTime:null};}
export function rescueDestination(q){
 if(q.phase==='return')return {x:0,z:0};
 if(q.phase==='medical')return rescueHospital;
 const p=rescuePatients[q.delivered];
 return q.phase==='search'?{x:p.x+p.dx,z:p.z+p.dz}:p;
}
export function rescueScan(q,{range,above,speed,dt}){
 if(q.phase!=='search')return q;
 const scan=range<=32&&above>=8&&above<=40&&speed<=8?Math.min(2,q.scan+Math.max(0,dt)):Math.max(0,q.scan-Math.max(0,dt));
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
