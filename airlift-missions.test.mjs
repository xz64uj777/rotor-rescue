import {releaseDecision,airliftPayout,airliftHandoffs,contractSettlement,airliftDebrief,airliftPhase,airliftDestination,airliftGuidance} from './airlift-missions.mjs';
const check=(ok,label)=>{if(!ok)throw Error(label);};
const zones=[{id:'base',x:0,z:0,radius:7.5},{id:'depot',x:30,z:20,radius:6}];
check(releaseDecision({loadSupported:false,x:0,z:0,zones}).reason==='airborne','airborne blocked');
check(releaseDecision({loadSupported:true,x:15,z:10,zones}).reason==='outside','outside blocked');
check(releaseDecision({loadSupported:true,x:0,z:0,zones}).zone==='base','direct return');
check(releaseDecision({loadSupported:true,x:30,z:20,zones}).zone==='depot','depot delivery');
check(!releaseDecision({x:0,z:0,zones}).ok,'missing contact blocked');
check(!releaseDecision({loadSupported:true,x:NaN,z:0,zones}).ok,'invalid coordinate blocked');
for(const mission of [7,9]){
 const a=airliftPayout({mission,completed:true}),b=airliftPayout({mission,completed:true,optionalDone:true});
 check(a.base===(mission===7?1900:2500),'full base');
 check(a.optional===0&&b.optional===(mission===7?350:750),'optional payout');
 check(b.total-a.total===b.optional,'optional increment');
 check(airliftPayout({mission,completed:false,optionalDone:true}).total===0,'failed mission unpaid');
}
const p=airliftPayout({mission:9,completed:true,optionalDone:true,maxSwing:10,precisionError:1,placement:4,fuelFraction:.5,landingRate:1,difficultyReward:1.25});
check(p.skill===1400&&p.total===5813&&p.difficulty===1163,'legacy scaled total itemized');
check(airliftPayout({mission:7,completed:true,flightSkill:175}).total===2075,'vehicle flight skill');
check(Object.values(airliftHandoffs).every(h=>h.marker&&h.action&&h.radio),'handoffs complete');

check(contractSettlement(450,300,{bonus:175}).total===925,'legacy settlement unchanged');
for(const mission of [7,9])for(const optionalDone of [false,true]){
 const payout=airliftPayout({mission,completed:true,optionalDone,maxSwing:10,precisionError:1,placement:4,fuelFraction:.5,landingRate:1,difficultyReward:1.25,flightSkill:175});
 check(contractSettlement(payout.base,999,{payout,bonus:999}).total===payout.total,'itemized payout not double counted');
 const html=airliftDebrief(payout,mission);
 check(html.includes('Base contract')&&html.includes(mission===7?'Repair depot':'Pump recovery')&&html.includes('Flight and placement skill'),'itemized debrief');
}
let rejected=false;try{contractSettlement(1900,0,{payout:{base:1900,optional:350,skill:0,difficulty:0,total:9999}})}catch{rejected=true}check(rejected,'invalid payout rejected');

const points={target:{x:1,z:2},depot:{x:3,z:4},plant:{x:5,z:6},pumpSite:{x:7,z:8},pumpDrop:{x:9,z:10},base:{x:0,z:0}};
const expected=[['generatorPickup','target'],['generatorTransit','plant'],['optionalPump','pumpSite'],['pumpTransit','pumpDrop'],['returnHome','base']];
for(let stage=0;stage<expected.length;stage++){
 const phase=airliftPhase({mission:9,stage});
 check(phase.key===expected[stage][0]&&airliftDestination(phase,points)===points[expected[stage][1]],'heavy stage and destination '+stage);
 check(phase.canSkipPump===(stage===2)&&phase.returning===(stage===4),'heavy stage controls '+stage);
}
for(const [state,key,point] of [[{},'vehiclePickup','target'],[{aboard:true},'vehicleTransit','depot'],[{depotDelivered:true},'returnHome','base']]){
 const phase=airliftPhase({mission:7,...state});
 check(phase.key===key&&airliftDestination(phase,points)===points[point],'vehicle stage '+key);
}
const options={distanceFt:120,dir:'↑',aboard:true,lifted:true};
check(airliftGuidance(airliftPhase({mission:9,stage:1}),{...options,releaseReady:true}).includes('RELEASE now'),'supported instruction');
check(airliftGuidance(airliftPhase({mission:9,stage:1}),{...options,lifted:false}).includes('climb vertically'),'lift instruction');
check(airliftGuidance(airliftPhase({mission:9,stage:2}),{...options,aboard:false}).includes('Skip pump'),'skip instruction');
check(airliftGuidance(airliftPhase({mission:7,aboard:true}),options).includes('deliver at base'),'direct return preserved');
check(airliftGuidance(airliftPhase({mission:9,stage:4}),{...options,aboard:false}).includes('Land safely'),'return instruction');
check(airliftPhase({mission:1})===null,'other missions unaffected');
console.log('46 mission policy checks passed');
