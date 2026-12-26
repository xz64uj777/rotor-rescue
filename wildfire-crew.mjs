// Mission 17 — Wildfire Crew Extract
// Pull a ground crew off a threatened camp before the line overruns them.
// Reuses fireZones / fireTick pressure; this is extraction, not water-drop attack.

import { fireZones, fireState } from './wildfire.mjs';

const clamp = (n, a, b) => Math.max(a, Math.min(b, n));

/** Ground crew camp (existing fire zone index 3). */
export const crewCamp = Object.freeze({
  name: 'Ground crew camp',
  x: fireZones[3].x,
  z: fireZones[3].z,
  zoneIndex: 3
});

/** Safe handoff pad — ranger station area (zone index 1), clear of the hot line. */
export const crewSafePad = Object.freeze({
  name: 'Ranger station',
  x: fireZones[1].x,
  z: fireZones[1].z,
  zoneIndex: 1
});

/** Home / base return after handoff. */
export const crewBase = Object.freeze({
  name: 'Base',
  x: 0,
  z: 0
});

/** Optional second pickup slightly off the camp if the first extract was clean. */
export const crewOptional = Object.freeze({
  name: 'Stranded lookout',
  x: crewCamp.x + 55,
  z: crewCamp.z - 40
});

export const crewPhases = Object.freeze([
  'scramble',
  'extract',
  'handoff',
  'optional',
  'return'
]);

/** Initial fire state: line already working toward the camp. */
export function crewFireStart() {
  const fire = fireState();
  // West line active; camp warming; ranger station still safe.
  if (fire.zones[0]) fire.zones[0] = { ...fire.zones[0], heat: 0.55, burn: 0.05 };
  if (fire.zones[3]) fire.zones[3] = { ...fire.zones[3], heat: 0.28, burn: 0.02, asset: 0.92 };
  return fire;
}

/**
 * @param {{ capacity?: number }} profile — from floodProfile / seats; how many crew can board
 */
export function crewState(profile = {}) {
  const capacity = Math.max(1, Math.min(6, profile.capacity ?? profile.seated ?? 3));
  return {
    phase: 'scramble',
    capacity,
    crewTotal: capacity,
    crewOnboard: 0,
    crewDelivered: 0,
    optionalDone: false,
    optionalSkipped: false,
    campLost: false,
    extractSeconds: 0,
    airborne: false
  };
}

export function crewObjective(state) {
  switch (state.phase) {
    case 'scramble':
      return 'Reach the ground crew camp — the fire line is closing.';
    case 'extract':
      return state.crewOnboard
        ? 'Crew aboard. Climb out and head for the ranger station.'
        : `Land or winch near camp — load up to ${state.capacity} crew.`;
    case 'handoff':
      return 'Deliver crew at the ranger station pad.';
    case 'optional':
      return 'Optional: pick up the stranded lookout, or return to base.';
    case 'return':
      return 'Return to base.';
    default:
      return 'Wildfire crew extract';
  }
}

export function crewGuidance(state) {
  if (state.phase === 'scramble' || state.phase === 'extract') return crewCamp;
  if (state.phase === 'handoff') return crewSafePad;
  if (state.phase === 'optional' && !state.optionalDone) return crewOptional;
  return crewBase;
}

/** Near enough to land/winch for extract. */
export function crewCanPickup(state, x, z, r = 28) {
  if (state.phase !== 'extract' || state.crewOnboard > 0) return false;
  return Math.hypot(x - crewCamp.x, z - crewCamp.z) < r;
}

export function crewCanOptional(state, x, z, r = 24) {
  if (state.phase !== 'optional' || state.optionalDone || state.optionalSkipped) return false;
  return Math.hypot(x - crewOptional.x, z - crewOptional.z) < r;
}

export function crewPickup(state) {
  if (state.phase !== 'extract' || state.crewOnboard > 0) return state;
  return {
    ...state,
    crewOnboard: state.capacity,
    phase: 'handoff'
  };
}

