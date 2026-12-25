// Night Medevac Chain — sequential short hops, no long search.
// Patients are pre-located. Challenge is route, fuel, night ops, and gentle transfers.
// Threat exposure lives in medevac-threats.mjs.

export const medevacHospital = Object.freeze({ x: 145, z: -85, name: 'Field hospital' });
export const medevacClinic = Object.freeze({ x: -90, z: 95, name: 'Coastal clinic' });
export const medevacBase = Object.freeze({ x: 0, z: 0, name: 'Base' });

// Pad A critical → hospital → Pad B stable → clinic → optional Pad C → base
export const medevacPads = Object.freeze([
  Object.freeze({ id: 'padA', x: -160, z: -210, name: 'Ridge LZ', critical: true, leg: 'critical' }),
  Object.freeze({ id: 'padB', x: 210, z: -40, name: 'Quarry pad', critical: false, leg: 'stable' }),
  Object.freeze({ id: 'padC', x: -40, z: -320, name: 'Optional ridge', critical: false, leg: 'optional' })
]);

export const medevacPhases = Object.freeze([
  'pickupA',
  'hospital',
  'pickupB',
  'clinic',
  'optionalC',
  'return'
]);

export function medevacState(profile = {}) {
  const capacity = Math.max(1, Math.min(2, profile.capacity ?? 2));
  return {
    phase: 'pickupA',
    completed: false,
    delivered: 0,
    onboard: 0,
    critical: 0,
    optionalDone: false,
    skippedOptional: false,
    rough: 0,
    criticalSeconds: 0,
    criticalBonus: false,
    medicalPay: 0,
    capacity,
    medevac: profile.medevac === true,
    fuelReserve: profile.fuelReserve ?? 1
  };
}

export function medevacObjective(state) {
  switch (state.phase) {
    case 'pickupA':
      return medevacPads[0];
    case 'hospital':
      return medevacHospital;
    case 'pickupB':
      return medevacPads[1];
    case 'clinic':
      return medevacClinic;
    case 'optionalC':
      return medevacPads[2];
    case 'return':
    default:
      return medevacBase;
  }
}

export function medevacMarker(state) {
  const o = medevacObjective(state);
  if (state.phase === 'pickupA') return 'Critical patient · ' + o.name;
  if (state.phase === 'hospital') return 'Field hospital · transfer critical';
  if (state.phase === 'pickupB') return 'Stable patient · ' + o.name;
  if (state.phase === 'clinic') return 'Clinic · transfer';
  if (state.phase === 'optionalC') return 'Optional patient · ' + o.name + ' or return to base';
  return 'Base · stand down';
}

export function medevacCanPickup(state) {
  return (state.phase === 'pickupA' || state.phase === 'pickupB' || state.phase === 'optionalC') &&
    state.onboard < state.capacity;
}

export function medevacPickup(state) {
  if (!medevacCanPickup(state)) return state;
  const critical = state.phase === 'pickupA' ? 1 : 0;
  const next = {
    ...state,
    onboard: state.onboard + 1,
    critical: state.critical + critical
  };
  if (state.phase === 'pickupA') return { ...next, phase: 'hospital' };
  if (state.phase === 'pickupB') return { ...next, phase: 'clinic' };
  return { ...next, optionalDone: true, phase: 'return' };
}

export function medevacSkipOptional(state) {
  if (state.phase !== 'optionalC' || state.onboard > 0) return state;
  return { ...state, skippedOptional: true, phase: 'return' };
}

/** Tick only while critical is aboard en route to hospital. */
export function medevacCriticalTick(state, dt) {
  if (state.phase !== 'hospital' || state.critical <= 0 || dt <= 0) return state;
  return { ...state, criticalSeconds: state.criticalSeconds + Math.max(0, dt) };
}

export function medevacLanding(state, { hospital = false, clinic = false, base = false, sinkRate = 0 }) {
  if (state.phase === 'hospital') {
    if (!hospital || state.onboard <= 0 || state.critical <= 0) {
      return { state, complete: false, transferred: false };
    }
    const quality = Math.max(0, 1 - state.rough / 10 - Math.max(0, sinkRate - 1.2) * 0.18);
    const unit = state.medevac ? 700 : 400;
    const pay = Math.round(state.critical * unit * quality);
    const fast = state.criticalSeconds > 0 && state.criticalSeconds <= 180;
    return {
      state: {
        ...state,
        delivered: state.delivered + state.onboard,
        onboard: 0,
        critical: 0,
        medicalPay: state.medicalPay + pay,
        criticalBonus: fast,
        phase: 'pickupB',
        rough: 0
      },
      complete: false,
      transferred: true
    };
  }

  if (state.phase === 'clinic') {
    if (!clinic || state.onboard <= 0) {
      return { state, complete: false, transferred: false };
    }
    const quality = Math.max(0, 1 - state.rough / 10 - Math.max(0, sinkRate - 1.2) * 0.18);
    const pay = Math.round(250 * quality);
    return {
      state: {
        ...state,
        delivered: state.delivered + state.onboard,
        onboard: 0,
        medicalPay: state.medicalPay + pay,
        phase: 'optionalC',
        rough: 0
      },
      complete: false,
      transferred: true
    };
  }

  if (state.phase === 'return') {
    if (state.completed || state.delivered < 2 || !base) return { state, complete: false, transferred: false };
    // Deliver optional patient at base, or complete empty stand-down after skip.
    if (state.onboard > 0) {
      if (!state.optionalDone) return { state, complete: false, transferred: false };
      return {
        state: {
          ...state,
          delivered: state.delivered + state.onboard,
          onboard: 0,
          medicalPay: state.medicalPay + 200,
          completed: true
        },
        complete: true,
        transferred: true
      };
    }
    return { state: { ...state, completed: true }, complete: true, transferred: false };
  }

  return { state, complete: false, transferred: false };
}

export function medevacPayout(state, { baseContract = 2200, difficultyReward = 1 } = {}) {
  if (!state.completed || state.delivered < 2) {
    return { base: 0, medical: 0, optional: 0, criticalBonus: 0, difficulty: 0, total: 0 };
  }
  const base = baseContract;
  const medical = state.medicalPay;
  const optional = state.optionalDone ? 300 : 0;
  const criticalBonus = state.criticalBonus ? 400 : 0;
  const sub = base + medical + optional + criticalBonus;
  const difficulty = Math.max(0, Math.round(sub * Math.max(1, difficultyReward) - sub));
  return {
    base,
    medical,
    optional,
    criticalBonus,
    difficulty,
    total: sub + difficulty
  };
}

export function medevacGuidance(state, { distanceFt, dir }) {
  const route = medevacMarker(state) + ' · ' + dir + ' ' + distanceFt + ' ft';
  if (state.phase === 'hospital' && state.onboard) return route + ' · Critical aboard · land gently';
  if (state.phase === 'clinic' && state.onboard) return route + ' · Transfer at clinic';
  if (state.phase === 'optionalC') return route + ' · Or skip and return to base';
  if (state.phase === 'return') return route + ' · Land and stand down';
  return route + ' · Land or winch';
}
