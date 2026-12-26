# Mission 17 — Wildfire Crew Extract

Branch: `mission/wildfire-crew-extract`  
Module: `wildfire-crew.mjs` (+ `wildfire-crew.test.mjs`)

## Fantasy
Ground crew camp is about to be overrun. Get in, load the crew, hand off at the ranger station, optional lookout, return to base. **Not** a water-drop attack (that remains Wildfire Attack / mission 5).

## Phases
| Phase | Goal |
|-------|------|
| scramble | Fly to ground crew camp |
| extract | Land/winch, board up to craft capacity |
| handoff | Deliver at ranger station |
| optional | Stranded lookout or skip |
| return | Base |

## Pressure
- Reuse `fireTick` on existing `fireZones` (camp = index 3).
- If camp `asset < 0.2` before anyone is aboard → `campLost` → fail if nobody recovered.
- Fast extract (≤90s to pickup) small bonus.

## Sites (from wildfire.mjs)
- Camp: (680, -120)
- Ranger station: (385, -405)
- Optional lookout: camp + (55, -40)
- Base: (0, 0)

## flight.js wire-up (id === 17)
1. Import crew helpers from `./wildfire-crew.mjs`.
2. `const crewMission = id === 17`.
3. State: `let crew = crewMission ? crewState(floodProfile(s.craft, air[2])) : null`.
4. Run `fireState` + `fireTick` while on this mission (smoke/heat pressure only; no drop UI required).
5. Each frame: `crew = crewFirePressure(crew, fire, dt)`; if `crewFailed(crew)` → finish false.
6. Landing/winch near camp → `crewPickup` / phase extract.
7. Landing at ranger station with onboard → `crewHandoff`.
8. Optional pad or skip control → optional helpers.
9. Return to base → `crewPayout` + finish.
10. HUD stage text from `crewObjective(crew)`.

## app.js
Append level id 17:
```js
['Wildfire Crew Extract','Pine Lake','Crew extraction','forest','Smoke',1600,'The ground crew camp is on the wrong side of a moving fire line. Extract the crew to the ranger station before the camp is overrun. Optional stranded lookout on the way home.']
```
Briefing: use `crewBriefing()`.

## Out of scope for v1
- Player water drops on this mission
- Full combat / tracers (can borrow medevac-threat-fx later if desired)
- New terrain tiles

## Playtest
- Capacity matches craft
- Fail if you dawdle at camp until asset burns
- Handoff only at ranger station
- Optional skip works; single payout
- Fold readable stage text
