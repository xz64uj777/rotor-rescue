# Whiteout Relay prototype notes

## Try the mission

Open the **Missions** page and select **Whiteout Relay**. The mission is unlocked directly for testing.

## Mission sequence

1. Fly to the marked ridge pass and cross above the crest through the notch. The pass is a required waypoint; the climber objective does not activate until the aircraft clears it.
2. Continue to the far alpine ridge and winch the climber from a compact, tree-lined ledge clearing. You may deploy the winch at any time; pickup only succeeds when you are within 6 m, between about 10 and 52 ft above the person, and holding a steady hover. The cable stays lowered even when you are outside the pickup zone; after the ridge checkpoint, it automatically hoists only when you enter the range and height window and hold a steady hover. Use the Winch button again when it reads **Retract** to stow the cable without a pickup. The ridge checkpoint still must be cleared before the climber can be picked up.
3. Fly across the highlands to the mountain aid station and land on its pad to transfer the patient. Returning straight to base before the transfer does not complete the mission.
4. After transfer, either return directly to base to stand down, or divert to the optional ranger rescue and return for the 300-credit bonus.

Storm gusts build during the flight and strengthen near the ridge pass. Whiteout Relay has an extended mission fuel reserve so the intended challenge is route choice, ridge clearance, and controlled hovering—not a punishing fuel timer. The primary route is tuned toward roughly 4–5 minutes at a typical flying pace; actual time depends on aircraft, controls, and pilot decisions.

## Controls

Use **W/A/S/D** or the on-screen arrows to steer, **E/Q** or the thrust slider to climb and descend, and **R** or the Winch button to deploy the cable. It can be lowered anywhere and remains down as you fly. After the required ridge crossing, the climber is hoisted automatically only when you are close enough, at a safe height, and holding a steady hover. Press the same button again when it reads **Retract** to stow the cable without picking anyone up. Land gently at the aid station and helipad. The on-screen map and route marker identify the current objective.

## Verification status

The mission board and updated briefing render in the local preview. A browser smoke test launched the flight in **WebGL 2**, showed **RIDGE CROSSING** as the first stage, displayed the ridge-pass navigation prompt, and showed the extended reserve at **79.3 gal** on the default aircraft. A browser test confirmed the winch control lowers the cable at the starting helipad before the ridge checkpoint, while remaining in the Ridge Crossing stage; no JavaScript runtime errors were captured. A fresh browser test confirmed the cable remains lowered at the starting helipad outside the pickup zone, the control changes to **Retract**, and pressing R again returns it to **Winch**; the mission remains in Ridge Crossing, with no runtime errors. Automatic pickup after entering the valid range and height window, and full mission completion, remain unverified. `node --check` passed for `app.js` and `flight.js`, and `git diff --check` passed.

The full mission route has not yet been completed end-to-end, so the 4–5 minute target is a design aim rather than a measured result. Mobile controls and pickup-zone playability have not been tested end-to-end.


## Fold8 responsive HUD and winch feedback

Samsung identifies a 5.5-inch cover display and 7.6-inch main display for Galaxy Z Fold8. Its official guide describes the cover aspect ratio as approximately 10:16 and the unfolded main screen as 4:3 [1] [2]. Samsung does not publish a CSS viewport size on those pages, so the responsive checks below use representative browser viewports that match those shapes, not an exact device-pixel emulation.

The deployed-winch HUD shows live distance against the active pickup radius and height above the target against the valid height window. It names the current blocking condition and switches to **PICKUP READY · HOLD HOVER** only when the same range, height, hover, mission-stage, search and load checks used by the pickup code pass. It reports **HOISTING SURVIVOR** during retraction and **PERSON SECURED** once the rescue is aboard. The card also notes that the deployed cable remains down until manually retracted. Difficulty-adjusted pickup range and the first-hiker allowance are reflected in the displayed radius.

Responsive smoke tests ran in Chromium 156 at **390 × 624 CSS px** (cover-like portrait) and **800 × 600 CSS px** (inner-like 4:3). From the normal mission menu, Whiteout Relay was launched and the winch deployed at the starting helipad, outside pickup range. At both sizes the panel displayed **643 m / 6 m**, **−90 ft / 10–52 ft** above the target, and **CLEAR THE RIDGE FIRST**. The new hover-assist control, opened map, panel, movement controls and Retract button remained within the viewport and separate; there was no horizontal overflow. Movement arrows measured 43 × 43 px, the Winch/Retract target 72 × 44 px, the Map target 70 × 40 px, and hover assist 130 × 44 px. Pressing Retract stowed the cable and hid the panel at both sizes. No JavaScript page exceptions occurred. Chromium logged only a nonfatal missing `/favicon.ico` request; flight startup and rendering continued normally.

These were layout and deployed-cable smoke tests, not an end-to-end flight. Automatic pickup inside the valid window, the **PICKUP READY** transition, the hoist animation, the **PERSON SECURED** state and full mission completion still need a hands-on flight test. Touch target geometry was measured; steering/touch-slider ergonomics were not fully play-tested on the physical device.

### Display sources

[1]: https://www.samsung.com/us/smartphones/galaxy-z-fold8/ "Samsung Galaxy Z Fold8 official product page"
[2]: https://www.samsung.com/au/mobile/buying-guide/galaxy-z-fold8-features-specs/ "Samsung Galaxy Z Fold8 official display guide"
