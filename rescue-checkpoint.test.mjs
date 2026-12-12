import test from 'node:test';
import assert from 'node:assert/strict';
import {rescueCheckpointValid as valid} from './rescue-checkpoint.mjs';
const save={id:14,v:1,index:0,attempt:1,grounded:false,precisionHover:true,cableDown:false,pickupStart:[0,0,0],specialKey:null,
 x:5,y:41,z:-12,vx:2,vy:-1,vz:3,heading:.5,pitch:0,roll:.1,fuel:96,clock:75,airborneSeconds:53,forwardFuel:120,hoist:2,cableDeploy:0};
test('accepts every cableway objective after storage round trip',()=>{
 for(const index of [0,1,2,3])assert.ok(valid(JSON.parse(JSON.stringify({...save,index})),14,3));
});
test('rejects wrong missions, partial, invalid and incompatible saves',()=>{
 assert.equal(valid(null,14,3),false);
 assert.equal(valid({},14,3),false);
 for(const invalid of [{v:2},{id:3},{index:4},{index:-1},{fuel:0},{vx:Infinity},{pickupStart:[1,2]},{grounded:'false'},{attempt:0}]){
  assert.equal(valid({...save,...invalid},14,3),false);
 }
});
