import * as T from "./node_modules/three/build/three.module.js";
import { box, devotee } from "./khajrana.js";
import { sculptor } from "./monuments.js";
import { tools } from "./vijaynagar.js";

// Indore Zoo, the Kamla Nehru Prani Sangrahalaya. The gate follows a Commons
// photo of 2020 and a visitor's panorama of 2021, the aviary an aerial photo and
// a panorama of 2022. Enclosures stand on open spots along the mapped footpath;
// which animal lives where is a guess. RAJWADA-DATA.md has the sources.
const CREAM = 0xe2cfa4, BROWN = 0x4a2622, GREEN = 0x3f6a35, GRASS = 0x6f8f48, RAIL = 0x2f6a4a, STONE = 0x9a948a, WATER = 0x47808a, DARK = 0x2b2d2c, WHITE = 0xf2efe6,
  // Name, Hindi name, centre, radius, number of animals, how far from the middle they walk.
  HOMES = [
    ["Lion", "सिंह", 2604, 1893, 12.5, 3, 0.55, "lion"],
    ["White Tiger", "सफेद बाघ", 2577, 1824, 11.5, 2, 0.55, "tiger"],
    ["Elephant", "हाथी", 2640, 1944, 14, 3, 0.55, "elephant"],
    ["Zebra", "ज़ेबरा", 2676, 1967, 11.5, 4, 0.6, "zebra"],
    ["Giraffe", "जिराफ़", 2784, 1956, 16, 2, 0.5, "giraffe"],
    ["Hippopotamus", "दरियाई घोड़ा", 2739, 1973, 12.5, 2, 0.62, "hippo"],
    ["Himalayan Bear", "हिमालयी भालू", 2733, 2040, 11.5, 2, 0.55, "bear"],
    ["Spotted Deer", "चीतल", 2685, 2160, 15, 7, 0.65, "deer"],
    ["Blackbuck", "काला हिरण", 2355, 1638, 13, 5, 0.62, "buck"],
    ["Emu", "एमू", 2622, 2067, 12, 4, 0.6, "emu"],
  ],
  AVIARY = [2373, 1701, 19], CROC = [2511, 1731, 11];

