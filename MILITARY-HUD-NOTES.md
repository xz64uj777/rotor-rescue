# Military / Marina-style HUD test branch

Branch: `test/military-marina-hud`

## Goal
Bring Rotor Rescue closer to classic military helicopter HUD feel (circular compass, altitude tape, green vector readouts, over-water look) while keeping existing rescue / sling / winch systems.

Reference: classic military helo HUD over water (circular compass top-left, vertical altitude scale, airspeed, fuel / radar style bars, center reticle).

## How to play this branch on phone

### Option A – Netlify (recommended if you already deploy)
1. In Netlify, create a new deploy from the GitHub branch `test/military-marina-hud` or set the production branch temporarily.
2. Open the Netlify URL on the Fold.

### Option B – GitHub raw / Pages
1. Go to https://github.com/xz64uj777/rotor-rescue/tree/test/military-marina-hud
2. If GitHub Pages is enabled for the repo, change the Pages source to this branch (Settings → Pages).
3. Or use a static preview service that points at the branch.

### Option C – Local / Codespaces
Clone the branch and serve with any static server:
```bash
git clone -b test/military-marina-hud https://github.com/xz64uj777/rotor-rescue.git
cd rotor-rescue
npx serve .
```
Then open the local URL on the phone (same network) or use port forwarding.

## Current status
- Branch created from main.
- Notes file added.
- Next: military HUD overlay (compass rose, altitude tape, speed readout, fuel bar) that can be toggled alongside the existing rescue HUD.

## Planned first implementation
1. CSS for military green HUD elements.
2. Inject compass + altitude tape + reticle into `#flight`.
3. Drive values from existing heading / altitude / speed / fuel variables already updated in the flight loop.
4. Keep all winch, sling, mission logic untouched.

After the first HUD commit lands, refresh the deployed URL and start any mission to see the new overlay.
