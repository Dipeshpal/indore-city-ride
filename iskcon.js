import { box, devotee, finial, garland, spire } from "./khajrana.js";
import { tools } from "./vijaynagar.js";

// ISKCON Radha Govind Temple at Nipania: the white temple behind its street wall,
// the free-standing gate, and the large new temple that was being built. The wall,
// the spire and the gate follow Street View of October 2025. The new temple is
// known only from an aerial photo, so its walls are left as bare concrete.
const WHITE = 0xf1eee6, SHADE = 0xd5d0c4, RED = 0xb8323a, CONCRETE = 0xb3ada1, DUST = 0xc8b99c, TIN = 0x6d777a, DARK = 0x2b3134, SAFFRON = 0xe88a24, YELLOW = 0xf0cf3e, BLUE = 0x23407c;

function temple(k, signs) {
  const { solid, quad, light, face } = k, { front } = tools(k, signs);
  // Long low rooms on the lane: windows, posters and a corrugated edge.
  const S = -4252.8;
  solid(box(7834, 7856, -4259.5, S), 3.3, WHITE);
  const f = front([7834, S], [7856, S]);
  f.box(-0.1, f.L + 0.1, 3.3, 0.25, -0.2, 0.5, SHADE);
  f.box(0, f.L, 0, 0.4, 0, 0.1, SHADE);
  for (let i = 0; i < 5; i++) {
    const u = 2 + i * 4.3;
    f.panel(u, u + 1.5, 1, 2.6, 0.04, DARK);
    for (let q = 0.25; q < 1.5; q += 0.25) f.box(u + q - 0.015, u + q + 0.015, 1, 1.6, 0.04, 0.05, 0xd9d9d4);
    if (i === 4) continue;
    // Posters: a flute, a lotus, a feast. No words that the photo does not show.
    f.panel(u + 1.9, u + 3.6, 0.8, 2.8, 0.05, i % 2 ? 0x2a211c : YELLOW);
    f.panel(u + 2.1, u + 3.4, 1.7, 2.6, 0.07, i % 2 ? 0xd9902e : 0x2d6a8e);
    f.panel(u + 2.1, u + 3.4, 1.1, 1.4, 0.07, i % 2 ? 0xe9dfc8 : RED);
  }
  const e = front([7856, S], [7856, -4259.5]);
  e.panel(2.2, 3.6, 0, 2.3, 0.04, 0x37505c);
  e.board("ISKCON INDORE", 3.2, 2.85, 4.4, 0.55, BLUE, 0.2);
  // Dining hall under dark sheets.
  solid(box(7834, 7846, -4271, -4259.8), 3.8, WHITE);
  for (const s of [-1, 1]) quad([7833.6, 3.8, -4265.4 + s * 6], [7846.4, 3.8, -4265.4 + s * 6], [7846.4, 5.2, -4265.4], [7833.6, 5.2, -4265.4], s > 0 ? TIN : 0x5f686b);
  for (const x of [7833.8, 7846.2]) face([x, 3.8, -4271.2], [x, 3.8, -4259.6], [x, 5.2, -4265.4], WHITE);

  // High street wall with the round emblem, the door and the welcome board.
  solid(box(7820.5, 7834, -4254.2, -4253.8), 4.2, WHITE);
  solid(box(7826.6, 7831, -4254.25, -4253.75), 2.8, WHITE, 4.2);
  const w = front([7820.5, -4253.8], [7834, -4253.8]), y = 5.9;
  for (let i = 0; i < 20; i++) {
    const q = (t, r) => w.at(8.6 + r * Math.cos((t * Math.PI) / 10), y + r * Math.sin((t * Math.PI) / 10), 0.12);
    quad(q(i, 1.05), q(i + 1, 1.05), q(i + 1, 1.2), q(i, 1.2), SHADE);
  }
  for (let i = 0; i < 7; i++) {
    // Lotus petals inside the ring.
    const a = Math.PI * (0.1 + (i * 0.8) / 6), c = Math.cos(a), s = Math.sin(a);
    face(w.at(8.6 - s * 0.14, y - 0.5 + c * 0.14, 0.13), w.at(8.6 + s * 0.14, y - 0.5 - c * 0.14, 0.13), w.at(8.6 + c * 0.85, y - 0.5 + s * 0.95, 0.13), i % 2 ? SHADE : 0xe3dccb);
  }
  w.box(-0.1, w.L + 0.1, 4.2, 0.14, -0.4, 0.5, RED);
  w.panel(11.4, 12.7, 0.3, 3, 0.04, 0x27302c);
  w.box(11.2, 12.9, 3, 0.18, 0, 0.9, WHITE);
  w.box(11.3, 12.8, 0, 0.3, 0, 0.7, CONCRETE);
  w.panel(9.4, 10.5, 1.2, 2.6, 0.05, BLUE);
  const board = front(w.flat(5.8, 1), w.flat(7.8, 1));
  board.box(0, 2, 1, 2.2, -0.06, 0.1, YELLOW);
  board.board("WELCOME TO", 1, 2.85, 1.7, 0.3, 0x8a7a1c, 0.08);
  board.board("ISKCON", 1, 1.85, 1.7, 0.42, RED, 0.08);
  board.board("INDORE", 1, 1.35, 1.7, 0.36, BLUE, 0.08);
  for (const u of [0.1, 1.9]) board.box(u - 0.04, u + 0.04, 0, 1, -0.05, 0.08, DARK);
  light(...w.at(7, 3.8, 1));

  // Shrine: white cube with red bands, a pierced rail and the ribbed spire.
  const cx = 7829, cz = -4264.5, r = 4.2;
  solid(box(cx - r, cx + r, cz - r, cz + r), 5.4, WHITE);
  for (const [a, b] of [[[cx - r, cz + r], [cx + r, cz + r]], [[cx + r, cz + r], [cx + r, cz - r]], [[cx + r, cz - r], [cx - r, cz - r]], [[cx - r, cz - r], [cx - r, cz + r]]]) {
    const g = front(a, b);
    g.box(-0.3, g.L + 0.3, 5.1, 0.36, 0, 0.4, RED);
    g.box(-0.1, g.L + 0.1, 5.46, 0.14, -0.2, 0.4, WHITE);
    g.box(-0.1, g.L + 0.1, 6.5, 0.14, -0.2, 0.4, WHITE);
    for (let u = 0.1; u < g.L; u += 0.7) { g.box(u, u + 0.12, 5.6, 0.9, -0.1, 0.12, WHITE); quad(g.at(u + 0.12, 5.6, -0.04), g.at(u + 0.22, 5.6, -0.04), g.at(u + 0.7, 6.5, -0.04), g.at(u + 0.6, 6.5, -0.04), WHITE); }
    g.arch(g.L / 2 - 1.3, g.L / 2 + 1.3, 1.9, 3.2, 4.4, 0.2, 0.2, WHITE, 5, RED);
    g.panel(g.L / 2 - 1.2, g.L / 2 + 1.2, 0.2, 3, 0.05, 0x5b2a1e);
  }
  spire(k, cx, cz, 5.5, 3.1, 8.6, 3);
  for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) spire(k, cx + a * 3.6, cz + b * 3.6, 6.6, 0.55, 1.9, 0);

  // Residence to the west.
  solid(box(7806, 7818.5, -4282, -4263), 6.8, 0xe6e1d6);
  for (const g of [front([7806, -4263], [7818.5, -4263]), front([7818.5, -4263], [7818.5, -4282]), front([7806, -4282], [7806, -4263])]) {
    g.windows(0.8, g.L - 0.8, 1, 5, 3, 3.3, 0.8, 1.4);
    for (const h of [3.2, 6.6]) g.box(-0.1, g.L + 0.1, h, 0.25, 0, 0.6, RED);
  }
}

