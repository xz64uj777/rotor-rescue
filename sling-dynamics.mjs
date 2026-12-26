// SI units. x and z are horizontal offsets of the load relative to the hoist.
const gravity = 9.81;
const minLength = 0.8;

// The vertical component follows |offset|² = length². Positive reel rate pays out.
export function relativeVerticalSpeed(q, length, reelRate = 0) {
  length = Math.max(minLength, length);
  const down = hangingDepth(q, length);
  return (q.x * q.vx + q.z * q.vz - length * reelRate) / down;
}

function hangingDepth(q, length) {
  return Math.sqrt(Math.max(0.1 * length * length, length * length - q.x * q.x - q.z * q.z));
}

export function loadTension(q, length, ax = 0, az = 0, ay = 0, reelRate = 0) {
  length = Math.max(minLength, length);
  const down = hangingDepth(q, length);
  const verticalSpeed = relativeVerticalSpeed(q, length, reelRate);
  const tangentSpeedSquared = Math.max(0, q.vx*q.vx + q.vz*q.vz + verticalSpeed*verticalSpeed - reelRate*reelRate);
  const radialGravity = ((gravity + ay) * down - ax * q.x - az * q.z) / length;
  return Math.max(0, radialGravity + tangentSpeedSquared / length) / gravity;
}

export function loadedSling(q, length, dt, dx, dz, damping = 1, limit = 0.85, ay = 0, reelRate = 0) {
  if (dt <= 0) return {...q};
  length = Math.max(minLength, length);
  const cap = length * Math.min(0.88, limit);
  const steps = Math.ceil(dt / 0.012);
  const h = dt / steps;
  const ax = dx / dt, az = dz / dt;
  const drag = Math.exp(-damping * 0.24 * h);
  let {x, z, vx, vz} = q;
  for (let i = 0; i < steps; i++) {
    const initialOffset = Math.hypot(x, z);
    if (initialOffset > cap) {
      x *= cap / initialOffset;
      z *= cap / initialOffset;
    }
    const pull = loadTension({x, z, vx, vz}, length, ax, az, ay, reelRate) * gravity / length;
    vx = (vx + (-ax - pull * x) * h) * drag;
    vz = (vz + (-az - pull * z) * h) * drag;
    x += vx * h;
    z += vz * h;
    const offset = Math.hypot(x, z);
    if (offset > cap) {
      x *= cap / offset;
      z *= cap / offset;
      const outward = Math.max(0, (vx * x + vz * z) / cap);
      vx -= outward * x / cap;
      vz -= outward * z / cap;
    }
  }
  return {x, z, vx, vz};
}

export function rigRating(mass, capacity) {
  return Math.max(1, capacity * 0.30, mass * 1.4);
}

function massRatio(mass, capacity) {
  // Rotor 86 uses rated lifting capacity as a gameplay proxy for aircraft mass.
  return Math.min(0.65, Math.max(0, mass / Math.max(1, capacity)) * 0.8);
}

export function hoverReaction(q, length, mass, capacity) {
  const gain = massRatio(mass, capacity) * 0.45;
  const force = Math.min(3, loadTension(q, length)) * gravity * gain / Math.max(minLength, length);
  return {x: Math.max(-3, Math.min(3, q.x * force)), z: Math.max(-3, Math.min(3, q.z * force)), y: 0};
}

export function cableReaction(q, length, mass, capacity, ax, az, ay, reelRate = 0) {
  length = Math.max(minLength, length);
  const ratio = massRatio(mass, capacity);
  const nx = q.x / length, nz = q.z / length, ny = -hangingDepth(q, length) / length;

  // The flight controller already supports the static payload. Solve scalar
  // tension with the aircraft's equal-and-opposite reaction in the constraint:
  // a_hoist = a_command + ratio * (tension * n + gravity * up).
  const tension = loadTension(q, length, ax, az, ay + ratio * gravity, reelRate) * gravity / (1 + ratio);
  const x = ratio * tension * nx, z = ratio * tension * nz;
  const y = ratio * (tension * ny + gravity);
  // Retain braking authority during extreme swings. A vector limit avoids
  // stronger kicks on a diagonal than when the aircraft is facing a map axis.
  const scale = 3 / Math.max(3, Math.hypot(x, y, z));
  return {x: x * scale, y: y * scale, z: z * scale};
}

// A sideways pull below the center of mass tips the belly toward the cable.
export function heavyLoadAttitude(mass, pullX, pullZ, heading) {
  const heavy = Math.max(0, Math.min(1, (mass - 350) / 400));
  const gain = heavy * Math.min(0.14, 0.07 / Math.max(0.001, Math.hypot(pullX, pullZ)));
  const cos = Math.cos(heading), sin = Math.sin(heading);
  return {roll: (pullX*cos - pullZ*sin)*gain, pitch: -(pullX*sin + pullZ*cos)*gain};
}
