// Arcade flight assist and advisory load-stress estimate (not certified cable tension).
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
export function yawCommand(input,gain=.65,precision=false){
 const v=clamp(Number(input)||0,-1,1),g=clamp(Number(gain)||.65,.1,1.5);
 return Math.sign(v)*Math.pow(Math.abs(v),1.65)*g*(precision?.4:1);
}
export function precisionProfile(enabled){return enabled?{speed:1.15,climb:.75,wind:.08,response:2.6}:{speed:Infinity,climb:Infinity,wind:1,response:0}}
export function slingStress(mass,capacity,offset,length,swingSpeed,horizontalAcceleration,verticalAcceleration,loaded=true){
 if(!loaded||capacity<=0)return {percent:0,lift:0,angle:0};
 const angle=Math.asin(clamp(offset/Math.max(1,length),0,.95));
 const tension=mass*Math.max(.1,Math.hypot(9.81+clamp(verticalAcceleration,-8,12),clamp(horizontalAcceleration,0,16))+swingSpeed*swingSpeed/Math.max(1,length))/9.81;
 const lift=100*tension/capacity;
 const percent=clamp(Math.max(lift,100*angle/(35*Math.PI/180)),0,150);
 return {percent,lift,angle:angle*180/Math.PI};
}
