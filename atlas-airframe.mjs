// Sikorsky S-92 visual airframe (fleet index 2).
// High cabin, twin roof turbines, sponson main gear, 4-blade main rotor.
// Flight origin, rotor radius (~4.9) and ground datum stay on the existing Atlas physics.
import {falconSurface,falconPoint} from './falcon-airframe.mjs?v=rescue-livery1';

export const atlasSections = Object.assign(
  [
    [-2.90, 0.10, 0.10, -0.38],
    [-2.70, 0.58, 0.28, -0.32],
    [-2.40, 1.05, 0.55, -0.12],
    [-2.00, 1.22, 0.85, 0.02],
    [-1.50, 1.32, 1.05, 0.06],
    [-0.80, 1.38, 1.12, 0.04],
    [0.20, 1.38, 1.12, 0.04],
    [0.90, 1.34, 1.08, 0.05],
    [1.50, 1.22, 0.95, 0.08],
    [2.05, 0.95, 0.72, 0.16],
    [2.45, 0.58, 0.48, 0.22],
    [2.75, 0.22, 0.24, 0.26]
  ],
  { profile: 0.58, roofTaper: 0.10 }
);

export const atlasRotor = [0, 1.62, 0, 4.9];

export function buildAtlas(T, craft, details, { mesh, box, ell, tube, rotor }) {
  // Offshore / SAR S-92: white + deep rescue red (distinct from Bell 206 orange EMS)
  const white = 0xf2f4f6;
  const blue = 0xb71c1c;  // SAR red (var name kept for minimal diff)
  const metal = 0x8a9498;
  const dark = 0x1e282c;
  const glass = 0x1a3a4a;
  const tau = 2 * Math.PI;
  const S = atlasSections;
  const mat = (color, roughness = 0.4, metalness = 0.12) =>
    new T.MeshStandardMaterial({ color, roughness, metalness, side: T.DoubleSide });
  const paint = mat(white);
  const stripe = mat(blue, 0.35, 0.08);
  const seal = mat(dark, 0.7);
  const window = mat(glass, 0.14, 0.45);

  function skin(sections, z0, z1, a0, a1, offset, material, closed = false) {
    const data = falconSurface(sections, z0, z1, a0, a1, offset, closed);
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(data.positions, 3));
    g.setIndex(data.indices);
    g.computeVertexNormals();
    const m = new T.Mesh(g, material);
    craft.add(m);
    return m;
  }

  // Main fuselage — taller greenhouse profile
  skin(S, -2.9, 2.75, 0, tau, 0, paint, true);

  // Wide SAR-red cheat line mid-cabin
  skin(S, -2.55, 2.35, Math.PI + 0.15, tau - 0.15, 0.03, stripe);

  // Cockpit windscreen + side glass
  for (const [a, b] of [
    [0.4, 1.55],
    [1.6, 2.75]
  ]) {
    skin(S, -2.55, -1.35, a, b, 0.032, seal);
    skin(S, -2.5, -1.4, a + 0.04, b - 0.04, 0.05, window);
  }

  for (const sign of [-1, 1]) {
    const angle = (a, b) => (sign > 0 ? [a, b] : [Math.PI - b, Math.PI - a]);

    // Cabin windows (rectangular S-92 row)
    for (const [z0, z1] of [
      [-1.35, -0.7],
      [-0.55, 0.05],
      [0.15, 0.75],
      [0.9, 1.5]
    ]) {
      const [a, b] = angle(0.08, 0.55);
      skin(S, z0, z1, a, b, 0.03, seal);
      const [c, d] = angle(0.12, 0.5);
      skin(S, z0 + 0.04, z1 - 0.04, c, d, 0.048, window);
    }

    // Door outlines
    for (const z of [-1.15, -0.2, 0.85]) {
      const [a, b] = angle(-0.5, 0.6);
      skin(S, z, z + 0.025, a, b, 0.034, seal);
    }
    const [a, b] = angle(-0.5, -0.46);
    skin(S, -1.2, 1.55, a, b, 0.034, seal);

    // Nav lights
    const nav = ell(
      sign < 0 ? 0xff2222 : 0x22ff66,
      sign * 1.35,
      -0.35,
      0.85,
      0.1,
      0.08,
      0.12,
      details
    );
    nav.material = new T.MeshBasicMaterial({ color: sign < 0 ? 0xff2222 : 0x22ff66 });

    // Twin engine packages on the roof (S-92 signature)
    ell(white, sign * 0.58, 1.18, 0.35, 0.52, 0.34, 1.35, craft);
    ell(dark, sign * 0.58, 1.2, -0.75, 0.38, 0.2, 0.2, craft);
    const exhaust = mesh(
      new T.CylinderGeometry(0.16, 0.2, 0.42, 16),
      metal,
      sign * 0.58,
      1.18,
      1.55,
      details
    );
    exhaust.rotation.x = Math.PI / 2;
    ell(dark, sign * 0.58, 1.18, 1.78, 0.14, 0.14, 0.035, details);
    for (let j = 0; j < 5; j++) {
      box(dark, sign * 0.95, 1.15, -0.15 + j * 0.12, 0.035, 0.1, 0.055, details);
    }

    // Sponsons + main gear (visual; ground datum unchanged)
    ell(blue, sign * 1.12, -0.52, 1.1, 0.48, 0.28, 1.15, craft);
    tube(craft, [sign * 0.95, -0.45, 1.25], [sign * 1.28, -1.05, 1.25], 0.11, metal);
    tube(craft, [sign * 0.88, -0.38, 1.45], [sign * 1.28, -0.9, 1.25], 0.06, dark);
    const tyre = mesh(
      new T.CylinderGeometry(0.36, 0.36, 0.26, 18),
      dark,
      sign * 1.28,
      -1.05,
      1.25,
      craft
    );
    tyre.rotation.z = Math.PI / 2;
    const hub = mesh(
      new T.CylinderGeometry(0.16, 0.16, 0.28, 16),
      metal,
      sign * 1.28,
      -1.05,
      1.25,
      details
    );
    hub.rotation.z = Math.PI / 2;
  }

  // Twin nose wheels
  tube(craft, [0, -0.5, -2.0], [0, -1.05, -2.0], 0.09, metal);
  tube(craft, [-0.28, -1.05, -2.0], [0.28, -1.05, -2.0], 0.07, metal);
  for (const x of [-0.18, 0.18]) {
    const w = mesh(new T.CylinderGeometry(0.34, 0.34, 0.18, 18), dark, x, -1.05, -2.0, craft);
    w.rotation.z = Math.PI / 2;
  }

  // Tail boom (white with red top stripe)
  const boom = [
    [1.55, 0.5, 0.42, 0.32],
    [2.3, 0.46, 0.38, 0.34],
    [3.1, 0.34, 0.3, 0.4],
    [4.0, 0.26, 0.24, 0.48],
    [4.75, 0.18, 0.2, 0.58],
    [5.3, 0.11, 0.14, 0.7]
  ];
  skin(boom, 1.55, 5.3, 0, tau, 0, paint, true);
  skin(boom, 1.7, 5.15, -0.2, 0.2, 0.02, stripe);

  // Vertical fin in red
  const fin = [
    [4.25, 0.04, 0.12, 0.75],
    [4.6, 0.1, 0.5, 1.05],
    [5.0, 0.11, 0.75, 1.15],
    [5.3, 0.06, 0.65, 1.18],
    [5.45, 0.03, 0.2, 0.9]
  ];
  skin(fin, 4.25, 5.45, 0, tau, 0, stripe, true);

  // Horizontal stabilizers with red tips
  for (const sign of [-1, 1]) {
    const wing = box(white, sign * 0.6, 0.62, 3.95, 1.2, 0.1, 0.58, craft);
    wing.rotation.y = sign * 0.1;
    box(blue, sign * 1.05, 0.62, 3.98, 0.22, 0.11, 0.5, craft);
  }

  // Tail rotor (4-blade fenestron-style stub)
  const mount = new T.Group();
  mount.position.set(0.18, 1.15, 5.15);
  mount.rotation.z = -Math.PI / 2;
  craft.add(mount);
  const fan = new T.Group();
  mount.add(fan);
  mesh(new T.CylinderGeometry(0.12, 0.12, 0.2, 12), metal, 0, 0, 0, fan);
  for (let j = 0; j < 4; j++) {
    const b = box(dark, 0.5, 0, 0, 1.0, 0.055, 0.12, fan);
    const a = (j * Math.PI) / 2;
    b.position.set(0.5 * Math.cos(a), 0, -0.5 * Math.sin(a));
    b.rotation.y = a;
  }

  // Mast + 4-blade main rotor
  tube(craft, [0, 1.25, 0], [0, 1.6, 0], 0.16, metal);
  box(metal, 0, 1.62, 0, 0.4, 0.1, 0.15, details);
  rotor(...atlasRotor);

  tube(details, [0, 0.95, 2.0], [0, 1.3, 2.1], 0.025, dark);
  return fan;
}
