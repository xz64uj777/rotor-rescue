import test from 'node:test';
import assert from 'node:assert/strict';
import { missionVariation } from './mission-variations.mjs';

const rescueIds = [0, 2, 4, 6, 8];

test('every applicable mission deterministically rotates through three profiles', () => {
  for (const missionId of rescueIds) {
    const firstCycle = [1, 2, 3].map(attempt => missionVariation(missionId, attempt));
    assert.deepEqual([4, 5, 6].map(attempt => missionVariation(missionId, attempt)), firstCycle);
    assert.deepEqual(firstCycle.map(profile => profile.index), [0, 1, 2]);
    assert.equal(new Set(firstCycle.map(profile => profile.name)).size, 3);
  }
  assert.deepEqual(missionVariation(2, 10), missionVariation(2, 1));
});

test('mission-specific variations target clue search, boat speed, and whiteout weather', () => {
  const midnight = [1, 2, 3].map(attempt => missionVariation(2, attempt));
  assert.equal(new Set(midnight.map(profile => `${profile.searchOffset.x},${profile.searchOffset.z}`)).size, 3);
  assert.equal(new Set(midnight.map(profile => profile.signalQuality)).size, 3);

  const offshore = [1, 2, 3].map(attempt => missionVariation(6, attempt));
  assert.equal(new Set(offshore.map(profile => profile.boatSpeedMultiplier)).size, 3);

  const whiteout = [1, 2, 3].map(attempt => missionVariation(8, attempt));
  assert.equal(new Set(whiteout.map(profile => profile.windMultiplier)).size, 3);
  assert.ok(whiteout.every(profile => profile.windMultiplier >= 0.94 && profile.windMultiplier <= 1.06));
});

test('other mission ids receive a neutral profile', () => {
  const expected = {
    index: 0, name: 'Standard Conditions', windMultiplier: 1, visibilityPenalty: 0,
    searchOffset: { x: 0, z: 0 }, signalQuality: 1, boatSpeedMultiplier: 1
  };
  for (const id of [-1, 1, 3, 5, 7, 9, 100, '2', null]) {
    assert.deepEqual(missionVariation(id), expected);
  }
});

test('attempt must be a positive integer', () => {
  for (const attempt of [0, -1, 1.5, NaN, Infinity, '1', null]) {
    assert.throws(() => missionVariation(0, attempt), RangeError);
  }
});

test('each call returns fresh profile and nested offset objects', () => {
  const one = missionVariation(2, 1);
  const two = missionVariation(2, 1);
  assert.notEqual(one, two);
  assert.notEqual(one.searchOffset, two.searchOffset);
  one.searchOffset.x = 999;
  one.name = 'Mutated';
  assert.deepEqual(missionVariation(2, 1), two);
  assert.notEqual(missionVariation(99).searchOffset, missionVariation(99).searchOffset);
});
