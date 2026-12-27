import { box } from "./khajrana.js";
import { letters } from "./busstand.js";
import { tools } from "./vijaynagar.js";

// Mahatma Gandhi Memorial Medical College on Old A.B. Road: a white front with a
// round window between stepped wings, its name in letters on the roof, and the
// long hospital blocks behind. The plan follows an aerial photo, the front Street
// View of November 2025. The sides and the back were not seen and stay plain.
const WHITE = 0xe9e5da, TILE = 0xd8d3c6, GREY = 0xb5b0a4, OLD = 0xc9c1b0, RED = 0x9c2f33, PINK = 0xb9796a, DARK = 0x2c3336, GLASS = 0x38505a,
  X = 2872, MID = 403;

function college(k, signs) {
  const { solid, quad, face, ring, light } = k, { front } = tools(k, signs);
  // Blocks behind, with rows of windows and ledges over them.
  const plain = (x0, x1, z0, z1, h, c = OLD) => {
    solid(box(x0, x1, z0, z1), h, c);
    for (const f of [front([x0, z1], [x1, z1]), front([x1, z1], [x1, z0]), front([x1, z0], [x0, z0]), front([x0, z0], [x0, z1])]) {
      for (let y = 0; y + 3.4 <= h + 0.3; y += 3.5) {
        f.windows(1, f.L - 1, y + 1, y + 1.1, 3.4, 3.4, 0.8, 1.4);
        f.box(0, f.L, y + 2.7, 0.12, 0, 0.5, GREY);
      }
      f.box(-0.1, f.L + 0.1, h, 0.7, -0.2, 0.3, c);
    }
  };
  plain(2806, 2834, 328, 461, 17.5);
  plain(2790, 2806, 328, 364, 17.5);
  plain(2782, 2806, 379, 405, 14);
  plain(2780, 2806, 421, 461, 17.5);
  plain(2834, 2866, 332, 362, 10.5);
  plain(2834, 2866, 434, 460, 10.5);
  plain(2834, 2858, 412, 420, 7);
  // Lecture hall with a ridged roof in the court.
  solid(box(2834, 2859, 388, 407), 7, OLD);
  for (const s of [-1, 1]) quad([2833.6, 7, 397.5 + s * 10], [2859, 7, 397.5 + s * 10], [2859, 9.6, 397.5], [2833.6, 9.6, 397.5], s > 0 ? 0x857d70 : 0x766f63);
  face([2833.6, 7, 387.5], [2833.6, 7, 407.5], [2833.6, 9.6, 397.5], OLD);
  // Tanks on the roof.
  for (const [x, z] of [[2812, 335], [2824, 350], [2815, 440], [2826, 452], [2795, 430]]) ring(x, z, 17.5, 1, [[0, 1], [1.5, 1], [1.7, 0.7], [1.8, 0.2]], 0x24292c, 12);

  // The front block, 66 m long. u runs from south to north.
  const f = front([X, MID + 33], [X, MID - 33]), H = 10.8;
  solid(box(2858, X, MID - 33, MID + 33), H, WHITE);
  // Smooth middle, faced with white tiles, a little higher than the rest.
  const m = 33, half = 9;
  f.box(m - half, m + half, 0, H + 1.3, 0, 1.6, WHITE);
  for (let y = 0.8; y < H + 1.2; y += 0.8) f.panel(m - half, m + half, y, y + 0.035, 1.62, TILE);
  for (let u = m - half; u <= m + half; u += 1.2) f.panel(u, u + 0.03, 0, H + 1.3, 1.62, TILE);
  f.box(m - half - 0.2, m + half + 0.2, H + 1.3, 0.22, 0, 1.9, GREY);
  // Tall recess with the round window and a small arched one below.
  const disc = (r0, r1, y, out, c, from = 0, to = 32) => {
    for (let i = from; i < to; i++) {
      const q = (t, r) => f.at(m + r * Math.cos((t * Math.PI) / 16), y + r * Math.sin((t * Math.PI) / 16), out);
      quad(q(i, r0), q(i + 1, r0), q(i + 1, r1), q(i, r1), c);
    }
  };
  const eye = 8.7;
  f.panel(m - 1.55, m + 1.55, 3.4, eye, 1.66, 0xf4f1e8);
  disc(0, 1.55, eye, 1.66, 0xf4f1e8, 0, 16);
  for (const s of [-1, 1]) f.box(m + s * 1.62 - 0.09, m + s * 1.62 + 0.09, 3.4, eye - 3.4, 1.6, 0.22, WHITE);
  disc(1.53, 1.78, eye, 1.84, WHITE, 0, 16);
  disc(0, 1.28, eye, 1.7, 0x5c7480);
  disc(1.2, 1.42, eye, 1.78, WHITE);
  disc(0.42, 0.52, eye, 1.76, 0xe6e8e6);
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6, p = (r, w) => f.at(m + r * Math.cos(a) - w * Math.sin(a), eye + r * Math.sin(a) + w * Math.cos(a), 1.75);
    quad(p(0.5, -0.035), p(1.22, -0.035), p(1.22, 0.035), p(0.5, 0.035), 0xe6e8e6);
  }
  f.panel(m - 0.75, m + 0.75, 3.9, 5.7, 1.7, GLASS);
  disc(0, 0.75, 5.7, 1.7, GLASS, 0, 16);
  disc(0.72, 0.9, 5.7, 1.78, WHITE, 0, 16);
  for (const u of [m - 0.25, m + 0.25]) f.box(u - 0.03, u + 0.03, 3.9, 1.8, 1.7, 0.05, WHITE);
  f.box(m - 0.95, m + 0.95, 3.75, 0.15, 1.6, 0.4, WHITE);
  // Entrance under a flat canopy.
  f.box(m - 4.4, m + 4.4, 3, 0.35, 1.6, 3.2, WHITE);
  for (const u of [m - 4, m + 3.7]) f.box(u, u + 0.32, 0, 3, 4.2, 0.32, WHITE);
  f.panel(m - 2.6, m + 2.6, 0.3, 2.8, 1.66, 0x4a3426);
  for (const u of [-1.3, 0, 1.3]) f.box(m + u - 0.04, m + u + 0.04, 0.3, 2.5, 1.66, 0.06, 0xd8b87a);
  for (let i = 0; i < 3; i++) f.box(m - 5 - i * 0.4, m + 5 + i * 0.4, 0, 0.36 - i * 0.12, 1.6, 3.6 + i * 0.45, 0xa9705f);
  light(...f.at(m, 2.8, 3));
  // Stepped wings on both sides: a boxed upper floor over a window with a ledge.
  for (const s of [-1, 1]) {
    const a = m + s * half, step = (u0, u1, y, h, out, d, c = WHITE) => f.box(Math.min(a + s * u0, a + s * u1), Math.max(a + s * u0, a + s * u1), y, h, out, d, c);
    step(0, 6, 0, 9.4, 0, 3.4);
    step(0, 6, 6.6, 2.8, 3.4, 0.7);
    step(-0.2, 6.2, 6.35, 0.2, 3.4, 1.4, GREY);
    step(-0.2, 6.2, 2.9, 0.2, 3.4, 1.2, GREY);
    for (const y of [0.9, 4.4]) for (const u of [1.6, 4.4]) {
      const c = a + s * u;
      f.panel(c - 0.85, c + 0.85, y, y + 1.6, 3.43, GLASS);
      f.box(c - 0.03, c + 0.03, y, 1.6, 3.43, 0.05, WHITE);
      f.box(c - 0.85, c + 0.85, y + 0.8, 0.05, 3.43, 0.05, WHITE);
    }
    step(4.8, 5.5, 3.5, 0.55, 3.4, 0.45, 0xd9d9d4);
    // Long rows of windows between fins, up to the end blocks.
    const u0 = 6.4, u1 = 23.6;
    for (const y of [0.9, 4.4, 7.8]) {
      step(u0, u1, y + 1.9, 0.16, 0, 0.9, GREY);
      for (let u = u0 + 0.3; u + 1.8 < u1; u += 2.15) {
        const c = a + s * (u + 0.9);
        f.panel(c - 0.8, c + 0.8, y, y + 1.6, 0.04, GLASS);
        f.box(c - 0.03, c + 0.03, y, 1.6, 0.04, 0.05, WHITE);
        f.box(c + s * 1.05 - 0.12, c + s * 1.05 + 0.12, y - 0.3, 2.2, 0, 0.5, WHITE);
      }
    }
    // End block, rounded towards the garden.
    const z = MID - s * 45, block = [[2866, z + 12], [2880, z + 12], [2884, z + 8], [2885, z], [2884, z - 8], [2880, z - 12], [2866, z - 12]];
    solid(block, 9.8, WHITE);
    for (let i = 0; i + 1 < block.length; i++) {
      const g = front(block[i], block[i + 1]);
      for (const y of [0.9, 4.1, 7.2]) {
        if (g.L > 5) for (let u = 0.8; u + 1.7 < g.L; u += 2.4) { g.panel(u, u + 1.7, y, y + 1.5, 0.05, GLASS); g.box(u + 0.82, u + 0.88, y, 1.5, 0.05, 0.05, WHITE); }
        g.box(-0.1, g.L + 0.1, y + 1.8, 0.14, 0, 0.8, GREY);
      }
      g.box(-0.05, g.L + 0.05, 9.8, 0.7, -0.2, 0.25, WHITE);
    }
    // Solar panels, as seen from above.
    for (let i = 0; i < 5; i++) quad([2869, 10.4, z - 9 + i * 4], [2881, 10.4, z - 9 + i * 4], [2881, 11.5, z - 6 + i * 4], [2869, 11.5, z - 6 + i * 4], 0x33485c);
  }
  // Red letters stand on the roof before a pale panel.
  letters(f, "MAHATMA GANDHI MEMORIAL MEDICAL COLLEGE", { u: m, y: () => H + 1.75, dot: 0.185, out: 1.5, depth: 0.14, color: RED });
  for (let u = m - 16; u <= m + 16.1; u += 4) f.box(u - 0.04, u + 0.04, H, 1.8, 1.3, 0.08, DARK);
  f.box(m - 16.4, m + 16.4, H + 1.62, 0.08, 1.4, 0.2, DARK);
}

