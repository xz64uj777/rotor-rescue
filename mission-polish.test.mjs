import test from 'node:test';
import assert from 'node:assert/strict';
import {readdirSync,readFileSync} from 'node:fs';
import {isPatientMission,patientAboardText} from './mission-polish.mjs';

const read = name => readFileSync(new URL('./' + name,import.meta.url),'utf8');

test('patient-aboard cue is limited to missions that carry a patient', () => {
  assert.equal(isPatientMission(16),true,'Night Medevac Chain carries patients');
  assert.equal(isPatientMission(18),true,'Golden Hour carries a patient');
  assert.equal(isPatientMission(19),false,'Shoal Light carries a crate and a keeper');
  assert.equal(isPatientMission(20),false,'Avalanche control carries no patient');
});

test('patient-aboard text stays short and marks critical transfers', () => {
  assert.equal(patientAboardText(),'Patient aboard');
  assert.equal(patientAboardText({critical:true}),'Patient aboard · TIME CRITICAL');
});

test('patient-aboard cue sits in the HUD instrument bar, not over the flight directions', () => {
  const css=read('mission-polish.css');
  const cue=read('patient-cue.mjs');
  const html=read('index.html');
  const chip=css.match(/#instruments \.patient-aboard\{[^}]*\}/)?.[0]||'';
  assert.match(chip,/display:inline-block/);
  assert.doesNotMatch(css,/\.patient-aboard\{[^}]*position:absolute/);
  assert.doesNotMatch(css,/top:max\(72px/);
  assert.match(cue,/#instruments/);
  assert.match(cue,/\.patient-aboard/);
  assert.ok(html.includes('patient-cue.mjs?v=polish2'),'index.html loads the cue placement module');
  assert.ok(html.includes('mission-polish.css?v=polish2'),'index.html loads the cue styles');
});

test('every module uses one version tag across HTML and JS files', () => {
  const files=readdirSync(new URL('./',import.meta.url))
    .filter(f=>/\.(mjs|js|html)$/.test(f)&&!f.endsWith('.test.mjs'));
  const seen=new Map();
  for(const file of files){
    for(const m of read(file).matchAll(/([A-Za-z0-9_./-]+\.(?:mjs|js|css))\?v=([A-Za-z0-9_.-]+)/g)){
      const mod=m[1].replace(/^\.\//,'');
      if(!seen.has(mod)) seen.set(mod,new Map());
      const tags=seen.get(mod);
      if(!tags.has(m[2])) tags.set(m[2],new Set());
      tags.get(m[2]).add(file);
    }
  }
  const conflicts=[];
  for(const [mod,tags] of seen){
    if(tags.size>1)
      conflicts.push(mod+': '+[...tags].map(([tag,where])=>tag+' in '+[...where].join(', ')).join(' vs '));
  }
  assert.deepEqual(conflicts,[],'module version tags must agree; mismatches: '+conflicts.join('; '));
});
