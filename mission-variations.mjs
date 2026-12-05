const NEUTRAL = Object.freeze({
  index: 0,
  name: 'Standard Conditions',
  windMultiplier: 1,
  visibilityPenalty: 0,
  searchOffset: Object.freeze({ x: 0, z: 0 }),
  signalQuality: 1,
  boatSpeedMultiplier: 1
});

const profiles = {
  0: [
    { name: 'Open Ridge', windMultiplier: 0.98, visibilityPenalty: 0, searchOffset: { x: 0, z: 0 }, signalQuality: 1, boatSpeedMultiplier: 1 },
    { name: 'Crosswind Approach', windMultiplier: 1.04, visibilityPenalty: 0.02, searchOffset: { x: 3, z: -2 }, signalQuality: 0.98, boatSpeedMultiplier: 1 },
    { name: 'Late Sunbreak', windMultiplier: 1.01, visibilityPenalty: 0.04, searchOffset: { x: -3, z: 2 }, signalQuality: 1, boatSpeedMultiplier: 1 }
  ],
  2: [
    { name: 'Coastline Sweep', windMultiplier: 0.99, visibilityPenalty: 0.06, searchOffset: { x: -12, z: 5 }, signalQuality: 0.92, boatSpeedMultiplier: 1 },
    { name: 'Beacon Echo', windMultiplier: 1.02, visibilityPenalty: 0.08, searchOffset: { x: 10, z: -7 }, signalQuality: 0.86, boatSpeedMultiplier: 1 },
    { name: 'Harbor Glow', windMultiplier: 0.97, visibilityPenalty: 0.04, searchOffset: { x: 4, z: 11 }, signalQuality: 0.96, boatSpeedMultiplier: 1 }
  ],
  4: [
    { name: 'Stable Ledge', windMultiplier: 0.99, visibilityPenalty: 0.02, searchOffset: { x: 0, z: 0 }, signalQuality: 1, boatSpeedMultiplier: 1 },
    { name: 'Valley Drift', windMultiplier: 1.05, visibilityPenalty: 0.04, searchOffset: { x: 2, z: -2 }, signalQuality: 0.98, boatSpeedMultiplier: 1 },
    { name: 'Snow Flurry', windMultiplier: 1.02, visibilityPenalty: 0.08, searchOffset: { x: -2, z: 2 }, signalQuality: 0.96, boatSpeedMultiplier: 1 }
  ],
  6: [
    { name: 'Slow Drift', windMultiplier: 0.99, visibilityPenalty: 0.03, searchOffset: { x: 0, z: 0 }, signalQuality: 1, boatSpeedMultiplier: 0.94 },
    { name: 'Steady Current', windMultiplier: 1.02, visibilityPenalty: 0.04, searchOffset: { x: 0, z: 0 }, signalQuality: 1, boatSpeedMultiplier: 1 },
    { name: 'Current Shift', windMultiplier: 1.04, visibilityPenalty: 0.05, searchOffset: { x: 0, z: 0 }, signalQuality: 1, boatSpeedMultiplier: 1.06 }
  ],
  8: [
    { name: 'Wind Relief', windMultiplier: 0.94, visibilityPenalty: 0.06, searchOffset: { x: 0, z: 0 }, signalQuality: 1, boatSpeedMultiplier: 1 },
    { name: 'Ridge Gusts', windMultiplier: 1.06, visibilityPenalty: 0.08, searchOffset: { x: 0, z: 0 }, signalQuality: 0.98, boatSpeedMultiplier: 1 },
    { name: 'Whiteout Lull', windMultiplier: 1.01, visibilityPenalty: 0.12, searchOffset: { x: 0, z: 0 }, signalQuality: 0.96, boatSpeedMultiplier: 1 }
  ],
  14: [
    { name: 'Settled Cable Run', windMultiplier: 0.96, visibilityPenalty: 0.02, searchOffset: { x: 0, z: 0 }, signalQuality: 1, boatSpeedMultiplier: 1 },
    { name: 'Saddle Crosswind', windMultiplier: 1.05, visibilityPenalty: 0.04, searchOffset: { x: 0, z: 0 }, signalQuality: 1, boatSpeedMultiplier: 1 },
    { name: 'Clouded Return', windMultiplier: 1.02, visibilityPenalty: 0.09, searchOffset: { x: 0, z: 0 }, signalQuality: 1, boatSpeedMultiplier: 1 }
  ]
};

/** Return the deterministic three-attempt variation for a rescue mission. */
export function missionVariation(missionId, attempt = 1) {
  if (!Number.isInteger(attempt) || attempt <= 0) {
    throw new RangeError('attempt must be a positive integer');
  }

  const cycle = Number.isInteger(missionId) && Object.hasOwn(profiles, missionId)
    ? profiles[missionId]
    : null;
  if (!cycle) return cloneProfile(NEUTRAL);

  const index = (attempt - 1) % cycle.length;
  return cloneProfile({ index, ...cycle[index] });
}

function cloneProfile(profile) {
  return {
    index: profile.index,
    name: profile.name,
    windMultiplier: profile.windMultiplier,
    visibilityPenalty: profile.visibilityPenalty,
    searchOffset: { x: profile.searchOffset.x, z: profile.searchOffset.z },
    signalQuality: profile.signalQuality,
    boatSpeedMultiplier: profile.boatSpeedMultiplier
  };
}
