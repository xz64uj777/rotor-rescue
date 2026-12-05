// Advisory cargo guidance only. All distances in meters; no flight or release state is mutated.
export function relativeOffset(from,to,heading=0){
 const dx=to.x-from.x,dz=to.z-from.z,range=Math.hypot(dx,dz);
 const side=dx*Math.cos(heading)-dz*Math.sin(heading),forward=-(dx*Math.sin(heading)+dz*Math.cos(heading));
 const direction=range<.15?'•':['↑','↗','→','↘','↓','↙','←','↖'][(Math.round(Math.atan2(side,forward)/(Math.PI/4))+8)%8];
 return {range,direction};
}
// One-second constant aircraft velocity forecast, integrating a copy of the current pendulum.
// Not a predicted impact point: no future pilot input, gust, contact or cable command is assumed.
export function forecastCargo({anchor,velocity,swing,length,damping,limit},step,horizon=1){
 let q={...swing};const t=Math.max(0,Math.min(2,horizon)),n=Math.max(1,Math.ceil(t/.05));
 for(let i=0;i<n;i++)q=step(q,length,t/n,0,0,damping,limit);
 return {x:anchor.x+velocity.x*t+q.x,z:anchor.z+velocity.z*t+q.z};
}
export function clearanceAbove(point,surface){return Math.max(0,point.y-surface)}
