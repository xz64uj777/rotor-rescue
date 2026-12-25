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

## Night Medevac Chain (mission index 16)
- Primary route: Ridge LZ → field hospital → Quarry pad → clinic → base.
- Optional patient at Optional ridge, delivered to base. The skip action appears after the clinic transfer.
- Land within the marked medical pad or use existing patient winch at the pickup sites.
- Two phase-specific fictional exposure circles: hot LZ and corridor. Integrity and fuel decrease only during exposure; damage also reduces handling and adds bounded maintenance wear.
- Transfers replenish fuel to at least 55%. The final payout is itemized once after a successful base landing.
- Dedicated geometry remains H145-family; unique livery is not part of this change.

## Fold playtest checklist
1. Hangar: Lifeline ME-9, 3,100 CR, 480 kg, two stretchers, two seated, four total. Upgrade and equip; verify old aircraft and credits remain.
2. Mission board: launch Night Medevac Chain. Verify night lighting, map circles and integrity HUD.
3. Land near or winch critical patient; transfer only at hospital. Observe threat damage/fuel, then verify zones disappear after transfer.
4. Collect stable patient and land at clinic. Try both optional pickup and skip; return to base.
5. Verify itemized reward is paid once, failed/aborted contracts do not pay. Recheck missions 1 and 2 and sling contracts.
6. Test both landscape and folded layouts; main remains unchanged pending approval.

Run `node --test *.test.mjs`. Browser startup and physical Fold control/layout still require playtesting.
