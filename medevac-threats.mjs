// Fictional route exposure only — no visible markers, weapons, or targeting.
// Zones sit on the normal Ridge LZ → field hospital path so a direct low run is the hazard.
import {medevacPads,medevacHospital} from './medevac-chain.mjs';

const ridge = medevacPads[0];
const hospital = medevacHospital;
// Unit vector ridge → hospital (direct medevac leg)
const dx = hospital.x - ridge.x;
const dz = hospital.z - ridge.z;
const span = Math.hypot(dx, dz) || 1;
const ux = dx / span;
const uz = dz / span;

export const medevacThreatZones = Object.freeze([
  // Covers the LZ and the short final into it — you must enter this to pick up.
  Object.freeze({
    id: 'ridge-lz',
    name: 'Ridge LZ',
    x: ridge.x,
    z: ridge.z,
    radius: 42,
    ceiling: 28,
    phases: Object.freeze(['pickupA', 'hospital']),
    damageRate: 0.75,
    fuelRate: 0.5,
    radio: 'Small-arms fire at Ridge LZ. Keep moving or get above the trees.'
  }),
  // On the straight line ridge → hospital (~40% along the leg).
  Object.freeze({
    id: 'hospital-run',
    name: 'Hospital run',
    x: ridge.x + ux * span * 0.4,
    z: ridge.z + uz * span * 0.4,
    radius: 48,
    ceiling: 36,
    phases: Object.freeze(['hospital']),
    damageRate: 0.55,
    fuelRate: 0.4,
    radio: 'Fire along the hospital run. Climb if you can; do not linger low.'
  })
]);

const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
export const activeMedevacThreats = (phase) => medevacThreatZones.filter((z) => z.phases.includes(phase));
export function medevacThreatState() {
  return { damage: 0, exposure: 0, fuelLost: 0 };
}
export function medevacThreatStep(state, { phase, x, z, aboveGround, dt, difficulty = 'Normal' }) {
  const scale = ({ Casual: 0.6, Normal: 1, Advanced: 1.2, Simulation: 1.45 })[difficulty] ?? 1;
  const zones = activeMedevacThreats(phase);
  let zone = null;
  let intensity = 0;
  if ([x, z, aboveGround, dt].every(Number.isFinite)) {
    for (const candidate of zones) {
      const range = Math.hypot(x - candidate.x, z - candidate.z);
      if (range >= candidate.radius || aboveGround >= candidate.ceiling) continue;
      const weight =
        clamp(1 - range / candidate.radius, 0.3, 1) *
        clamp(1 - Math.max(0, aboveGround) / candidate.ceiling, 0.25, 1);
      if (weight > intensity) {
        zone = candidate;
        intensity = weight;
      }
    }
  }
  const seconds = zone ? Math.max(0, dt) : 0;
  const damage = zone ? zone.damageRate * intensity * seconds * scale : 0;
  const fuelLoss = zone ? zone.fuelRate * intensity * seconds * scale : 0;
  const next = {
    damage: clamp(state.damage + damage, 0, 100),
    exposure: state.exposure + seconds,
    fuelLost: state.fuelLost + fuelLoss
  };
  return { state: next, zone, intensity, fuelLoss, disabled: next.damage >= 100 };
}

// Bound the effect on control response and cruise speed (only mission 16 calls this).
export function medevacDamagePerformance(damage){
 const d=clamp(Number.isFinite(damage)?damage:0,0,100);
 return {response:1-d*.003,speed:1-d*.0015};
}