// Animals stand at the origin facing +z. Bodies and legs are separate, so that
// each leg can swing from its hip. A leg hangs down from y = 0.
const KINDS = {
  lion: { size: 1, pace: 0.55, hips: [[0.19, 0.78, 0.5], [0.19, 0.78, -0.55]], leg: ({ rod, oval }) => { rod(0xc08a4a, 0.085, [0, 0, 0], [0, -0.7, 0]); oval(0xb57f42, 0, -0.72, 0.05, 0.1, 0.06, 0.14); },
    body({ oval, rod }) {
      const c = 0xc8924e, m = 0x6e4220;
      oval(c, 0, 0.92, 0, 0.29, 0.3, 0.78); oval(c, 0, 0.95, 0.5, 0.29, 0.34, 0.34);
      oval(m, 0, 1.12, 0.74, 0.37, 0.44, 0.3); oval(m, 0, 0.88, 0.62, 0.28, 0.32, 0.28);
      oval(c, 0, 1.22, 0.98, 0.2, 0.22, 0.2); oval(0xe0b67c, 0, 1.13, 1.15, 0.12, 0.1, 0.12); oval(0x2a1a12, 0, 1.18, 1.26, 0.05, 0.035, 0.03);
      for (const s of [-1, 1]) { oval(c, 0.17 * s, 1.44, 0.9, 0.07, 0.08, 0.04); oval(0x1a120c, 0.085 * s, 1.27, 1.15, 0.025, 0.025, 0.02); }
      rod(c, 0.035, [0, 1, -0.75], [0, 0.6, -1.15]); oval(m, 0, 0.55, -1.2, 0.07, 0.1, 0.07);
    } },
  tiger: { size: 1.02, pace: 0.6, hips: [[0.19, 0.76, 0.52], [0.19, 0.76, -0.58]], leg: ({ rod, oval }) => { rod(0xece6da, 0.09, [0, 0, 0], [0, -0.68, 0]); for (const y of [-0.2, -0.38, -0.55]) oval(DARK, 0, y, 0, 0.094, 0.022, 0.094); oval(0xece6da, 0, -0.7, 0.05, 0.1, 0.06, 0.14); },
    body({ oval, rod }) {
      const c = 0xf0ebe0;
      oval(c, 0, 0.9, 0, 0.29, 0.3, 0.84); oval(c, 0, 0.95, 0.52, 0.28, 0.32, 0.36);
      for (let i = 0; i < 11; i++) { const z = -0.7 + i * 0.13, r = Math.sqrt(Math.max(0.05, 1 - (z / 0.86) ** 2)); oval(0x3a3634, 0, 0.93, z, 0.297 * r, 0.306 * r, 0.018 + 0.008 * (i % 2)); }
      oval(c, 0, 1.15, 0.92, 0.22, 0.23, 0.22); oval(0xffffff, 0, 1.06, 1.1, 0.13, 0.1, 0.11); oval(0xc98a8a, 0, 1.12, 1.2, 0.045, 0.03, 0.03);
      for (const s of [-1, 1]) { oval(c, 0.17 * s, 1.36, 0.86, 0.075, 0.08, 0.04); oval(0x5f9ac0, 0.09 * s, 1.21, 1.1, 0.03, 0.028, 0.02); for (const y of [1.18, 1.28]) oval(0x3a3634, 0.17 * s, y, 0.98, 0.05, 0.014, 0.05, 0.4 * s); }
      rod(c, 0.045, [0, 1, -0.8], [0, 0.55, -1.2]); rod(0x3a3634, 0.047, [0, 0.62, -1.14], [0, 0.55, -1.2]);
    } },
  elephant: { size: 1.25, pace: 0.4, hips: [[0.4, 1.4, 0.62], [0.42, 1.4, -0.72]], leg: ({ rod, oval }) => { rod(0x74787a, 0.2, [0, 0.1, 0], [0, -1.3, 0]); oval(0x6a6e70, 0, -1.33, 0.02, 0.22, 0.08, 0.24); oval(0xd9d2c0, 0, -1.36, 0.17, 0.13, 0.04, 0.08); },
    body({ oval, rod }) {
      const c = 0x7b7f81;
      oval(c, 0, 1.85, -0.1, 0.72, 0.76, 1.12); oval(c, 0, 2.25, 1.02, 0.48, 0.56, 0.44);
      for (const s of [-1, 1]) { oval(0x74787a, 0.55 * s, 2.2, 0.82, 0.34, 0.48, 0.08, 0.3 * s); rod(WHITE, 0.05, [0.22 * s, 1.85, 1.3], [0.28 * s, 1.55, 1.72]); oval(0x15110f, 0.3 * s, 2.35, 1.36, 0.035, 0.035, 0.03); }
      const t = [[0, 2.05, 1.38], [0, 1.5, 1.6], [0, 0.95, 1.58], [0, 0.5, 1.66], [0, 0.32, 1.85]];
      for (let i = 1; i < t.length; i++) rod(c, 0.2 - i * 0.03, t[i - 1], t[i]);
      rod(c, 0.035, [0, 1.9, -1.18], [0, 1.1, -1.3]); oval(DARK, 0, 1.05, -1.3, 0.05, 0.12, 0.05);
    } },
  zebra: { size: 1.1, pace: 0.6, hips: [[0.16, 0.98, 0.48], [0.17, 0.98, -0.5]], leg: ({ rod, oval }) => { rod(WHITE, 0.065, [0, 0.05, 0], [0, -0.92, 0]); for (let i = 0; i < 6; i++) oval(DARK, 0, -0.12 - i * 0.13, 0, 0.069, 0.024, 0.069); oval(DARK, 0, -0.93, 0.02, 0.075, 0.05, 0.09); },
    body({ oval, rod }) {
      oval(WHITE, 0, 1.18, 0, 0.29, 0.32, 0.74);
      for (let i = 0; i < 12; i++) { const z = -0.62 + i * 0.112, r = Math.sqrt(1 - (z / 0.75) ** 2); oval(DARK, 0, 1.18, z, 0.296 * r, 0.327 * r, 0.02); }
      rod(WHITE, 0.15, [0, 1.3, 0.5], [0, 1.78, 0.86]);
      for (let i = 0; i < 5; i++) oval(DARK, 0, 1.36 + i * 0.09, 0.55 + i * 0.068, 0.155, 0.025, 0.14);
      oval(DARK, 0, 1.68, 0.62, 0.03, 0.3, 0.1); oval(WHITE, 0, 1.84, 1.02, 0.11, 0.13, 0.24); oval(DARK, 0, 1.77, 1.22, 0.085, 0.085, 0.08);
      for (const s of [-1, 1]) { oval(WHITE, 0.09 * s, 2.02, 0.86, 0.035, 0.1, 0.03); oval(0x120e0c, 0.1 * s, 1.9, 1.06, 0.022, 0.025, 0.025); }
      rod(DARK, 0.03, [0, 1.3, -0.72], [0, 0.75, -0.86]);
    } },
  giraffe: { size: 1.3, pace: 0.45, hips: [[0.2, 1.75, 0.5], [0.2, 1.65, -0.5]], leg: ({ rod, oval }) => { rod(0xdcb878, 0.085, [0, 0.1, 0], [0, -0.85, 0]); rod(0xeadcbc, 0.06, [0, -0.8, 0], [0, -1.62, 0]); oval(0x4a3a2c, 0, -1.63, 0.02, 0.075, 0.06, 0.1); },
    body({ oval, rod }) {
      const c = 0xdcb878, m = 0x9a5f2c;
      oval(c, 0, 2, 0, 0.36, 0.42, 0.78); rod(c, 0.2, [0, 2.2, 0.5], [0, 3.1, 0.85]); rod(c, 0.15, [0, 3, 0.82], [0, 4, 1.12]);
      for (let i = 0; i < 22; i++) { const z = -0.55 + (i % 6) * 0.2, a = 0.35 + Math.floor(i / 6) * 0.55, s = i % 2 ? 1 : -1, r = Math.sqrt(1 - (z / 0.79) ** 2); oval(m, s * 0.33 * r * Math.sin(a), 2 + 0.39 * r * Math.cos(a), z, 0.08, 0.09, 0.09); }
      for (let i = 0; i < 9; i++) for (const s of [-1, 1]) oval(m, 0.14 * s * (1 - i * 0.03), 2.4 + i * 0.18, 0.6 + i * 0.058, 0.05, 0.075, 0.07);
      oval(c, 0, 4.1, 1.3, 0.13, 0.14, 0.28); oval(0xeadcbc, 0, 4.03, 1.52, 0.1, 0.09, 0.1);
      for (const s of [-1, 1]) { rod(m, 0.025, [0.06 * s, 4.2, 1.18], [0.07 * s, 4.42, 1.14]); oval(DARK, 0.07 * s, 4.44, 1.14, 0.035, 0.035, 0.035); oval(c, 0.17 * s, 4.18, 1.12, 0.1, 0.04, 0.03, 0.3 * s); oval(0x120e0c, 0.12 * s, 4.15, 1.36, 0.025, 0.03, 0.03); }
      rod(c, 0.025, [0, 2.1, -0.78], [0, 1.3, -0.9]); oval(DARK, 0, 1.22, -0.9, 0.04, 0.12, 0.04);
    } },
  hippo: { size: 1.2, pace: 0.35, hips: [[0.34, 0.6, 0.6], [0.36, 0.6, -0.62]], leg: ({ rod, oval }) => { rod(0x6f6468, 0.16, [0, 0.1, 0], [0, -0.52, 0]); oval(0x5f5458, 0, -0.54, 0.03, 0.17, 0.06, 0.2); },
    body({ oval }) {
      const c = 0x786c70;
      oval(c, 0, 0.98, 0, 0.62, 0.58, 1.08); oval(c, 0, 1.05, 0.98, 0.42, 0.42, 0.4); oval(0x8a7476, 0, 0.9, 1.38, 0.4, 0.3, 0.34); oval(0xa88686, 0, 0.74, 1.4, 0.34, 0.14, 0.3);
      for (const s of [-1, 1]) { oval(c, 0.24 * s, 1.45, 0.88, 0.07, 0.09, 0.04); oval(0x120e0c, 0.22 * s, 1.3, 1.18, 0.04, 0.04, 0.04); oval(DARK, 0.15 * s, 1.08, 1.62, 0.04, 0.03, 0.04); }
      oval(c, 0, 1.05, -1.1, 0.06, 0.2, 0.05);
    } },
  bear: { size: 1.05, pace: 0.45, hips: [[0.21, 0.62, 0.42], [0.22, 0.62, -0.44]], leg: ({ rod, oval }) => { rod(0x1d1b1c, 0.12, [0, 0.08, 0], [0, -0.55, 0]); oval(0x1d1b1c, 0, -0.56, 0.06, 0.12, 0.07, 0.17); },
    body({ oval }) {
      const c = 0x211f20;
      oval(c, 0, 0.88, 0, 0.36, 0.38, 0.72); oval(c, 0, 0.98, 0.42, 0.34, 0.36, 0.34); oval(c, 0, 1.12, 0.82, 0.24, 0.24, 0.24); oval(0x8a6a4a, 0, 1.04, 1.03, 0.1, 0.09, 0.13); oval(0x0a0808, 0, 1.08, 1.15, 0.045, 0.035, 0.03);
      oval(0xe8dcc0, 0, 0.82, 0.72, 0.2, 0.06, 0.06);
      for (const s of [-1, 1]) { oval(c, 0.19 * s, 1.34, 0.76, 0.09, 0.09, 0.05); oval(0x7a5a3a, 0.09 * s, 1.18, 1.03, 0.022, 0.022, 0.02); }
    } },
  deer: { size: 0.95, pace: 0.7, hips: [[0.1, 0.72, 0.32], [0.11, 0.72, -0.34]], leg: ({ rod, oval }) => { rod(0xa8683a, 0.04, [0, 0.05, 0], [0, -0.68, 0]); oval(DARK, 0, -0.69, 0.01, 0.045, 0.035, 0.055); },
    body({ oval, rod }) {
      const c = 0xb0703c;
      oval(c, 0, 0.88, 0, 0.18, 0.21, 0.5); oval(0xeadcc0, 0, 0.78, 0, 0.14, 0.14, 0.42); rod(c, 0.085, [0, 0.95, 0.36], [0, 1.34, 0.58]); oval(c, 0, 1.4, 0.68, 0.08, 0.095, 0.16); oval(DARK, 0, 1.37, 0.83, 0.035, 0.035, 0.03);
      for (let i = 0; i < 18; i++) { const z = -0.38 + (i % 6) * 0.14, a = 0.4 + Math.floor(i / 6) * 0.42, s = i % 2 ? 1 : -1, r = Math.sqrt(1 - (z / 0.51) ** 2); oval(0xf4ead8, s * 0.175 * r * Math.sin(a), 0.88 + 0.205 * r * Math.cos(a), z, 0.02, 0.02, 0.02); }
      for (const s of [-1, 1]) { oval(c, 0.11 * s, 1.5, 0.58, 0.07, 0.035, 0.03, 0.5 * s); rod(0x7a5a3c, 0.016, [0.05 * s, 1.48, 0.6], [0.16 * s, 1.8, 0.45]); rod(0x7a5a3c, 0.014, [0.16 * s, 1.8, 0.45], [0.12 * s, 2.08, 0.55]); rod(0x7a5a3c, 0.013, [0.1 * s, 1.62, 0.54], [0.12 * s, 1.76, 0.7]); oval(0x120e0c, 0.07 * s, 1.44, 0.74, 0.02, 0.02, 0.02); }
      oval(0xf4ead8, 0, 0.95, -0.5, 0.05, 0.1, 0.05);
    } },
  buck: { size: 0.92, pace: 0.75, hips: [[0.1, 0.7, 0.32], [0.11, 0.7, -0.34]], leg: ({ rod, oval }) => { rod(0x3a2c26, 0.038, [0, 0.05, 0], [0, -0.66, 0]); oval(0x15110f, 0, -0.67, 0.01, 0.042, 0.035, 0.05); },
    body({ oval, rod }) {
      const c = 0x3c2c26, w = 0xf0e8d8;
      oval(c, 0, 0.88, 0, 0.17, 0.19, 0.5); oval(w, 0, 0.78, 0, 0.14, 0.14, 0.44); rod(c, 0.085, [0, 0.95, 0.36], [0, 1.32, 0.56]); oval(c, 0, 1.38, 0.66, 0.08, 0.09, 0.15); oval(w, 0, 1.33, 0.72, 0.06, 0.05, 0.12);
      for (const s of [-1, 1]) { oval(c, 0.11 * s, 1.46, 0.56, 0.07, 0.03, 0.03, 0.5 * s); for (let i = 0; i < 6; i++) rod(0x5a4a3c, 0.02 - i * 0.002, [(0.05 + i * 0.03 + (i % 2) * 0.03) * s, 1.46 + i * 0.09, 0.58 - i * 0.05], [(0.08 + i * 0.03 + ((i + 1) % 2) * 0.03) * s, 1.55 + i * 0.09, 0.53 - i * 0.05]); oval(w, 0.06 * s, 1.41, 0.72, 0.035, 0.035, 0.03); oval(0x120e0c, 0.075 * s, 1.41, 0.73, 0.02, 0.02, 0.02); }
    } },
  emu: { size: 1.05, pace: 0.75, two: true, hips: [[0.1, 0.78, 0]], leg: ({ rod, oval }) => { rod(0x5a4a3c, 0.05, [0, 0.1, 0], [0, -0.35, -0.04]); rod(0x6a6258, 0.028, [0, -0.35, -0.04], [0, -0.74, 0]); oval(0x6a6258, 0, -0.75, 0.05, 0.06, 0.025, 0.11); },
    body({ oval, rod }) {
      const c = 0x5f4c3c;
      oval(c, 0, 1, -0.05, 0.26, 0.28, 0.48); oval(0x4a3a2e, 0, 1.02, -0.4, 0.2, 0.24, 0.26); rod(0x4a3f38, 0.06, [0, 1.12, 0.32], [0, 1.68, 0.5]); oval(0x3a4a5a, 0, 1.55, 0.47, 0.055, 0.14, 0.055); oval(0x2f2824, 0, 1.76, 0.54, 0.065, 0.075, 0.09); rod(0x2a2624, 0.02, [0, 1.75, 0.6], [0, 1.72, 0.74]);
      for (const s of [-1, 1]) oval(0xd98a2a, 0.055 * s, 1.78, 0.57, 0.016, 0.016, 0.014);
    } },
};
function sculpt(draw) {
  const pos = [], color = [], tint = new T.Color(), face = (a, b, c, hex) => {
    tint.set(hex);
    for (const p of [a, b, c]) pos.push(...p), color.push(tint.r, tint.g, tint.b);
  };
  draw(sculptor(face, 9)(0, 0, 0, 0, 1));
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new T.Float32BufferAttribute(color, 3));
  g.computeVertexNormals();
  return g;
}

