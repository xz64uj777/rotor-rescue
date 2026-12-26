// Run in repo root on branch mission/wildfire-crew-extract:
//   node apply-mission17-app.mjs
import fs from 'fs';
let t = fs.readFileSync('app.js', 'utf8');
if (t.includes('Wildfire Crew Extract')) {
  console.log('app.js already has mission 17');
  process.exit(0);
}
const oldEnd =
  "Low, slow flight over those areas costs airframe integrity and fuel — there are no marked rings on the map.']];";
const newEnd =
  "Low, slow flight over those areas costs airframe integrity and fuel — there are no marked rings on the map.'],\n['Wildfire Crew Extract','Pine Lake','Crew extraction','forest','Smoke',1600,'The ground crew camp is on the wrong side of a moving fire line. Get in, load the crew, and hand them off at the ranger station before the camp is overrun. Optional stranded lookout on the way home. This is extraction — not a water-drop attack.']];";
if (!t.includes(oldEnd)) throw new Error('level end not found');
t = t.replace(oldEnd, newEnd);
t = t.replace(
  'i===12||i===13||i===14||i===15||i===16||state.done.includes(i-1)',
  'i===12||i===13||i===14||i===15||i===16||i===17||state.done.includes(i-1)'
);
t = t.replace(
  'function brief(i){if(i===16){',
  `function brief(i){if(i===17){const l=levels[i];modal(l[0],'<div class="art" style="'+img(i)+'"></div><p class="copy">'+l[6]+'</p><p class="copy"><strong>Crew extract:</strong> The fire line is closing on the ground crew camp. Land or winch near the camp, load up to your cabin capacity, and deliver them to the ranger station. Do not linger after the crew is aboard. Optional stranded lookout after handoff — skip and return to base if fuel is tight. No water drops on this contract.</p>'+briefingAircraft(i)+floodAircraftChoices(i)+(fleet[state.craft][2]>=requiredLift(i)?btn(I('play')+' Begin crew extract','fly17'):btn('Open hangar','hangar')));return;}if(i===16){`
);
const loadsMatch = t.match(/const loads=\[([^\]]+)\]/);
if (loadsMatch && loadsMatch[1].split(',').length === 17) {
  t = t.replace(/const loads=\[([^\]]+)\]/, 'const loads=[$1,110]');
}
if (!t.includes('full camp crew')) {
  t = t.replace(
    "[7,'Lifeline ME-9: dedicated medical crew, two stretchers, responsive handling. Any suitable owned aircraft may fly.']\n];",
    "[7,'Lifeline ME-9: dedicated medical crew, two stretchers, responsive handling. Any suitable owned aircraft may fly.'],\n [2,'Fast response and enough cabin for a full camp crew. Any suitable owned aircraft may fly.']\n];"
  );
}
fs.writeFileSync('app.js', t);
console.log('app.js updated for mission 17');
