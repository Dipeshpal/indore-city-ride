import { box, devotee } from "./khajrana.js";
import { tools } from "./vijaynagar.js";

// Chappan Dukan, the food street of New Palasia: two rows of small eateries, a
// paved walk under blue sails and a planted plaza. The layout follows aerial
// photos and street photos of 2022 and 2025. Names are places marked there on
// public maps; which unit each one has, and the menus, are guesses.
const STEEL = 0x9aa3a8, DARK = 0x2a2e31, SAIL = 0x4f8fb0, WOOD = 0x9a6b42, GREEN = 0x4c7a3a,
  // Fronts of both rows, left to right as seen from the walk.
  WEST = [[3044.5, -647], [3027, -728]], EAST = [[3052.5, -729], [3066, -664]],
  FOOD = [
    ["Johny Hot Dog", 0xc4262e], ["Agrawal Namkeen", 0xd98a1a], ["Prakash Namkeen", 0x1f6f4a], ["Sharma's Sanchi Point", 0x24599c], ["56 Dukaan", 0xb8322a], ["पोहा जलेबी", 0xe0a020],
    ["Vijay Chaat House", 0x7d2430], ["गराडू · भुट्टे का कीस", 0x2f7d5a], ["Indori Sev", 0xd9622c], ["कचौरी समोसा", 0x8a3a6a],
  ],
  SWEET = [
    ["London Chaiwala", 0x3a2c22], ["Ramesh Masala Dosa", 0xc4262e], ["Foodons", 0xe0702a], ["Frullato", 0xd24a86], ["Wow! Momo", 0xe3b02c], ["Rarish Kunafas", 0x8a5a2c], ["Cool Uncle", 0x2f7fb0], ["Madhuram Sweets", 0x9c2b2b], ["Aj Sandwich", 0x2f8a57],
  ];

function row([a, b], names) {
  return (k, signs) => {
    const { front } = tools(k, signs), f = front(a, b), { ring, quad, light } = k, n = names.length, w = f.L / n;
    f.box(0, f.L, 0, 4.4, -5, 4.9, 0xd8cdb8);
    f.box(-0.1, f.L + 0.1, 4.4, 0.35, -5.1, 5.6, 0x6f6a62);
    names.forEach(([name, color], i) => {
      const u = i * w, m = u + w / 2, at = (q, y, out) => f.at(u + q, y, out);
      f.box(u, u + 0.25, 0, 4.4, 0, 0.35, 0xefe7d6);
      f.panel(u + 0.25, u + w, 0.1, 3.2, 0.02, [0x5a4030, 0x3a4a50, 0x6a4a3a][i % 3]);
      // Lit back wall, menu boards and shelves.
      f.panel(u + 0.5, u + w - 0.3, 2.3, 3.1, 0.04, 0xf6e7b8);
      for (let j = 0; j < 4; j++) f.panel(u + 0.6 + (j * (w - 1.1)) / 4, u + 0.5 + ((j + 1) * (w - 1.1)) / 4, 1.5, 2.15, 0.05, [0xc4262e, 0xf0b52a, 0x2f7d5a, 0xe7e2d4][(i + j) % 4]);
      f.board(name, m, 3.85, w - 0.5, 0.95, color, 0.5);
      // Counter with pans, jars and a tawa.
      f.box(u + 0.6, u + w - 1.6, 0, 0.95, 0.5, 0.75, i % 2 ? STEEL : 0xc9b08a);
      f.box(u + 0.55, u + w - 1.55, 0.95, 0.06, 0.45, 0.85, 0xe4e6e6);
      const long = w - 2.6;
      for (let j = 0; j < 4; j++) {
        const [x, , z] = at(1.1 + (j * long) / 3.4, 0, 0.88);
        if ((i + j) % 3 === 2) ring(x, z, 1.01, 0.42, [[0, 0.9], [0.05, 1], [0.06, 0.96]], DARK, 14);
        else {
          ring(x, z, 1.01, 0.3, [[0, 0.7], [0.2, 1], [0.22, 1.04], [0.2, 0.94]], 0xd5d8da, 12);
          ring(x, z, 1.15, 0.27, [[0, 1], [0.08, 0.6], [0.12, 0]], [0xf0c02a, 0xe08a2a, 0xf6ecd0, 0xb8522a, 0x7aa03a][(i * 2 + j) % 5], 10);
        }
      }
      // Glass case of sweets and snacks beside the counter.
      f.box(u + w - 1.45, u + w - 0.35, 0, 0.55, 0.4, 0.8, WOOD);
      for (const y of [0.6, 0.95, 1.3]) for (let j = 0; j < 4; j++) f.box(u + w - 1.4 + j * 0.26, u + w - 1.2 + j * 0.26, y, 0.16, 0.5, 0.55, [0xf0a02a, 0xf6e3c0, 0xc9662c, 0x9cc06a][(i + j + Math.round(y * 3)) % 4]);
      k.curtain(at(w - 1.45, 0.55, 1.2), at(w - 0.35, 0.55, 1.2), at(w - 0.35, 1.7, 1.2), at(w - 1.45, 1.7, 1.2), 0xb8ccd0);
      f.box(u + w - 1.5, u + w - 0.3, 1.7, 0.08, 0.35, 0.9, STEEL);
      // Striped awning.
      for (let j = 0; j < 8; j++) {
        const s = (j * w) / 8, t = ((j + 1) * w) / 8;
        quad(at(s, 3.35, 0.4), at(t, 3.35, 0.4), at(t, 2.85, 2.1), at(s, 2.85, 2.1), j % 2 ? 0xf2ece0 : color);
        quad(at(s, 2.85, 2.1), at(t, 2.85, 2.1), at(t, 2.6, 2.12), at(s, 2.6, 2.12), j % 2 ? 0xf2ece0 : color);
      }
      const [x, , z] = at(w / 2, 0, 0.32);
      devotee(k, x, z, Math.atan2(f.at(0, 0, 1)[0] - f.at(0, 0, 0)[0], f.at(0, 0, 1)[2] - f.at(0, 0, 0)[2]), i * 2, 0.12);
      if (i % 2 === 0) light(...at(w / 2, 2.7, 1.2));
    });
  };
}

