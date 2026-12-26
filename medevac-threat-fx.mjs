// Fold-light threat feedback for Night Medevac. No targeting, weapons, or map rings.
// Ground silhouettes always present near route exposure; tracers + hit ticks only while under fire.

const clamp = (n, a, b) => Math.max(a, Math.min(b, n));

function person(box, group, x, y, z) {
  box(0x2a2e2c, x, y + 0.95, z, 0.42, 1.1, 0.32, group);
  box(0x3a322c, x, y + 1.72, z, 0.28, 0.28, 0.28, group);
  box(0x1c201e, x, y + 0.28, z, 0.36, 0.55, 0.36, group);
}

function vehicle(box, group, x, y, z) {
  box(0x2c3330, x, y + 0.55, z, 3.4, 0.85, 1.55, group);
  box(0x3a4340, x - 0.55, y + 1.15, z, 1.4, 0.7, 1.45, group);
  box(0x1a1e1c, x + 1.1, y + 0.28, z + 0.7, 0.55, 0.55, 0.22, group);
  box(0x1a1e1c, x + 1.1, y + 0.28, z - 0.7, 0.55, 0.55, 0.22, group);
  box(0x1a1e1c, x - 1.1, y + 0.28, z + 0.7, 0.55, 0.55, 0.22, group);
  box(0x1a1e1c, x - 1.1, y + 0.28, z - 0.7, 0.55, 0.55, 0.22, group);
}

/** Static hostile-looking presence around each exposure zone. Non-colliding props. */
export function buildMedevacThreatPresence(T, { scene, box, height }, zones) {
  const root = new T.Group();
  root.name = 'Medevac threat presence';
  scene.add(root);
  for (const zone of zones) {
    const cell = new T.Group();
    cell.position.set(zone.x, 0, zone.z);
    root.add(cell);
    // Offset to the side of the pad/route so the LZ stays clear.
    const side = zone.id === 'ridge-lz' ? 1 : -1;
    vehicle(box, cell, side * 14, height(zone.x + side * 14, zone.z + 8), 8);
    vehicle(box, cell, side * 18, height(zone.x + side * 18, zone.z + -6), -6);
    person(box, cell, side * 11, height(zone.x + side * 11, zone.z + 5), 5);
    person(box, cell, side * 12.5, height(zone.x + side * 12.5, zone.z + 3.2), 3.2);
    person(box, cell, side * 16, height(zone.x + side * 16, zone.z + -3.5), -3.5);
    // Low posts (no rings) so tracers have a readable origin at night.
    for (const [px, pz] of [
      [side * 12, 4],
      [side * 15, -2],
      [side * 9, -5]
    ]) {
      const gy = height(zone.x + px, zone.z + pz);
      box(0x1b1f1d, px, gy + 0.55, pz, 0.18, 1.1, 0.18, cell);
    }
  }
  return root;
}

function makeTracer(T, scene) {
  const geo = new T.BufferGeometry();
  const positions = new Float32Array(6);
  geo.setAttribute('position', new T.BufferAttribute(positions, 3));
  const mat = new T.LineBasicMaterial({
    color: 0xffc56a,
    transparent: true,
    opacity: 0.85,
    depthWrite: false
  });
  const line = new T.Line(geo, mat);
  line.visible = false;
  line.frustumCulled = false;
  scene.add(line);
  return { line, positions, geo, mat, life: 0 };
}

function playHitTick(ctx) {
  if (!ctx) return;
  try {
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    const t0 = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    osc.type = 'square';
    osc.frequency.value = 180 + Math.random() * 90;
    filter.type = 'bandpass';
    filter.frequency.value = 420;
    filter.Q.value = 0.8;
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(0.045, t0 + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.07);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + 0.08);
  } catch (_) {
    /* ignore autoplay / audio failures on mobile */
  }
}

/**
 * Runtime FX: sparse tracers toward the aircraft while exposed, hit ticks on damage.
 * Call update every flight frame; dispose on mission end.
 */
export function createMedevacThreatFx(T, { scene, height = () => 0, env = globalThis }) {
  const pool = Array.from({ length: 6 }, () => makeTracer(T, scene));
  let cooldown = 0;
  let hitCooldown = 0, pendingDamage = 0, audioContext = null, muted = false, disposed = false;

  function spawnTracer(from, to) {
    const slot = pool.find((p) => p.life <= 0) || pool[0];
    const miss = 2.5;
    const tx = to.x + (Math.random() - 0.5) * miss;
    const ty = to.y + (Math.random() - 0.5) * miss * 0.6;
    const tz = to.z + (Math.random() - 0.5) * miss;
    const p = slot.positions;
    p[0] = from.x;
    p[1] = from.y;
    p[2] = from.z;
    p[3] = tx;
    p[4] = ty;
    p[5] = tz;
    slot.geo.attributes.position.needsUpdate = true;
    slot.life = 0.08 + Math.random() * 0.06;
    slot.line.visible = true;
    slot.mat.opacity = 0.9;
  }

  return {
    update({ zone, intensity = 0, aircraft, dt = 0, damageDelta = 0, audioEnabled = true }) {
      if (disposed) return;
      const step = Math.max(0, dt);
      if (!audioEnabled) {
        pendingDamage = 0;
        if (!muted && audioContext) { try { audioContext.suspend().catch(() => {}); } catch (_) {} }
      }
      muted = !audioEnabled;
      cooldown = Math.max(0, cooldown - step);
      hitCooldown = Math.max(0, hitCooldown - step);

      for (const slot of pool) {
        if (slot.life <= 0) continue;
        slot.life -= step;
        slot.mat.opacity = clamp(slot.life * 10, 0, 0.9);
        if (slot.life <= 0) slot.line.visible = false;
      }

      if (zone && aircraft && intensity > 0.15) {
        const rate = 0.35 + intensity * 1.1;
        if (cooldown <= 0) {
          cooldown = 1 / rate;
          const side = zone.id === 'ridge-lz' ? 1 : -1;
          const [px, pz] = [[12, 4], [15, -2], [9, -5]][Math.floor(Math.random() * 3)];
          const fx = zone.x + side * px, fz = zone.z + pz;
          spawnTracer(
            { x: fx, y: height(fx, fz) + 1.1, z: fz },
            { x: aircraft.x, y: aircraft.y, z: aircraft.z }
          );
        }
      }

      // Damage is tiny per frame at 60+ fps; accumulate instead of dropping it.
      pendingDamage = zone && audioEnabled ? pendingDamage + Math.max(0, damageDelta) : 0;
      if (pendingDamage >= 0.02 && hitCooldown <= 0) {
        pendingDamage = 0;
        hitCooldown = 0.16;
        try {
          const AC = env.AudioContext || env.webkitAudioContext;
          if (AC && (!audioContext || audioContext.state === 'closed')) audioContext = new AC();
          playHitTick(audioContext);
        } catch (_) { /* audio unavailable */ }
      }
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      for (const slot of pool) {
        scene.remove(slot.line);
        slot.geo.dispose();
        slot.mat.dispose();
      }
      if (audioContext) {
        try { audioContext.close().catch(() => {}); } catch (_) {}
        audioContext = null;
      }
    }
  };
}
