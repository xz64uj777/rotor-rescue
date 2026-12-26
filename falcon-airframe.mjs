// Bell 206 JetRanger-inspired visual airframe (fleet index 0).
// Flight origin, skid clearance, rotor radius (~4.35), cockpit camera and
// centreline geometry stay on the existing datum used by flight.js.

export const falconSections = [
  // Nose bubble -> cabin -> aft taper (z, half-width, half-height, center-y)
  [-2.15, 0.02, 0.04, -0.12],
  [-1.95, 0.38, 0.42, -0.08],
  [-1.65, 0.72, 0.68, 0.02],
  [-1.25, 0.88, 0.82, 0.06],
  [-0.75, 0.94, 0.88, 0.05],
  [-0.15, 0.96, 0.90, 0.04],
  [0.45, 0.94, 0.88, 0.04],
  [1.00, 0.82, 0.78, 0.06],
  [1.45, 0.55, 0.55, 0.12],
  [1.75, 0.28, 0.32, 0.18],
  [1.95, 0.10, 0.12, 0.22]
];

const tau = Math.PI * 2;
const lerp = (a, b, t) => a + (b - a) * t;

export function falconPoint(sections, z, theta, offset = 0) {
  const first = sections[0],
    last = sections[sections.length - 1];
  z = Math.max(first[0], Math.min(last[0], z));
  let i = 1;
  while (i < sections.length - 1 && sections[i][0] < z) i++;
  const a = sections[i - 1],
    b = sections[i],
    t = (z - a[0]) / (b[0] - a[0]);
  // Bubble-like cabin: rounder greenhouse (JetRanger).
  const c = Math.cos(theta),
    q = Math.sin(theta),
    p = 0.72;
  const roof = 1 - 0.08 * Math.max(0, q);
  return [
    (lerp(a[1], b[1], t) + offset) * Math.sign(c) * Math.pow(Math.abs(c), p) * roof,
    lerp(a[3], b[3], t) +
      (lerp(a[2], b[2], t) + offset) * Math.sign(q) * Math.pow(Math.abs(q), p),
    z
  ];
}

export function falconSurface(sections, z0, z1, a0, a1, offset = 0, closed = false) {
  const zs = [z0, ...sections.map((s) => s[0]).filter((z) => z > z0 && z < z1), z1];
  const n = Math.max(2, Math.ceil((a1 - a0) / (tau / 48))),
    positions = [],
    indices = [];
  for (const z of zs)
    for (let j = 0; j <= n; j++) positions.push(...falconPoint(sections, z, lerp(a0, a1, j / n), offset));
  for (let k = 0; k < zs.length - 1; k++)
    for (let j = 0; j < n; j++) {
      const a = k * (n + 1) + j,
        b = a + 1,
        d = a + n + 1,
        e = d + 1;
      indices.push(a, b, d, b, e, d);
    }
  if (closed) {
    for (const end of [0, zs.length - 1]) {
      const center = positions.length / 3,
        z = zs[end];
      positions.push(0, falconPoint(sections, z, 0)[1], z);
      for (let j = 0; j < n; j++) {
        const a = end * (n + 1) + j,
          b = a + 1;
        indices.push(...(end ? [center, a, b] : [center, b, a]));
      }
    }
  }
  return { positions, indices };
}

/**
 * Bell 206 JetRanger visual build.
 * White/blue civil scheme, single roof turbine, 2-blade teetering rotor,
 * classic skid gear (skids from fleet-models falconSkids).
 */
