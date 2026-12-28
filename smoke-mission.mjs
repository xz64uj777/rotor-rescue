// Wildland fire pump resupply policy. Positions are metres; weights are kilograms.
// One pump module travels from the lake staging camp to a ridge clearing beside the fire edge.
export const smokePlan=Object.freeze({pumpKg:760,dropRadius:8.5,fireCoreRadius:20,fireCoreAgl:24,firePushRadius:75});
export const water={x:-95,z:-155};
export const pickup=Object.freeze({x:-25,z:-135});
export const drop=Object.freeze({x:102,z:-306,radius:smokePlan.dropRadius});
export const fire=Object.freeze({x:148,z:-345,radius:smokePlan.fireCoreRadius,thermal:smokePlan.firePushRadius});
export const phases=Object.freeze(['PUMP PICKUP','PUMP DELIVERY','RETURN']);

export function pumpRelease({loadSupported,x,z}={}){
 if(loadSupported!==true)return {ok:false,reason:'airborne',error:Infinity};
 if(!Number.isFinite(x)||!Number.isFinite(z))return {ok:false,reason:'outside',error:Infinity};
 const error=Math.hypot(x-drop.x,z-drop.z);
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
