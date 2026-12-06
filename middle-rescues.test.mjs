import assert from 'node:assert/strict';
import {cliffRescue,floodRescue,floodPatients,floodLevel,floodTerrain,floodWet,floodSurface,roofAt,maydayPose,floodCapacity,floodProfile,floodTotal,floodRemaining,floodSiteIndex} from './middle-rescues.mjs';
let n=0;const ck=(v,m)=>{assert.ok(v,m);n++};
for(const c of [cliffRescue])for(let seed=0;seed<4;seed++){let q=c.rescueState(()=>seed/4);ck(q.phase==='pickup','initial site');for(let i=0;i<3;i++){const p=c.rescuePatient(q);ck(Number.isFinite(p.x)&&Number.isFinite(p.z),'patient');if(q.phase==='search'){ck(c===cliffRescue&&i===2,'missing climber');ck(Math.hypot(p.x-c.lastKnown.x,p.z-c.lastKnown.z)<=70,'inside search zone');ck(c.rescueScan(q,{range:25,above:15,speed:0,dt:2}).phase==='search','not found too far');q=c.rescueScan(q,{range:10,above:15,speed:0,dt:2})}ck(q.phase==='pickup','ready');q=c.rescueHoisted(q);ck(q.phase==='medical','medical');ck(!c.rescueLanding(q,{hospital:false,base:true,clock:10}).complete,'no early finish');const r=c.rescueLanding(q,{hospital:true,clock:100+i*100});ck(r.transferred&&r.state.delivered===i+1,'transfer');q=r.state}ck(q.phase==='return'&&c.rescueLanding(q,{base:true}).complete,'complete');ck(c.rescueBonus(q)===450,'bonus');ck(c.rescueBonus({...q,criticalTime:241})===0,'optional timer')}
for(let t=0;t<=600;t+=5){const y=floodLevel(t);ck(y>=.35&&y<=2.400000001,'water bounds');for(const p of floodPatients){const h=floodTerrain(p.x,p.z,15);ck(floodWet(p.x,p.z,h,y),'flooded house');ck(floodSurface(p.x,p.z,h,y)===p.roof&&p.roof>y+2,'roof clearance');ck(roofAt(p.x,p.z)===p,'roof lookup')}}
ck(!floodWet(0,0,0,2.4)&&floodTerrain(0,0,6.6)===6.6,'safe base');
for(let t=0;t<=600;t++){const p=maydayPose(0,t),q=maydayPose(1,t);ck(Math.hypot(p.x-q.x,p.z-q.z)>500,'vessel separation');ck([p,q].every(v=>v.x>100&&v.x<1100&&v.z>-1120&&v.z<0&&Math.abs(v.y)<=.12),'vessel bounds')}
console.log(n+' middle rescue assertions passed');

const ratings=[320,420,900,1400,3500,520,800],expected=[2,3,6,8,2,3,3];
for(let craft=0;craft<7;craft++){
 const profile=floodProfile(craft,ratings[craft]);ck(floodCapacity(craft,ratings[craft])===expected[craft],'capacity');
 let q=floodRescue.rescueState(Math.random,profile),lifts=0;
 while(q.phase!=='return'&&lifts<20){
  if(q.phase==='pickup'){q=floodRescue.rescueHoisted(q);lifts++;ck(q.onboard<=profile.capacity&&q.criticalOnboard<=profile.stretchers&&q.onboard-q.criticalOnboard<=profile.seated,'cabin limits');ck(q.picked.reduce((a,b)=>a+b,0)===q.onboard+q.delivered,'conservation');}
  else{if(q.criticalOnboard)ck(!floodRescue.rescueLanding(q,{base:true,clock:20}).transferred,'no base critical transfer');const r=floodRescue.rescueLanding(q,{hospital:!!q.criticalOnboard,base:!q.criticalOnboard,clock:100});ck(r.transferred,'delivery');q=r.state;}
 }
 ck(lifts===8&&q.delivered===8&&q.criticalDelivered===2,'all safe');
 ck(floodRescue.rescueLanding(q,{base:true}).complete,'complete');
 ck(q.medicalPay>0,'medical payout');
}
let raven=floodRescue.rescueState(Math.random,floodProfile(5,520)),airbus=floodRescue.rescueState(Math.random,floodProfile(6,800));
for(let i=0;i<3;i++){raven=floodRescue.rescueHoisted(raven);airbus=floodRescue.rescueHoisted(airbus);}
ck(raven.onboard===3&&raven.criticalOnboard===1,'Raven mixed cabin');
ck(airbus.onboard===3&&airbus.criticalOnboard===2,'H145 mixed cabin');
const clean=floodRescue.rescueLanding(airbus,{hospital:true,clock:45,sinkRate:.5}).state;
const rough=floodRescue.rescueLanding({...airbus,rough:4},{hospital:true,clock:45,sinkRate:2}).state;
ck(clean.medicalPay>rough.medicalPay,'smooth medical reward');
ck(clean.medicalPay===1650,'dual transfer payout');
ck(!floodRescue.rescueLanding(clean,{hospital:true,clock:46}).transferred,'no duplicate transfer');
console.log(n+' rescue assertions passed');
