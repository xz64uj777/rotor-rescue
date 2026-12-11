import assert from 'node:assert/strict';
import test from 'node:test';
import {flightControls} from './controls.js';

test('held forward tilt survives input reset and only recalibrates on request',t=>{
  const listeners=new Map();
  const sensorWindow={
    DeviceOrientationEvent:class {},
    addEventListener:(name,cb)=>listeners.set(name,cb),
    removeEventListener:(name,cb)=>{if(listeners.get(name)===cb)listeners.delete(name)}
  };
  t.mock.method(performance,'now',()=>now);
  let now=0;
  globalThis.window=sensorWindow;
  globalThis.screen={orientation:{angle:0}};
  const pad={style:{}},actions={querySelector:()=>({})};
  const field={querySelector:selector=>selector==='.pad'?pad:actions,classList:{remove(){}}};
  const calibration={};
  const controls=flightControls(field,{tilt:true},()=>{},calibration);
  t.after(()=>{controls.stop();delete globalThis.window;delete globalThis.screen});
  function readings(beta,count){
    for(let i=0;i<count;i++){
      now+=16;
      listeners.get('deviceorientation')({beta,gamma:0});
    }
  }
  readings(25,8);
  const neutral=calibration.neutral.slice();
  readings(13,120);
  const held=controls.z;
  assert.ok(held<-.4);
  readings(13,800);
  assert.ok(Math.abs(controls.z-held)<1e-8);
  controls.reset();
  readings(13,1);
  assert.ok(Math.abs(controls.z-held)<1e-8);
  assert.deepEqual(calibration.neutral,neutral);
  controls.calibrate();
  readings(13,8);
  assert.equal(controls.z,0);
  controls.stop();
  assert.equal(listeners.size,0);
});
