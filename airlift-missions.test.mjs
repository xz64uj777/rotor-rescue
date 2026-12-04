import {releaseDecision,airliftPayout,airliftHandoffs,contractSettlement,airliftDebrief} from './airlift-missions.mjs';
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
console.log('27 mission policy checks passed');
