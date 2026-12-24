import test from 'node:test';
import assert from 'node:assert/strict';
import {
  medevacState,
  medevacPickup,
  medevacSkipOptional,
  medevacCriticalTick,
  medevacLanding,
  medevacPayout,
  medevacObjective,
  medevacCanPickup
} from './medevac-chain.mjs';

test('full primary chain without optional', () => {
  let q = medevacState({ capacity: 2, medevac: true });
  assert.equal(medevacObjective(q).id, 'padA');
  q = medevacPickup(q);
  assert.equal(q.phase, 'hospital');
  assert.equal(q.critical, 1);
  assert.equal(medevacCanPickup(q), false);

  q = medevacCriticalTick(q, 90);
  const hospital = medevacLanding(q, { hospital: true, sinkRate: 0.8 });
  assert.equal(hospital.transferred, true);
  q = hospital.state;
  assert.equal(q.phase, 'pickupB');
  assert.equal(q.onboard, 0);
  assert.equal(q.criticalBonus, true);
  assert.ok(q.medicalPay > 0);

  q = medevacPickup(q);
  assert.equal(q.phase, 'clinic');
  const clinic = medevacLanding(q, { clinic: true });
  assert.equal(clinic.transferred, true);
  q = clinic.state;
  assert.equal(q.phase, 'optionalC');

  q = medevacSkipOptional(q);
  assert.equal(q.phase, 'return');
  assert.equal(q.skippedOptional, true);

  const end = medevacLanding(q, { base: true });
  assert.equal(end.complete, true);

  const pay = medevacPayout(end.state);
  assert.equal(pay.base, 2200);
  assert.equal(pay.optional, 0);
  assert.equal(pay.criticalBonus, 400);
  assert.ok(pay.total >= 2200 + 400);
});

test('optional patient and slow critical loses time bonus', () => {
  let q = medevacState({ capacity: 1, medevac: false });
  q = medevacPickup(q);
  q = medevacCriticalTick(q, 200);
  q = medevacLanding(q, { hospital: true }).state;
  assert.equal(q.criticalBonus, false);

  q = medevacPickup(q);
  q = medevacLanding(q, { clinic: true }).state;
  q = medevacPickup(q);
  assert.equal(q.optionalDone, true);
  assert.equal(q.phase, 'return');

  const landed = medevacLanding(q, { base: true });
  assert.equal(landed.complete, true);
  const pay = medevacPayout(landed.state);
  assert.equal(pay.optional, 300);
  assert.equal(pay.criticalBonus, 0);
});

test('cannot dump critical at base', () => {
  let q = medevacPickup(medevacState({ capacity: 2, medevac: true }));
  const bad = medevacLanding(q, { base: true });
  assert.equal(bad.transferred, false);
  assert.equal(bad.complete, false);
});
