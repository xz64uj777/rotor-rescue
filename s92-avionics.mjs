// Sikorsky S-92 Rockwell Collins-style glass cockpit for fleet index 2.
// Visual + advisory only — does not change flight physics.

const SAR_MISSIONS = new Set([2, 6, 12, 13, 14, 16, 17, 18]);
const OFFSHORE_MISSIONS = new Set([6, 10]);

export function isS92(craftId) {
  return craftId === 2;
}

function el(tag, cls, html) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (html != null) n.innerHTML = html;
  return n;
}

/** Mount S-92 panel into #flight. Hides light-helo readouts while active. */
export function mountS92Avionics(field, { missionId = 0, weather = '' } = {}) {
  if (!field || field.querySelector('.s92-glass')) return null;

  field.classList.add('s92-avionics-active');
  const root = el('div', 's92-glass');
  root.innerHTML = `
    <div class="s92-mfd-row">
      <div class="s92-mfd s92-pfd" data-mfd="pfd">
        <div class="s92-mfd-label">PFD</div>
        <div class="s92-adi"><div class="s92-horizon"></div><div class="s92-aircraft-ref"></div></div>
        <div class="s92-pfd-nums">
          <div><span>IAS</span><strong data-k="ias">0</strong></div>
          <div><span>ALT</span><strong data-k="alt">0</strong></div>
          <div><span>VS</span><strong data-k="vs">0</strong></div>
          <div><span>HDG</span><strong data-k="hdg">000</strong></div>
        </div>
      </div>
      <div class="s92-mfd s92-nav" data-mfd="nav">
        <div class="s92-mfd-label">NAV / RADAR</div>
        <canvas class="s92-radar" width="160" height="120" aria-hidden="true"></canvas>
        <div class="s92-nav-meta"><span data-k="wx">WX —</span><span data-k="navMode">MAP</span></div>
      </div>
      <div class="s92-mfd s92-eicas" data-mfd="eicas">
        <div class="s92-mfd-label">EICAS</div>
        <div class="s92-bars">
          <div class="s92-bar"><span>NR</span><div class="s92-bar-track"><i data-k="nr"></i></div><strong data-k="nrTxt">100%</strong></div>
          <div class="s92-bar"><span>TQ</span><div class="s92-bar-track"><i data-k="tq"></i></div><strong data-k="tqTxt">—</strong></div>
          <div class="s92-bar"><span>FUEL</span><div class="s92-bar-track"><i data-k="fuel"></i></div><strong data-k="fuelTxt">—</strong></div>
        </div>
        <div class="s92-caution" data-k="caution">SYSTEMS NORMAL</div>
      </div>
      <div class="s92-mfd s92-afcs" data-mfd="afcs">
        <div class="s92-mfd-label">AFCS 4-AXIS</div>
        <div class="s92-afcs-modes">
          <button type="button" data-mode="hdg" class="active">HDG</button>
          <button type="button" data-mode="alt">ALT</button>
          <button type="button" data-mode="hover">HOV</button>
          <button type="button" data-mode="nav">NAV</button>
        </div>
        <div class="s92-afcs-status" data-k="afcs">FD STBY · AP OFF</div>
        <div class="s92-sar" data-k="sar" hidden>SAR: SEARCH / HOVER ARMED</div>
      </div>
    </div>
    <div class="s92-egpws" data-k="egpws" hidden>TERRAIN</div>
    <div class="s92-callout" data-k="callout" hidden></div>
  `;
  field.appendChild(root);

  const readouts = field.querySelector('.flight-readouts');
  if (readouts) readouts.style.opacity = '0.35';

  const api = {
    root,
    mode: 'hdg',
    lastY: null,
    lastT: performance.now(),
    missionId,
    weather: String(weather || ''),
    radarAngle: 0,
    egpwsLatch: 0,
    qs: Object.fromEntries([...root.querySelectorAll('[data-k]')].map((n) => [n.getAttribute('data-k'), n])),
    canvas: root.querySelector('.s92-radar'),
    horizon: root.querySelector('.s92-horizon')
  };

  root.querySelectorAll('[data-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      root.querySelectorAll('[data-mode]').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      api.mode = btn.getAttribute('data-mode');
      updateAfcsLabel(api);
    });
  });

  const sar = SAR_MISSIONS.has(missionId) || OFFSHORE_MISSIONS.has(missionId);
  if (api.qs.sar) api.qs.sar.hidden = !sar;
  updateAfcsLabel(api);
  return api;
}

function updateAfcsLabel(api) {
  const labels = {
    hdg: 'FD HDG HOLD · AP ARMED',
    alt: 'FD ALT HOLD · AP ARMED',
    hover: 'FD CREW HOVER · AP ARMED',
    nav: 'FD NAV COUPLE · AP ARMED'
  };
  if (api.qs.afcs) api.qs.afcs.textContent = labels[api.mode] || 'FD STBY';
}

/**
 * @param {object} api mount handle
 * @param {object} d live data
 *   iasMph, altAglFt, hdgDeg, fuelFrac 0-1, fuelGal,
 *   torqueFrac 0-1 (optional), nrPct 0-100 (optional),
 *   pitchRad, bankRad, y, terrainClearFt, raining
 */