// Three arches under a stepped pyramid, facing the lane.
function gate(k) {
  const { solid, face, light } = k, { front } = tools(k, null), x0 = 7860.5, x1 = 7876, z = -4284, D = 2.6, H = 6.6, piers = [[0, 1.3], [4.3, 5.6], [9.9, 11.2], [14.2, 15.5]];
  for (const f of [front([x0, z], [x1, z]), front([x1, z - D], [x0, z - D])]) {
    for (const [a, b, spring, crown] of [[1.3, 4.3, 3.5, 4.9], [5.6, 9.9, 3.7, 5.7], [11.2, 14.2, 3.5, 4.9]]) {
      f.arch(a, b, spring, crown, H, 0, 0.5, WHITE, 0, SHADE);
      f.box(a - 0.1, b + 0.1, H - 0.5, 0.14, 0, 0.16, SHADE);
    }
    for (const [a, b] of piers) {
      f.box(a, b, 3, H - 3, -0.5, 0.5, WHITE);
      for (const [y, h, d] of [[0, 0.5, 0.3], [0.5, 0.2, 0.16], [2.9, 0.18, 0.2], [3.3, 0.3, 0.26], [H - 0.35, 0.35, 0.34]]) f.box(a - d * 0.6, b + d * 0.6, y, h, 0, d, WHITE);
      f.panel(a + 0.25, b - 0.25, 0.9, 2.7, 0.03, SHADE);
      f.panel(a + 0.35, b - 0.35, 1, 2.6, 0.05, WHITE);
    }
    f.box(-0.5, f.L + 0.5, H, 0.3, -0.4, 1.1, WHITE);
    f.box(-0.3, f.L + 0.3, H + 0.3, 0.7, -0.4, 0.6, WHITE);
    f.box(-0.6, f.L + 0.6, H + 1, 0.22, -0.4, 1.2, SHADE);
    for (let u = 0.2; u < f.L; u += 0.62) f.box(u, u + 0.3, H + 0.45, 0.4, 0.2, 0.08, SHADE);
  }
  for (const [a, b] of piers) solid(box(x0 + a, x0 + b, z - D, z), H, WHITE);
  solid(box(x0, x1, z - D, z), 0.3, SHADE, H + 0.9);
  // Pyramid of eight steps over the middle, with small ones at the ends.
  const mx = (x0 + x1) / 2, mz = z - D / 2;
  for (let i = 0; i < 8; i++) { const t = 1 - i / 8.6; solid(box(mx - 3.4 * t, mx + 3.4 * t, mz - 1.9 * t, mz + 1.9 * t), 0.36, i % 2 ? SHADE : WHITE, H + 1.2 + i * 0.36); }
  finial(k, mx, mz, H + 4.05, 0.2);
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const t = 1 - i / 4.4; solid(box(mx + s * 6.6 - 1 * t, mx + s * 6.6 + 1 * t, mz - t, mz + t), 0.3, i % 2 ? SHADE : WHITE, H + 1.2 + i * 0.3); }
  for (const [a, b] of [[x0 + 1.3, x0 + 4.3], [x0 + 5.6, x0 + 9.9], [x0 + 11.2, x0 + 14.2]]) garland(face, [a, 3.6, z + 0.1], [b, 3.6, z + 0.1], -0.9);
  light(mx, 4.6, z + 0.5);
}

