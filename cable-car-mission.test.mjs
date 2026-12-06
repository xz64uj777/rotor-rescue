import test from 'node:test';
import assert from 'node:assert/strict';
import { cableCars, cableHazard, cableLinePoint, cableStops, cableTargetHeight, cableTowers } from './cable-car-mission.mjs';

const groundAt = (x, z) => 8 + Math.sin(x * 0.01) * 3 + Math.cos(z * 0.013) * 2;

test('mission provides three ordered rescue stops and two suspended gondolas', () => {
  assert.equal(cableStops.length, 3);
  assert.equal(cableCars.length, 2);
  assert.deepEqual(cableStops.map(stop => stop.name), ['West gondola', 'East gondola', 'Far-side station']);
  assert.deepEqual(cableStops.map(stop => stop.kind), ['gondola', 'gondola', 'station']);
  assert.equal(new Set(cableStops.map(({ x, z }) => `${x},${z}`)).size, 3);
});

test('cable line and rescue heights stay finite and reachable in the mountain scene', () => {
  for (let i = 0; i < cableCars.length; i++) {
    const car = cableCars[i];
    const line = cableLinePoint(car.segment, car.t, groundAt);
    const targetY = cableTargetHeight(i, groundAt);
    assert.ok([line.x, line.y, line.z, targetY].every(Number.isFinite));
    assert.ok(line.y > targetY);
    assert.ok(line.y - targetY < 20);
    assert.ok(targetY - groundAt(cableStops[i].x, cableStops[i].z) > 20);
  }
  assert.ok(cableTargetHeight(2, groundAt) - groundAt(cableStops[2].x, cableStops[2].z) < 2);
  assert.throws(() => cableLinePoint(99, 0.5, groundAt), RangeError);
});

test('cable and tower hazards are detected while safe below-route approach stays clear', () => {
  const line = cableLinePoint(0, 0.5, groundAt);
  assert.equal(cableHazard(line, groundAt), 'cable');
  const tower = cableTowers[0];
  assert.equal(cableHazard({ x: tower.x, z: tower.z, y: groundAt(tower.x, tower.z) + 10 }, groundAt), 'tower');
  assert.equal(cableHazard({ x: line.x, z: line.z, y: line.y - 8 }, groundAt), null);
});

test('gondola bodies are separate hazards from the rescue hover window', () => {
  const car = cableCars[0];
  const cabin = cableLinePoint(car.segment, car.t, groundAt);
  const center = { x: cabin.x, y: cabin.y - 10, z: cabin.z };
  assert.equal(cableHazard(center, groundAt), 'gondola');
  const target = cableStops[0];
  const safeApproach = { x: target.x, y: cableTargetHeight(0, groundAt) + 4, z: target.z };
  assert.equal(cableHazard(safeApproach, groundAt), null);
});
