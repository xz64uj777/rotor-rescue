import test from 'node:test';
import assert from 'node:assert/strict';
import {hookCameraAvailable,cycleCameraView,restoreFlightView} from './hook-camera.mjs';

test('rescue hook view stays accessible while lowering, deployed, and hoisting',()=>{
 for(const phase of [{cableDeploy:.01},{cableDown:true},{hoist:.01}]){
  assert.equal(hookCameraAvailable({personWinch:true,...phase}),true);
 }
 assert.equal(hookCameraAvailable({personWinch:true,aboard:true}),false);
 assert.equal(hookCameraAvailable({personWinch:true,cableDown:false,cableDeploy:0,hoist:0}),false);
});
test('cargo and manual empty sling remain supported',()=>{
 for(const phase of [{emptyGoal:8},{emptyLength:4},{emptyLength:1,emptyGoal:0},{aboard:true}]){
  assert.equal(hookCameraAvailable({truckMission:true,...phase}),true);
 }
 assert.equal(hookCameraAvailable({timber:true,aboard:true}),true);
 assert.equal(hookCameraAvailable({truckMission:true,grounded:true,emptyLength:1}),false);
 assert.equal(hookCameraAvailable({truckMission:true,aboard:true,brokenDrop:true}),false);
 assert.equal(hookCameraAvailable({truckMission:true,aboard:true,recoveringAircraft:true}),false);
 assert.equal(hookCameraAvailable({aboard:true}),false);
});
test('primary camera cycle reaches Hook only when available',()=>{
 assert.equal(cycleCameraView(4,0,5,true),5);
 assert.equal(cycleCameraView(4,0,5,false),0);
 assert.equal(cycleCameraView(5,4,5,true),0);
 assert.equal(cycleCameraView(5,1,5,true),2);
 assert.equal(cycleCameraView(2,0,5,true),3);
});
test('stowing hook restores prior flight camera, not an unrelated camera',()=>{
 assert.equal(restoreFlightView(5,2,5,false),2);
 assert.equal(restoreFlightView(5,2,5,true),5);
 assert.equal(restoreFlightView(3,2,5,false),3);
});
