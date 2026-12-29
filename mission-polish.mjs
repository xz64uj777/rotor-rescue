// Shared mission polish: dispatch openers, hangar role tags, patient-aboard HUD copy.

const ROLES = [
  { tag: 'EMS', hint: 'Light civil rescue' }, // 0 Bell 206
  { tag: 'UTILITY', hint: 'Multirotor (retired slot)' }, // 1
  { tag: 'SAR', hint: 'Offshore / heavy utility' }, // 2 S-92
  { tag: 'HEAVY', hint: 'Tandem-rotor lift' }, // 3 Chinook
  { tag: 'HEAVY', hint: 'Industrial crane' }, // 4 Skycrane
  { tag: 'SAR', hint: 'Fast medium SAR' }, // 5 Raven
  { tag: 'EMS', hint: 'Medical twin' }, // 6 H145
  { tag: 'EMS', hint: 'Night medevac' } // 7 ME-9
];

const DISPATCH = {
  0: 'Ridgeline Rescue, clear skies. Two hikers on the alpine trail — pick up at the ranger clearing and bring them home.',
  1: 'Timberline Supply. Flood took the bridge. Lift medical crates, then shelter kits, to the ranger hut across the river.',
  2: 'Midnight Lifeline. Fog on the headland. Search the coast, locate the signal, and recover the missing party.',
  3: 'Rooftop HVAC. Three rooftop units. Keep the load stable and set each one on the marked pad.',
  4: 'Cliffside Alpine. Party on the ledge — winch preferred. Mind the rotor clearance on the wall.',
  5: 'Wildfire Attack. Water drops on the fire line. Stay above the smoke column and refill at the lake.',
  6: 'Offshore Mayday. Vessel in distress. Approach into wind, hold hover, and recover survivors.',
  7: 'Rising Water. Flood patients on rooftops and boats. Cabin capacity is limited — plan the order.',
  8: 'Whiteout Relay. Visibility comes and goes. Hit the relay points before the weather closes again.',
  9: 'Heavy Metal Airlift. External loads only. Watch swing and set gently in the target zone.',
  10: 'North Sea Supply. Deck deliveries in crosswind. Touch and go clean — no hard landings on the platform.',
  11: 'Power Grid Construction. Tower sections on the sling. Keep the long line clear of the structure.',
  12: 'Mayday Broken Ridge. Crash site on the ridge. Locate survivors and extract before night falls hard.',
  13: 'Nightfall Lost Patrol. Night search grid. Use the signal and stay oriented to the pads.',
  14: 'Cable-Car Evacuation. Cabins on the line. Hover steady and take passengers off the cars.',
  15: 'Thin Air Rescue. Density altitude will hurt lift. Light fuel, soft controls, no heroics near the peaks.',
  16: 'Night Medevac Chain. Multiple patients, threat area on the route. Hospitals are the pads with lighting — move the critical first.',
  17: 'Wildfire Crew Extract. Fire crews need out. Land or winch at the camps and get them to the safe pad.',
  18: 'Golden Hour. Trauma clock is running. Scene to hospital as fast as you can fly it safe.',
  19: 'Shoal Light. Coastal search near the shallows. Watch for unlit hazards and bring them home.',
  20: 'Rime Ridge. Ice and altitude. Keep power in reserve and use the marked extract points.',
  21: 'Smoke Line. Fire line is moving. Extract or resupply as briefed and stay out of the column.'
};

export function fleetRole(craftId) {
  return ROLES[craftId] || { tag: 'RESCUE', hint: 'Fleet aircraft' };
}

export function fleetRoleChip(craftId) {
  const r = fleetRole(craftId);
  return (
    '<span class="chip role-chip role-' +
    r.tag.toLowerCase() +
    '" title="' +
    r.hint +
    '">' +
    r.tag +
    '</span>'
  );
}

export function missionDispatchLine(missionId) {
  return DISPATCH[missionId] || 'Rescue Operations. Proceed as briefed and call when complete.';
}

/** Patient-carrying missions share one clear aboard cue. */
export function isPatientMission(missionId) {
  return [0, 2, 4, 6, 7, 12, 13, 14, 15, 16, 17, 18, 19, 20].includes(missionId);
}

export function patientAboardText({
  count = 1,
  critical = false,
  weightLb = null,
  destination = ''
} = {}) {
  const who = count > 1 ? count + ' patients aboard' : 'Patient aboard';
  const w = weightLb != null ? ' · ~' + Math.round(weightLb) + ' lb' : '';
  const dest = destination ? ' → ' + destination : '';
  const urg = critical ? ' · TIME CRITICAL' : '';
  return who + w + dest + urg;
}