export function buildFalcon(T, craft, details, { box, ell, tube, mesh, rotor }) {
  const paint = 0xf4f1ea;
  const accent = 0x1e4f8c;
  const metal = 0x8a9294;
  const dark = 0x2a3338;
  const glass = 0x2a4554;
  const material = (color, roughness = 0.42, metalness = 0.1) =>
    new T.MeshStandardMaterial({ color, roughness, metalness, side: T.DoubleSide });
  const skin = material(paint);
  const stripe = material(accent, 0.4, 0.08);
  const window = material(glass, 0.14, 0.42);
  const seal = material(dark, 0.7, 0.04);
  const S = falconSections;

  function surface(sections, z0, z1, a0, a1, offset, mat, closed = false, parent = craft) {
    const { positions, indices } = falconSurface(sections, z0, z1, a0, a1, offset, closed);
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    const m = new T.Mesh(geo, mat);
    parent.add(m);
    return m;
  }

  surface(S, -2.15, 1.95, 0, tau, 0, skin, true);

  for (const sign of [-1, 1]) {
    const a0 = sign > 0 ? -0.22 : Math.PI - 0.05,
      a1 = sign > 0 ? 0.05 : Math.PI + 0.22;
    surface(S, -1.4, 1.35, Math.min(a0, a1), Math.max(a0, a1), 0.018, stripe);
  }

  for (const sign of [-1, 1]) {
    const angle = (a, b) => (sign > 0 ? [a, b] : [Math.PI - b, Math.PI - a]);
    {
      const [a, b] = angle(0.05, 0.95);
      surface(S, -2.05, -1.15, a, b, 0.02, seal);
      const [c, d] = angle(0.1, 0.9);
      surface(S, -2.0, -1.2, c, d, 0.034, window);
    }
    for (const [z0, z1, low, high] of [
      [-1.05, -0.25, 0.08, 0.72],
      [-0.1, 0.75, 0.08, 0.68]
    ]) {
      const [a, b] = angle(low, high);
      surface(S, z0, z1, a, b, 0.02, seal);
      const [c, d] = angle(low + 0.04, high - 0.04);
      surface(S, z0 + 0.04, z1 - 0.04, c, d, 0.034, window);
    }
    for (const [z0, z1] of [
      [-1.1, -0.2],
      [-0.15, 0.8]
    ]) {
      const [a, b] = angle(-0.72, -0.68);
      surface(S, z0, z1, a, b, 0.022, seal);
    }
    const nav = ell(
      sign < 0 ? 0xff3435 : 0x33ff83,
      sign * 0.88,
      -0.22,
      0.55,
      0.06,
      0.06,
      0.08,
      craft
    );
    nav.material = new T.MeshBasicMaterial({ color: sign < 0 ? 0xff3435 : 0x33ff83 });
  }

  surface(S, -1.95, -1.35, -0.55, 0.55, 0.028, seal);
  surface(S, -1.9, -1.4, -0.48, 0.48, 0.04, window);

  const cowling = [
    [-0.35, 0.1, 0.06, 0.92],
    [-0.1, 0.28, 0.18, 1.0],
    [0.35, 0.36, 0.22, 1.02],
    [0.85, 0.34, 0.2, 1.0],
    [1.2, 0.24, 0.15, 0.96],
    [1.4, 0.12, 0.08, 0.9]
  ];
  surface(cowling, -0.35, 1.4, 0, tau, 0, material(0xd8d6d0, 0.35, 0.2), true);
  for (const sign of [-1, 1]) {
    ell(dark, sign * 0.22, 0.98, -0.15, 0.12, 0.08, 0.06, details);
  }
  const exhaust = mesh(new T.CylinderGeometry(0.14, 0.17, 0.28, 14), metal, 0, 0.98, 1.42, details);
  exhaust.rotation.x = Math.PI / 2;
  ell(dark, 0, 0.98, 1.58, 0.13, 0.13, 0.025, details);

  const boom = [
    [1.5, 0.22, 0.2, 0.28],
    [2.2, 0.16, 0.15, 0.34],
    [3.0, 0.13, 0.12, 0.4],
    [3.8, 0.11, 0.1, 0.46],
    [4.5, 0.09, 0.09, 0.52],
    [5.0, 0.07, 0.08, 0.58]
  ];
  surface(boom, 1.5, 5.0, 0, tau, 0, skin, true);
  surface(boom, 1.7, 4.7, -0.12, 0.12, 0.015, stripe);

  const fin = [
    [4.15, 0.03, 0.1, 0.62],
    [4.45, 0.06, 0.42, 0.88],
    [4.8, 0.07, 0.62, 0.98],
    [5.05, 0.05, 0.55, 0.95],
    [5.18, 0.02, 0.2, 0.72]
  ];
  surface(fin, 4.15, 5.18, 0, tau, 0, stripe, true);
  for (const sign of [-1, 1]) {
    const stab = box(paint, sign * 0.42, 0.55, 3.85, 0.82, 0.06, 0.36, craft);
    stab.rotation.y = sign * 0.1;
    box(accent, sign * 0.72, 0.55, 3.88, 0.16, 0.065, 0.32, craft);
  }

  const mount = new T.Group();
  mount.position.set(0.12, 0.95, 4.92);
  mount.rotation.z = -Math.PI / 2;
  craft.add(mount);
  const fan = new T.Group();
  mount.add(fan);
  mesh(new T.CylinderGeometry(0.08, 0.08, 0.14, 10), metal, 0, 0, 0, fan);
  for (let j = 0; j < 2; j++) {
    const b = box(dark, 0, 0, 0, 1.35, 0.04, 0.1, fan);
    b.rotation.y = (j * Math.PI) / 2;
  }

  tube(craft, [0, 0.95, 0], [0, 1.48, 0], 0.09, metal);
  box(metal, 0, 1.5, 0, 0.35, 0.08, 0.12, details);
  rotor(0, 1.52, 0, 4.35);

  tube(details, [0, 0.75, 1.25], [0, 1.05, 1.35], 0.018, dark);
  tube(details, [0, -0.55, -1.55], [0, -0.75, -1.75], 0.02, dark);

  return fan;
}
