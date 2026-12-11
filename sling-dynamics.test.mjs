import assert from 'node:assert/strict';
import test from 'node:test';
import {loadedSling, loadReaction, loadTension, rigRating} from './sling-dynamics.mjs';

const resting = {x: 0, z: 0, vx: 0, vz: 0};
function close(actual, expected, tolerance = 1e-9) {
  assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} differs from ${expected}`);
}

test('a static load hangs vertically with one g of tension', () => {
  assert.deepEqual(loadedSling(resting, 10, 1 / 30, 0, 0), resting);
  close(loadTension(resting, 10), 1);
  assert.equal(rigRating(750, 3500), 1050);
});

test('legacy precision hover reaction retains its gain, axes and limits', () => {
  const q = {x: 3, z: -2, vx: 0.5, vz: 0.2};
  const pull = loadReaction(q, 10, 750, 3500, true);
  const gain = (750 / 3500) * 0.8 * 0.45;
  close(pull.x, loadTension(q, 10) * 9.81 * gain * 0.3);
  close(pull.z, loadTension(q, 10) * 9.81 * gain * -0.2);
});

test('the pendulum lags a moving hoist and converges to rest under damping', () => {
  const dt = 1 / 60;
  let q = {...resting};
  for (let i = 0; i < 60; i++) q = loadedSling(q, 4, dt, 4 * dt, 0);
  assert.ok(q.x < 0);
  for (let i = 0; i < 60 * 45; i++) q = loadedSling(q, 4, dt, 0, 0);
  assert.ok(Math.hypot(q.x, q.z, q.vx, q.vz) < 0.03);
});
