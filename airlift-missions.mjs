// Mission policy only: flight physics supplies the authoritative loadSupported flag.
export function releaseDecision({loadSupported, x, z, zones}) {
 if(loadSupported!==true)return {ok:false,reason:'airborne'};
 if(!Number.isFinite(x)||!Number.isFinite(z))return {ok:false,reason:'outside'};
 const zone=zones.find(p=>Math.hypot(x-p.x,z-p.z)<=p.radius);
 return zone?{ok:true,zone:zone.id}:{ok:false,reason:'outside'};
}
export function airliftPayout({mission, completed, optionalDone=false, maxSwing=Infinity, precisionError=Infinity, placement=0, fuelFraction=0, landingRate=Infinity, difficultyReward=1, flightSkill=0}) {
 if(mission!==7&&mission!==9)throw Error('Unknown airlift mission');
 if(!completed)return {base:0,optional:0,skill:0,difficulty:0,total:0};
 const base=mission===7?1900:2500;
 const optional=optionalDone?(mission===7?350:750):0;
 const skill=mission===7?Math.max(0,Math.round(flightSkill)):300+(maxSwing<18?350:0)+(precisionError<placement*.5?300:0)+(fuelFraction>.25?250:0)+(landingRate<1.5?200:0);
 // Preserve the current Heavy Metal reward scaling, but itemize it separately.
 const difficulty=mission===9?Math.max(0,Math.round((base+optional+skill)*Math.max(1,difficultyReward))-(base+optional+skill)):0;
 return {base,optional,skill,difficulty,total:base+optional+skill+difficulty};
}
export const airliftHandoffs=Object.freeze({
 vehiclePickup:{marker:'Vehicle pickup',action:'Attach vehicle',radio:'Dispatch: hover above the vehicle to attach the sling.'},
 vehicleTransit:{marker:'Repair depot',action:'Release load',radio:'Dispatch: deliver to the repair depot for a bonus, or return directly to base. Lower and release only when supported inside a delivery zone.'},
 generatorPickup:{marker:'Loading yard',action:'Attach generator',radio:'Dispatch: hover over the generator and attach the sling.'},
 generatorTransit:{marker:'Generator pad',action:'Release load',radio:'Dispatch: lower the generator onto the marked platform. Release only when supported.'},
 optionalPump:{marker:'Optional pump',action:'Attach pump',radio:'Dispatch: generator received. Recover the optional pump or skip it and return to base.'},
 pumpTransit:{marker:'Pump drop',action:'Release load',radio:'Dispatch: lower the pump onto the marked drop zone and release when supported.'},
 returnHome:{marker:'Base',action:'Return to base',radio:'Dispatch: delivery confirmed. Return to the helipad and land.'}
});

export function contractSettlement(base, bonus=0, report=null) {
 const payout=report?.payout;
 if(!payout)return {total:base+bonus+(report?.bonus||0),payout:null};
 const {base:contract,optional,skill,difficulty,total}=payout;
 if(contract!==base||![contract,optional,skill,difficulty,total].every(v=>Number.isSafeInteger(v)&&v>=0)||total!==contract+optional+skill+difficulty)throw Error('Invalid itemized contract settlement');
 return {total,payout};
}
export function airliftDebrief(payout,mission) {
 if(!payout)return '';
 return '<p class="copy">Base contract +'+payout.base.toLocaleString()+
 '<br>'+ (mission===7?'Repair depot':'Pump recovery')+' +'+payout.optional.toLocaleString()+
 '<br>Flight and placement skill +'+payout.skill.toLocaleString()+
 (payout.difficulty?'<br>Difficulty premium +'+payout.difficulty.toLocaleString():'')+'</p>';
}
