// Cable-car evacuation route geometry and collision policy, in meters.
export const cableTowers = Object.freeze([
  Object.freeze({ x: -382, z: -250, height: 54, name: 'West tower' }),
  Object.freeze({ x: -135, z: -522, height: 60, name: 'High saddle tower' }),
  Object.freeze({ x: 145, z: -490, height: 56, name: 'East saddle tower' }),
  Object.freeze({ x: 384, z: -278, height: 50, name: 'Far-side tower' }),
]);

export const cableSegments = Object.freeze([
  Object.freeze([0, 1]),
  Object.freeze([1, 2]),
  Object.freeze([2, 3]),
]);

export const cableCars = Object.freeze([
  Object.freeze({ segment: 0, t: 0.54, name: 'West gondola' }),
  Object.freeze({ segment: 1, t: 0.58, name: 'East gondola' }),
]);

export const cableStops = Object.freeze([
  Object.freeze({ x: -241.62, z: -403.88, name: 'West gondola', kind: 'gondola', car: 0 }),
  Object.freeze({ x: 34.40, z: -510.44, name: 'East gondola', kind: 'gondola', car: 1 }),
  Object.freeze({ x: 355, z: -318, name: 'Far-side station', kind: 'station' }),
]);

function towerTop(index, groundAt) {
  const tower = cableTowers[index];
  return { x: tower.x, y: groundAt(tower.x, tower.z) + tower.height, z: tower.z };
}

export function cableLinePoint(segmentIndex, t, groundAt) {
  if (!Number.isInteger(segmentIndex) || segmentIndex < 0 || segmentIndex >= cableSegments.length ||
      !Number.isFinite(t) || t < 0 || t > 1 || typeof groundAt !== 'function') {
    throw new RangeError('Invalid cable segment, interpolation value, or ground sampler');
  }
  const [ai, bi] = cableSegments[segmentIndex];
  const a = towerTop(ai, groundAt), b = towerTop(bi, groundAt);
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, z: a.z + (b.z - a.z) * t };
}

export function cableCarPosition(carIndex, groundAt) {
  if (!Number.isInteger(carIndex) || carIndex < 0 || carIndex >= cableCars.length) {
    throw new RangeError('Unknown gondola');
  }
  const car = cableCars[carIndex];
  const line = cableLinePoint(car.segment, car.t, groundAt);
  return { x: line.x, y: line.y - 10, z: line.z };
}

export function cableTargetHeight(stopIndex, groundAt) {
  if (!Number.isInteger(stopIndex) || stopIndex < 0 || stopIndex >= cableStops.length) {
    throw new RangeError('Unknown cable-car rescue stop');
  }
  const stop = cableStops[stopIndex];
  if (stop.kind === 'station') return groundAt(stop.x, stop.z) + 1.1;
  return cableCarPosition(stop.car, groundAt).y - 2.2;
}

function pointSegmentDistance(point, a, b) {
  const vx = b.x - a.x, vy = b.y - a.y, vz = b.z - a.z;
  const lengthSq = vx * vx + vy * vy + vz * vz;
  const t = lengthSq > 0 ? Math.max(0, Math.min(1,
    ((point.x - a.x) * vx + (point.y - a.y) * vy + (point.z - a.z) * vz) / lengthSq)) : 0;
  return Math.hypot(point.x - (a.x + vx * t), point.y - (a.y + vy * t), point.z - (a.z + vz * t));
}

/** Return the nearby cable-car hazard type, or null when the aircraft is clear. */
export function cableHazard(point, groundAt, clearance = 2.7) {
  if (!point || ![point.x, point.y, point.z, clearance].every(Number.isFinite) ||
      clearance <= 0 || typeof groundAt !== 'function') return null;
  for (let i = 0; i < cableTowers.length; i++) {
    const tower = cableTowers[i], ground = groundAt(tower.x, tower.z);
    if (Math.hypot(point.x - tower.x, point.z - tower.z) < 3.4 &&
        point.y >= ground + 2 && point.y <= ground + tower.height + 2) return 'tower';
  }
  for (const [ai, bi] of cableSegments) {
    if (pointSegmentDistance(point, towerTop(ai, groundAt), towerTop(bi, groundAt)) < clearance) return 'cable';
  }
  for (let i = 0; i < cableCars.length; i++) {
    const car = cableCarPosition(i, groundAt);
    if (Math.hypot(point.x - car.x, point.y - car.y, point.z - car.z) < 2.8) return 'gondola';
  }
  return null;
}
