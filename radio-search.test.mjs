import assert from 'node:assert/strict';
import { radioReading } from './radio-search.mjs';

const base = { range: 500, bearing: 90, weather: 'Clear', seed: 73 };

// Five-second deterministic cycle: active pulse first, then a quiet interval.
const on = radioReading({ ...base, time: 0.5 });
const off = radioReading({ ...base, time: 3 });
assert.equal(on.active, true);
assert.notEqual(on.strength, 'SILENT');
assert.deepEqual(off, { active: false, strength: 'SILENT', heading: null });
assert.deepEqual(radioReading({ ...base, time: 5.5 }), on);

// More distance, worse weather, and lower receiver quality all reduce strength.
const strong = radioReading({ ...base, time: 0.5, range: 100 });
const far = radioReading({ ...base, time: 0.5, range: 6000 });
const foggy = radioReading({ ...base, time: 0.5, range: 3000, weather: 'Fog' });
const lowQuality = radioReading({ ...base, time: 0.5, range: 100, quality: 0.2 });
const rank = { SILENT: 0, WEAK: 1, FAIR: 2, STRONG: 3 };
assert.ok(rank[strong.strength] > rank[far.strength]);
assert.ok(rank[strong.strength] > rank[foggy.strength]);
assert.ok(rank[strong.strength] > rank[lowQuality.strength]);

// Wind can steer a coarse sectorized bearing; output is never a precise bearing.
const calm = radioReading({ ...base, time: 0.5, bearing: 0 });
const windy = radioReading({ ...base, time: 0.5, bearing: 0, windBearing: 90, windStrength: 1 });
assert.ok(['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'].includes(calm.heading));
assert.notEqual(windy.heading, calm.heading);
assert.equal(typeof windy.heading, 'string');
assert.ok(!/^\d/.test(windy.heading));

// Invalid and unavailable readings safely fail closed.
for (const input of [
  {},
  { ...base, time: NaN },
  { ...base, time: -1 },
  { ...base, range: -1 },
  { ...base, range: 8000 },
  { ...base, bearing: Infinity },
  { ...base, windStrength: 1.1 },
  { ...base, quality: -0.1 },
  { ...base, weather: 'Volcanic ash' },
]) assert.deepEqual(radioReading({ ...input, time: input.time ?? 0.5 }), { active: false, strength: 'SILENT', heading: null });

// Same complete input always replays identically and doesn't depend on call order.
const replayInput = { ...base, time: 1.2, bearing: 359, windBearing: 20, windStrength: 0.6 };
const first = radioReading(replayInput);
radioReading({ ...base, time: 6.1, seed: 999 });
assert.deepEqual(radioReading(replayInput), first);
console.log('radio-search: 21 checks passed');
