// Wildland fire pump resupply policy. Positions are metres; weights are kilograms.
// One pump module travels from the lake staging camp to a ridge clearing beside the fire edge.
export const smokePlan=Object.freeze({pumpKg:760,dropRadius:8.5,fireCoreRadius:20,fireCoreAgl:24,firePushRadius:75});
// Pump ground contact is latched so hover bob and fire lift do not toggle the release cue.
export const pumpSupport=Object.freeze({maxClearance:.55,minClearance:-2.5,maxAirSpeed:2.2,maxSwingSpeed:1.6,maxVerticalSpeed:2.2,hold:.12,grace:.8,releaseClearance:1.1});
export const water={x:-95,z:-155};
export const pickup=Object.freeze({x:-25,z:-135});
export const drop=Object.freeze({x:102,z:-306,radius:smokePlan.dropRadius});
export const fire=Object.freeze({x:148,z:-345,radius:smokePlan.fireCoreRadius,thermal:smokePlan.firePushRadius});
export const phases=Object.freeze(['PUMP PICKUP','PUMP DELIVERY','RETURN']);

// Time in contact with the ground. The timer keeps a short grace period after contact is lost, so a steady hover keeps the cue on.
export function pumpContact({gap,airSpeed,swingSpeed,verticalSpeed,dt,previous=0,lifted=false}={}){
 const valid=[gap,airSpeed,swingSpeed,verticalSpeed].every(Number.isFinite);
 const inside=lifted===true&&valid&&gap<=pumpSupport.maxClearance&&gap>=pumpSupport.minClearance&&airSpeed<pumpSupport.maxAirSpeed&&swingSpeed<pumpSupport.maxSwingSpeed&&Math.abs(verticalSpeed)<pumpSupport.maxVerticalSpeed;
 const step=Number.isFinite(dt)&&dt>0?Math.min(.1,dt):0,cap=pumpSupport.hold+pumpSupport.grace;
 const now=Number.isFinite(previous)?Math.max(0,Math.min(cap,previous)):0;
 const time=inside?(now+step>=pumpSupport.hold?cap:now+step):Math.max(0,now-step);
 return {time,clearance:valid?Math.max(0,gap):0,supported:time>=pumpSupport.hold};
}

export function pumpRelease({loadSupported,x,z,clearance,gap,airSpeed,verticalSpeed,lifted}={}){
 const near=lifted===true&&[gap,airSpeed,verticalSpeed].every(Number.isFinite)&&gap>=pumpSupport.minClearance&&gap<=pumpSupport.releaseClearance&&airSpeed<pumpSupport.maxAirSpeed&&Math.abs(verticalSpeed)<pumpSupport.maxVerticalSpeed;
 if(loadSupported!==true&&!near)return {ok:false,reason:'airborne',error:Infinity};
 if(!Number.isFinite(x)||!Number.isFinite(z))return {ok:false,reason:'outside',error:Infinity};
 const error=Math.hypot(x-drop.x,z-drop.z);
 if(clearance!==undefined&&(!Number.isFinite(clearance)||clearance>pumpSupport.releaseClearance))return {ok:false,reason:'airborne',error};
 return error<=drop.radius?{ok:true,error}:{ok:false,reason:'outside',error};
}

// Returns the outward push strength (0..1) at the aircraft, and whether it entered the fire core.
export function fireEffect({x,z,y,ground}={}){
 if(![x,z,y,ground].every(Number.isFinite))return {distance:Infinity,push:0,core:false};
 const distance=Math.hypot(x-fire.x,z-fire.z);
 const push=Math.max(0,1-distance/fire.thermal);
 const agl=Math.max(0,y-ground-1.36);
 return {distance,push,core:distance<=fire.radius&&agl<=smokePlan.fireCoreAgl};
}