// Animals walk rounds of their enclosures, stop and go on. The places depend on
// the clock alone, so nothing is simulated while nobody is near.
export function animals(scene) {
  let herds;
  const matrix = new T.Matrix4(), hip = new T.Matrix4(), place = new T.Vector3(), turn = new T.Quaternion(), swing = new T.Quaternion(), up = new T.Vector3(0, 1, 0), across = new T.Vector3(1, 0, 0), size = new T.Vector3(), one = new T.Vector3(1, 1, 1);
  function wake() {
    const material = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 }), instanced = (g, n) => {
      const m = new T.InstancedMesh(g, material, n);
      m.castShadow = m.receiveShadow = true;
      m.frustumCulled = false;
      scene.add(m);
      return m;
    };
    herds = HOMES.map(([, , x, z, r, n, reach, kind], h) => {
      const k = KINDS[kind], legs = k.two ? 2 : 4;
      return { x, z, r: r * reach, n, k, legs, h, body: instanced(sculpt(k.body), n), leg: instanced(sculpt(k.leg), n * legs) };
    });
    // Parakeets in the aviary: a body and two wings.
    const bird = [sculpt(({ oval, rod }) => { oval(0x4fae3a, 0, 0, 0, 0.055, 0.06, 0.13); oval(0x4fae3a, 0, 0.03, 0.13, 0.045, 0.045, 0.05); oval(0xd23a2a, 0, 0.025, 0.18, 0.018, 0.02, 0.025); rod(0x2f7d4a, 0.018, [0, 0, -0.1], [0, 0, -0.32]); }), new T.PlaneGeometry(0.24, 0.14).rotateX(-Math.PI / 2).translate(0.12, 0, 0)];
    const n = bird[1].attributes.position.count, tint = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) tint.set([0.12, 0.42, 0.16], i * 3);
    bird[1].setAttribute("color", new T.BufferAttribute(tint, 3));
    const wing = material.clone();
    wing.side = T.DoubleSide;
    herds.birds = [instanced(bird[0], 26), instanced(bird[1], 52)];
    herds.birds[1].material = wing;
  }
  return (x, z, clock) => {
    const near = Math.hypot(x - 2580, z - 1870) < 620;
    if (near && !herds) wake();
    if (!herds) return;
    for (const herd of herds) {
      const shown = near && Math.hypot(herd.x - x, herd.z - z) < 260;
      herd.body.visible = herd.leg.visible = shown;
      if (!shown) continue;
      const { k, n, legs } = herd;
      for (let i = 0; i < n; i++) {
        // Progress that eases to a halt once in every spell.
        const way = i % 2 ? -1 : 1, spell = 0.21 + 0.03 * ((i * 7 + herd.h) % 5), u = clock * spell + i * 2.4 + herd.h, go = u - 0.98 * Math.sin(u), pace = 1 - 0.98 * Math.cos(u),
          r = herd.r * (0.62 + 0.38 * ((i * 0.618) % 1)), step = (k.pace * 1.6) / r / spell / 2, a = way * go * step * spell + (i * 6.283) / n + herd.h,
          s = k.size * (0.88 + 0.16 * ((i * 0.37) % 1)), px = herd.x + Math.cos(a) * r, pz = herd.z + Math.sin(a) * r, face = Math.atan2(-Math.sin(a) * way, Math.cos(a) * way),
          stride = a * r * way * 3.4 / s, bob = 0.012 * pace * Math.abs(Math.sin(stride));
        matrix.compose(place.set(px, 0.06 + bob, pz), turn.setFromAxisAngle(up, face), size.setScalar(s));
        herd.body.setMatrixAt(i, matrix);
        for (let j = 0; j < legs; j++) {
          const [hx, hy, hz] = k.hips[j >> 1], side = j % 2 ? 1 : -1, beat = stride + ((j === 0 || j === 3 ? 0 : Math.PI));
          hip.compose(place.set(hx * side, hy, hz), swing.setFromAxisAngle(across, Math.sin(beat) * 0.38 * Math.min(1, pace)), one).premultiply(matrix);
          herd.leg.setMatrixAt(i * legs + j, hip);
        }
      }
      herd.body.instanceMatrix.needsUpdate = herd.leg.instanceMatrix.needsUpdate = true;
    }
    const [birds, wings] = herds.birds, flying = near && Math.hypot(AVIARY[0] - x, AVIARY[1] - z) < 170;
    birds.visible = wings.visible = flying;
    if (!flying) return;
    for (let i = 0; i < 26; i++) {
      const a = (i % 2 ? -1 : 1) * clock * (0.35 + 0.02 * (i % 7)) + i, r = 4 + ((i * 5) % 12), y = 3 + ((i * 1.7) % 4.2) + 0.5 * Math.sin(clock * 0.9 + i);
      matrix.compose(place.set(AVIARY[0] + Math.cos(a) * r, y, AVIARY[1] + Math.sin(a) * r), turn.setFromAxisAngle(up, Math.atan2(-Math.sin(a) * (i % 2 ? -1 : 1), Math.cos(a) * (i % 2 ? -1 : 1))), size.setScalar(1.5));
      birds.setMatrixAt(i, matrix);
      for (const s of [0, 1]) {
        hip.makeRotationZ((s ? Math.PI : 0) + (s ? -1 : 1) * Math.sin(clock * 17 + i) * 0.8).premultiply(matrix);
        wings.setMatrixAt(i * 2 + s, hip);
      }
    }
    birds.instanceMatrix.needsUpdate = wings.instanceMatrix.needsUpdate = true;
  };
}

