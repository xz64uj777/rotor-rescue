import test from 'node:test';
import assert from 'node:assert/strict';
import {thinAirSites,thinAirTerrain,thinAirState,thinAirAdvance,thinAirPickup,thinAirObjective} from './thin-air-mission.mjs';
test('first climber stays safe throughout supply and upper rescue legs',()=>{
 let s=thinAirState();
 assert.equal(thinAirAdvance(s,'camp'),s);
 s=thinAirAdvance(thinAirAdvance(s,'pickup'),'base');
 assert.equal(s.safe,1);assert.equal(s.phase,'supplies');
 assert.equal(thinAirObjective(s),thinAirSites.upper);
 assert.equal(thinAirPickup(s,291),false);
 assert.equal(thinAirAdvance(s,'base'),s);
 s=thinAirAdvance(s,'camp');
 assert.equal(s.safe,1);assert.equal(thinAirPickup(s,289),true);
 assert.equal(thinAirPickup(s,293),true);assert.equal(thinAirPickup(s,288.99),false);assert.equal(thinAirPickup(s,293.01),false);
 s=thinAirAdvance(s,'pickup');assert.equal(s.safe,1);
 s=thinAirAdvance(s,'base');assert.deepEqual(s,{phase:'complete',safe:2});
});
test('fixed ledge and high camp are flat at exact base-relative elevations, with valley clearance',()=>{
 const base=7.1;
 for(const p of [thinAirSites.lower,thinAirSites.camp,thinAirSites.upper])for(const dx of [-8,0,8])for(const dz of [-8,0,8])assert.ok(Math.abs(thinAirTerrain(p.x+dx,p.z+dz,base)-base-p.height)<1e-8);
 assert.ok(thinAirTerrain(-12,-448,base)-base>350);
 for(let x=-192;x<=220;x+=4)assert.ok(thinAirTerrain(x,-364,base)-base>70);
 for(let x=-180;x>=-400;x-=4)assert.ok(thinAirTerrain(x,-500,base)-base<=285.001);
 assert.ok(thinAirTerrain(-400,-500,base)-base<90);
 assert.ok(Math.hypot(thinAirSites.camp.x-thinAirSites.upper.x,thinAirSites.camp.z-thinAirSites.upper.z)>400);
});
