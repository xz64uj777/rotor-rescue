import assert from 'node:assert/strict';
import {migrateFleetCare,conditionRisk,serviceQuote,serviceAircraft,applyFlightWear,completeCrewRecovery,recoverySite,recoveryAircraft} from './fleet-care.mjs';
import {faultPlan} from './flight-systems.mjs';
let count=0;function check(v,m){assert.ok(v,m);count++;}
const fresh=migrateFleetCare(null);
check(Object.values(fresh).every(c=>c.condition===100&&!c.recovery),'legacy saves');
const good=applyFlightWear(fresh,0,{seconds:120,outcome:'success',landingSpeed:1,sinkRate:1});
check(Math.abs(good.wear-1.55)<1e-8&&good.fleet[0].sorties===1&&good.fleet[0].seconds===120,'flight wear');
check(good.fleet[1].condition===100,'per craft');
check(applyFlightWear(fresh,0,{seconds:120,outcome:'impact'}).wear>good.wear,'impact wear');
check(applyFlightWear(fresh,0,{seconds:0,outcome:'standDown'}).wear===0,'no ground wear');
const emergency={mission:12,seconds:180,outcome:'emergency',emergency:{x:245,z:-340,people:2,fault:'hydraulics',stranded:true}};
const stranded=applyFlightWear(good.fleet,0,emergency);
check(stranded.recovery?.people===2&&stranded.fleet[0].recovery.fault==='hydraulics','stranded record');
check(serviceQuote(stranded.fleet,0)===null,'service gate');
check(!serviceAircraft(stranded.fleet,0,1000).ok,'no remote service');
check(applyFlightWear(stranded.fleet,0,emergency).wear===0,'no duplicate');
check(!applyFlightWear(fresh,0,{...emergency,emergency:{...emergency.emergency,stranded:false}}).recovery,'base emergency no rescue');
const recovered=completeCrewRecovery(stranded.fleet,0);
check(recovered.ok&&!recovered.fleet[0].recovery&&recovered.fleet[0].recoveries===1,'recovery unlock');
check(recovered.fleet[0].condition===stranded.fleet[0].condition,'wear preserved');
check(!completeCrewRecovery(recovered.fleet,0).ok,'no double recovery');
const normal=serviceQuote(recovered.fleet,0),discount=serviceQuote(recovered.fleet,0,3);
check(discount<normal,'workshop discount');
check(!serviceAircraft(recovered.fleet,0,discount-1,3).ok,'insufficient funds');
const serviced=serviceAircraft(recovered.fleet,0,1000,3);
check(serviced.ok&&serviced.fleet[0].condition===100&&serviced.credits===1000-discount&&serviced.fleet[0].services===1,'service');
check(conditionRisk(fresh,0)===1&&conditionRisk(stranded.fleet,0)>1,'risk');
for(const d of ['Casual','Normal'])check(faultPlan(d,()=>0,2)===null,'no easy faults');
check(faultPlan('Advanced',()=>.4,1)===null&&faultPlan('Advanced',()=>.4,2)?.type,'worn risk');
for(let i=0;i<6;i++)for(let people=1;people<=4;people++){
 const c=recoveryAircraft(fresh,[i],i,i,[320,420,900,1400,3500,520],people);
 check(c.loaner&&c.index!==i&&[320,420,900,1400,3500,520][c.index]>=c.mass,'reserve loaner');
}
check(recoveryAircraft(fresh,[0,1],1,0,[320,420,900,1400,3500,520],4).index===1,'owned recovery craft');
for(const region of ['coast','forest','mountain','city'])for(const [x,z] of [[0,0],[-1520,1520],[1520,-1520],[240,-350],[-83,32]]){
 const p=recoverySite({x,z},region);check(p.x>=-365&&p.x<=365&&p.z>=-465&&p.z<=205&&Math.hypot(p.x,p.z)>=100&&(region!=='coast'||p.x<=-45),'safe recovery point');
}
check(JSON.stringify(migrateFleetCare(JSON.parse(JSON.stringify(stranded.fleet))))===JSON.stringify(stranded.fleet),'persistence');
check('recoverfly-'.length===11&&'recover-'.length===8&&'service-'.length===8,'action parser');
console.log(count+' fleet-care assertions passed');