function disc(quad, x, z, r0, r1, y, color, n = 28, from = 0, to = n) {
  for (let i = from; i < to; i++) {
    const p = (t, r) => [x + Math.cos((t * 2 * Math.PI) / n) * r, y, z + Math.sin((t * 2 * Math.PI) / n) * r];
    quad(p(i, r0), p(i + 1, r0), p(i + 1, r1), p(i, r1), color);
  }
}
// Low wall with a railing or tall mesh round a circle.
function fence(k, x, z, r, high, color = RAIL) {
  const { quad, solid } = k, n = Math.round(r * 2.4);
  for (let i = 0; i < n; i++) {
    const p = (t, q, y) => [x + Math.cos((t * 2 * Math.PI) / n) * q, y, z + Math.sin((t * 2 * Math.PI) / n) * q];
    quad(p(i, r, 0), p(i + 1, r, 0), p(i + 1, r, 0.85), p(i, r, 0.85), STONE);
    quad(p(i, r, 0.85), p(i + 1, r, 0.85), p(i + 1, r - 0.3, 0.85), p(i, r - 0.3, 0.85), 0xb6afa2);
    quad(p(i, r - 0.3, 0), p(i + 1, r - 0.3, 0), p(i + 1, r - 0.3, 0.85), p(i, r - 0.3, 0.85), STONE);
    const [px, , pz] = p(i, r - 0.15, 0);
    solid(box(px - 0.04, px + 0.04, pz - 0.04, pz + 0.04), high - 0.85, color, 0.85);
    for (let y = 1.15; y < high + 0.05; y += high > 2 ? 0.42 : 0.3) quad(p(i, r - 0.15, y), p(i + 1, r - 0.15, y), p(i + 1, r - 0.15, y + 0.035), p(i, r - 0.15, y + 0.035), color);
    if (high > 2) for (const t of [0.25, 0.5, 0.75]) quad(p(i + t, r - 0.15, 0.85), p(i + t + 0.015, r - 0.15, 0.85), p(i + t + 0.015, r - 0.15, high), p(i + t, r - 0.15, high), color);
  }
}
const rock = ({ ring }, x, z, r, y = 0) => ring(x, z, y, r, [[0, 1], [r * 0.35, 1.05], [r * 0.7, 0.72], [r * 0.9, 0.3], [r * 0.95, 0]], [0x8d867a, 0x9a9184, 0x7f786c][Math.round(r * 10) % 3], 7);

