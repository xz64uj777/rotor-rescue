import test from 'node:test';
import assert from 'node:assert/strict';
import {flightControls} from './controls.js';

function mockFlight(calibration={}){
  const listeners=new Map(),messages=[],pad={style:{}},keys={e:{},q:{}},actions={querySelector:selector=>keys[selector.at(-2)]};
  globalThis.screen={orientation:{angle:0}};
  globalThis.window={DeviceOrientationEvent:function(){},addEventListener:(type,handler)=>listeners.set(type,handler),removeEventListener:(type,handler)=>{if(listeners.get(type)===handler)listeners.delete(type)}};
  const field={querySelector:selector=>selector==='.pad'?pad:actions,classList:{remove(){}}};
  const settings={tilt:true},start=()=>flightControls(field,settings,msg=>messages.push(msg),calibration);
  const orient=(beta,gamma=0)=>listeners.get('deviceorientation')?.({beta,gamma});
  return {messages,pad,start,orient,calibration};
}
test('calibrate immediately from the latest position without additional motion events',()=>{
  const m=mockFlight(),controls=m.start();
  try{
    for(let i=0;i<8;i++)m.orient(20);
    const original=m.calibration.neutral;
    m.orient(39);
    controls.reset();
    assert.equal(m.calibration.neutral,original);
    controls.calibrate();
    assert.notEqual(m.calibration.neutral,original);
    assert.equal(controls.x,0);
    assert.equal(controls.z,0);
    assert.equal(m.messages.at(-1),'Tilt calibrated');
    m.orient(39);
    assert.ok(Math.abs(controls.z)<1e-8);
    m.orient(60);
    assert.ok(Math.abs(controls.z)>0);
  }finally{controls.stop()}
});
test('calibration works before the first sample and after a screen orientation change',()=>{
  const m=mockFlight(),controls=m.start();
  try{
    controls.calibrate();
    assert.equal(m.calibration.neutral,null);
    assert.equal(m.pad.style.display,'');
    m.orient(30);
    assert.ok(m.calibration.neutral);
    assert.equal(m.messages.at(-1),'Tilt calibrated');
    screen.orientation.angle=90;
    controls.calibrate();
    assert.equal(m.calibration.neutral,null);
    m.orient(30);
    assert.equal(m.messages.at(-1),'Tilt calibrated');
    assert.ok(Math.abs(controls.x)<1e-8 && Math.abs(controls.z)<1e-8);
  }finally{controls.stop()}
});
test('the latest sample survives a controller rebuild within the flight',()=>{
  const m=mockFlight(),old=m.start();
  m.orient(40);
  old.stop();
  const controls=m.start();
  try{
    controls.calibrate();
    assert.ok(m.calibration.neutral);
    assert.equal(m.messages.at(-1),'Tilt calibrated');
  }finally{controls.stop()}
});
