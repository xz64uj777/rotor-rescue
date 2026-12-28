// Lighthouse relief policy. Positions are metres; weights are kilograms.
// One flight carries a supply crate to the lighthouse rock, then winches the keeper off.
export const harbor=Object.freeze({x:-38,z:-108});
export const islet=Object.freeze({x:170,z:-300,y:7.6,radius:15.5});
export const lighthouse=Object.freeze({x:islet.x+5,z:islet.z+2,radius:2.8,height:23.5});
export const cottage=Object.freeze({x:islet.x+8,z:islet.z+6.4});
export const yard=Object.freeze({x:islet.x-5.5,z:islet.z-2.5,radius:7});
export const keeper=Object.freeze({x:islet.x+2.2,z:islet.z-7.8});
export const crateKg=250,keeperKg=85;
export const stages=Object.freeze(['HARBOR','TO YARD','KEEPER','TO BASE']);

export function insideIslet(x,z,rock=islet){
 return Number.isFinite(x)&&Number.isFinite(z)&&Math.hypot(x-rock.x,z-rock.z)<=rock.radius;
}

// The lighthouse rock is a physical landing surface above the sea.
export function isletSurface(x,z,ground=0,rock=islet){
 return insideIslet(x,z,rock)?Math.max(ground,rock.y):ground;
}

export function insideYard(x,z,patch=yard){
 return Number.isFinite(x)&&Number.isFinite(z)&&Math.hypot(x-patch.x,z-patch.z)<=patch.radius;
}

// Touchdown outcomes for the four stages: 0 crate at harbor, 1 crate aboard, 2 keeper waiting, 3 keeper aboard.
export function shoalLanding(stage,aboard,x,z,baseRadius=7.5){
 if(!Number.isInteger(stage)||stage<0||stage>3||!Number.isFinite(x)||!Number.isFinite(z))return {stage,action:'none'};
 if(stage===1&&aboard&&insideYard(x,z))return {stage:2,action:'deliver-crate'};
 if(stage===3&&aboard&&Math.hypot(x,z)<=baseRadius)return {stage:3,action:'complete'};
 if(stage===0)return {stage,action:'pickup'};
 if(stage===1)return {stage,action:'yard'};
 if(stage===2)return {stage,action:'keeper'};
 return {stage,action:'base'};
}

export function keeperPickupReady({x,z,y,groundY,vx=0,vz=0,vy=0,range=6}={}){
 if(![x,z,y,groundY,vx,vz,vy].every(Number.isFinite))return false;
 return Math.hypot(x-keeper.x,z-keeper.z)<=range&&y-groundY>=3&&y-groundY<=16&&Math.hypot(vx,vz)<=2.5&&Math.abs(vy)<=2;
}

// Storm wind multiplier for the wind line. Normal keeps the tuned 0.8 scale. Harder settings add less wind than other missions, because the storm already runs near the helicopter control limit.
export function windScale(difficultyWind=1){
 const w=Number.isFinite(difficultyWind)&&difficultyWind>0?difficultyWind:1;
 const extra=w<=1?w:1+(w-1)*.25;
 return .8*extra/w;
}
