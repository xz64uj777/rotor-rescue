# Wire medevac-threat-fx into flight.js

Module `medevac-threat-fx.mjs` is already on this branch. Apply these edits to `flight.js` (file is large; GitHub web editor search/replace works).

## 1. Imports

Find:
```js
import {medevacThreatState,medevacThreatStep,medevacDamagePerformance} from './medevac-threats.mjs?v=medevac-intel1';
```

Replace with:
```js
import {medevacThreatZones,medevacThreatState,medevacThreatStep,medevacDamagePerformance} from './medevac-threats.mjs?v=medevac-intel1';
import {buildMedevacThreatPresence,createMedevacThreatFx} from './medevac-threat-fx.mjs?v=medevac-fx1';
```

## 2. Scope variable

Find:
```js
const medevacMission=id===16;
 let medevac=medevacMission?medevacState(floodProfile(s.craft,air[2])):null,threat=medevacThreatState(),threatZone=null,medevacWheelsUp=false;
```

Replace with:
```js
const medevacMission=id===16;let medevacThreatFx=null;
 let medevac=medevacMission?medevacState(floodProfile(s.craft,air[2])):null,threat=medevacThreatState(),threatZone=null,medevacWheelsUp=false;
```

## 3. Build presence + FX after hospital/clinic

Find:
```js
  buildMedevacHospital(T,siteHelpers,medevacHospital);
  buildMedevacClinic(T,siteHelpers,medevacClinic);
 }
```

Replace with:
```js
  buildMedevacHospital(T,siteHelpers,medevacHospital);
  buildMedevacClinic(T,siteHelpers,medevacClinic);
  buildMedevacThreatPresence(T,siteHelpers,medevacThreatZones);
  medevacThreatFx=createMedevacThreatFx(T,{scene});
 }
```

## 4. Frame update (tracers + hit ticks)

Find:
```js
 if(medevacMission){
  const effect=medevacThreatStep(threat,{phase:medevac.phase,x,z,aboveGround:y-padSurface(x,z)-1.36,dt,difficulty:s.difficulty});threat=effect.state;fuel-=effect.fuelLoss;
  if(effect.zone!==threatZone){threatZone=effect.zone;if(threatZone)msg('Dispatch: '+(threatZone.radio||('Hostile fire near '+threatZone.name+'.')));}
  if(effect.disabled){finish(false,'Airframe disabled by hostile-fire damage.');return;}
```

Replace with:
```js
 if(medevacMission){
  const priorDamage=threat.damage;
  const effect=medevacThreatStep(threat,{phase:medevac.phase,x,z,aboveGround:y-padSurface(x,z)-1.36,dt,difficulty:s.difficulty});threat=effect.state;fuel-=effect.fuelLoss;
  if(effect.zone!==threatZone){threatZone=effect.zone;if(threatZone)msg('Dispatch: '+(threatZone.radio||('Hostile fire near '+threatZone.name+'.')));}
  if(medevacThreatFx)medevacThreatFx.update({zone:effect.zone,intensity:effect.intensity,aircraft:{x,y,z},dt,damageDelta:threat.damage-priorDamage,audioEnabled:s.audio!==false});
  if(effect.disabled){finish(false,'Airframe disabled by hostile-fire damage.');return;}
```

## 5. Dispose on mission end

Find:
```js
function finish(ok,reason,bonus=0,emergency=null){
  if(ended)return;
```

Replace with:
```js
function finish(ok,reason,bonus=0,emergency=null){
  if(ended)return;
  if(medevacThreatFx){try{medevacThreatFx.dispose();}catch(_){}medevacThreatFx=null;}
```

## Expected in play
- Vehicles/figures beside Ridge LZ and hospital-run (not on the pad)
- Sparse tracers when low and exposed
- Hit ticks as Airframe % drops
- Hospital/clinic wards still from medevac-sites.mjs

Hard refresh with `?v=medevac-fx1` after applying.
