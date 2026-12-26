# flight.js wire-up for Mission 17 (apply if not already on branch)

## 1 Import (after wildfire.mjs import)
```
import {crewCamp,crewSafePad,crewOptional,crewBase,crewState,crewObjective,crewGuidance,crewCanPickup,crewCanOptional,crewPickup,crewOptionalPickup,crewSkipOptional,crewHandoff,crewFirePressure,crewFailed,crewLanding,crewPayout,crewFireStart} from './wildfire-crew.mjs?v=crew1';
```

## 2 Flag
`fireMission=id===5` → `fireMission=id===5,crewMission=id===17`

## 3 State
```
let fire=fireMission?fireState():crewMission?crewFireStart():null,...
let crew=crewMission?crewState(floodProfile(s.craft,air[2])):null,crewWheelsUp=false;
```

## 4 Each frame (replace fireMission-only tick)
Run fireTick when `(fireMission||crewMission)&&fire`.
Then:
```
if(crewMission&&crew){
  if(crew.phase==='scramble'&&Math.hypot(x-crewCamp.x,z-crewCamp.z)<36)crew=crewLanding(crew,'camp');
  crew=crewFirePressure(crew,fire,dt);
  if(crewFailed(crew)){finish(false,'Camp overrun — ground crew not recovered.');return;}
  if(!crewWheelsUp&&!grounded){crewWheelsUp=true;msg('Dispatch: Ground crew camp is threatened. Extract them to the ranger station before the line overruns.');}
}
```

## 5 Stage HUD
Prefix: `crewMission&&crew?' · '+crew.crewDelivered+' SAFE · '+crew.crewOnboard+' ABOARD · '+String(crew.phase).toUpperCase():`

## 6 Landing (before medevacMission block)
- Camp: scramble→extract, then crewPickup
- Ranger station: crewHandoff
- Optional pad: crewOptionalPickup
- Base: crewSkipOptional if needed, crewPayout, finish(true,...)

## 7 Winch
Gate with crewCanPickup / crewCanOptional; on success crewPickup or crewOptionalPickup.

## 8 Tip
`crewObjective(crew)` + distance to `crewGuidance(crew)`.

Do not enable water-drop UI on this mission (fireMission-only).
