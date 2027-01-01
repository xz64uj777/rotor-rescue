// Cross-mission improvements: briefing intel, integrity copy, end-of-sortie radio.

const HAZARD = {
  mountain: 'Terrain rises fast — watch AGL on approach.',
  forest: 'Trees near the pad; keep a vertical exit path.',
  coast: 'Sea spray and low contrast to the water.',
  urban: 'Obstacles and rotor wash near structures.',
  desert: 'Dust on landing — commit or go around early.',
  industrial: 'Long-line hazards and swing near structures.',
  alpine: 'Density altitude reduces lift — light and smooth.',
  night: 'Night cues only — trust instruments and pads.',
  fire: 'Smoke column and shifting wind — stay upwind when able.',
  flood: 'Rooftops and power lines; capacity is limited.',
  offshore: 'Deck motion / crosswind — match heading into wind.'
};

const APPROACH = {
  mountain: 'Prefer a slow descending approach into wind; winch if the pad is tight.',
  forest: 'Use the marked circle; avoid the river bank shear.',
  coast: 'Search pattern first, then a stable hover for hoist.',
  urban: 'Clear the roof edges; no steep turns near the pad.',
  industrial: 'Stabilize the sling before the last 50 ft.',
  alpine: 'Conserve power; plan a one-way exit off the ridge.',
  night: 'Identify the lit pad early; no black-hole approaches.',
  fire: 'Drop or extract, then turn away from the column.',
  flood: 'Prioritize critical patients; do not overload.',
  offshore: 'Deck landings: low rate of descent, centered on the H.'
};

function regionKey(level) {
  const r = String(level?.[1] || '').toLowerCase();
  const t = String(level?.[2] || '').toLowerCase();
  const name = String(level?.[0] || '').toLowerCase();
  if (/fire|smoke|wildfire/.test(name + t)) return 'fire';
  if (/flood|water|rising/.test(name + t)) return 'flood';
  if (/offshore|north sea|platform|mayday/.test(name + t + r)) return 'offshore';
  if (/night|midnight|nightfall|dark/.test(name + t)) return 'night';
  if (/urban|rooftop|grid|cable/.test(name + t)) return 'urban';
  if (/industrial|hvac|heavy|airlift|crane/.test(name + t)) return 'industrial';
  if (/alpine|ridge|whiteout|thin air|rime/.test(name + t + r)) return 'alpine';
  if (/coast|shoal|headland/.test(r + t)) return 'coast';
  if (/forest|timber/.test(r + t)) return 'forest';
  if (/mountain|highland/.test(r + t)) return 'mountain';
  return 'mountain';
}

export function missionIntelHtml(missionId, level, opts = {}) {
  const key = regionKey(level);
  const weather = opts.weather || level?.[4] || 'Regional';
  const lz = level?.[3] || 'field';
  const hazard = HAZARD[key] || HAZARD.mountain;
  const approach = APPROACH[key] || APPROACH.mountain;
  const condition = opts.condition;
  const condLine =
    condition != null && condition < 70
      ? '<p class="copy intel-warn"><strong>Airframe:</strong> ' +
        Math.round(condition) +
        '% — expect reduced margin. Service in Hangar if possible.</p>'
      : condition != null
        ? '<p class="copy"><strong>Airframe:</strong> ' + Math.round(condition) + '% — cleared for sortie.</p>'
        : '';
  return (
    '<section class="panel intel-panel" style="padding:10px;margin:10px 0">' +
    '<div class="micro">Mission intel</div>' +
    '<p class="copy"><strong>Weather board:</strong> ' +
    weather +
    ' · LZ type: ' +
    lz +
    '</p>' +
    '<p class="copy"><strong>Hazard:</strong> ' +
    hazard +
    '</p>' +
    '<p class="copy"><strong>Approach:</strong> ' +
    approach +
    '</p>' +
    condLine +
    '</section>'
  );
}

export function missionEndLine(outcome, missionName = 'Mission') {
  if (outcome === 'success') {
    return (
      missionName +
      ' complete. Good work — return credits logged. Service the airframe if she took a beating.'
    );
  }
  if (outcome === 'emergency') {
    return 'Emergency end. Crew status unknown — recovery may be required. Report when able.';
  }
  if (outcome === 'abort') {
    return 'Sortie aborted. RTB when safe. No shame in bringing it home.';
  }
  return 'Sortie ended. Review the flight report when you are back on deck.';
}

export function integrityLabel(pct, underFire = false) {
  const n = Math.max(0, Math.min(100, Math.round(pct)));
  return 'Airframe ' + n + '%' + (underFire ? ' · UNDER FIRE' : n < 55 ? ' · LIMP HOME' : '');
}

export function integrityTone(pct, underFire = false) {
  if (underFire) return 'fire';
  if (pct < 55) return 'bad';
  if (pct < 75) return 'warn';
  return 'ok';
}
