// Avalanche control policy. Positions are metres; release window is shown in feet.
// Four slopes close a highway. Six charges are carried, so two misses are survivable.
export const avalanchePlan=Object.freeze({charges:6,minAglFt:50,maxAglFt:90});
export const road=Object.freeze({z:-300,halfWidth:4.5,minX:-235,maxX:235});
export const slopes=Object.freeze([
 {id:'slope-1',name:'West bowl',x:-160,z:-390,radius:12},
 {id:'slope-2',name:'Middle chute',x:-60,z:-415,radius:11},
 {id:'slope-3',name:'High chute',x:55,z:-420,radius:11},
 {id:'slope-4',name:'East bowl',x:160,z:-385,radius:10}
].map(s=>Object.freeze(s)));

export function canClearRemaining(chargesLeft,remaining){
 return Number.isInteger(chargesLeft)&&Number.isInteger(remaining)&&chargesLeft>=0&&remaining>=0&&chargesLeft>=remaining;
}

// aglFt is the HUD altitude above the ground under the aircraft.
export function avalancheDrop({x,z,aglFt,vx=0,vz=0,target=slopes[0]}={}){
 if(![x,z,aglFt,vx,vz].every(Number.isFinite)||!target||![target.x,target.z,target.radius].every(Number.isFinite))return {hit:false,seconds:0,impactX:x,impactZ:z,error:Infinity,aglFt:NaN,reason:'invalid'};
 const dropHeight=Math.max(.1,aglFt*.3048+1.36);
 const seconds=Math.sqrt(2*dropHeight/9.81);
 const impactX=x+vx*seconds,impactZ=z+vz*seconds;
 const error=Math.hypot(impactX-target.x,impactZ-target.z);
 const low=aglFt<avalanchePlan.minAglFt,high=aglFt>avalanchePlan.maxAglFt;
 const hit=!low&&!high&&error<=target.radius;
 return {hit,seconds,impactX,impactZ,error,aglFt,reason:low?'too-low':high?'too-high':hit?'hit':'outside'};
}
