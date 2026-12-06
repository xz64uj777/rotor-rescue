import assert from 'node:assert/strict';
import {cliffRescue,floodRescue,floodPatients,floodLevel,floodTerrain,floodWet,floodSurface,roofAt,maydayPose,floodCapacity,floodTotal,floodRemaining,floodSiteIndex} from './middle-rescues.mjs';
let n=0;const ck=(v,m)=>{assert.ok(v,m);n++};
for(const c of [cliffRescue])for(let seed=0;seed<4;seed++){let q=c.rescueState(()=>seed/4);ck(q.phase==='pickup','initial site');for(let i=0;i<3;i++){const p=c.rescuePatient(q);ck(Number.isFinite(p.x)&&Number.isFinite(p.z),'patient');if(q.phase==='search'){ck(c===cliffRescue&&i===2,'missing climber');ck(Math.hypot(p.x-c.lastKnown.x,p.z-c.lastKnown.z)<=70,'inside search zone');ck(c.rescueScan(q,{range:25,above:15,speed:0,dt:2}).phase==='search','not found too far');q=c.rescueScan(q,{range:10,above:15,speed:0,dt:2})}ck(q.phase==='pickup','ready');q=c.rescueHoisted(q);ck(q.phase==='medical','medical');ck(!c.rescueLanding(q,{hospital:false,base:true,clock:10}).complete,'no early finish');const r=c.rescueLanding(q,{hospital:true,clock:100+i*100});ck(r.transferred&&r.state.delivered===i+1,'transfer');q=r.state}ck(q.phase==='return'&&c.rescueLanding(q,{base:true}).complete,'complete');ck(c.rescueBonus(q)===450,'bonus');ck(c.rescueBonus({...q,criticalTime:241})===0,'optional timer')}
for(let t=0;t<=600;t+=5){const y=floodLevel(t);ck(y>=.35&&y<=2.400000001,'water bounds');for(const p of floodPatients){const h=floodTerrain(p.x,p.z,15);ck(floodWet(p.x,p.z,h,y),'flooded house');ck(floodSurface(p.x,p.z,h,y)===p.roof&&p.roof>y+2,'roof clearance');ck(roofAt(p.x,p.z)===p,'roof lookup')}}
ck(!floodWet(0,0,0,2.4)&&floodTerrain(0,0,6.6)===6.6,'safe base');
for(let t=0;t<=600;t++){const p=maydayPose(0,t),q=maydayPose(1,t);ck(Math.hypot(p.x-q.x,p.z-q.z)>500,'vessel separation');ck([p,q].every(v=>v.x>100&&v.x<1100&&v.z>-1120&&v.z<0&&Math.abs(v.y)<=.12),'vessel bounds')}
console.log(n+' middle rescue assertions passed');

const expected=[2,3,6,8,2,4],ratings=[320,420,900,1400,3500,520];
for(let craft=0;craft<6;craft++){
 const capacity=floodCapacity(craft,ratings[craft]);ck(capacity===expected[craft],'cabin capacity '+craft);
 let q=floodRescue.rescueState(Math.random,capacity),lifts=0,trips=0;
 ck(floodRescue.rescueHoisted({...q,phase:'medical'}) .onboard===0,'no boarding in transit');
 while(q.phase!=='return'&&lifts<20){
  if(q.phase==='pickup'){
   ck(q.onboard<capacity&&floodRemaining(q,floodSiteIndex(q))>0,'pickup available');
   const next=floodRescue.rescueHoisted(q);ck(next.onboard===q.onboard+1&&next.delivered===q.delivered,'one person per lift');q=next;lifts++;
   ck(q.picked.reduce((a,b)=>a+b,0)===q.onboard+q.delivered,'conservation');
  }else{
   const wrong=floodRescue.rescueLanding(q,{hospital:false,base:true,clock:20});ck(!wrong.transferred&&!wrong.complete,'no base shortcut');
   const result=floodRescue.rescueLanding(q,{hospital:true,clock:100+trips*30});q=result.state;trips++;
   ck(result.transferred&&q.onboard===0&&q.trips===trips,'unload');
  }
 }
 ck(lifts===8&&q.delivered===8&&q.picked[0]===6&&q.picked[1]===2,'everyone safe');
 ck(trips===Math.ceil(8/capacity),'capacity changes trips');
 ck(floodRescue.rescueLanding(q,{base:true}).complete,'return to base');
 ck(floodRescue.rescueBonus(q)===450,'critical bonus');
}
let partial=floodRescue.rescueState(Math.random,8);
ck(floodRescue.rescueDepart(partial)===partial,'cannot leave empty');
partial=floodRescue.rescueHoisted(partial);
ck(floodRescue.rescuePatient(partial).people===6,'same rooftop');
let departed=floodRescue.rescueDepart(partial);
ck(departed.phase==='medical'&&departed.onboard===1,'early evacuation');
let transfer=floodRescue.rescueLanding(departed,{hospital:true,clock:45});
ck(transfer.state.delivered===1&&transfer.state.phase==='pickup'&&floodRemaining(transfer.state,0)===5,'partial unload retains remaining people');
ck(floodRescue.rescueLanding(partial,{hospital:true,clock:45}).state.delivered===1,'direct hospital diversion');
ck(floodRescue.rescueLanding(transfer.state,{hospital:true,clock:46}).transferred===false,'no duplicate transfer');
ck(floodRescue.rescueBonus(transfer.state)===0,'no premature bonus');
ck(JSON.stringify(JSON.parse(JSON.stringify(transfer.state)))===JSON.stringify(transfer.state),'handoff serializable');
console.log(n+' total rescue assertions passed');
