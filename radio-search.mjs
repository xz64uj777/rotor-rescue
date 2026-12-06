// Pure fictional-game radio guidance. Units: time seconds, range meters, bearings degrees.
// windStrength and quality are normalized to [0, 1]. The receiver's useful range is 8 km.
const MAX_RANGE_METERS = 8000;
const CYCLE_SECONDS = 5;
const ON_SECONDS = 2;
const WEATHER_FACTOR = Object.freeze({
  Clear: 1,
  'Clear skies': 1,
  Fog: 0.72,
  Rain: 0.78,
  Snow: 0.62,
  Storm: 0.48,
});
const COMPASS_8 = Object.freeze(['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']);
const SILENT = Object.freeze({ active: false, strength: 'SILENT', heading: null });

function wrapDegrees(value) {
  return ((value % 360) + 360) % 360;
}

// A small stable integer mixer avoids mutable RNG state and makes replay independent of call order.
function stableUnit(seed, pulseIndex, lane) {
  let x = (Math.trunc(seed) ^ Math.imul(pulseIndex + 1, 0x9e3779b1) ^ Math.imul(lane, 0x85ebca6b)) >>> 0;
  x ^= x >>> 16;
  x = Math.imul(x, 0x7feb352d) >>> 0;
  x ^= x >>> 15;
  x = Math.imul(x, 0x846ca68b) >>> 0;
  x ^= x >>> 16;
  return x / 0x100000000;
}

/**
 * Return a deterministic, intermittent search-radio reading.
 * `time` is elapsed seconds; `range` is meters; bearing and windBearing are degrees
 * clockwise from north; windStrength and quality are normalized values from 0 to 1.
 * Recognized weather values: Clear, Clear skies, Fog, Rain, Snow, Storm.
 * Invalid values, unknown weather, or range beyond 8,000 m return SILENT.
 */
export function radioReading({
  time,
  range,
  bearing,
  windBearing = 0,
  windStrength = 0,
  weather = 'Fog',
  seed = 0,
  quality = 1,
  support = 0,
} = {}) {
  if (![time, range, bearing, windBearing, windStrength, seed, quality, support].every(Number.isFinite)) return { ...SILENT };
  if (time < 0 || range < 0 || range > MAX_RANGE_METERS ||
      windStrength < 0 || windStrength > 1 || quality < 0 || quality > 1 ||
      !Object.hasOwn(WEATHER_FACTOR, weather)) return { ...SILENT };

  const assistance=Math.max(0,Math.min(3,support));
  const pulseIndex = Math.floor(time / CYCLE_SECONDS);
  const phase = time - pulseIndex * CYCLE_SECONDS;
  // Seed shifts the cycle phase by a fixed sub-second amount, without random runtime state.
  const phaseShift = stableUnit(seed, 0, 0) * 0.8;
  const pulsePhase = (phase + phaseShift) % CYCLE_SECONDS;
  if (pulsePhase >= ON_SECONDS + .5*assistance) return { ...SILENT };

  const distanceFactor = Math.max(0, 1 - range / MAX_RANGE_METERS);
  const signal = Math.min(1,quality*(1+.15*assistance)) * WEATHER_FACTOR[weather] * distanceFactor;
  let strength = 'SILENT';
  if (signal >= 0.62) strength = 'STRONG';
  else if (signal >= 0.32) strength = 'FAIR';
  else if (signal > 0.025) strength = 'WEAK';
  if (strength === 'SILENT') return { ...SILENT };

  // Wind pulls the indicated bearing downwind; weather/terrain-like multipath adds
  // a deterministic ±22.5° wobble. Quantizing to 45° sectors hides target precision.
  const windDrift = Math.sin((windBearing - bearing) * Math.PI / 180) * windStrength * 35;
  const wobble = (stableUnit(seed, pulseIndex, 1) * 2 - 1) * (7 + (1 - WEATHER_FACTOR[weather]) * 24);
  const noisyBearing = wrapDegrees(bearing + (windDrift + wobble)*(1-.18*assistance));
  const sector = Math.round(noisyBearing / 45) % COMPASS_8.length;
  return { active: true, strength, heading: COMPASS_8[sector] };
}