function home([name, hindi, x, z, r, , , kind], index) {
  return (k, signs) => {
    const { quad, ring, solid, light, clear } = k, { front } = tools(k, signs), fierce = ["lion", "tiger", "bear"].includes(kind);
    disc(quad, x, z, 0, r - 0.3, 0.055, kind === "hippo" || kind === "elephant" ? 0x9a8a62 : GRASS);
    fence(k, x, z, r, fierce ? 3.4 : kind === "giraffe" || kind === "elephant" ? 1.75 : 1.45);
    // Middle: a pool or a heap of rocks with a little shade.
    if (["hippo", "elephant", "tiger"].includes(kind)) {
      const q = r * (kind === "hippo" ? 0.42 : 0.24);
      disc(quad, x, z, 0, q, 0.09, WATER, 20);
      ring(x, z, 0.05, q, [[0, 1.12], [0.16, 1.08], [0.05, 1]], 0xb3a78e, 20);
      if (kind === "tiger") rock(k, x + q * 0.7, z + q * 0.6, 0.9);
    } else {
      rock(k, x, z, r * 0.13);
      rock(k, x + r * 0.13, z + r * 0.08, r * 0.09);
      ring(x - r * 0.12, z + r * 0.1, 0, 0.16, [[0, 1.3], [2.6, 0.8]], 0x6a4a30, 7);
      ring(x - r * 0.12, z + r * 0.1, 2.3, 1.7, [[0, 0.4], [0.5, 1], [1.1, 0.95], [1.7, 0.5], [1.9, 0]], GREEN, 9);
    }
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4 + index, q = r * (0.78 + 0.1 * (i % 2));
      ring(x + Math.cos(a) * q, z + Math.sin(a) * q, 0.04, 0.3 + 0.12 * (i % 3), [[0, 0.8], [0.25, 1], [0.5, 0.6], [0.62, 0]], i % 3 ? 0x5c7f3c : 0x7a8f46, 6);
    }
    // Board and visitors on the side of the footpath.
    const [ux, uz] = toPath(x, z), bx = x + ux * (r + 1), bz = z + uz * (r + 1);
    if (clear(bx, bz, 0.4)) {
      const f = front([bx - uz * 1.3, bz + ux * 1.3], [bx + uz * 1.3, bz - ux * 1.3]);
      for (const s of [-1.2, 1.2]) solid(box(bx + uz * s - 0.05, bx + uz * s + 0.05, bz - ux * s - 0.05, bz - ux * s + 0.05), 1.9, 0x5a3f2a);
      f.board(hindi, 1.3, 1.72, 2.6, 0.5, GREEN, 0.09);
      f.board(name, 1.3, 1.26, 2.6, 0.4, 0xc99a3a, 0.09);
      light(bx + ux, 3, bz + uz);
    }
    for (const [s, i] of [[-3.2, 1], [3, 4], [4.1, 2]]) {
      const vx = x + ux * (r + 1.3) - uz * s, vz = z + uz * (r + 1.3) + ux * s;
      if (clear(vx, vz, 0.35)) devotee(k, vx, vz, Math.atan2(-ux, -uz), i + index);
    }
  };
}
// Unit vector from an enclosure to the nearest point of the footpath.
const PATH = [[2335, 1546], [2388, 1650], [2440, 1694], [2512, 1754], [2574, 1800], [2673, 1884], [2720, 1907], [2745, 1936], [2767, 1976], [2764, 2010], [2749, 2044], [2773, 2093], [2783, 2140], [2688, 2138], [2605, 2117], [2599, 2067], [2634, 2005], [2658, 1955], [2661, 1917]];
function toPath(x, z) {
  let best = [1, 0], far = Infinity;
  for (let i = 1; i < PATH.length; i++) {
    const [a, b] = PATH[i - 1], [u, v] = PATH[i], l = (u - a) ** 2 + (v - b) ** 2, t = Math.max(0, Math.min(1, ((x - a) * (u - a) + (z - b) * (v - b)) / l)), dx = a + (u - a) * t - x, dz = b + (v - b) * t - z, d = Math.hypot(dx, dz);
    if (d < far) (far = d), (best = [dx / d, dz / d]);
  }
  return best;
}

