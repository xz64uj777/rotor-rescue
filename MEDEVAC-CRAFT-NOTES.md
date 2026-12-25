# Lifeline ME-9 (craft index 7)

Dedicated medevac airframe added for Night Medevac Chain (and general medical missions).

## Stats
| Field | Value |
|-------|-------|
| Name | Lifeline ME-9 |
| Index | 7 |
| Lift | 480 kg |
| Cost | 3,100 CR |
| Handling | speed 1.05 · response 1.14 · yaw 1.08 · receiver 1.18 |
| Cabin | capacity up to 4 · **2 stretchers** · 2 seated · **dedicated medical crew** |

## Geometry
Reuses H145-family mesh (`buildRaven(..., 'h145')`) with slight scale. Distinct medical livery can be a later polish pass.

## Files touched
- `app.js` — fleet table entry
- `aircraft-upgrades.mjs` — handling profile + migrate count 8
- `fleet-care.mjs` — care slots length 8
- `middle-rescues.mjs` — `floodProfile` seats/stretchers/medevac for id 7
- `fleet-models.mjs` — `fleetAirframe` case 7

## Not yet (step 3+)
- Threat zones / combat
- Wiring `medevac-chain.mjs` into levels + flight loop
- Hangar blurb / recommended craft for the new mission
