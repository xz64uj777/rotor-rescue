# Rotor Rescue — mission / physics handoff

Branch: chatgpt-missions-env, based on ad9bc09dfefc2f104f0a1a2a4b61a026d2cb6864.
Scope: Industrial Airlift (7) and Heavy Metal Airlift (9). Preserve Levels 1 and 2, hover controls, aircraft and save data.

Mission policy lives in airlift-missions.mjs; run node airlift-missions.test.mjs.
Payout and debrief are wired into the branch. Release policy and handoff labels are still staged; they are not yet wired into flight. Do not merge until integration and phone testing.

Proposed interface for Codex: supply a boolean loadSupported based on actual bottom-of-load contact and settling, independent of target zone. Use the same contact state for Hook view and mission release. Mission passes it with load world x/z and permissible delivery zones to releaseDecision. No duplicated ground-contact inference in mission code. Keep clearance in feet for UI. Please confirm the name and semantics before either side edits the shared sling/action section in flight.js.

Mission integration: use handoff marker/action/radio together; vehicle direct base drop or optional depot, generator mandatory then optional pump, return and land. Base payout 1900 / 2500 CR; optional 350 / 750 CR. Preserve existing skill and difficulty premium, itemize them in the debrief. Do not award twice. Keep loaner Skycrane and preserve eligible existing fleet.

Tests remaining: wire release and handoffs into flight, test both branches of each mission, contact outside/inside zone and airborne release, confirm optional skip, safe final landing, and Fold flight. Combine on a test branch before merging to main. Payout integration edits only the finish callback and final landing reward call sites in flight.js, plus app.js debrief. Sling, camera, hover and other physics remain unchanged.
