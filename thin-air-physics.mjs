// Thin Air only: terrain relief uses 1:4 vertical compression to keep sortie duration playable.
// Actual MSL elevation is 5,000 ft plus four times the world-relative height.
export const thinAirRoute=Object.freeze({"baseElevationFt":5000,"worldScale":4,"highCamp":533.4,"ledge":1133.856,"loadedCeiling":952.5,"emptyCeiling":1143,"passengerCeiling":1131.5700000000002,"pickupMin":1137.856,"pickupMax":1141.856,"summit":1295.4});
export function thinAirElevationFt(height){return Math.round(thinAirRoute.baseElevationFt+height*thinAirRoute.worldScale/.3048);}
export function thinAirFlight({height,verticalSpeed,thrust,supplies,passenger}){
 const ceiling=thinAirRoute.emptyCeiling-(supplies?thinAirRoute.emptyCeiling-thinAirRoute.loadedCeiling:0)-(passenger?thinAirRoute.emptyCeiling-thinAirRoute.passengerCeiling:0);
 const margin=ceiling-height,availableClimb=Math.max(-.6,margin*.18);
 const effort=Math.min(1,Math.max(0,thrust)),thinness=Math.min(1,Math.max(0,1-margin/100));
 return {verticalSpeed:Math.min(verticalSpeed,availableClimb),fuelMultiplier:1+1.5*effort*thinness,liftMarginMetres:margin};
}
