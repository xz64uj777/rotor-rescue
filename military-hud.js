// Military HUD overlay for test/military-marina-hud branch.
// Injects classic green vector HUD and drives it from existing DOM readouts.
(function () {
  const STYLE_ID = 'military-hud-style';
  const ROOT_ID = 'mil-hud';

  function ensureStyle() {
    if (document.getElementById(STYLE_ID)) return;
    const link = document.createElement('link');
    link.id = STYLE_ID;
    link.rel = 'stylesheet';
    link.href = 'military-hud.css?v=mil1';
    document.head.appendChild(link);
  }

  function buildHud(field) {
    if (field.querySelector('#' + ROOT_ID)) return field.querySelector('#' + ROOT_ID);
    field.classList.add('military-hud');
    const root = document.createElement('div');
    root.id = ROOT_ID;
    root.innerHTML =
      '<div id="mil-compass">' +
        '<div id="mil-compass-rose"><span class="n">N</span><span class="e">E</span><span class="s">S</span><span class="w">W</span></div>' +
        '<div id="mil-compass-needle"></div>' +
        '<div id="mil-hdg">000</div>' +
      '</div>' +
      '<div id="mil-top">' +
        '<span>CAR <b id="mil-car">0.0</b></span>' +
        '<span>ENEMY RADAR <span class="bar"><i id="mil-radar" style="width:12%"></i></span></span>' +
        '<span>FUEL <span class="bar"><i id="mil-fuelbar" style="width:70%"></i></span></span>' +
        '<span id="mil-clock">00:00</span>' +
      '</div>' +
      '<div id="mil-alt-tape"><div id="mil-alt-scale"></div><div id="mil-alt-bug">0</div></div>' +
      '<div id="mil-left">' +
        '<div><span>KTS</span><strong id="mil-kts">0</strong></div>' +
        '<div><span>FT</span><strong id="mil-ft">0</strong></div>' +
      '</div>' +
      '<div id="mil-reticle"><i></i></div>';
    field.appendChild(root);

    // Build altitude scale ticks once
    const scale = root.querySelector('#mil-alt-scale');
    let html = '';
    for (let a = 8000; a >= 0; a -= 200) {
      html += '<div>' + (a >= 1000 ? (a / 1000) + 'k' : a) + '</div>';
    }
    scale.innerHTML = html;
    return root;
  }

  function parseNum(text) {
    if (!text) return 0;
    const m = String(text).replace(/,/g, '').match(/-?\d+(\.\d+)?/);
    return m ? parseFloat(m[0]) : 0;
  }

  function tick() {
    const field = document.getElementById('flight');
    if (!field || field.hidden) {
      requestAnimationFrame(tick);
      return;
    }
    ensureStyle();
    const root = buildHud(field);

    const hdgEl = document.getElementById('flightHeading');
    const spdEl = document.getElementById('flightGroundSpeed');
    const altEl = document.getElementById('flightAltitude');
    const fuelEl = document.getElementById('flightFuel');

    const hdg = parseNum(hdgEl && hdgEl.textContent);
    const mph = parseNum(spdEl && spdEl.textContent);
    const kts = Math.round(mph * 0.868976);
    const altFt = Math.round(parseNum(altEl && altEl.textContent));
    const fuelGal = parseNum(fuelEl && fuelEl.textContent);

    const rose = root.querySelector('#mil-compass-rose');
    const needle = root.querySelector('#mil-compass-needle');
    const hdgLabel = root.querySelector('#mil-hdg');
    if (rose) rose.style.transform = 'rotate(' + (-hdg) + 'deg)';
    if (needle) needle.style.transform = 'rotate(0deg)';
    if (hdgLabel) hdgLabel.textContent = String(Math.round(hdg) % 360).padStart(3, '0');

    const ktsEl = root.querySelector('#mil-kts');
    const ftEl = root.querySelector('#mil-ft');
    const carEl = root.querySelector('#mil-car');
    if (ktsEl) ktsEl.textContent = kts;
    if (ftEl) ftEl.textContent = altFt;
    if (carEl) carEl.textContent = (mph / 10).toFixed(1);

    const fuelBar = root.querySelector('#mil-fuelbar');
    if (fuelBar) {
      const pct = Math.max(0, Math.min(100, fuelGal * 4));
      fuelBar.style.width = pct + '%';
    }

    const bug = root.querySelector('#mil-alt-bug');
    const scale = root.querySelector('#mil-alt-scale');
    if (bug) bug.textContent = altFt;
    if (scale) {
      // 28px per 200 ft → center the current altitude
      const offset = ((8000 - altFt) / 200) * 28 - (scale.parentElement.clientHeight / 2 - 14);
      scale.style.transform = 'translateY(' + (-offset) + 'px)';
    }

    const clock = root.querySelector('#mil-clock');
    if (clock) {
      const t = Math.floor(performance.now() / 1000) % 3600;
      const m = String(Math.floor(t / 60)).padStart(2, '0');
      const s = String(t % 60).padStart(2, '0');
      clock.textContent = m + ':' + s;
    }

    requestAnimationFrame(tick);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => requestAnimationFrame(tick));
  } else {
    requestAnimationFrame(tick);
  }
})();