// Point along the walk: t from the MG Road end, w metres to the right.
const DIR = [-0.211, -0.9775], walk = (t, w) => [3050.5 + DIR[0] * t + 0.9775 * w, -640 + DIR[1] * t - 0.211 * w];

function plaza(k, signs) {
  const { quad, solid, ring, light, clear } = k, { front } = tools(k, signs);
  // Patterned paving between the rows.
  for (let t = -14; t < 92; t += 2) for (let w = -5; w < 17; w += 2) {
    const [x, z] = walk(t + 1, w + 1), p = (a, b) => { const [u, v] = walk(t + a, w + b); return [u, 0.05, v]; };
    if (t > 88 && w > 8) continue;
    if (Math.hypot(x, z) > 0) quad(p(0, 0), p(2, 0), p(2, 2), p(0, 2), w < 3 ? ((t / 2) % 4 ? 0xb9a58c : 0x9c5a44) : ((t + w) / 2) % 2 ? 0xc4bcae : 0xb2aa9c);
  }
  // Blue sails on slanting masts above the walk.
  for (const [from, to] of [[2, 22], [26, 42], [50, 86]]) {
    const n = Math.round((to - from) / 9), step = (to - from) / n;
    for (let i = 0; i < n; i++) {
      const s = from + i * step, e = s + step, c = (t, w, y) => { const [x, z] = walk(t, w); return [x, y, z]; };
      const low = 4.1, high = 5.6, mid = c((s + e) / 2, -0.6, 4.75);
      const ringPts = [c(s, -4, low), c(s, 2.8, high), c(e, 2.8, low), c(e, -4, high)];
      ringPts.forEach((p, j) => k.face(p, ringPts[(j + 1) % 4], mid, i % 2 ? SAIL : 0x5f9fc0));
      for (const [t, w, y] of [[s, -4.2, i % 2 ? high : low + 0.6], [s, 3.1, high]]) {
        const [x, z] = walk(t, w);
        if (clear(x, z, 0.3)) solid(box(x - 0.07, x + 0.07, z - 0.07, z + 0.07), y + 0.3, 0xe8ecee);
      }
    }
  }
  // Raised planters with benches, tables and visitors.
  for (let i = 0; i < 8; i++) {
    const t = 6 + i * 9.6, [x, z] = walk(t, 9.4 - (i % 2) * 2.2);
    if (!clear(x, z, 1.6)) continue;
    if (i % 2) {
      ring(x, z, 0, 0.12, [[0, 3], [0.06, 3], [0.08, 1], [0.95, 1]], STEEL, 8);
      ring(x, z, 0.95, 0.75, [[0, 0.95], [0.04, 1], [0.07, 1], [0.07, 0]], 0xb8322a, 14);
      ring(x + 0.2, z, 1.02, 0.14, [[0, 0.8], [0.05, 1], [0.06, 0]], 0xf4f2ea, 8);
      devotee(k, x - 1.05, z, Math.PI / 2, i);
      devotee(k, x + 1.05, z + 0.2, -Math.PI / 2, i + 1);
    } else {
      ring(x, z, 0, 1.9, [[0, 1], [0.5, 1], [0.5, 0.82], [0.42, 0.82]], 0xcfc3ae, 16);
      ring(x, z, 0.4, 1.55, [[0, 1], [0.2, 0.9], [0.35, 0.5], [0.42, 0]], GREEN, 12);
      for (let j = 0; j < 7; j++) ring(x + Math.cos(j) * 0.9, z + Math.sin(j) * 0.9, 0.6, 0.13, [[0, 0.6], [0.14, 1], [0.24, 0]], [0xe0465a, 0xf0c22a, 0xf2f0ea][j % 3], 6);
      light(x, 2.4, z);
    }
  }
  // Big standing letters and steel bollards at the MG Road end.
  const [ax, az] = walk(-13, 1), [bx, bz] = walk(-13, 11), sign = front([ax, az], [bx, bz]);
  sign.box(0, 10, 0, 0.55, -0.5, 1, 0x8d8579);
  sign.board("छप्पन 56", 5, 1.75, 8.6, 2.2, 0x24282b, 0.2);
  const arch = front(walk(-15.5, -4.4), walk(-15.5, 0.2));
  for (const u of [0.15, arch.L - 0.15]) arch.box(u - 0.15, u + 0.15, 0, 4.3, -0.15, 0.3, 0xb8322a);
  arch.board("56 DUKAN", arch.L / 2, 4.5, arch.L + 0.6, 0.9, 0xb8322a, 0.2);
  for (let w = 1.5; w < 16; w += 1.5) {
    const [x, z] = walk(-16.5, w);
    if (clear(x, z, 0.25)) ring(x, z, 0, 0.11, [[0, 1], [0.8, 1], [0.86, 0.7], [0.88, 0]], STEEL, 8);
  }
  // A cart selling jaleba, the giant jalebi, at the far end.
  const [jx, jz] = walk(80, 8);
  if (clear(jx, jz, 1.6)) {
    solid(box(jx - 1.2, jx + 1.2, jz - 0.6, jz + 0.6), 0.9, 0xb8322a, 0.35);
    for (const s of [-0.8, 0.8]) for (const d of [-0.66, 0.66]) quad([jx + s - 0.35, 0, jz + d], [jx + s + 0.35, 0, jz + d], [jx + s + 0.35, 0.7, jz + d], [jx + s - 0.35, 0.7, jz + d], DARK);
    for (const r of [0.16, 0.28, 0.4]) ring(jx - 0.5, jz, 1.26, r, [[0, 1.12], [0.06, 1.12], [0.08, 0.95], [0, 0.88]], 0xf08a1a, 14);
    solid(box(jx - 1.25, jx + 1.25, jz - 0.65, jz + 0.65), 0.08, 0xf0b52a, 2.5);
    for (const a of [-1.15, 1.15]) solid(box(jx + a - 0.04, jx + a + 0.04, jz - 0.04, jz + 0.04), 1.3, STEEL, 1.25);
    signs.add("इंदौरी जलेबा", jx, 2.32, jz + 0.67, 0, 1, 2.2, 0.36, 0xb8322a);
    light(jx, 2.4, jz);
  }
  for (let i = 0; i < 14; i++) {
    const [x, z] = walk(3 + ((i * 17) % 82), -2.4 + ((i * 7) % 5) * 1.1);
    if (clear(x, z, 0.5)) devotee(k, x, z, i * 1.9, i);
  }
}

export const REPLACES = [[3022, -692], [3016, -721], [3050, -742]];
export const MODELS = [];
export const SCENES = [
  { at: [3030, -700], draw: row(WEST, FOOD) },
  { at: [3060, -700], draw: row(EAST, SWEET) },
  { at: [3046, -690], draw: plaza, trees: [[3055.5, -640, 9], [3051, -668, 8], [3046, -700, 8], [3041, -722, 9], [3059, -655, 7]],
    // Nothing grows in front of the letters and the red gate.
    bare: [[[3034, -600], [3082, -608], [3076, -640], [3034, -636]]] },
];
