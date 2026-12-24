# integration/shared-release

## Goal
Industrial airlift (mission 9) release readiness uses the shared physics flag `loadSupported` plus mission policy `releaseDecision`, with no duplicated contact logic.

## Change required in flight.js

1. Import:
```js
import {airliftPayout,airliftPhase,airliftDestination,airliftGuidance,releaseDecision} from './airlift-missions.mjs?v=rotor51b';
```

2. Replace the industrial ready line (inside the `else if(industrial){...}` sling block):

**Before**
```js
const near=error<=difficulty.placement,slow=Math.hypot(vx,vz)<1.6&&Math.hypot(swingVx,swingVz)<1.2&&Math.abs(vy)<1.3;const ready=near&&loadSupported;
```

**After**
```js
const near=error<=difficulty.placement,slow=Math.hypot(vx,vz)<1.6&&Math.hypot(swingVx,swingVz)<1.2&&Math.abs(vy)<1.3;const decision=releaseDecision({loadSupported,x:lx,z:lz,zones:[{x:p.x,z:p.z,radius:difficulty.placement,id:'objective'}]});const ready=decision.ok;
```

- `near` is kept for the existing terrain-strike checks that use it.
- Zone radius matches the previous `difficulty.placement` threshold.
- `loadSupported` still comes only from `loadContact(...)`.

## Status
- Branch created from main.
- Exact patch prepared and verified locally.
- Full `flight.js` push pending (large file). Apply the two edits above on this branch, then phone-test mission 9.

## Test checklist
- [ ] Generator delivery: release only when supported inside the pad
- [ ] Airborne release blocked
- [ ] Outside zone + supported = not ready
- [ ] Optional pump skip still works
- [ ] Final landing reward / debrief unchanged
- [ ] Fold playtest
