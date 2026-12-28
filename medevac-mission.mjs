// Highway air ambulance policy. Positions are metres; times are seconds.
// The clock starts with the flight, so the bonus rewards a short response and transfer.
export const crashSite=Object.freeze({x:-165,z:-200,radius:8.5});
export const hospital=Object.freeze({x:140,z:-340,y:30.5,hx:15,hz:12,padRadius:8.5});
export const medevacBonusTiers=Object.freeze({gold:700,silver:350,goldSeconds:120,silverSeconds:165});

export function insideCrash(x,z,site=crashSite){
 return Number.isFinite(x)&&Number.isFinite(z)&&Math.hypot(x-site.x,z-site.z)<=site.radius;
}

export function insideHospital(x,z,pad=hospital){
 return Number.isFinite(x)&&Number.isFinite(z)&&Math.abs(x-pad.x)<=pad.hx&&Math.abs(z-pad.z)<=pad.hz;
}

// The hospital roof is a physical surface; the pad ring is checked separately by mission policy.
export function hospitalSurface(x,z,ground=0,pad=hospital){
 return insideHospital(x,z,pad)?Math.max(ground,pad.y):ground;
}

// Landing progress is checked only on touchdown.
export function medevacLanding(stage,{x,z,grounded=false}={}){
 if(!Number.isInteger(stage)||stage<0||stage>1||!Number.isFinite(x)||!Number.isFinite(z)||!grounded)return {stage,action:'none'};
 if(stage===0){
  if(insideCrash(x,z))return {stage:1,action:'load'};
  return {stage,action:'none'};
 }
 if(Math.hypot(x-hospital.x,z-hospital.z)<=hospital.padRadius)return {stage,action:'deliver'};
 if(insideHospital(x,z))return {stage,action:'wrong-pad'};
 return {stage,action:'none'};
}

export function medevacBonus(seconds){
 if(!Number.isFinite(seconds)||seconds<0)return 0;
 return seconds<=medevacBonusTiers.goldSeconds?medevacBonusTiers.gold:seconds<=medevacBonusTiers.silverSeconds?medevacBonusTiers.silver:0;
}

export function formatClock(seconds){
 const tenths=Math.max(0,Math.floor((Number(seconds)||0)*10+1e-6));
 const minutes=Math.floor(tenths/600),rest=(tenths%600)/10;
 return minutes+':'+rest.toFixed(1).padStart(4,'0');
}