// Gate: two sloping cream towers and a brown beam with animals on top.
function gate(k, signs) {
  const { front, solid } = tools(k, signs), { ring, quad, face, light, clear } = k, G = [2343, 1562], d = [0.454, 0.891], side = [d[1], -d[0]],
    at = (s, t) => [G[0] + side[0] * s + d[0] * t, G[1] + side[1] * s + d[1] * t];
  for (const s of [-1, 1]) {
    const foot = [at(s * 8 - 1.5, -1), at(s * 8 + 1.5, -1), at(s * 8 + 1.5, 1), at(s * 8 - 1.5, 1)], top = [at(s * 7.4 - 0.9, -0.8), at(s * 7.4 + 0.9, -0.8), at(s * 7.4 + 0.9, 0.8), at(s * 7.4 - 0.9, 0.8)], high = s < 0 ? 10 : 8.6;
    foot.forEach(([x, z], i) => {
      const j = (i + 1) % 4, [u, v] = foot[j], [a, b] = top[i], [c, e] = top[j];
      quad([x, 0, z], [u, 0, v], [c, high, e], [a, high, b], CREAM);
      for (let y = 1.6; y < high - 1; y += 1.7) {
        const m = (p, q, t) => p + (q - p) * t, t = y / high;
        quad([m(x, a, t), y, m(z, b, t)], [m(u, c, t), y, m(v, e, t)], [m(u, c, t + 0.006), y + 0.07, m(v, e, t + 0.006)], [m(x, a, t + 0.006), y + 0.07, m(z, b, t + 0.006)], 0xbda878);
      }
    });
    solid(top, 0.25, CREAM, high);
  }
  // `front` wants left to right as seen by someone arriving from the road.
  const beam = front(at(7.3, 0), at(-7.3, 0)), L = beam.L;
  beam.box(0, L, 6.3, 1.9, -0.3, 0.6, BROWN);
  beam.board("कमला नेहरू प्राणी संग्रहालय", L / 2, 7.62, 8.6, 0.78, BROWN, 0.36);
  beam.board("INDORE ZOO", L / 2, 6.86, 5, 0.62, BROWN, 0.36);
  const back = front(at(-7.3, 0), at(7.3, 0));
  back.board("धन्यवाद · THANK YOU", L / 2, 7.25, 7, 0.8, BROWN, 0.36);
  // Cut-out animals along the top, drawn as flat outlines.
  const cut = (u, w, h, draw) => draw((points, c = 0x3a1f1c) => {
    for (let i = 1; i + 1 < points.length; i++) face(...[points[0], points[i], points[i + 1]].map(([a, b]) => beam.at(u + a * w, 8.2 + b * h, 0)), c);
  });
  const beast = (u, w, h, neck, extra) => cut(u, w, h, (fill) => {
    fill([[-0.5, 0.45], [0.35, 0.45], [0.4, 0.72], [-0.48, 0.72]]);
    for (const x of [-0.46, -0.3, 0.18, 0.32]) fill([[x, 0], [x + 0.08, 0], [x + 0.1, 0.5], [x, 0.5]]);
    fill([[0.25, 0.6], [0.42, 0.6], [0.42 + neck[0], neck[1]], [0.3 + neck[0], neck[1]]]);
    fill([[0.28 + neck[0], neck[1] - 0.03], [0.62 + neck[0], neck[1] - 0.06], [0.6 + neck[0], neck[1] + 0.08], [0.3 + neck[0], neck[1] + 0.12]]);
    extra?.(fill);
  });
  beast(2, 1.5, 1.5, [0.12, 1.5]);
  beast(4.2, 1.5, 1.2, [0.12, 0.95]);
  beast(6.6, 1.7, 0.95, [0.08, 0.7], (fill) => fill([[0.66, 0.72], [0.74, 0.95], [0.62, 0.8]]));
  beast(9, 1.3, 1.1, [0.1, 1], (fill) => { fill([[0.42, 1.1], [0.46, 1.1], [0.34, 1.5]]); fill([[0.5, 1.1], [0.54, 1.1], [0.6, 1.5]]); });
  beast(11.4, 1.7, 1, [0.06, 0.78], (fill) => fill([[-0.48, 0.65], [-0.5, 0.72], [-0.85, 0.35]]));
  // Barred gate leaves standing open, ticket window and the fountain.
  for (const s of [-1, 1]) {
    const [x, z] = at(s * 5.8, 0), [u, v] = at(s * 5.2, 4.6);
    for (const y of [0.3, 1, 1.7, 2.4]) quad([x, y, z], [u, y, v], [u, y + 0.09, v], [x, y + 0.09, z], DARK);
    for (let i = 0; i <= 8; i++) { const a = x + ((u - x) * i) / 8, b = z + ((v - z) * i) / 8; quad([a - 0.03, 0.1, b], [a + 0.03, 0.1, b], [a + 0.03, 2.6, b], [a - 0.03, 2.6, b], DARK); }
  }
  const booth = at(13, 1.5);
  if (clear(...booth, 2)) {
    solid([at(11, 0), at(15, 0), at(15, 3.4), at(11, 3.4)], 3, CREAM);
    const b = front(at(15, 0), at(11, 0));
    b.panel(0.8, 3.2, 1.1, 2.1, 0.05, DARK);
    b.board("टिकट घर · TICKETS", 2, 2.6, 3.6, 0.55, BROWN, 0.12);
  }
  const [fx, fz] = at(9.5, -9);
  if (clear(fx, fz, 3.4)) {
    ring(fx, fz, 0, 3.1, [[0, 1], [0.6, 1], [0.6, 0.9], [0.3, 0.9]], STONE, 24);
    disc(quad, fx, fz, 0, 2.8, 0.42, WATER, 24);
    rock(k, fx, fz, 1, 0.3);
    for (let i = 0; i < 9; i++) { const a = i * 0.7; ring(fx + Math.cos(a) * 0.5, fz + Math.sin(a) * 0.5, 0.9, 0.12, [[0, 0.5], [0.9 + (i % 3) * 0.5, 0.35], [1.1 + (i % 3) * 0.5, 0.9], [0.8, 1.4]], 0xdff0f2, 6); }
  }
  for (const s of [-6, 6]) light(...(([x, z]) => [x, 6, z])(at(s, -1.4)));
  for (const [s, t, i] of [[-3, -5, 1], [-1.6, -6.5, 4], [3.4, -4.6, 3], [4.2, -7.5, 0], [2, 7, 5]]) {
    const [x, z] = at(s, t);
    if (clear(x, z, 0.35)) devotee(k, x, z, i * 1.1, i);
  }
}
// Netted aviary on green posts, with peafowl, perches and tall grass.
function aviary(k, signs) {
  const { quad, ring, solid, light } = k, [x, z, r] = AVIARY, { front } = tools(k, signs), NET = 0x7f958a;
  disc(quad, x, z, 0, r, 0.055, 0x7c9a4e);
  disc(quad, x, z, r * 0.42, r * 0.56, 0.075, 0xb5563f);
  disc(quad, x + 2, z - 3, 0, 2.6, 0.085, WATER, 16);
  fence(k, x, z, r, 1.5);
  for (let i = 0; i < 12; i++) {
    const p = (t, q, y) => [x + Math.cos((t * Math.PI) / 6) * q, y, z + Math.sin((t * Math.PI) / 6) * q], [a, , b] = p(i, r - 0.2, 0);
    solid(box(a - 0.09, a + 0.09, b - 0.09, b + 0.09), 6.2, RAIL);
    // Mesh drawn as thin cords, so the birds stay visible.
    for (let j = 0; j <= 10; j++) {
      const s = i + j / 10;
      if (j < 10) quad(p(s, r - 0.2, 0.9), p(s + 0.006, r - 0.2, 0.9), p(s + 0.006, r - 0.2, 6.2), p(s, r - 0.2, 6.2), NET);
      if (j % 2 === 0 && j < 10) quad(p(s, r - 0.2, 6.2), p(s + 0.01, r - 0.2, 6.2), [x, 9.2, z], [x, 9.2, z], NET);
    }
    for (let y = 1.6; y < 6.3; y += 0.65) quad(p(i, r - 0.2, y), p(i + 1, r - 0.2, y), p(i + 1, r - 0.2, y + 0.02), p(i, r - 0.2, y + 0.02), NET);
    for (const q of [0.25, 0.5, 0.75]) quad(p(i, (r - 0.2) * q, 9.2 - 3 * q), p(i + 1, (r - 0.2) * q, 9.2 - 3 * q), p(i + 1, (r - 0.2) * q, 9.22 - 3 * q), p(i, (r - 0.2) * q, 9.22 - 3 * q), NET);
  }
  ring(x, z, 0, 0.14, [[0, 1], [9.2, 1]], RAIL, 8);
  for (let i = 0; i < 34; i++) {
    const a = i * 2.399, q = 2 + ((i * 3.1) % (r - 4)), px = x + Math.cos(a) * q, pz = z + Math.sin(a) * q;
    if (Math.abs(q / r - 0.49) < 0.12) continue;
    for (const t of [0, 1.05, 2.1]) quad([px - Math.cos(t) * 0.3, 0, pz - Math.sin(t) * 0.3], [px + Math.cos(t) * 0.3, 0, pz + Math.sin(t) * 0.3], [px + Math.cos(t) * 0.5, 1.2 + (i % 4) * 0.25, pz + Math.sin(t) * 0.5], [px - Math.cos(t) * 0.5, 1.3 + (i % 4) * 0.25, pz - Math.sin(t) * 0.5], i % 2 ? 0x5f8f3c : 0x4c7a34);
  }
  // Two blue peacocks and a white one with their trains spread.
  for (const [dx, dz, angle, c, t] of [[-9, 4, 2.4, 0x1f4f9c, 0x2f7d5a], [6, 9, -2.6, 0x1f4f9c, 0x2f7d5a], [9, -5, 1.1, 0xf4f4f0, 0xf0f0ea]]) {
    const { oval, rod } = sculptor(k.face, 9)(x + dx, 0.05, z + dz, angle, 1.15);
    oval(c, 0, 0.42, 0, 0.13, 0.15, 0.24);
    rod(c, 0.05, [0, 0.48, 0.16], [0, 0.86, 0.26]);
    oval(c, 0, 0.9, 0.28, 0.05, 0.055, 0.07);
    for (const s of [-1, 1]) rod(0x7a6a50, 0.015, [0.05 * s, 0.32, 0], [0.05 * s, 0, 0.02]);
    for (let i = -8; i <= 8; i++) {
      const a = i * 0.165, tip = [Math.sin(a) * 1.05, 0.4 + Math.cos(a) * 1.05, -0.28];
      rod(t, 0.022, [0, 0.42, -0.18], tip);
      oval(t, ...tip, 0.09, 0.1, 0.02, -a);
      if (c === 0x1f4f9c) oval(0x2a5fc0, tip[0], tip[1], tip[2] + 0.02, 0.045, 0.05, 0.012), oval(0xd9a43a, tip[0], tip[1], tip[2] + 0.01, 0.065, 0.07, 0.012);
    }
  }
  const [ux, uz] = toPath(x, z), bx = x + ux * (r + 0.8), bz = z + uz * (r + 0.8), f = front([bx - uz * 1.9, bz + ux * 1.9], [bx + uz * 1.9, bz - ux * 1.9]);
  f.board("पक्षी विहार · BIRD AVIARY", 1.9, 2.4, 3.8, 0.7, GREEN, 0.1);
  light(bx, 4, bz);
}
// Mugger crocodiles basking beside a walled pool.
function crocodiles(k, signs) {
  const { quad, face, light, clear } = k, { front } = tools(k, signs), [x, z, r] = CROC, c = 0x6a6a52;
  disc(quad, x, z, 0, r - 0.3, 0.055, 0xb09a6e);
  disc(quad, x - 1.5, z + 1, 0, r * 0.58, 0.085, 0x4f7a6a, 24);
  fence(k, x, z, r, 1.5);
  for (const [dx, dz, angle, s] of [[5.6, -4, 2.2, 1], [-3.2, -7.2, 0.6, 1.15], [6.6, 3.4, -2.2, 0.9], [-2.5, 2, 1.2, 1]]) {
    const { oval, rod } = sculptor(face, 9)(x + dx, 0.04, z + dz, angle, s);
    oval(c, 0, 0.2, 0, 0.3, 0.17, 0.95);
    oval(0x8a8766, 0, 0.12, 0, 0.27, 0.1, 0.9);
    oval(c, 0, 0.21, 1.05, 0.19, 0.12, 0.32);
    oval(c, 0, 0.17, 1.5, 0.115, 0.07, 0.4);
    const tail = [[0, 0.2, -0.75], [0.1, 0.17, -1.35], [0.32, 0.12, -1.85], [0.62, 0.08, -2.25]];
    for (let i = 1; i < 4; i++) rod(c, 0.2 - i * 0.045, tail[i - 1], tail[i]);
    for (const q of [-1, 1]) {
      for (const l of [0.55, -0.55]) { rod(c, 0.07, [0.25 * q, 0.16, l], [0.48 * q, 0.08, l + 0.14]); oval(c, 0.52 * q, 0.04, l + 0.2, 0.09, 0.03, 0.12); }
      oval(0x4f4f3c, 0.09 * q, 0.34, 1.02, 0.045, 0.045, 0.05);
      for (let i = 0; i < 9; i++) oval(0x55543f, 0.1 * q, 0.36 - Math.abs(i - 4) * 0.012, -0.75 + i * 0.18, 0.035, 0.05, 0.06);
      for (let i = 0; i < 5; i++) oval(WHITE, 0.09 * q, 0.13, 1.3 + i * 0.11, 0.014, 0.03, 0.014);
    }
  }
  const [ux, uz] = toPath(x, z), bx = x + ux * (r + 0.9), bz = z + uz * (r + 0.9), f = front([bx - uz * 1.3, bz + ux * 1.3], [bx + uz * 1.3, bz - ux * 1.3]);
  if (!clear(bx, bz, 0.4)) return;
  f.board("मगरमच्छ", 1.3, 1.9, 2.6, 0.5, GREEN, 0.1);
  f.board("Mugger Crocodile", 1.3, 1.44, 2.6, 0.4, 0xc99a3a, 0.1);
  light(bx, 3, bz);
}

