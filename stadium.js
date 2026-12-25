import { box } from "./khajrana.js";
import { sculptor } from "./monuments.js";
import { tools } from "./vijaynagar.js";

// Holkar Cricket Stadium. The ring of stands follows the mapped outlines and
// aerial photos; seats and roofs follow a Commons photo of 2010 and the aerials.
// Heights and seat patterns are estimates. The gaps between the stands are open,
// so riders can go onto the ground. RAJWADA-DATA.md has the sources.
const X = 2535.5, Z = -700, FIELD = 68, CONCRETE = 0xb9b3a6, PALE = 0xd9d4c8, ROOF = 0xe6e3da, YELLOW = 0xe8c63a, STEEL = 0x9aa3a8, DARK = 0x3a3f44,
  SEATS = [0xe8c63a, 0xe8c63a, 0x2f5fa8, 0xf0ede4],
  DEG = Math.PI / 180,
  // Start and end in degrees clockwise from east, and the kind of roof.
  STANDS = [[20, 136, "sails"], [145, 236, "slats"], [251, 283, "pavilion"], [284, 370, "bands"]];

const spot = (r, a, y) => [X + r * Math.cos(a), y, Z + r * Math.sin(a)];

function stands(k, signs) {
  const { quad, solid, light } = k, { front } = tools(k, signs);
  for (const [from, to, kind] of STANDS) {
    const n = Math.round((to - from) / 3), step = ((to - from) * DEG) / n, base = from * DEG;
    // Quad over an angle range between two radius and height pairs.
    const sweep = (a, b, r0, y0, r1, y1, color) => quad(spot(r0, a, y0), spot(r0, b, y0), spot(r1, b, y1), spot(r1, a, y1), color);
    for (let i = 0; i < n; i++) {
      const a = base + i * step, b = a + step;
      sweep(a, b, 71, 0, 71, 1.3, PALE);
      sweep(a, b, 71, 1.3, 71.4, 1.3, PALE);
      // Lower and upper tiers in rows of coloured seats.
      for (let j = 0; j < 9; j++) {
        const r = 71.4 + j * 0.95, y = 1.1 + j * 0.48, tint = SEATS[(Math.floor(i / 2) + Math.floor(j / 3)) % 4];
        sweep(a, b, r, y, r, y + 0.48, CONCRETE);
        sweep(a, b, r, y + 0.48, r + 0.95, y + 0.48, CONCRETE);
        if (i % 6) sweep(a, b - step * 0.06, r + 0.5, y + 0.5, r + 0.62, y + 0.92, tint);
      }
      sweep(a, b, 80, 5.4, 80, 8.2, DARK);
      sweep(a, b, 79.2, 8.2, 80, 8.2, PALE);
      sweep(a, b, 79.2, 8.2, 79.2, 9.3, i % 4 < 2 ? YELLOW : 0xf4f1e8);
      for (let j = 0; j < 10; j++) {
        const r = 80 + j * 0.95, y = 8.3 + j * 0.62, tint = SEATS[(Math.floor(i / 3) + Math.floor(j / 4) + 1) % 4];
        sweep(a, b, r, y, r, y + 0.62, CONCRETE);
        sweep(a, b, r, y + 0.62, r + 0.95, y + 0.62, CONCRETE);
        if (i % 6) sweep(a, b - step * 0.06, r + 0.5, y + 0.64, r + 0.62, y + 1.06, tint);
      }
      // Outer wall with galleries, and the back of the upper tier.
      sweep(b, a, 90, 0, 90, 4.2, i % 5 === 2 ? DARK : CONCRETE);
      sweep(b, a, 90, 4.2, 90.6, 4.5, PALE);
      sweep(b, a, 90, 4.5, 90, 7.6, 0x5d625f);
      sweep(b, a, 90.3, 4.5, 90.3, 5.5, PALE);
      sweep(b, a, 90, 7.6, 90.6, 7.9, PALE);
      sweep(b, a, 90, 7.9, 90, 15, i % 2 ? PALE : CONCRETE);
      // Roof carried on raking posts.
      const wave = (t) => (kind === "sails" ? 1.1 * Math.abs(Math.sin((t * n * Math.PI) / 4)) : 0), s = i / n, e = (i + 1) / n,
        color = kind === "bands" ? (i % 4 === 1 ? YELLOW : ROOF) : kind === "slats" ? (i % 2 ? 0x6c7276 : ROOF) : kind === "pavilion" ? 0xc9ced1 : ROOF;
      quad(spot(91.5, a, 17.4), spot(91.5, b, 17.4), spot(77, b, 19.2 - wave(e)), spot(77, a, 19.2 - wave(s)), color);
      quad(spot(77, a, 19.2 - wave(s)), spot(77, b, 19.2 - wave(e)), spot(77, b, 18.7 - wave(e)), spot(77, a, 18.7 - wave(s)), kind === "sails" ? PALE : YELLOW);
    }
    for (let i = 0; i <= n; i += 4) {
      const a = base + i * step, c = -Math.sin(a) * 0.18, d = Math.cos(a) * 0.18, bar = (r0, y0, r1, y1) => {
        const p = spot(r0, a, y0), q = spot(r1, a, y1);
        quad([p[0] - c, p[1], p[2] - d], [p[0] + c, p[1], p[2] + d], [q[0] + c, q[1], q[2] + d], [q[0] - c, q[1], q[2] - d], STEEL);
      };
      bar(90, 0, 90.6, 17.4);
      bar(90.6, 15, 80, 18.6);
      bar(89.6, 14.6, 85, 18.1);
      if (i % 8 === 0) light(...spot(82, a, 17.6));
    }
    // Ends of the block.
    for (const [a, s] of [[base, 1], [to * DEG, -1]]) {
      const p = (r, y) => spot(r, a, y), wall = (q) => (s > 0 ? quad(...q, CONCRETE) : quad(...q.toReversed(), CONCRETE));
      wall([p(71, 0), p(80, 0), p(80, 5.4), p(71, 1.3)]);
      wall([p(80, 0), p(90, 0), p(90, 15), p(80, 8.3)]);
    }
  }
  // Pavilion glass, the scoreboard and names on the outside.
  const label = (a, r, y, out, text, w, h, color) => {
    const t = a * DEG, s = out ? 1 : -1, c = spot(r, t, 0), d = [-Math.sin(t) * s, Math.cos(t) * s], f = front([c[0] + (d[0] * w) / 2, c[2] + (d[1] * w) / 2], [c[0] - (d[0] * w) / 2, c[2] - (d[1] * w) / 2]);
    f.board(text, w / 2, y, w, h, color, 0.1);
    return f;
  };
  label(267, 79, 6.8, false, "MADHAVRAO SCINDIA PAVILION", 22, 1.5, 0x24406b);
  label(78, 90.8, 12, true, "HOLKAR CRICKET STADIUM", 30, 2.8, 0x24406b);
  label(190, 90.8, 12, true, "HOLKAR CRICKET STADIUM", 30, 2.8, 0x24406b);
  label(330, 90.8, 12, true, "HOLKAR CRICKET STADIUM", 30, 2.8, 0x24406b);
  label(301, 80.5, 16.2, false, "INDIA   284 - 3   42.1 OVERS", 17, 3.4, 0x14181a);
}

