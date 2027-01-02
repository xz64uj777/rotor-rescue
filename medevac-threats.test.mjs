import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {activeMedevacThreats,medevacThreatZones,medevacThreatState,medevacThreatStep,medevacDamagePerformance} from './medevac-threats.mjs';
import {medevacState,medevacPickup,medevacLanding,medevacSkipOptional,medevacCriticalTick,medevacPayout} from './medevac-chain.mjs';
import {contractSettlement} from './airlift-missions.mjs';
import {floodProfile} from './middle-rescues.mjs';
import {migrateFleetCare,applyFlightWear} from './fleet-care.mjs';
import {integrityLabel,integrityTone} from './mission-better.mjs';

const [ridge,hospitalRun]=medevacThreatZones;
const step=(q,zone,phase,overrides={})=>medevacThreatStep(q,{phase,x:zone.x,z:zone.z,aboveGround:0,dt:10,...overrides});

test('only pickup A and hospital transit have active threats',()=>{
 assert.deepEqual(activeMedevacThreats('pickupA'),[ridge]);
 assert.deepEqual(activeMedevacThreats('hospital'),[ridge,hospitalRun]);
 for(const phase of ['pickupB','clinic','optionalC','return'])assert.equal(activeMedevacThreats(phase).length,0);
});
test('exposure accumulates damage and fuel only inside an active circle',()=>{
 const q=medevacThreatState(),r=step(q,ridge,'pickupA');
 assert.equal(r.state.damage,7.5);
 assert.equal(r.fuelLoss,5);
 assert.equal(r.state.exposure,10);
 assert.equal(q.damage,0);
 for(const options of [{x:ridge.x+ridge.radius},{aboveGround:ridge.ceiling},{dt:0},{dt:-1},{dt:NaN}]){
  const out=step(q,ridge,'pickupA',options);assert.deepEqual(out.state,q);assert.equal(out.fuelLoss,0);
 }
 assert.deepEqual(step(q,hospitalRun,'pickupA').state,q);
 assert.deepEqual(step(r.state,ridge,'pickupB').state,r.state);
 assert.ok(step(q,hospitalRun,'hospital').state.damage>0);
});
test('difficulty changes light pressure, damage clamps and can disable aircraft',()=>{
 const q=medevacThreatState();
 assert.ok(step(q,ridge,'pickupA',{difficulty:'Casual'}).state.damage<step(q,ridge,'pickupA').state.damage);
 assert.ok(step(q,ridge,'pickupA',{difficulty:'Simulation'}).state.damage>step(q,ridge,'pickupA').state.damage);
 const r=step({...q,damage:99},ridge,'pickupA');assert.equal(r.state.damage,100);assert.equal(r.disabled,true);
});
test('craft seven cabin, old saves and mission-specific damage wear',()=>{
 assert.deepEqual(floodProfile(7,480),{capacity:4,stretchers:2,seated:2,medevac:true});
 const care=migrateFleetCare({0:{condition:83,sorties:5}});
 assert.equal(Object.keys(care).length,8);assert.equal(care[0].condition,83);assert.equal(care[7].condition,100);
 const baseline={mission:16,seconds:60,outcome:'success',sinkRate:1,landingSpeed:1};
 assert.ok(applyFlightWear(care,7,{...baseline,threatDamage:20}).wear>applyFlightWear(care,7,baseline).wear);
 assert.equal(applyFlightWear(care,7,{...baseline,mission:0,threatDamage:20}).wear,applyFlightWear(care,7,{...baseline,mission:0}).wear);
});
test('complete chain settles once through standard contract settlement',()=>{
 let q=medevacState(floodProfile(7,480));
 q=medevacCriticalTick(medevacPickup(q),90);
 q=medevacLanding(q,{hospital:true}).state;
 q=medevacPickup(q);
 q=medevacLanding(q,{clinic:true}).state;
 assert.equal(medevacPayout(q).total,0);
 q=medevacSkipOptional(q);
 assert.equal(medevacPayout(q).total,0);
 const result=medevacLanding(q,{base:true});assert.equal(result.complete,true);
 const payout=medevacPayout(result.state,{difficultyReward:1.25});
 assert.deepEqual(payout,{base:2200,medical:950,optional:0,criticalBonus:400,difficulty:888,total:4438});
 const itemized={base:payout.base,optional:payout.optional,skill:payout.medical+payout.criticalBonus,difficulty:payout.difficulty,total:payout.total};
 assert.equal(contractSettlement(2200,999,{payout:itemized,bonus:999}).total,payout.total);
 assert.equal(medevacLanding(result.state,{base:true}).complete,false);
});

test('damage progressively reduces game response and speed, with bounded effects',()=>{
 assert.deepEqual(medevacDamagePerformance(0),{response:1,speed:1});
 const mid=medevacDamagePerformance(50),max=medevacDamagePerformance(100);
 assert.ok(mid.response<1&&mid.speed<1&&mid.response>max.response&&mid.speed>max.speed);
 assert.deepEqual(max,{response:.7,speed:.85});
 assert.deepEqual(medevacDamagePerformance(120),max);
 assert.deepEqual(medevacDamagePerformance(NaN),{response:1,speed:1});
});
test('hostile-fire wear reports the actual bounded condition loss',()=>{
 const baseline={mission:16,seconds:60,outcome:'success',sinkRate:1,landingSpeed:1,threatDamage:20};
 const care=migrateFleetCare(null);
 const hit=applyFlightWear(care,7,baseline);
 assert.equal(hit.threatWear,3);
 assert.equal(applyFlightWear(care,7,{...baseline,mission:0}).threatWear,0);
 const nearFloor=migrateFleetCare({7:{condition:41}});
 const capped=applyFlightWear(nearFloor,7,baseline);
 assert.ok(Math.abs(capped.threatWear-.1)<1e-9);
 assert.equal(capped.fleet[7].condition,40);
});
test('threats are intel only and airframe status uses visible instruments',()=>{
 const flight=readFileSync(new URL('./flight.js',import.meta.url),'utf8');
 assert.doesNotMatch(flight,/medevacZoneVisuals|medevacMapZones|medevac-zone-|Red threat|Two threat zones marked/);
 assert.match(flight,/field\.querySelector\('#instruments'\)\.append\(medevacStatus\)/);
 assert.match(flight,/integrityLabel\(flightIntegrity,!!threatZone\)/);
 assert.match(flight,/integrityTone\(flightIntegrity,!!threatZone\)/);
 assert.match(integrityLabel(50,true),/UNDER FIRE/);assert.doesNotMatch(integrityLabel(50,false),/UNDER FIRE/);assert.equal(integrityTone(50,true),'fire');
 assert.match(flight,/medevacMission&&!medevacWheelsUp&&!grounded/);
});