// Mapped boxes that crowd the gate.
export const MODELS = [[2357.7, 1536.5], [2347.3, 1547.5], [2330, 1548.5]].map((at) => ({ at, draw: () => {} }));
// The zoo's mapped outline as grass, cut at the edges of the 400 m tiles.
const LAWNS = [
  [[2244, 1600], [2395, 1600], [2350, 1489], [2250, 1507], [2242, 1574]],
  [[2251, 1672], [2274, 1706], [2356, 1756], [2400, 1764], [2400, 1612], [2395, 1600], [2244, 1600]],
  [[2434, 1771], [2472, 1786], [2500, 1784], [2521, 1818], [2544, 1895], [2558, 1920], [2590, 1956], [2568, 2000], [2800, 2000], [2800, 1874], [2757, 1868], [2682, 1842], [2663, 1828], [2401, 1615], [2400, 1612], [2400, 1764]],
  [[2562, 2012], [2538, 2076], [2498, 2139], [2479, 2178], [2659, 2261], [2694, 2273], [2746, 2278], [2777, 2268], [2800, 2253], [2800, 2000], [2568, 2000]],
  [[2853, 1881], [2800, 1874], [2800, 2000], [2858, 2000]],
  [[2818, 2241], [2906, 2156], [2859, 2012], [2858, 2000], [2800, 2000], [2800, 2253]],
];
export const SCENES = [
  { at: [2343, 1562], draw: gate },
  { at: [2373, 1701], draw: aviary },
  { at: [2511, 1731], draw: crocodiles },
  ...[[2300, 1550], [2350, 1650], [2600, 1900], [2700, 2100], [2820, 1950], [2830, 2100]].map((at, i) => ({ at, draw: () => {}, lawns: [LAWNS[i]] })),
  ...HOMES.map((h, i) => ({ at: [h[2], h[3]], draw: home(h, i) })),
];