export function crewOptionalPickup(state) {
  if (state.phase !== 'optional') return state;
  return {
    ...state,
    crewOnboard: state.crewOnboard + 1,
    optionalDone: true,
    phase: 'return'
  };
}

export function crewSkipOptional(state) {
  if (state.phase !== 'optional') return state;
  return { ...state, optionalSkipped: true, phase: 'return' };
}

/** Call after a valid landing/transfer at ranger station with crew onboard. */
export function crewHandoff(state) {
  if (state.phase !== 'handoff' || state.crewOnboard <= 0) return state;
  return {
    ...state,
    crewDelivered: state.crewDelivered + state.crewOnboard,
    crewOnboard: 0,
    phase: 'optional'
  };
}

/**
 * Advance fire pressure. If the camp asset collapses before extract, mark campLost.
 * fireState is the wildfire.mjs state; we only read zone 3.
 */
export function crewFirePressure(state, fire, dt) {
  if (!fire || state.phase === 'return') return state;
  const zone = fire.zones?.[crewCamp.zoneIndex];
  if (!zone) return state;
  let next = state;
  if (state.phase === 'extract' || state.phase === 'scramble') {
    next = { ...next, extractSeconds: state.extractSeconds + Math.max(0, dt) };
  }
  if (!state.campLost && zone.asset < 0.2 && state.crewOnboard === 0 && state.crewDelivered === 0) {
    next = { ...next, campLost: true };
  }
  return next;
}

/** Fail when camp is overrun before anyone is aboard. */
export function crewFailed(state) {
  return state.campLost && state.crewOnboard === 0 && state.crewDelivered === 0;
}

export function crewLanding(state, pad) {
  // pad: 'camp' | 'safe' | 'base' | 'optional'
  if (pad === 'camp' && state.phase === 'scramble') {
    return { ...state, phase: 'extract' };
  }
  if (pad === 'camp' && state.phase === 'extract') return state;
  if (pad === 'safe' && state.phase === 'handoff') return crewHandoff(state);
  if (pad === 'optional' && state.phase === 'optional') return crewOptionalPickup(state);
  if (pad === 'base' && (state.phase === 'return' || state.phase === 'optional')) {
    return state.phase === 'optional' ? crewSkipOptional(state) : state;
  }
  return state;
}

export function crewPayout(state, { difficulty = 'Normal', baseReward = 1600 } = {}) {
  const mult = ({ Casual: 0.9, Normal: 1, Advanced: 1.15, Simulation: 1.3 })[difficulty] ?? 1;
  if (crewFailed(state)) return { credits: 0, detail: 'Camp overrun — no crew recovered.' };
  const perCrew = 280;
  let credits = Math.round(baseReward * 0.35 * mult);
  credits += Math.round(state.crewDelivered * perCrew * mult);
  if (state.optionalDone) credits += Math.round(220 * mult);
  if (!state.campLost) credits += Math.round(200 * mult);
  if (state.extractSeconds > 0 && state.extractSeconds <= 90 && state.crewDelivered > 0) {
    credits += Math.round(180 * mult); // fast extract bonus
  }
  const detail = [
    `${state.crewDelivered} crew delivered`,
    state.optionalDone ? 'lookout recovered' : null,
    state.campLost ? 'camp lost' : 'camp held through extract',
    state.extractSeconds <= 90 && state.crewDelivered > 0 ? 'fast extract' : null
  ]
    .filter(Boolean)
    .join(' · ');
  return { credits: Math.max(0, credits), detail };
}

export function crewBriefing() {
  return {
    title: 'Wildfire Crew Extract',
    summary:
      'The ground crew camp is on the wrong side of a moving fire line. Get in, load the crew, and hand them off at the ranger station before the camp is overrun.',
    notes: [
      'This is extraction — not a water-drop attack run.',
      'Land or winch near the camp; capacity depends on your aircraft.',
      'Smoke and heat will build. Do not linger low after the crew is aboard.',
      'Optional stranded lookout after the handoff; skip and return to base if fuel is tight.'
    ]
  };
}
