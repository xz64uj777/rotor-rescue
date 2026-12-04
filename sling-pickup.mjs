// Manual sling pickups use the hook position and physical cable reach, not aircraft AGL.
import {CABLE_MIN,CABLE_MAX} from './sling-cable.js?v=rotor50';
export function slingPickup({grounded,deployed,anchor,hook,target,rangeLimit=3,speed,verticalSpeed,capacity,mass}){
 const horizontal=Math.hypot(hook.x-target.x,hook.z-target.z),vertical=hook.y-target.y;
 const reach=Math.hypot(anchor.x-target.x,anchor.y-target.y,anchor.z-target.z);
 const result=(reason)=>({ready:!reason,reason,horizontal,vertical,reach});
 if(grounded)return result('Take off first');
 if(!deployed)return result('Lower the hook first');
 if(![horizontal,vertical,reach,speed,verticalSpeed,capacity,mass,rangeLimit].every(Number.isFinite))return result('Pickup data unavailable');
 if(mass>capacity)return result('Aircraft lift capacity exceeded');
 if(anchor.y-target.y<CABLE_MIN)return result('Climb for aircraft clearance');
 if(reach>CABLE_MAX)return result('Descend within cable reach');
 if(horizontal>rangeLimit)return result('Move hook closer to cargo');
 if(Math.abs(vertical)>2.5)return result(vertical>0?'Lower hook toward cargo':'Reel hook toward cargo');
 if(speed>2.5||Math.abs(verticalSpeed)>1.5)return result('Hold a steady hover');
 return result('');
}
