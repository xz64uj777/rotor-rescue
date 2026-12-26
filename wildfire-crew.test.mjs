import {
  crewState,
  crewPickup,
  crewHandoff,
  crewSkipOptional,
  crewOptionalPickup,
  crewFailed,
  crewFirePressure,
  crewPayout,
  crewObjective,
  crewGuidance,
  crewCamp,
  crewSafePad
} from './wildfire-crew.mjs';

function assert(cond, msg) {
  if (!cond) throw new Error(msg || 'assert failed');
}

const profile = { capacity: 3 };
let s = crewState(profile);
assert(s.phase === 'scramble', 'start scramble');
assert(s.capacity === 3, 'capacity');
assert(crewGuidance(s) === crewCamp, 'guide camp');

s = { ...s, phase: 'extract' };
s = crewPickup(s);
assert(s.crewOnboard === 3 && s.phase === 'handoff', 'pickup → handoff');
assert(crewGuidance(s) === crewSafePad, 'guide safe');

s = crewHandoff(s);
assert(s.crewDelivered === 3 && s.crewOnboard === 0 && s.phase === 'optional', 'handoff');

s = crewSkipOptional(s);
assert(s.phase === 'return' && s.optionalSkipped, 'skip optional');

const pay = crewPayout(s, { difficulty: 'Normal' });
assert(pay.credits > 0, 'payout');
assert(pay.detail.includes('3 crew'), 'detail crew');

// Camp overrun before pickup
let lost = crewState(profile);
lost = crewFirePressure(
  lost,
  { zones: [{}, {}, {}, { asset: 0.1, heat: 1 }] },
  1
);
assert(lost.campLost, 'camp lost flag');
assert(crewFailed(lost), 'failed');
assert(crewPayout(lost).credits === 0, 'no pay on fail');

// Optional path
let opt = crewState(profile);
opt = { ...opt, phase: 'extract' };
opt = crewPickup(opt);
opt = crewHandoff(opt);
opt = crewOptionalPickup(opt);
assert(opt.optionalDone && opt.phase === 'return', 'optional pickup');
assert(crewPayout(opt).credits === pay.credits + 220, 'optional pays more');

assert(crewObjective({ phase: 'extract', crewOnboard: 0, capacity: 2 }).includes('Land'), 'objective');

console.log('wildfire-crew.test.mjs: ok');
