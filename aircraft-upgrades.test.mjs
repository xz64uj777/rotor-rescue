import test from 'node:test';
import assert from 'node:assert/strict';
import { aircraftFlightProfile, aircraftPerformance, migrateUpgrades, buyUpgrade } from './aircraft-upgrades.mjs';

test('upgrade migration preserves six aircraft entries including Raven', () => {
  const migrated = migrateUpgrades({ 4: { fuel: 2 }, 5: { fuel: 1, cable: 3, winch: 2 } }, 0);
  assert.equal(Object.keys(migrated).length, 7);
  assert.deepEqual(migrated[5], { fuel: 1, cable: 3, winch: 2, thermal: 0 });
});

test('Raven profile is faster and more responsive than the baseline', () => {
  const baseline = aircraftFlightProfile(0), raven = aircraftFlightProfile(5);
  assert.ok(raven.speed > baseline.speed);
  assert.ok(raven.response > baseline.response);
  assert.ok(raven.yaw > baseline.yaw);
  assert.ok(raven.receiver > baseline.receiver);
});

test('Raven upgrades apply only to the Raven and remain within configured levels', () => {
  const upgrades = migrateUpgrades(null, 0);
  assert.deepEqual(aircraftPerformance(upgrades, 5), { fuelLitres: 0, cableMultiplier: 1, reelRate: 1.8 });
  const bought = buyUpgrade(upgrades, [5], 5, 'fuel', 300);
  assert.equal(bought.ok, true);
  assert.equal(aircraftPerformance(bought.upgrades, 5).fuelLitres, 20);
  assert.equal(aircraftPerformance(bought.upgrades, 0).fuelLitres, 0);
});

test('thermal camera is a one-time per-aircraft purchase and survives migration', () => {
 const upgrades=migrateUpgrades(null,0);
 assert.equal(buyUpgrade(upgrades,[0],0,'thermal',1199).ok,false);
 const purchased=buyUpgrade(upgrades,[0],0,'thermal',1500);
 assert.equal(purchased.ok,true);
 assert.equal(purchased.credits,300);
 assert.equal(migrateUpgrades(purchased.upgrades)[0].thermal,1);
 assert.equal(purchased.upgrades[2].thermal,0);
 assert.equal(buyUpgrade(purchased.upgrades,[0],0,'thermal',1500).reason,'max');
});
