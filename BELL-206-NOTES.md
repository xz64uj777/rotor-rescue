# Bell 206 JetRanger (fleet index 0)

Former **Falcon H1** redesigned as a lifelike Bell 206–class light utility helicopter.

## Visual
- Bubble nose / greenhouse canopy glass
- White + civil blue stripe scheme
- Single roof turbine cowling + rear exhaust
- Slim tubular tail boom, vertical fin, small stabilizers
- 2-blade teetering main rotor (real 206)
- 2-blade tail rotor
- Classic skid gear (unchanged `falconSkids`)

## Unchanged (physics / UI)
- Fleet index `0`
- Lift / speed / price stats in `app.js`
- Rotor radius ~4.35, flight origin, skid clearance

## Files
- `falcon-airframe.mjs` — geometry
- `fleet-models.mjs` — 2-blade count, import `?v=bell206-1`
- `apply-bell206-name.mjs` — rename in `app.js` (large-file workaround)

Hard-refresh hangar/flight after pull so the new module cache-bust loads.
