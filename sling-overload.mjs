// Game balance only: rating is simulated, not a real-world sling specification.
export function slingRating(mass,aircraftCapacity){
 // Allow normal climb acceleration; the cable rating is distinct from the aircraft's static lift limit.
 return Math.max(1,Math.min(aircraftCapacity*1.5,mass*2.5));
}
export function overloadStep(previous,tensionPercent,dt,airborne=true){
 const elapsed=Math.max(0,Math.min(.1,dt));
 if(!airborne)return {seconds:0,broken:false};
 const tension=Math.max(0,tensionPercent);
 if(tension>=150)return {seconds:1.5,broken:true};
 const seconds=tension>100?previous+elapsed:Math.max(0,previous-elapsed*2);
 return {seconds,broken:seconds>=1.5-1e-9};
}
