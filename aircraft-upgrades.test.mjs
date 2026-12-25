import test from 'node:test';
import assert from 'node:assert/strict';
import { aircraftFlightProfile, aircraftPerformance, migrateUpgrades, buyUpgrade } from './aircraft-upgrades.mjs';

test('upgrade migration preserves all eight aircraft entries including Lifeline', () => {
  const migrated = migrateUpgrades({ 4: { fuel: 2 }, 5: { fuel: 1, cable: 3, winch: 2 } }, 0);
  assert.equal(Object.keys(migrated).length, 8);
  assert.deepEqual(migrated[5], { fuel: 2, cable: 3, winch: 2, thermal: 0 });
  for (const u of Object.values(migrated)) assert.deepEqual(u,migrated[5]);
});

test('Raven profile is faster and more responsive than the baseline', () => {
  const baseline = aircraftFlightProfile(0), raven = aircraftFlightProfile(5);
  assert.ok(raven.speed > baseline.speed);
  assert.ok(raven.response > baseline.response);
  assert.ok(raven.yaw > baseline.yaw);
  assert.ok(raven.receiver > baseline.receiver);
});

test('standard equipment purchases apply to the full fleet', () => {
  const upgrades = migrateUpgrades(null, 0);
  assert.deepEqual(aircraftPerformance(upgrades, 5), { fuelLitres: 0, cableMultiplier: 1, reelRate: 1.8 });
  const bought = buyUpgrade(upgrades, [5], 5, 'fuel', 300);
  assert.equal(bought.ok, true);
  assert.equal(aircraftPerformance(bought.upgrades, 5).fuelLitres, 20);
  for (const i of [0,2,3,4,5,6,7]) assert.equal(aircraftPerformance(bought.upgrades, i).fuelLitres, 20);
});

test('thermal camera is a one-time fleet purchase and survives migration', () => {
 const upgrades=migrateUpgrades(null,0);
 assert.equal(buyUpgrade(upgrades,[0],0,'thermal',1199).ok,false);
 const purchased=buyUpgrade(upgrades,[0],0,'thermal',1500);
 assert.equal(purchased.ok,true);
 assert.equal(purchased.credits,300);
 assert.equal(migrateUpgrades(purchased.upgrades)[0].thermal,1);
 for (const i of [0,2,3,4,5,6,7]) assert.equal(purchased.upgrades[i].thermal,1);
 assert.equal(buyUpgrade(purchased.upgrades,[2],2,'thermal',1500).reason,'max');
 assert.equal(buyUpgrade(purchased.upgrades,[0],0,'thermal',1500).reason,'max');
});

test('sling and winch upgrades carry over to every aircraft; saved levels use the highest, not their sum',()=>{
 let u=migrateUpgrades({0:{cable:1,winch:2},2:{cable:2,winch:1,thermal:1}});
 for(const i of [0,2,3,4,5,6,7]) assert.deepEqual(u[i],{fuel:0,cable:2,winch:2,thermal:1});
 const r=buyUpgrade(u,[2],2,'cable',949); assert.equal(r.ok,false);
 const p=buyUpgrade(u,[2],2,'cable',1100); assert.equal(p.ok,true); assert.equal(p.credits,150);
 for(const i of [0,2,3,4,5,6,7]) {assert.equal(p.upgrades[i].cable,3);assert.equal(p.upgrades[i].winch,2);}
 assert.deepEqual(migrateUpgrades(p.upgrades),p.upgrades);
});

test('Lifeline has dedicated handling values',()=>{assert.deepEqual(aircraftFlightProfile(7),{speed:1.05,response:1.14,yaw:1.08,receiver:1.18});});
