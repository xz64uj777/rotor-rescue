const WEATHER_EXPOSURE = Object.freeze({
  Storm: 0.08,
  Snow: 0.04,
  Rain: 0.03,
  Fog: 0,
  Clear: -0.04,
  'Clear skies': -0.04,
});

const ROUTES = Object.freeze({
  ridge: Object.freeze({
    label: 'Exposed Ridge Pass',
    pass: Object.freeze({ x: -255, z: -300 }),
    clearance: 22,
    windExposure: 1.28,
    lengthFactor: 0.88,
    description: 'Cross the exposed ridge notch; allow extra clearance and expect strong crosswind gusts.',
  }),
  valley: Object.freeze({
    label: 'Sheltered Valley Pass',
    // A sheltered interior valley line, clear of the base, climber, ridge marker and aid station.
    pass: Object.freeze({ x: -105, z: -365 }),
    clearance: 14,
    windExposure: 0.82,
    lengthFactor: 1.16,
    description: 'Follow the longer, sheltered valley corridor before climbing toward the rescue site.',
  }),
});

const WEATHER_NOTES = Object.freeze({
  Storm: 'Storm: expect shifting gusts and reduced control margins.',
  Snow: 'Snow: drifting flakes can obscure terrain and landmarks.',
  Fog: 'Fog: low visibility makes terrain and landmarks harder to judge.',
  Rain: 'Rain: expect damp air and slightly unsettled winds.',
  Clear: 'Clear: visibility is good, though route-specific wind exposure remains.',
  'Clear skies': 'Clear skies: visibility is good, though route-specific wind exposure remains.',
});

/** Return a new Whiteout route description for ridge or valley and the selected weather. */
export function whiteoutRoute(id, weather = 'Storm') {
  if (!Object.hasOwn(ROUTES, id)) {
    throw new RangeError(`Unknown Whiteout route: ${String(id)}`);
  }

  const route = ROUTES[id];
  const weatherKey = Object.hasOwn(WEATHER_NOTES, weather) ? weather : 'Storm';
  const exposureAdjustment = WEATHER_EXPOSURE[weatherKey] ?? 0;
  return {
    id,
    label: route.label,
    pass: { x: route.pass.x, z: route.pass.z },
    clearance: route.clearance,
    windExposure: route.windExposure + exposureAdjustment,
    lengthFactor: route.lengthFactor,
    description: route.description,
    weatherNote: WEATHER_NOTES[weatherKey],
  };
}
