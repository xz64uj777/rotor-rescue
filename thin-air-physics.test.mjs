import test from 'node:test';
import assert from 'node:assert/strict';
import {thinAirFlight, thinAirRoute} from './thin-air-physics.mjs';

const climb = {height: thinAirRoute.highCamp, verticalSpeed: 5, thrust: 1, supplies: true, passenger: false};
test('even sustained full power stays below the fixed ledge with supplies', () => {
  for (const hz of [15,30,60,120]) {
    let height = climb.height;
    for (let i=0; i<150*hz; i++) height += thinAirFlight({...climb,height}).verticalSpeed / hz;
    assert.ok(height > thinAirRoute.loadedCeiling-1 && height < thinAirRoute.ledge);
  }
});
test('unloading permits a winch hover and boarding causes a recoverable sink', () => {
  const pickup = {...climb,height:291,supplies:false};
  assert.ok(thinAirFlight(pickup).verticalSpeed > 0);
  assert.equal(thinAirFlight({...pickup,verticalSpeed:0}).verticalSpeed,0);
  assert.ok(thinAirFlight({...pickup,passenger:true}).verticalSpeed < 0);
  assert.ok(thinAirFlight({...pickup,passenger:true,height:240}).verticalSpeed > 0);
});
test('lingering at full power burns faster than a descending retreat', () => {
  const high = {...climb,height:thinAirRoute.loadedCeiling};
  assert.equal(thinAirFlight(high).fuelMultiplier,2.5);
  const retreat = thinAirFlight({...high,verticalSpeed:-3,thrust:-0.5});
  assert.equal(retreat.fuelMultiplier,1);
  assert.equal(retreat.verticalSpeed,-3);
});
