// Keep the patient-aboard cue inside the HUD instrument bar so it never covers
// the flight directions. flight.js appends the cue to #flight; this module moves
// it into #instruments as soon as it appears, for every flight.
const cueSelector = '.patient-aboard';

function move(cue) {
  const flight = cue.parentElement?.closest('#flight');
  const bar = flight?.querySelector('#instruments');
  if (!bar || cue.parentElement === bar) return false;
  bar.append(cue);
  return true;
}

function scan(node) {
  if (node.nodeType !== 1) return false;
  if (node.classList?.contains(cueSelector.slice(1))) return move(node);
  const cue = node.querySelector?.(cueSelector);
  return cue ? move(cue) : false;
}

if (typeof document !== 'undefined' && typeof MutationObserver !== 'undefined') {
  new MutationObserver(records => {
    let moved = false;
    for (const record of records) {
      for (const node of record.addedNodes) if (scan(node)) moved = true;
    }
    // Covers a cue appended before #instruments exists.
    if (!moved) {
      const stray = document.querySelector('#flight > ' + cueSelector);
      if (stray) move(stray);
    }
  }).observe(document.documentElement, {childList: true, subtree: true});
  const existing = document.querySelector(cueSelector);
  if (existing) move(existing);
}