// The new temple as a bare frame, its dome of concrete and three spires begun.
function rising(k) {
  const { solid, quad, ring, light } = k, { front } = tools(k, null), x0 = 7820, x1 = 7851.5, z0 = -4330, z1 = -4298.5, H = 13.5;
  solid(box(x0, x1, z0, z1), 1.2, CONCRETE);
  solid(box(x0 + 1, x1 - 1, z0 + 1, z1 - 1), H - 1.2, 0xa79f92, 1.2);
  quad([x0 + 1.5, H + 0.05, z0 + 1.5], [x1 - 1.5, H + 0.05, z0 + 1.5], [x1 - 1.5, H + 0.05, z1 - 1.5], [x0 + 1.5, H + 0.05, z1 - 1.5], DUST);
  for (const f of [front([x0, z1], [x1, z1]), front([x1, z1], [x1, z0]), front([x1, z0], [x0, z0]), front([x0, z0], [x0, z1])]) {
    const n = 7, w = f.L / n;
    for (let i = 0; i <= n; i++) f.box(Math.max(0, i * w - 0.45), Math.min(f.L, i * w + 0.45), 1.2, H - 1.2, -1.02, 1.02, CONCRETE);
    for (const y of [6.8, H - 0.6]) f.box(-0.2, f.L + 0.2, y, 0.6, -1.02, 1.3, CONCRETE);
    f.box(-0.3, f.L + 0.3, H, 1, -0.4, 0.5, CONCRETE);
    for (let i = 0; i < n; i++) for (const y of [1.6, 7.7]) f.panel(i * w + 0.9, (i + 1) * w - 0.9, y, y + 4.2, -0.96, 0x57534c);
  }
  // Wide steps on the east side.
  for (let i = 0; i < 6; i++) solid(box(x1, x1 + 3 - i * 0.5, -4319, -4309.5), 0.2 * (i + 1), i % 2 ? 0xbcb5a8 : CONCRETE);
  for (const [a, b] of [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]) solid(box(a - 1, a + 1, b - 1, b + 1), 1.6, WHITE, H + 1);
  // Eight-sided dome.
  ring(7838.5, -4314.5, H, 6.6, [[0, 1], [1.6, 1], [1.6, 1.08], [2, 1.08], [2, 0.98], [3.4, 0.9], [4.8, 0.72], [6, 0.46], [6.8, 0.18], [7, 0.1], [8, 0.06], [8.2, 0]], 0xa29b8e, 8);
  // Three spires begun over the altars, with rods standing out.
  for (const z of [-4322, -4315, -4308]) {
    ring(7828, z, H, 3, [[0, 1], [1.2, 0.98], [2.6, 0.86], [4, 0.66], [5.2, 0.42], [5.8, 0.3], [5.8, 0]], 0xcfcabf, 8);
    for (let i = 0; i < 6; i++) solid(box(7828 + 0.6 * Math.cos(i) - 0.02, 7828 + 0.6 * Math.cos(i) + 0.02, z + 0.6 * Math.sin(i) - 0.02, z + 0.6 * Math.sin(i) + 0.02), 1.2, 0x6b4a38, H + 5.6);
  }
  light(7853, 5, -4314);
}

