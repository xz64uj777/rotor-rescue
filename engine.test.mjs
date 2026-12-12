import assert from 'node:assert/strict';
import test from 'node:test';
import { selectEngine } from './engine.js';

test('renderer initialization that finishes after timeout disposes once', async t => {
  t.mock.timers.enable({apis:['setTimeout']});
  let complete, disposals=0;
  class DelayedRenderer {
    init(){return new Promise(resolve=>{complete=resolve})}
    dispose(){disposals++}
  }
  const fallback={};
  const selection=selectEngine('Modern WebGL',{
    load:async()=>({WebGPURenderer:DelayedRenderer}),
    classic:()=>fallback
  });
  await Promise.resolve();
  t.mock.timers.tick(10000);
  const engine=await selection;
  assert.equal(engine.renderer,fallback);
  assert.match(engine.reason,/timed out/);
  complete();
  await Promise.resolve();
  assert.equal(disposals,1);
});

test('a rejected modern renderer falls back to classic and releases resources',async()=>{
  let disposals=0;
  class Unavailable {
    init(){throw Error('GPU unavailable')}
    dispose(){disposals++}
  }
  const engine=await selectEngine('WebGPU',{load:async()=>({WebGPURenderer:Unavailable}),classic:()=>({})});
  assert.equal(engine.modern,false);
  assert.equal(engine.reason,'GPU unavailable');
  assert.equal(disposals,1);
});