// Turf in mown bands, the square, ropes, sight screens and floodlights.
function ground({ quad, face, ring, solid, light, clear }) {
  const strip = (x0, x1, z0, z1, y, c) => quad([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], c);
  for (let i = -17; i < 17; i++) {
    const x0 = i * 4, x1 = x0 + 4, z = (x) => Math.sqrt(Math.max(0, FIELD ** 2 - x ** 2));
    quad([X + x0, 0.05, Z - z(x0)], [X + x1, 0.05, Z - z(x1)], [X + x1, 0.05, Z + z(x1)], [X + x0, 0.05, Z + z(x0)], i % 2 ? 0x5f9a45 : 0x6fab50);
  }
  const loop = (r0, r1, y, c, n = 96, every = 1) => {
    for (let i = 0; i < n; i += every) quad(spot(r0, (i * 2 * Math.PI) / n, y), spot(r0, ((i + 1) * 2 * Math.PI) / n, y), spot(r1, ((i + 1) * 2 * Math.PI) / n, y), spot(r1, (i * 2 * Math.PI) / n, y), c);
  };
  loop(FIELD, 71, 0.045, 0xb8a98c);
  loop(64.8, 65.05, 0.1, 0xffffff);
  loop(27.3, 27.5, 0.07, 0xffffff, 72, 2);
  strip(X - 15, X + 15, Z - 12, Z + 12, 0.06, 0x83ac58);
  for (let i = -3; i <= 3; i++) strip(X + i * 4 - 1.5, X + i * 4 + 1.5, Z - 10.1, Z + 10.1, 0.07, i ? 0xa8a468 : 0xd2bd8a);
  for (const s of [-1, 1]) {
    strip(X - 1.4, X + 1.4, Z + s * 8.84 - 0.03, Z + s * 8.84 + 0.03, 0.085, 0xffffff);
    strip(X - 1.4, X + 1.4, Z + s * 10.06 - 0.03, Z + s * 10.06 + 0.03, 0.085, 0xffffff);
    for (const w of [-0.11, 0, 0.11]) solid(box(X + w - 0.02, X + w + 0.02, Z + s * 10.06 - 0.02, Z + s * 10.06 + 0.02), 0.71, 0xe8d9a8, 0.07);
    // White sight screens behind both ends.
    solid(box(X - 5, X + 5, Z + s * 69.4 - 0.12, Z + s * 69.4 + 0.12), 5, 0xf4f4f0, 0.5);
  }
  // Perimeter boards, left open at the gates.
  for (let i = 0; i < 72; i++) {
    const a = i * 5 + 1, open = [12, 141, 243].some((g) => Math.abs(((a - g + 540) % 360) - 180) < 8);
    if (open) continue;
    const p = spot(68.6, a * DEG, 0), q = spot(68.6, (a + 4.4) * DEG, 0), c = [0x1f4f9c, 0xd23b34, 0xf0b62a, 0x2f8a57][i % 4];
    quad([p[0], 0.05, p[2]], [q[0], 0.05, q[2]], [q[0], 0.95, q[2]], [p[0], 0.95, p[2]], c);
  }
  // Fielders in white, keeper and batters.
  for (const [r, a, tint] of [[3, 90, 0], [11.5, 85, 1], [12.5, 270, 0], [30, 40, 0], [34, 150, 0], [26, 220, 0], [31, 300, 0], [55, 20, 0], [58, 110, 0], [54, 200, 0], [57, 260, 0], [60, 330, 0], [10, 272, 1]]) {
    const [x, , z] = spot(r, a * DEG, 0), kit = tint ? 0x2f6fc0 : 0xf4f2ea, { oval, rod } = sculptor(face, 9)(x, 0.05, z, Math.atan2(X - x, Z - z), 1.02);
    // Batters stand side on with a bat, fielders wait with bent knees.
    for (const s of [-1, 1]) {
      rod(kit, 0.09, [0.17 * s, 0.05, 0.06], [0.15 * s, 0.48, 0.12]);
      rod(kit, 0.1, [0.15 * s, 0.48, 0.12], [0.1 * s, 0.9, -0.04]);
      oval(0xffffff, 0.17 * s, 0.05, 0.12, 0.07, 0.06, 0.15);
      rod(kit, 0.055, [0.22 * s, 1.34, 0], [0.27 * s, 1.05, 0.2]);
      rod(0x9c6b48, 0.04, [0.27 * s, 1.05, 0.2], [0.1 * s, 0.92, 0.4]);
    }
    oval(kit, 0, 1.14, 0, 0.23, 0.36, 0.15);
    oval(0x9c6b48, 0, 1.6, 0.03, 0.105, 0.135, 0.115);
    oval(tint ? 0x1f3f80 : 0xf4f2ea, 0, 1.69, 0, 0.13, 0.1, 0.14);
    oval(tint ? 0x1f3f80 : 0xf4f2ea, 0, 1.66, 0.12, 0.1, 0.02, 0.1);
    if (tint) rod(0xd8b57a, 0.05, [0, 0.95, 0.42], [0.12, 0.12, 0.5]);
  }
  // Floodlight masts outside the stands.
  for (const a of [48, 104, 166, 214, 292, 346]) {
    const at = [97, 99, 95, 101].map((r) => spot(r, a * DEG, 0)).find(([x, , z]) => clear(x, z, 1.4));
    if (!at) continue;
    const [x, , z] = at, dx = (X - x) / Math.hypot(X - x, Z - z), dz = (Z - z) / Math.hypot(X - x, Z - z);
    ring(x, z, 0, 0.9, [[0, 1.2], [0.8, 1.2], [0.8, 0.9], [40, 0.35]], STEEL, 10);
    for (let i = 0; i < 5; i++) for (let j = 0; j < 6; j++) {
      const w = (j - 2.5) * 1.35, y = 38.5 + i * 1.25, p = (s, h) => [x + dx * 0.7 - dz * (w + s), y + h, z + dz * 0.7 + dx * (w + s)];
      quad(p(-0.5, 0), p(0.5, 0), p(0.5, 0.95), p(-0.5, 0.95), 0xfdfbf0);
    }
    const p = (s, h) => [x + dx * 0.55 - dz * s, 38 + h, z + dz * 0.55 + dx * s];
    quad(p(-4.4, 0), p(4.4, 0), p(4.4, 7), p(-4.4, 7), 0x6e777b);
    light(x + dx * 3, 40, z + dz * 3, true, 1);
  }
}

export const REPLACES = [[2458, -712], [2600, -735], [2550, -621], [2473, -755], [2620, -695]];
export const MODELS = [];
export const SCENES = [
  { at: [2535, -699], draw: stands },
  { at: [2534, -701], draw: ground },
];
