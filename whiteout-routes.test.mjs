import test from 'node:test';
import assert from 'node:assert/strict';
import { whiteoutRoute } from './whiteout-routes.mjs';

const isFiniteRoute = (route) => {
  assert.ok(Number.isFinite(route.pass.x));
  assert.ok(Number.isFinite(route.pass.z));
  assert.ok(Number.isFinite(route.clearance));
  assert.ok(Number.isFinite(route.windExposure));
  assert.ok(Number.isFinite(route.lengthFactor));
};

test('ridge and valley have distinct pass coordinates; ridge uses the established pass', () => {
  const ridge = whiteoutRoute('ridge');
  const valley = whiteoutRoute('valley');
  assert.deepEqual(ridge.pass, { x: -255, z: -300 });
  assert.notDeepEqual(ridge.pass, valley.pass);
  assert.notEqual(ridge.id, valley.id);
});

test('ridge is shorter, needs more clearance, and has higher gust exposure', () => {
  const ridge = whiteoutRoute('ridge', 'Storm');
  const valley = whiteoutRoute('valley', 'Storm');
  assert.ok(ridge.lengthFactor < valley.lengthFactor);
  assert.ok(ridge.clearance > valley.clearance);
  assert.ok(ridge.windExposure > valley.windExposure);
});

test('weather notes are specific, and Fog/Snow valley notes warn about visibility', () => {
  assert.match(whiteoutRoute('ridge', 'Storm').weatherNote, /Storm/i);
  assert.match(whiteoutRoute('ridge', 'Clear').weatherNote, /Clear/i);
  assert.match(whiteoutRoute('valley', 'Fog').weatherNote, /visibility/i);
  assert.match(whiteoutRoute('valley', 'Snow').weatherNote, /obscure|visibility/i);
});

test('weather changes exposure modestly and unknown weather safely falls back', () => {
  const base = whiteoutRoute('ridge', 'Fog').windExposure;
  assert.ok(Math.abs(whiteoutRoute('ridge', 'Storm').windExposure - base) <= 0.1);
  assert.match(whiteoutRoute('valley', 'Unknown').weatherNote, /Storm/i);
});

test('results are valid, finite, and fresh', () => {
  for (const id of ['ridge', 'valley']) {
    const first = whiteoutRoute(id);
    const second = whiteoutRoute(id);
    isFiniteRoute(first);
    assert.equal(typeof first.label, 'string');
    assert.equal(typeof first.description, 'string');
    assert.equal(typeof first.weatherNote, 'string');
    assert.notEqual(first, second);
    assert.notEqual(first.pass, second.pass);
    first.pass.x = 999;
    first.clearance = -1;
    assert.notEqual(second.pass.x, 999);
    assert.ok(second.clearance > 0);
    assert.notEqual(whiteoutRoute(id).pass.x, 999);
  }
});

test('invalid route identifiers are rejected', () => {
  assert.throws(() => whiteoutRoute('summit'), RangeError);
});