// Court between the lane and the new temple: gravel, blocks of stone, flags,
// a prasad stall and visitors.
function court(k, signs) {
  const { quad, solid, clear, light } = k, { front } = tools(k, signs), flat = (x0, x1, z0, z1, y, c) => quad([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], c);
  flat(7857, 7880, -4284, -4250, 0.03, 0xb3a68e);
  flat(7853, 7878, -4322, -4287, 0.03, 0xc0b194);
  flat(7853, 7862, -4319, -4309, 0.05, 0xd2a898);
  // Precast wall by the lane, open for the drive.
  for (const [a, b] of [[7857.5, 7862], [7871, 7880]]) {
    const f = front([a, -4251.4], [b, -4251.4]);
    for (let u = 0; u < f.L - 0.2; u += 1.9) if (clear(...f.flat(u, 0), 0.5) && clear(...f.flat(Math.min(f.L, u + 1.9), 0), 0.5)) {
      f.box(u, Math.min(f.L, u + 1.9), 0, 1.3, -0.06, 0.12, WHITE);
      f.box(u - 0.09, u + 0.09, 0, 1.45, -0.1, 0.2, SHADE);
      for (const y of [0.42, 0.86]) f.panel(u, Math.min(f.L, u + 1.9), y, y + 0.03, 0.07, SHADE);
    }
  }
  for (const [x, z, w, d] of [[7856, -4305, 2, 1.2], [7859, -4304, 1.6, 1.2], [7857.5, -4302, 2.2, 1], [7861.5, -4306, 1.4, 1.4]]) if (clear(x, z, 1.2)) { solid(box(x - w / 2, x + w / 2, z - d / 2, z + d / 2), 0.7, 0xe4ded2); solid(box(x - w / 2 + 0.2, x + w / 2 - 0.1, z - d / 2, z + d / 2 - 0.1), 0.5, WHITE, 0.72); }
  for (const [x, z] of [[7859.4, -4281.6], [7877, -4281.6], [7858.5, -4256], [7879, -4262]]) if (clear(x, z, 0.4)) {
    k.ring(x, z, 0, 0.05, [[0, 1.6], [0.2, 1], [5.4, 0.8]], 0x8a6a4a, 6);
    quad([x, 5.3, z], [x, 4.4, z], [x + 1.4, 4.2, z + 0.3], [x + 1.4, 5.1, z + 0.3], SAFFRON);
    light(x, 5, z);
  }
  // Stall for prasad and books.
  const s = front([7859, -4271], [7859, -4275.5]);
  s.box(0.2, s.L - 0.2, 0, 0.95, -0.6, 0.6, RED);
  for (const u of [0.1, s.L - 0.1]) s.box(u - 0.05, u + 0.05, 0, 2.7, -0.05, 0.1, 0x8a6a4a);
  quad(s.at(-0.3, 3, -1.4), s.at(s.L + 0.3, 3, -1.4), s.at(s.L + 0.3, 2.5, 0.9), s.at(-0.3, 2.5, 0.9), SAFFRON);
  s.board("प्रसाद", s.L / 2, 2.35, 2.2, 0.45, RED, 0.7);
  for (let i = 0; i < 8; i++) k.ring(...s.flat(0.6 + i * 0.45, -0.3), 0.95, 0.17, [[0, 1], [0.08, 0.9], [0.18, 0]], i % 3 ? 0xf0b040 : 0xe9e2d2, 8);
  for (const [x, z, a, i] of [[7861.6, -4273, -1.4, 1], [7862.3, -4275, -1.7, 4], [7867, -4279, 3, 3], [7869.4, -4280, 2.8, 6], [7866, -4292, 0.2, 5], [7863, -4300, -1, 2], [7872, -4270, 2.4, 7], [7822.6, -4251.9, 0.3, 8], [7865, -4263, 0.5, 0]]) if (clear(x, z, 0.35)) devotee(k, x, z, a, i);
}

export const MODELS = [[7852, -4265], [7811, -4262], [7868, -4283], [7835, -4306], [7854, -4289]].map((at) => ({ at, draw() {} }));
export const SCENES = [
  { at: [7829, -4264], draw: temple, bare: [[[7803, -4284], [7882, -4284], [7882, -4250], [7803, -4250]]] },
  { at: [7868, -4284], draw: gate },
  { at: [7836, -4314], draw: rising, bare: [[[7816, -4333], [7880, -4333], [7880, -4286], [7816, -4286]]] },
  { at: [7869, -4283], draw: court },
];