export function tickS92Avionics(api, d) {
  if (!api || !api.root) return;
  const now = performance.now();
  const dt = Math.max(0.016, Math.min(0.2, (now - api.lastT) / 1000));
  api.lastT = now;

  const ias = Math.max(0, Math.round(d.iasMph || 0));
  const alt = Math.max(0, Math.round(d.altAglFt || 0));
  const hdg = ((Math.round(d.hdgDeg || 0) % 360) + 360) % 360;
  let vs = 0;
  if (api.lastY != null && d.y != null) vs = Math.round(((d.y - api.lastY) / dt) / 0.3048 * 60);
  api.lastY = d.y;

  if (api.qs.ias) api.qs.ias.textContent = String(ias);
  if (api.qs.alt) api.qs.alt.textContent = String(alt);
  if (api.qs.vs) api.qs.vs.textContent = (vs >= 0 ? '+' : '') + vs;
  if (api.qs.hdg) api.qs.hdg.textContent = String(hdg).padStart(3, '0');

  if (api.horizon) {
    const pitch = (d.pitchRad || 0) * (180 / Math.PI);
    const bank = (d.bankRad || 0) * (180 / Math.PI);
    api.horizon.style.transform = `rotate(${-bank}deg) translateY(${Math.max(-40, Math.min(40, pitch * 1.2))}px)`;
  }

  const nr = d.nrPct != null ? d.nrPct : 100;
  const tq = d.torqueFrac != null ? d.torqueFrac : Math.min(1, ias / 140 + 0.25);
  const fuelFrac = Math.max(0, Math.min(1, d.fuelFrac != null ? d.fuelFrac : 1));
  setBar(api, 'nr', nr / 100, api.qs.nrTxt, Math.round(nr) + '%');
  setBar(api, 'tq', tq, api.qs.tqTxt, Math.round(tq * 100) + '%');
  setBar(api, 'fuel', fuelFrac, api.qs.fuelTxt, (d.fuelGal != null ? d.fuelGal.toFixed(1) : '—') + ' gal');

  const cautions = [];
  if (fuelFrac < 0.18) cautions.push('FUEL LOW');
  if (nr < 95) cautions.push('NR LOW');
  if (tq > 0.92) cautions.push('TQ HIGH');
  if (api.qs.caution) {
    api.qs.caution.textContent = cautions.length ? cautions.join(' · ') : 'SYSTEMS NORMAL';
    api.qs.caution.dataset.warn = cautions.length ? '1' : '0';
  }

  const clear = d.terrainClearFt != null ? d.terrainClearFt : alt;
  const sink = vs < -600;
  const low = clear < 80 && alt < 120;
  const egpws = low || (clear < 150 && sink);
  if (api.qs.egpws) {
    api.qs.egpws.hidden = !egpws;
    if (egpws) {
      api.qs.egpws.textContent = sink && clear < 100 ? 'TERRAIN PULL UP' : 'TERRAIN';
      api.qs.egpws.dataset.level = sink && clear < 100 ? 'warn' : 'caution';
      if (now - api.egpwsLatch > 2500) {
        api.egpwsLatch = now;
        flashCallout(api, api.qs.egpws.textContent);
      }
    }
  }

  const raining = !!(d.raining || /rain|storm|fog/i.test(api.weather));
  if (api.qs.wx) api.qs.wx.textContent = raining ? 'WX RADAR ON' : 'WX STANDBY';
  drawRadar(api, raining, hdg);

  if (api.qs.sar && !api.qs.sar.hidden) {
    const modeNote =
      api.mode === 'hover'
        ? 'SAR: CREW HOVER ACTIVE'
        : api.mode === 'nav'
          ? OFFSHORE_MISSIONS.has(api.missionId)
            ? 'SAR: RIG APPROACH ARMED'
            : 'SAR: NAV SEARCH PATTERN'
          : 'SAR: SEARCH / HOVER ARMED';
    api.qs.sar.textContent = modeNote;
  }
}

function setBar(api, key, frac, labelEl, text) {
  const bar = api.qs[key];
  if (bar) bar.style.width = Math.round(Math.max(0, Math.min(1, frac)) * 100) + '%';
  if (labelEl) labelEl.textContent = text;
}

function flashCallout(api, msg) {
  if (!api.qs.callout) return;
  api.qs.callout.hidden = false;
  api.qs.callout.textContent = msg;
  clearTimeout(api._calloutT);
  api._calloutT = setTimeout(() => {
    api.qs.callout.hidden = true;
  }, 1800);
}

function drawRadar(api, raining, hdg) {
  const c = api.canvas;
  if (!c) return;
  const ctx = c.getContext('2d');
  const w = c.width,
    h = c.height;
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#0a1218';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#1e4a3a';
  ctx.lineWidth = 1;
  for (const r of [20, 40, 55]) {
    ctx.beginPath();
    ctx.arc(w / 2, h * 0.85, r, Math.PI, 0);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(w / 2, h * 0.85);
  ctx.lineTo(w / 2, 8);
  ctx.stroke();

  api.radarAngle = (api.radarAngle + 2) % 360;
  if (raining) {
    for (let i = 0; i < 12; i++) {
      const a = ((api.radarAngle + i * 28 + hdg) * Math.PI) / 180;
      const dist = 25 + (i * 17 + (api.radarAngle * 3 + i * 11) % 40) % 50;
      const x = w / 2 + Math.sin(a) * dist * 0.7;
      const y = h * 0.85 - Math.cos(a) * dist * 0.55;
      const g = ctx.createRadialGradient(x, y, 0, x, y, 10);
      g.addColorStop(0, 'rgba(40,200,90,0.55)');
      g.addColorStop(1, 'rgba(40,200,90,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, 10, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Own-ship
  ctx.fillStyle = '#9fffd0';
  ctx.beginPath();
  ctx.moveTo(w / 2, h * 0.85 - 6);
  ctx.lineTo(w / 2 - 4, h * 0.85 + 4);
  ctx.lineTo(w / 2 + 4, h * 0.85 + 4);
  ctx.fill();
}

export function unmountS92Avionics(field, api) {
  if (api?.root) api.root.remove();
  if (field) {
    field.classList.remove('s92-avionics-active');
    const readouts = field.querySelector('.flight-readouts');
    if (readouts) readouts.style.opacity = '';
  }
}
