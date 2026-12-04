// Rooftop construction mission policy. The flight engine owns sling attachment and physical contact.
// Coordinates and surface heights are provisional layout data, not physical contact assertions.
const jobs=Object.freeze([
  {
    "id": "hvac-1",
    "name": "Warehouse ventilation",
    "pickup": {
      "x": 100,
      "z": -70
    },
    "drop": {
      "x": 110,
      "z": -235,
      "y": 22.5
    },
    "radius": 3.5,
    "kg": 550
  },
  {
    "id": "hvac-2",
    "name": "Office cooling unit",
    "pickup": {
      "x": 112,
      "z": -70
    },
    "drop": {
      "x": -145,
      "z": -350,
      "y": 30.5
    },
    "radius": 2.5,
    "kg": 850
  },
  {
    "id": "hvac-3",
    "name": "Hospital air handler",
    "pickup": {
      "x": 124,
      "z": -70
    },
    "drop": {
      "x": -85,
      "z": -130,
      "y": 38.5
    },
    "radius": 1.5,
    "kg": 1200
  }
].map(j=>Object.freeze({...j,pickup:Object.freeze(j.pickup),drop:Object.freeze(j.drop)})));
export const rooftopJobs=jobs;
const base=3200;
export function rooftopState(index=0,carrying=false){
 if(!Number.isInteger(index)||index<0||index>jobs.length||typeof carrying!=="boolean"||(index===jobs.length&&carrying))throw Error("Invalid rooftop phase");
 if(index===jobs.length)return {index,carrying:false,phase:"return",marker:"Base",destination:{x:0,z:0},action:"Land at base",radio:"Dispatch: all three units installed. Return to base and land."};
 const job=jobs[index];
 return {index,carrying,phase:carrying?"delivery":"pickup",job,marker:carrying?job.name:"Staging yard",destination:carrying?job.drop:job.pickup,action:carrying?"Release HVAC":"Attach HVAC",radio:carrying?`Dispatch: ${job.name}. Lower onto the marked rooftop support frame and release only when supported.`:`Dispatch: collect unit ${index+1} of ${jobs.length} at the staging yard.`};
}

export function rooftopAttach(state,{attached}={}){
 if(state.phase!=="pickup"||attached!==true)return {ok:false,state,reason:"not-attached"};
 return {ok:true,state:rooftopState(state.index,true)};
}

export function rooftopRelease(state,{loadSupported,x,z,surfaceY}={}){
 if(state.phase!=="delivery")return {ok:false,state,reason:"no-load"};
 if(loadSupported!==true)return {ok:false,state,reason:"airborne"};
 const {drop,radius}=state.job;
 if(![x,z,surfaceY].every(Number.isFinite)||Math.abs(surfaceY-drop.y)>.2||Math.hypot(x-drop.x,z-drop.z)>radius)return {ok:false,state,reason:"wrong-surface"};
 return {ok:true,state:rooftopState(state.index+1),error:Math.hypot(x-drop.x,z-drop.z)};
}

export function rooftopSettlement(state,{landedAtBase=false,errors=[]}={}){
 if(state.phase!=="return"||landedAtBase!==true)return {base:0,skill:0,total:0};
 const skill=jobs.reduce((sum,j,i)=>sum+(Number.isFinite(errors[i])&&errors[i]>=0&&errors[i]<=j.radius/2?200:0),0);
 return {base,skill,total:base+skill};
}

// Full roof is a physical surface; placement radius is independently checked by mission policy.
export function roofSurface(x,z,ground=0){let surface=ground;for(const {drop} of rooftopJobs)if(Math.abs(x-drop.x)<=8&&Math.abs(z-drop.z)<=8)surface=Math.max(surface,drop.y);return surface;}
