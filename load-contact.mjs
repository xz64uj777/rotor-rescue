// Support is computed independently of the mission's target zone.
export function loadContact({rawY,surfaceY,airSpeed,swingSpeed,verticalSpeed,dt,previous=0,lifted=false}){
 const gap=rawY-surfaceY,clearance=Math.max(0,gap);
 const settled=lifted&&gap<=.10&&gap>=-.7&&airSpeed<1.6&&swingSpeed<1.2&&Math.abs(verticalSpeed)<1.5;
 const time=settled?Math.min(.5,previous+Math.max(0,dt)):0;
 return {clearance,time,supported:time>=.2};
}
