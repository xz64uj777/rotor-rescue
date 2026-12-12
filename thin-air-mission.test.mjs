import test from 'node:test';
import assert from 'node:assert/strict';
import {thinAirSites,thinAirTerrain,thinAirState,thinAirAdvance,thinAirPickup,thinAirObjective} from './thin-air-mission.mjs';
test('first climber stays safe throughout supply and upper rescue legs',()=>{
 let s=thinAirState();
 assert.equal(thinAirAdvance(s,'camp'),s);
 s=thinAirAdvance(thinAirAdvance(s,'pickup'),'base');
 assert.equal(s.safe,1);assert.equal(s.phase,'supplies');
 assert.equal(thinAirObjective(s),thinAirSites.upper);
 assert.equal(thinAirPickup(s,91),false);
 assert.equal(thinAirAdvance(s,'base'),s);
 s=thinAirAdvance(s,'camp');
 assert.equal(s.safe,1);assert.equal(thinAirPickup(s,89),true);
 assert.equal(thinAirPickup(s,93),true);assert.equal(thinAirPickup(s,88.99),false);assert.equal(thinAirPickup(s,93.01),false);
 s=thinAirAdvance(s,'pickup');assert.equal(s.safe,1);
 s=thinAirAdvance(s,'base');assert.deepEqual(s,{phase:'complete',safe:2});
});
test('fixed ledge and high camp are flat at exact base-relative elevations, with valley clearance',()=>{
 const base=7.1;
 for(const p of [thinAirSites.lower,thinAirSites.camp,thinAirSites.upper])for(const dx of [-8,0,8])for(const dz of [-8,0,8])assert.ok(Math.abs(thinAirTerrain(p.x+dx,p.z+dz,base)-base-p.height)<1e-8);
 for(let z=-440;z<=0;z+=4)assert.ok(thinAirTerrain(-80,z,base)-base<5);
});
