// Fictional fleet maintenance and crew recovery. Persistent per-aircraft game state.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const num=(v,d=0)=>Number.isFinite(v)?v:d;
export function migrateFleetCare(raw){
 return Object.fromEntries(Array.from({length:8},(_,i)=>{
  const p=raw?.[i]||{},j=p.recovery;
  const recovery=j&&Number.isInteger(j.mission)&&j.mission>=0&&j.mission<15&&[j.x,j.z].every(Number.isFinite)?{mission:j.mission,x:clamp(j.x,-1520,1520),z:clamp(j.z,-1520,1520),people:clamp(Math.floor(num(j.people,1)),1,9),fault:j.fault==='hydraulics'?'hydraulics':'power'}:null;
  return [i,{condition:clamp(num(p.condition,100),40,100),seconds:Math.max(0,num(p.seconds)),sorties:Math.max(0,Math.floor(num(p.sorties))),services:Math.max(0,Math.floor(num(p.services))),recoveries:Math.max(0,Math.floor(num(p.recoveries))),recovery}];
 }));
}
export function conditionRisk(care,i){return 1+(100-(migrateFleetCare(care)[i]?.condition??100))/60;}
export function conditionStatus(c){return c.recovery?'Stranded · crew recovery required':c.condition<65?'Service recommended':c.condition<85?'Service due':'Operational';}
export function serviceQuote(care,i,workshop=0){
 const c=migrateFleetCare(care)[i];
 return !c||c.recovery||c.condition>=99.999?null:Math.max(10,Math.ceil((100-c.condition)*6*(1-.15*clamp(num(workshop),0,3))));
}
export function serviceAircraft(care,i,credits,workshop=0){
 const fleet=migrateFleetCare(care),cost=serviceQuote(fleet,i,workshop);
 if(cost===null)return {ok:false,reason:'unavailable',fleet,credits};
 if(!Number.isFinite(credits)||credits<cost)return {ok:false,reason:'funds',fleet,credits};
 fleet[i]={...fleet[i],condition:100,services:fleet[i].services+1};
 return {ok:true,fleet,credits:credits-cost,cost};
}
export function applyFlightWear(care,i,flight){
 const fleet=migrateFleetCare(care),c=fleet[i];
 if(!c||c.recovery||!flight||!Number.isFinite(flight.seconds)||flight.seconds<=0)return {fleet,wear:0};
 const seconds=flight.seconds,landing=flight.outcome==='success'?Math.min(2,Math.max(0,num(flight.sinkRate)-1.8)*.6+Math.max(0,num(flight.landingSpeed)-1.5)*.3):0;
 const threatWear=flight.mission===16?clamp(num(flight.threatDamage),0,100)*.15:0;
 const ordinaryCondition=c.condition-.25-seconds/60*.65-landing-(flight.outcome==='impact'?6:flight.outcome==='emergency'?4:0);
 const condition=Math.max(40,ordinaryCondition-threatWear),actualThreatWear=Math.max(0,Math.max(40,ordinaryCondition)-condition);
 const e=flight.emergency;
 const recovery=flight.outcome==='emergency'&&e?.stranded&&Number.isInteger(flight.mission)&&flight.mission>=0&&flight.mission<15&&[e.x,e.z].every(Number.isFinite)?{mission:flight.mission,x:e.x,z:e.z,people:clamp(Math.floor(num(e.people,1)),1,9),fault:e.fault==='hydraulics'?'hydraulics':'power'}:null;
 fleet[i]={...c,condition,seconds:c.seconds+seconds,sorties:c.sorties+1,recovery};
 return {fleet,wear:c.condition-condition,recovery,threatWear:actualThreatWear};
}
export function completeCrewRecovery(care,i){
 const fleet=migrateFleetCare(care),c=fleet[i];if(!c?.recovery)return {ok:false,fleet};
 fleet[i]={...c,recovery:null,recoveries:c.recoveries+1};return {ok:true,fleet};
}
export function recoverySite(job,region){
 let x=clamp(num(job?.x),-365,365),z=clamp(num(job?.z),-465,205);
 if(region==='coast')x=Math.min(-45,x);
 if(Math.hypot(x,z)<100||[[-34,28],[-60,5],[-34,-32],[-83,32],[-83,-32]].some(([a,b])=>Math.hypot(x-a,z-b)<40)){x=-150;z=-100;}
 return {x,z};
}
export function recoveryAircraft(care,owned,current,stranded,capacities,people){
 const f=migrateFleetCare(care),mass=85*clamp(num(people,1),1,9);
 const eligible=i=>Number.isInteger(i)&&i!==stranded&&owned.includes(i)&&!f[i]?.recovery&&capacities[i]>=mass;
 const index=eligible(current)?current:owned.find(eligible);
 const reserve=[5,6,7,1,2,3,0,4].find(i=>i!==stranded&&capacities[i]>=mass);
 return index!==undefined?{index,loaner:false,mass}:{index:reserve??(stranded===5?1:5),loaner:true,mass};
}