// Forecourt with its pierced wall, a bust on a pedestal, beds and the railing in
// the colours of the flag along the road.
function garden({ quad, solid, ring, clear, light }) {
  const flat = (x0, x1, z0, z1, y, c) => quad([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], c);
  flat(2874, 2897, MID - 13, MID + 13, 0.04, 0xb4ab9a);
  flat(2897, 2926, MID - 1.6, MID + 1.6, 0.045, 0xbdb4a4);
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) {
    const z = MID + s * (2.6 + i * 1.8), solidBox = (a, b, c, d, h, y, color) => solid(box(a, b, Math.min(c, d), Math.max(c, d)), h, color, y);
    if (!clear(2897.4, z, 0.6)) continue;
    solidBox(2897.2, 2897.6, z, z + s * 1.8, 0.35, 0, PINK);
    solidBox(2897.2, 2897.6, z, z + s * 1.8, 0.14, 1, PINK);
    solidBox(2897.1, 2897.7, z - 0.16, z + 0.16, 1.3, 0, 0xc9917f);
    for (let q = 0; q < 5; q++) {
      const w = z + s * (0.3 + q * 0.3);
      quad([2897.4, 0.35, w], [2897.4, 0.35, w + 0.07], [2897.4, 1, w + 0.37], [2897.4, 1, w + 0.3], 0xe3d6c6);
      quad([2897.4, 0.35, w + 0.3], [2897.4, 0.35, w + 0.37], [2897.4, 1, w + 0.07], [2897.4, 1, w], 0xe3d6c6);
    }
  }
  // A plain bust: no likeness is meant.
  const bx = 2908, bz = MID + 6;
  ring(bx, bz, 0, 1.9, [[0, 1], [0.3, 1], [0.3, 0.8], [0.6, 0.8], [0.6, 0]], WHITE, 8);
  ring(bx, bz, 0.6, 0.6, [[0, 0.8], [0.9, 1], [1.5, 1.15], [1.6, 1.15], [1.6, 0]], 0x17191b, 8);
  ring(bx, bz, 2.2, 0.36, [[0, 0.8], [0.15, 1.1], [0.35, 0.9], [0.45, 0.34], [0.55, 0.34], [0.62, 0.5], [0.85, 0.52], [0.98, 0.34], [1.03, 0]], 0xf2f0ea, 12);
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) {
    const x = 2901.5 + i * 4, z = MID + s * 3.2;
    if (clear(x, z, 0.8)) ring(x, z, 0, 0.6, [[0, 0.7], [0.35, 1], [0.7, 0.8], [0.95, 0]], i % 2 ? 0x3f6b34 : 0x4f7d3c, 9);
  }
  const road = [[2950, 330], [2944, 365], [2934, 410], [2917, 446], [2911, 484]];
  for (let i = 1; i < road.length; i++) {
    const [a, b] = [road[i - 1], road[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l;
    for (let t = 0; t + 2.4 <= l + 0.3; t += 2.4) {
      const x = a[0] + dx * t, z = a[1] + dz * t, u = x + dx * 2.4, w = z + dz * 2.4, bar = (y, h, c, r = 0.09) => solid([[x - dz * r, z + dx * r], [u - dz * r, w + dx * r], [u + dz * r, w - dx * r], [x + dz * r, z - dx * r]], h, c, y);
      // Open where the path from the door meets the road.
      if (Math.abs(z + dz * 1.2 - MID) < 3.6 || ![0, 1.2, 2.4].every((q) => clear(x + dx * q, z + dz * q, 0.7))) continue;
      bar(0, 0.3, 0xd98a3a, 0.16);
      bar(0.42, 0.16, 0x2f8a48);
      bar(0.74, 0.16, 0xf2f0ea);
      bar(1.06, 0.18, 0xd9682a);
      solid([[x - 0.14, z - 0.14], [x + 0.14, z - 0.14], [x + 0.14, z + 0.14], [x - 0.14, z + 0.14]], 1.2, 0xe8e4da);
    }
  }
  for (const z of [MID - 10, MID + 14]) if (clear(2892, z, 0.4)) {
    ring(2892, z, 0, 0.08, [[0, 2], [0.2, 1], [5, 0.8]], 0x7f878b, 6);
    ring(2892, z, 4.9, 0.25, [[0, 0.4], [0.15, 1], [0.4, 0.9], [0.5, 0]], 0xfff0cc, 10);
    light(2892, 5, z);
  }
}

export const MODELS = [];
export const SCENES = [
  { at: [2860, 380], draw: college, bare: [[[2778, 326], [2890, 330], [2890, 464], [2778, 464]]] },
  { at: [2861, 381], draw: garden, bare: [[[2872, 385], [2932, 385], [2930, 418], [2872, 421]]], lawns: [[[2898, 372], [2926, 372], [2920, 400], [2898, 400]], [[2898, 406], [2919, 406], [2908, 436], [2892, 436]]] },
];
