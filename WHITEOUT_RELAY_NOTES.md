# Whiteout Relay prototype notes

## Try the mission

Open the **Missions** page and select **Whiteout Relay**. The mission is unlocked directly for testing.

## Mission sequence

1. Fly to the marked ridge pass and cross above the crest through the notch. The pass is a required waypoint; the climber objective does not activate until the aircraft clears it.
2. Continue to the far alpine ridge and winch the climber from a compact, tree-lined ledge clearing. You may deploy the winch at any time; pickup only succeeds when you are within 6 m, between about 10 and 52 ft above the person, and holding a steady hover. The cable lowers first, then retracts with the climber only if those conditions are met. The ridge checkpoint still must be cleared before the climber can be picked up.
3. Fly across the highlands to the mountain aid station and land on its pad to transfer the patient. Returning straight to base before the transfer does not complete the mission.
4. After transfer, either return directly to base to stand down, or divert to the optional ranger rescue and return for the 300-credit bonus.

Storm gusts build during the flight and strengthen near the ridge pass. Whiteout Relay has an extended mission fuel reserve so the intended challenge is route choice, ridge clearance, and controlled hovering—not a punishing fuel timer. The primary route is tuned toward roughly 4–5 minutes at a typical flying pace; actual time depends on aircraft, controls, and pilot decisions.

## Controls

Use **W/A/S/D** or the on-screen arrows to steer, **E/Q** or the thrust slider to climb and descend, and **R** or the Winch button to deploy the cable. It can be lowered anywhere, but a pickup requires proximity, a safe height above the person, and a steady hover; if conditions are off, the cable retracts without a pickup. Land gently at the aid station and helipad. The on-screen map and route marker identify the current objective.

## Verification status

The mission board and updated briefing render in the local preview. A browser smoke test launched the flight in **WebGL 2**, showed **RIDGE CROSSING** as the first stage, displayed the ridge-pass navigation prompt, and showed the extended reserve at **79.3 gal** on the default aircraft. A browser test confirmed the winch control lowers the cable at the starting helipad before the ridge checkpoint, while remaining in the Ridge Crossing stage; no JavaScript runtime errors were captured. The exact out-of-range and height-denial messages, successful pickup, and full mission completion remain unverified end-to-end. `node --check` passed for `app.js` and `flight.js`, and `git diff --check` passed.

The full mission route has not yet been completed end-to-end, so the 4–5 minute target is a design aim rather than a measured result. Mobile controls and pickup-zone playability have not been tested end-to-end.