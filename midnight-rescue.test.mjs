import test from 'node:test';
import assert from 'node:assert/strict';
import {midnightState,midnightPickup,midnightDepart,midnightLanding} from './midnight-rescue.mjs';
test('early and combined medical transfers, capacity and quality',()=>{
const start=()=>midnightState({capacity:3,medevac:true});
let q=midnightDepart(midnightPickup(start()));
assert.equal(midnightLanding(q,{base:true}).transferred,false);
q=midnightLanding(q,{hospital:true}).state;
assert.equal(q.medicalPay,650);assert.equal(q.delivered,1);
assert.equal(midnightLanding(midnightPickup(q),{base:true}).complete,true);
q=midnightPickup(midnightPickup(start()));
assert.equal(q.onboard,2);assert.equal(midnightLanding(q,{base:true}).complete,false);
assert.equal(midnightLanding(midnightLanding(q,{hospital:true}).state,{base:true}).complete,true);
q=midnightPickup(midnightState({capacity:1,medevac:false}));
assert.equal(q.phase,'transfer');assert.equal(midnightPickup(q),q);
assert.equal(midnightLanding({...q,rough:10},{hospital:true}).state.medicalPay,0);
});
