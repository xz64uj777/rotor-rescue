# Wildfire Crew Extract — status & handoff

Branch: `mission/wildfire-crew-extract`

## Done on branch
- `wildfire-crew.mjs` — phases, sites, fire pressure, payout, `crewFireStart`
- `wildfire-crew.test.mjs` — phase flow tests
- `WILDFIRE-CREW-NOTES.md` — design notes
- `app.js` — level 17 entry, unlock after 16, `brief(i===17)`, fly17, loads + aircraftAdvice (confirm commit)

## flight.js — MUST APPLY (file too large for some push paths)
Locally patched integration exists; verify on GitHub that these are present:
- import from `./wildfire-crew.mjs?v=crew1`
- `crewMission=id===17`
- `fire = crewMission ? crewFireStart() : ...`
- `crew` state + wheels-up dispatch
- `fireTick` while crew mission; `crewFirePressure` / `crewFailed`
- Landing: camp / ranger / optional / base → pickup, handoff, payout
- Winch gates + pickup for crew/optional
- Stage HUD + tip from `crewObjective` / `crewGuidance`

If missing, apply search/replace from the copy block in chat / FLIGHT-CREW-WIRE section below.

## Playtest
1. Unlock mission 17 (complete 16 or force unlock)
2. Scramble to camp (680, -120); land or winch
3. Deliver to ranger station (385, -405)
4. Optional lookout or base
5. Dawdle at camp until asset burns → fail

## Do not merge to main until Fold playtest OK
