import test from 'node:test';
import assert from 'node:assert/strict';
import {thinAirFlight,thinAirRoute as r,thinAirElevationFt as ft} from './thin-air-physics.mjs';
const climb={verticalSpeed:7,thrust:1,supplies:true,passenger:false};
test('MSL elevations and loaded ceiling',()=>{assert.equal(ft(0),5000);assert.equal(ft(r.emptyCeiling),20000);assert.equal(ft(r.loadedCeiling),17500);assert.equal(ft(r.summit),22000);for(const hz of [15,30,60,120]){let height=r.highCamp;for(let i=0;i<180*hz;i++)height+=thinAirFlight({...climb,height}).verticalSpeed/hz;assert.ok(height>r.loadedCeiling-.01&&height<r.ledge)}});
test('unloaded pickup and recoverable boarding sink',()=>{assert.ok(ft(r.pickupMax)<20000);assert.ok(thinAirFlight({...climb,height:r.pickupMax,supplies:false}).verticalSpeed>0);assert.equal(thinAirFlight({...climb,height:r.pickupMin,supplies:false,passenger:true,verticalSpeed:0}).verticalSpeed,-.6);});
test('2.5x full-power burn and descent authority',()=>{assert.equal(thinAirFlight({...climb,height:r.loadedCeiling}).fuelMultiplier,2.5);assert.equal(thinAirFlight({...climb,height:r.loadedCeiling,verticalSpeed:-3,thrust:-.5}).verticalSpeed,-3)});
