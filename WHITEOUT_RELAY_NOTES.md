# Whiteout Relay prototype notes

## Try the mission

Open the **Missions** page and select **Whiteout Relay**. The prototype mission is unlocked directly so it can be tested without completing the campaign.

## Mission sequence

1. Fly to the climber's ridge, establish a steady hover, and use **Winch** to pick them up.
2. Fly to the marked mountain aid station and land inside its pad to transfer the patient. Returning straight to base before the transfer does not complete the mission.
3. After transfer, either fly to the optional ranger rescue and winch them aboard, or return directly to base to stand down. The primary rescue pays 1,100 credits; completing the second rescue adds a 300-credit bonus.

Storm gusts build over time. A low-fuel warning appears once reserves are low; fuel exhaustion remains a failure condition.

## Controls

Use **W/A/S/D** or the on-screen arrows to steer, **E/Q** or the thrust slider to climb and descend, and **R** or the Winch button to operate the hoist. Hover steadily and keep the target within the highlighted pickup area. Land gently at the aid station and helipad. The on-screen map and route marker identify the current objective.

## Verification status

The mission appears on the mission board and its briefing opens. Flight graphics started in the browser using WebGL 2, the HUD displayed the new stage, and the browser console showed no output at startup. `node --check` passed for `app.js` and `flight.js`, and `git diff --check` passed. The full mission sequence and mobile controls have not yet had an end-to-end playthrough.
