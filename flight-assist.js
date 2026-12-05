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

 // Bound control-induced velocity changes with a suspended external load.
 // Limits are gameplay tuning in m/s², not aircraft certification data.
export function suspendedVelocity(previous,requested,dt,loadFraction=1,command=null){
 const weight=clamp(loadFraction,0,1),step=Math.max(0,dt);
 const dx=requested.vx-previous.vx,dz=requested.vz-previous.vz;
 const braking=previous.vx*dx+previous.vz*dz<0;
 const speed=Math.hypot(previous.vx,previous.vz);
 const strength=command&&!command.precision?Math.hypot(command.x,command.z):0;
 const opposition=speed>.1&&strength>.01?clamp(-(previous.vx*command.x+previous.vz*command.z)/(speed*strength),0,1)*command.strength:0;
 const brakeRate=command&&!command.precision?4.6-weight+3*opposition:2.5-.7*weight;
 const horizontal=(braking?brakeRate:3-.8*weight)*step;
 const delta=Math.hypot(dx,dz),scale=delta>horizontal?horizontal/delta:1;
 const vertical=(1.8-.4*weight)*step;
 return {vx:previous.vx+dx*scale,vz:previous.vz+dz*scale,vy:previous.vy+clamp(requested.vy-previous.vy,-vertical,vertical)};
}

// Gameplay acceleration cap for ordinary flight. Preserve existing sling-specific limits.
export function flightMomentum(previous,requested,dt,command=null){
 const speed=Math.hypot(previous.vx,previous.vz),dx=requested.vx-previous.vx,dz=requested.vz-previous.vz;
 const braking=previous.vx*dx+previous.vz*dz<0;
 const cruise=clamp((speed-2)/10,0,1);
 const legacyLimit=braking?5.5-1.3*cruise:5.5-1.1*cruise;
 // Precision and rescue-hoist modes retain their previous response.
 // Normal cyclic authority follows world-space travel, not the nose direction.
 // Opposite commands gain braking smoothly, including after a 180-degree yaw.
 let limit=legacyLimit;
 if(command&&!command.precision){
  const magnitude=Math.hypot(command.x,command.z);
  const opposing=speed>.01&&magnitude>.01?clamp(-(previous.vx*command.x+previous.vz*command.z)/(speed*magnitude),0,1)*clamp(command.strength,0,1):0;
  const stopWeight=speed>.01?clamp(-(previous.vx*dx+previous.vz*dz)/(speed*Math.max(.00001,Math.hypot(dx,dz))),0,1):0;
  limit=legacyLimit+(8-legacyLimit)*stopWeight+7*opposing;
 }
 const maxDelta=limit*Math.max(0,dt);
 const delta=Math.hypot(dx,dz),scale=delta>maxDelta?maxDelta/delta:1;
 return {vx:previous.vx+dx*scale,vz:previous.vz+dz*scale};
}
// The initial hover window is only for attachment, not boarding.
export function advanceRescueHoist(remaining,dt){return Math.max(0,remaining-Math.max(0,dt));}
