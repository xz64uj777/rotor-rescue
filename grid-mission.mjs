// Rooftop construction mission policy. The flight engine owns sling attachment and physical contact.
// Coordinates and surface heights are provisional layout data, not physical contact assertions.
const jobs=Object.freeze([{"id":"grid-1","name":"Tower A · relay frame","pickup":{"x":90,"z":-70},"drop":{"x":100,"z":-190,"y":28},"radius":2.8,"kg":650},{"id":"grid-2","name":"Tower B · crossarm assembly","pickup":{"x":112,"z":-70},"drop":{"x":-120,"z":-260,"y":43},"radius":2.1,"kg":1050},{"id":"grid-3","name":"Tower C · terminal module","pickup":{"x":134,"z":-70},"drop":{"x":155,"z":-390,"y":58},"radius":1.55,"kg":1450}].map(j=>Object.freeze({...j,pickup:Object.freeze(j.pickup),drop:Object.freeze(j.drop)})));
export const gridJobs=jobs;
const base=5200;
export function gridState(index=0,carrying=false){
 if(!Number.isInteger(index)||index<0||index>jobs.length||typeof carrying!=="boolean"||(index===jobs.length&&carrying))throw Error("Invalid grid phase");
 if(index===jobs.length)return {index,carrying:false,phase:"return",marker:"Base",destination:{x:0,z:0},action:"Land at base",radio:"Dispatch: all three tower modules installed. Return to base and land."};
 const job=jobs[index];
 return {index,carrying,phase:carrying?"delivery":"pickup",job,marker:carrying?job.name:"Staging yard",destination:carrying?job.drop:job.pickup,action:carrying?"Release module":"Attach module",radio:carrying?`Dispatch: ${job.name}. Lower onto the marked tower saddle and release only when supported.`:`Dispatch: collect module ${index+1} of ${jobs.length} at the staging yard.`};
}

export function gridAttach(state,{attached}={}){
 if(state.phase!=="pickup"||attached!==true)return {ok:false,state,reason:"not-attached"};
 return {ok:true,state:gridState(state.index,true)};
}

export function gridRelease(state,{loadSupported,x,z,surfaceY}={}){
 if(state.phase!=="delivery")return {ok:false,state,reason:"no-load"};
 if(loadSupported!==true)return {ok:false,state,reason:"airborne"};
 const {drop,radius}=state.job;
 if(![x,z,surfaceY].every(Number.isFinite)||Math.abs(surfaceY-drop.y)>.2||Math.hypot(x-drop.x,z-drop.z)>radius)return {ok:false,state,reason:"wrong-surface"};
 return {ok:true,state:gridState(state.index+1),error:Math.hypot(x-drop.x,z-drop.z)};
}

export function gridSettlement(state,{landedAtBase=false,errors=[]}={}){
 if(state.phase!=="return"||landedAtBase!==true)return {base:0,skill:0,total:0};
 const skill=jobs.reduce((sum,j,i)=>sum+(Number.isFinite(errors[i])&&errors[i]>=0&&errors[i]<=j.radius/2?200:0),0);
 return {base,skill,total:base+skill};
}

// Tower saddle is a physical surface; placement radius is independently checked by mission policy.
export function gridSurface(x,z,ground=0){let surface=ground;for(const {drop} of gridJobs)if(Math.abs(x-drop.x)<=4.5&&Math.abs(z-drop.z)<=4.5)surface=Math.max(surface,drop.y);return surface;}

// Conservative structure collision envelope, independent of precision placement.
export function towerStrike(x,y,z,rotorRadius=0){return gridJobs.some(({drop})=>y<drop.y+.4&&Math.abs(x-drop.x)<=4.5+rotorRadius&&Math.abs(z-drop.z)<=4.5+rotorRadius)}
