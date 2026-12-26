// The passenger count determines the next stop, including the final return leg.
export function rescueCheckpointValid(q, mission, stops){
 if(!q||q.id!==mission||q.v!==1||!Number.isInteger(q.index)||q.index<0||q.index>stops)return false;
 const finite=['x','y','z','vx','vy','vz','heading','pitch','roll','fuel','clock','airborneSeconds','forwardFuel','hoist','cableDeploy'];
 return finite.every(k=>Number.isFinite(q[k]))&&q.fuel>0&&q.forwardFuel>=0&&q.clock>=0&&q.airborneSeconds>=0&&q.hoist>=0&&q.cableDeploy>=0
  &&['grounded','precisionHover','cableDown'].every(k=>typeof q[k]==='boolean')
  &&Array.isArray(q.pickupStart)&&q.pickupStart.length===3&&q.pickupStart.every(Number.isFinite)
  &&Number.isSafeInteger(q.attempt)&&q.attempt>0&&(!q.specialKey||typeof q.specialKey==='string');
}
