import assert from 'node:assert/strict';
import test from 'node:test';
import {loadedSling, hoverReaction, cableReaction, relativeVerticalSpeed, loadTension, rigRating} from './sling-dynamics.mjs';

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
  const pull = hoverReaction(q, 10, 750, 3500);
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

test('static weight has no residual reaction and a climb transfers load in the opposite direction', () => {
  const pull = cableReaction(resting, 8, 650, 2500, 0, 0, 0);
  close(Math.hypot(pull.x, pull.y, pull.z), 0);
  const light = cableReaction(resting, 8, 300, 2500, 0, 0, 2);
  const heavy = cableReaction(resting, 8, 950, 2500, 0, 0, 2);
  assert.ok(heavy.y < light.y && light.y < 0);
});

test('aircraft reaction and load tension solve the same moving-hoist constraint', () => {
  const q = {x: 1.8, z: -1.4, vx: 0.6, vz: -0.1};
  const length = 8, mass = 650, capacity = 2500, reelRate = -0.6;
  const cmd = {x: 0.5, z: -0.7, y: 1};
  const reaction = cableReaction(q, length, mass, capacity, cmd.x, cmd.z, cmd.y, reelRate);
  const tension = loadTension(q, length, cmd.x+reaction.x, cmd.z+reaction.z, cmd.y+reaction.y, reelRate)*9.81;
  const ratio = mass / capacity * 0.8;
  const vertical = Math.sqrt(length**2 - q.x**2 - q.z**2);
  close(reaction.x, ratio * tension * q.x / length);
  close(reaction.z, ratio * tension * q.z / length);
  close(reaction.y, ratio * (9.81 - tension * vertical / length));
});

test('jettison preserves vertical swing velocity and reel payout on an angled cable', () => {
  const q = {x: 3, z: 0, vx: 2, vz: 0};
  close(relativeVerticalSpeed(q, 5), 1.5);
  close(relativeVerticalSpeed(q, 5, 1), 0.25);
  close(relativeVerticalSpeed(resting, 5, 1), -1);
  close(loadTension(resting, 5, 0, 0, 0, 1), 1);
});

test('coupled turns and braking stay bounded across frame rates', () => {
  function simulate(hz) {
    const dt = 1/hz, length = 9;
    let q = {...resting}, vx = 0, vz = 15;
    for(let i = 0; i < 5*hz; i++){
      const ax = i < hz ? 0.5 : 0, az = i < 4*hz ? -4 : 0;
      const r = cableReaction(q, length, 950, 3500, ax, az, 0);
      const dx = (ax+r.x)*dt, dz = (az+r.z)*dt;
      vx += dx; vz += dz;
      q = loadedSling(q, length, dt, dx, dz, 1, 0.85, r.y);
      assert.ok(Math.hypot(q.x, q.z) <= 0.85*length+1e-9);
      assert.ok(Math.hypot(r.x, r.y, r.z) <= 3+1e-9);
    }
    assert.ok(vz < 5);
    return {q, vx, vz};
  }
  const ref = simulate(120);
  for (const hz of [30, 60, 90]){
    const r = simulate(hz);
    close(r.vz, ref.vz, 0.06);
    close(r.q.z, ref.q.z, 0.07);
  }
});

import {heavyLoadAttitude} from './sling-dynamics.mjs';
test('airframe rocks toward heavy cable pull in body coordinates only', () => {
  close(heavyLoadAttitude(260, 2, 0, 0).roll, 0);
  close(heavyLoadAttitude(820, 0, 0, 1).pitch, 0);
  close(heavyLoadAttitude(820, 1, 0, 0).roll, 0.07);
  close(heavyLoadAttitude(820, 1, 0, Math.PI/2).pitch, -0.07);
  const diagonal=heavyLoadAttitude(1500, 3, 4, 2);
  close(Math.hypot(diagonal.roll, diagonal.pitch), 0.07);
});
