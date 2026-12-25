import { box, devotee, finial, garland, spire, stalls } from "./khajrana.js";
import { sculptor } from "./monuments.js";
import { tools } from "./vijaynagar.js";

// Annapurna Temple: the elephant gate on Annapurna Road, the white marble
// temple behind it and the Ved Mandir. Shapes and colours follow Commons photos
// of 2021 and 2025 and street photos of 2018 to 2025, the plan aerial photos.
// Figures and carving are simplified. RAJWADA-DATA.md has the sources.
const WHITE = 0xf2efe8, SHADE = 0xd8d2c5, STONE = 0xc9bda8, GOLD = 0xe0a93c, RED = 0xb23a2e, BLUE = 0x3a78b0, TEAL = 0x3f9a8c, GREY = 0x5a5f66,
  PAINT = [0xe07a2a, 0x3f8fbf, 0xd9465a, 0xe8b530, 0x4a9a5c, 0x8a5ab0], SKIN = [0xe0b088, 0x7fb4d8, 0xd9a074],
  // The hall's floor, for walkers only.
  HALL = { x0: -1744, x1: -1718, z0: 3078.6, z1: 3096.6 }, MID = 3087.6, FLOOR = 0.48;

export const mandir = (X, Z) => X > HALL.x0 - 0.2 && X < HALL.x1 + 0.2 && Z > HALL.z0 - 0.2 && Z < HALL.z1 + 0.2;

// A standing figure in relief, facing west or east.
function figure(k, x, y, z, east, size, i, painted) {
  const { oval, rod } = sculptor(k.face, 7)(x, y, z, east ? Math.PI / 2 : -Math.PI / 2, size), cloth = painted ? PAINT[i % 6] : WHITE, skin = painted ? SKIN[i % 3] : SHADE;
  oval(cloth, 0, 0.45, 0, 0.17, 0.46, 0.12);
  oval(skin, 0, 1.05, 0, 0.17, 0.26, 0.11);
  oval(skin, 0, 1.42, 0.02, 0.1, 0.12, 0.1);
  oval(painted ? GOLD : SHADE, 0, 1.58, 0, 0.1, 0.13, 0.09);
  for (const s of [-1, 1]) {
    const up = (i + (s > 0 ? 1 : 0)) % 3 === 0;
    rod(skin, 0.045, [0.17 * s, 1.2, 0], [0.33 * s, up ? 1.35 : 0.98, 0.06]);
    rod(skin, 0.04, [0.33 * s, up ? 1.35 : 0.98, 0.06], [0.27 * s, up ? 1.66 : 1.15, 0.12]);
  }
}

// One storey of a carved tower: wall, pilasters, eaves and a row of figures.
function tier(k, f, u0, u1, y, h, depth, n, { color = WHITE, painted = () => false, both = true, seed = 0 } = {}) {
  f.box(u0, u1, y, h, -depth, depth, color);
  f.box(u0 - 0.18, u1 + 0.18, y + h - 0.16, 0.16, -depth - 0.18, depth + 0.36, SHADE);
  f.box(u0 - 0.08, u1 + 0.08, y, 0.12, -depth - 0.08, depth + 0.16, SHADE);
  const w = (u1 - u0) / n;
  for (let i = 0; i <= n; i++) f.box(u0 + i * w - 0.07, u0 + i * w + 0.07, y + 0.1, h - 0.25, 0, 0.14, SHADE);
  for (let i = 0; i < n; i++) {
    const u = u0 + (i + 0.5) * w, paint = painted(i);
    if (paint) f.panel(u - w / 2 + 0.08, u + w / 2 - 0.08, y + 0.12, y + h - 0.18, 0.03, [0xe8b530, BLUE, TEAL][(i + seed) % 3]);
    const [x, z] = f.flat(u, 0.14);
    figure(k, x, y + 0.12, z, false, (h - 0.35) / 1.75, i + seed, paint);
    if (!both) continue;
    const [X, Z] = f.flat(u, -depth - 0.14);
    figure(k, X, y + 0.12, Z, true, (h - 0.35) / 1.75, i + seed + 2, false);
  }
}

// Small domed top with a gilded pot.
function cap(k, f, u, y, r, out) {
  const [x, z] = f.flat(u, out);
  k.ring(x, z, y, r, [[0, 1.15], [r * 0.25, 1.2], [r * 0.3, 0.95], [r * 0.7, 1], [r * 1.1, 0.78], [r * 1.4, 0.4], [r * 1.5, 0]], WHITE, 10);
  finial(k, x, z, y + r * 1.4, r * 0.24);
}

function elephant(k, x, z) {
  const { oval, rod } = sculptor(k.face, 12)(x, 0, z, -Math.PI / 2, 1), cloth = 0x3f7d46;
  k.solid(box(x - 1, x + 1.6, z - 0.85, z + 0.85), 0.35, SHADE);
  for (const s of [-1, 1]) {
    rod(GREY, 0.27, [0.42 * s, 0.35, 0.25], [0.4 * s, 1.7, 0.2]);
    rod(GREY, 0.27, [0.42 * s, 0.35, -1.05], [0.4 * s, 1.7, -1]);
    oval(GREY, 0.66 * s, 2.55, 0.42, 0.42, 0.62, 0.1, 0.25 * s);
    rod(0xf3ead2, 0.06, [0.24 * s, 2.05, 0.95], [0.32 * s, 1.75, 1.45]);
    oval(0xffffff, 0.27 * s, 2.62, 0.92, 0.07, 0.05, 0.04);
    oval(0x15110f, 0.28 * s, 2.62, 0.95, 0.035, 0.035, 0.03);
  }
  oval(GREY, 0, 2.05, -0.4, 0.78, 0.85, 1.15);
  oval(GREY, 0, 2.6, 0.55, 0.52, 0.66, 0.5);
  const trunk = [[0, 2.35, 0.95], [0, 1.75, 1.2], [0, 1.1, 1.22], [0, 0.6, 1.3], [0, 0.45, 1.5]];
  for (let i = 1; i < trunk.length; i++) rod(GREY, 0.24 - i * 0.03, trunk[i - 1], trunk[i]);
  // Caparison over forehead and back.
  oval(cloth, 0, 2.95, 0.6, 0.42, 0.4, 0.5);
  oval(cloth, 0, 2.3, -0.4, 0.83, 0.72, 0.95);
  for (let i = 0; i < 9; i++) oval(GOLD, -0.3 + (i % 3) * 0.3, 2.72 + Math.floor(i / 3) * 0.22, 1.06 - Math.floor(i / 3) * 0.1, 0.05, 0.05, 0.04);
  oval(GOLD, 0, 3.42, 0.5, 0.16, 0.14, 0.16);
}

function gate(k, signs) {
  const { front, solid } = tools(k, signs), f = front([-1778, 3084.5], [-1778, 3100.5]), DEEP = 7;
  // Piers with an elephant in front of each.
  for (const u of [2.4, 5.2, 10.8, 13.6]) {
    f.box(u - 0.75, u + 0.75, 0, 5, -DEEP, DEEP - 0.4, STONE);
    f.box(u - 0.95, u + 0.95, 4.3, 0.7, -DEEP - 0.2, DEEP, GOLD);
    for (const y of [1, 2, 3]) f.box(u - 0.8, u + 0.8, y, 0.12, -DEEP, DEEP - 0.35, RED);
    const [x, z] = f.flat(u, 0.5);
    elephant(k, x, z);
  }
  for (const u of [0.4, 15.6]) f.box(u - 0.4, u + 0.4, 0, 5, -DEEP, DEEP, STONE);
  // Deep slab, red in front and blue below.
  f.box(-1, 17, 5, 0.5, -DEEP - 1, DEEP + 3.2, WHITE);
  f.panel(-1, 17, 5, 5.35, 2.21, RED);
  f.panel(-1, 17, 5.35, 5.5, 2.22, GOLD);
  const low = (u, out) => f.at(u, 4.98, out);
  k.quad(low(-1, 2.2), low(17, 2.2), low(17, -DEEP - 1), low(-1, -DEEP - 1), 0x6aa0c4);
  f.board("श्री अन्नपूर्णा मंदिर", 8, 4.5, 4.4, 0.8, RED, 0.9);

  // First tier with chariots at both ends, then the three towers.
  const middle = (n) => (i) => Math.abs(i - (n - 1) / 2) < 0.6;
  tier(k, f, 0.2, 15.8, 5.5, 2.5, DEEP - 1, 11, { painted: middle(11) });
  for (const u of [1.3, 14.7]) for (const d of [-0.45, 0.45]) {
    const c = (t, r) => f.at(u + d + Math.cos(t) * r, 6 + Math.sin(t) * r, 0.5);
    for (let i = 0; i < 12; i++) k.quad(c(i * 0.524, 0.22), c(i * 0.524 + 0.524, 0.22), c(i * 0.524 + 0.524, 0.4), c(i * 0.524, 0.4), SHADE);
  }
  for (const [u, w] of [[2.9, 2], [13.1, 2]])
    [[8, 1.45, 1], [9.45, 1.15, 0.78], [10.6, 0.9, 0.56]].forEach(([y, h, t], i) => {
      tier(k, front(f.flat(0, -1.2 - i * 0.4), f.flat(16, -1.2 - i * 0.4)), u - w * t, u + w * t, y, h, 3.6 - i * 0.8, 3 - (i > 1), { seed: i });
      if (i === 2) cap(k, f, u, y + h, 0.72, -3);
    });
  [[8, 1.6, 2.7], [9.6, 1.35, 2.4], [10.95, 1.15, 2.1], [12.1, 1, 1.85]].forEach(([y, h, w], i) =>
    tier(k, front(f.flat(0, -0.9 - i * 0.35), f.flat(16, -0.9 - i * 0.35)), 8 - w, 8 + w, y, h, 4.2 - i * 0.7, 5 - (i > 1) * 2, { painted: middle(5 - (i > 1) * 2), seed: i + 1 }));
  // Barrel roof with a row of pots and horned ends.
  const arc = (u, i, r = 1) => f.at(u, 13.1 + 1.25 * r * Math.sin((i * Math.PI) / 8), -3 - 1.3 * r * Math.cos((i * Math.PI) / 8));
  for (let i = 0; i < 8; i++) {
    k.quad(arc(6.1, i), arc(9.9, i), arc(9.9, i + 1), arc(6.1, i + 1), i % 2 ? WHITE : SHADE);
    for (const u of [6.1, 9.9]) k.quad(arc(u, i, 1.35), arc(u, i + 1, 1.35), arc(u + (u < 8 ? -0.35 : 0.35), i + 1, 0.2), arc(u + (u < 8 ? -0.35 : 0.35), i, 0.2), i % 2 ? GOLD : WHITE);
  }
  for (const u of [6.6, 7.3, 8, 8.7, 9.4]) finial(k, ...f.flat(u, -3), 14.3, 0.2);
  for (const u of [4.3, 11.7]) finial(k, ...f.flat(u, -1.5), 8, 0.16, 2.6);

  // Wings: shops below, painted figures and orange lions above.
  for (const [a, b] of [[-11.5, -0.6], [16.6, 27.5]]) {
    f.box(a, b, 3.75, 3, -3, 2.6, WHITE);
    f.box(a - 0.2, b + 0.2, 6.7, 0.3, -3.2, 3.4, SHADE);
    f.box(a, b, 3.75, 0.25, -0.4, 1, SHADE);
    for (let i = 0; i < 8; i++) {
      const u = a + 0.8 + (i * (b - a - 1.6)) / 7, [x, z] = f.flat(u, -0.05);
      figure(k, x, 4, z, false, 1.35, i, true);
      const [X, Z] = f.flat(u + 0.65, 0.35), { oval } = sculptor(k.face, 7)(X, 4, Z, -Math.PI / 2, 1);
      if (i % 2 || i > 6) continue;
      oval(0xd9742a, 0, 0.25, -0.05, 0.2, 0.24, 0.25);
      oval(0xb5521c, 0, 0.55, 0.12, 0.24, 0.25, 0.18);
      oval(0xe08a3a, 0, 0.53, 0.25, 0.14, 0.15, 0.12);
    }
    // Yellow sheets over the pavement.
    for (let u = a; u < b - 1; u += 3.6) k.quad(f.at(u, 3.3, 0.3), f.at(u + 3.4, 3.3, 0.3), f.at(u + 3.4, 2.65, 3), f.at(u, 2.65, 3), u % 2 ? 0xe9c72a : 0xf0b52a);
    k.light(...f.at((a + b) / 2, 3, 1.5));
  }
  k.light(...f.at(8, 4.6, -2));
}

// The marble temple: an open hall with a stepped dome, shrine and spire.
function temple(k, signs) {
  const { solid, quad, face, ring, raise, light, curtain } = k, { x0, x1, z0, z1 } = HALL, ROOF = 6.2;
  solid(box(x0, x1, z0, z1), FLOOR, WHITE);
  const lift = (a, b, c, d, h) => {
    for (let x = a; x < b; x += 4) for (let z = c; z < d; z += 4) raise(box(x, Math.min(b, x + 4), z, Math.min(d, z + 4)), h);
  };
  lift(x0, x1, z0, z1, FLOOR);
  for (const [i, h] of [[0, 0.32], [1, 0.16]]) {
    solid(box(x0 - 0.45 * (i + 1), x0 - 0.45 * i, MID - 3.4, MID + 3.4), h, SHADE);
    lift(x0 - 0.45 * (i + 1), x0 - 0.45 * i, MID - 3.4, MID + 3.4, h);
  }
  // Inlaid floor.
  for (let x = x0 + 0.4; x < -1733.5; x += 2) for (let z = z0 + 0.3; z < z1 - 1; z += 2) {
    const c = [x + 1, z + 1], p = (a, b) => [c[0] + a, FLOOR + 0.02, c[1] + b];
    quad(p(-0.6, 0), p(0, -0.6), p(0.6, 0), p(0, 0.6), (Math.round(x) + Math.round(z)) % 3 ? 0xb9a27c : 0x9c4a3c);
  }
  const xs = [-1743.3, -1738.4, -1733.4, -1728.6, -1723.6, -1718.7], zs = [3079.3, 3083.7, 3091.5, 3095.9];
  function pillar(x, z) {
    for (const [w, y, h] of [[0.5, 0, 0.35], [0.42, 0.35, 0.5], [0.3, 0.85, 2.6], [0.38, 2, 0.14], [0.38, 2.9, 0.14], [0.42, 3.45, 0.3], [0.6, 3.75, 0.3]]) solid(box(x - w, x + w, z - w, z + w), h, y > 3.4 || h < 0.2 ? SHADE : WHITE, FLOOR + y);
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) figureNiche(x + dx * 0.43, z + dz * 0.43, dx, dz);
  }
  function figureNiche(x, z, dx, dz) {
    const w = 0.17, p = (s, y) => [x + dz * s, FLOOR + y, z + dx * s];
    quad(p(-w, 0.42), p(w, 0.42), p(w, 0.8), p(-w, 0.8), SHADE);
  }
  for (const x of xs) for (const z of zs) if (x < -1733 || x > -1724 || z < 3080 || z > 3095) pillar(x, z);
  // Cusped arches between neighbouring pillars.
  function arch(a, b) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) - 1, n = 10, dx = (b[0] - a[0]) / (l + 1), dz = (b[1] - a[1]) / (l + 1),
      p = (t, y, o) => [a[0] + dx * (0.5 + t * l) - dz * o, y, a[1] + dz * (0.5 + t * l) + dx * o],
      y = (t) => 3.9 + 1.35 * Math.sin(t * Math.PI) - 0.16 * Math.abs(Math.sin(t * Math.PI * 5));
    for (let i = 0; i < n; i++) {
      const s = i / n, t = (i + 1) / n;
      for (const o of [-0.16, 0.16]) quad(p(s, y(s), o), p(t, y(t), o), p(t, 5.6, o), p(s, 5.6, o), WHITE);
      quad(p(s, y(s), -0.16), p(t, y(t), -0.16), p(t, y(t), 0.16), p(s, y(s), 0.16), SHADE);
    }
  }
  for (const z of [zs[0], zs[3]]) for (let i = 1; i < xs.length; i++) arch([xs[i - 1], z], [xs[i], z]);
  for (const x of [xs[0], xs[1], xs[5]]) for (let i = 1; i < zs.length; i++) arch([x, zs[i - 1]], [x, zs[i]]);
  for (const z of [zs[1], zs[2]]) for (let i = 1; i < 3; i++) arch([xs[i - 1], z], [xs[i], z]);
  // Carved frieze, eaves and flat roof.
  solid(box(x0 - 0.1, x1 + 0.1, z0 - 0.1, z1 + 0.1), 0.6, WHITE, 5.6);
  solid(box(x0 - 0.9, x1 + 0.9, z0 - 0.9, z1 + 0.9), 0.22, SHADE, ROOF);
  solid(box(x0 - 0.3, x1 + 0.3, z0 - 0.3, z1 + 0.3), 0.7, WHITE, ROOF + 0.22);
  for (let x = x0 - 0.2; x < x1; x += 1.3) for (const z of [z0 - 0.3, z1 + 0.3]) ring(x + 0.6, z, ROOF + 0.9, 0.24, [[0, 1], [0.2, 1.1], [0.45, 0.5], [0.6, 0]], SHADE, 6);
  for (let z = z0; z < z1; z += 1.3) for (const x of [x0 - 0.3, x1 + 0.3]) ring(x, z + 0.6, ROOF + 0.9, 0.24, [[0, 1], [0.2, 1.1], [0.45, 0.5], [0.6, 0]], SHADE, 6);
  quad([x0, 5.58, z0], [x1, 5.58, z0], [x1, 5.58, z1], [x0, 5.58, z1], 0xe6e0d2);
  // Eight-sided stepped roof over the hall, with small kiosks at the corners.
  const steps = [];
  for (let i = 0; i < 7; i++) steps.push([i * 0.55, 1 - i * 0.13], [i * 0.55 + 0.4, 1 - i * 0.13], [i * 0.55 + 0.4, 0.96 - i * 0.13]);
  ring(-1738.4, MID, ROOF + 0.9, 5.2, steps, WHITE, 8);
  finial(k, -1738.4, MID, ROOF + 4.7, 0.42, 1.6);
  for (const x of [x0 + 1.4, x1 - 1.4]) for (const z of [z0 + 1.4, z1 - 1.4]) {
    ring(x, z, ROOF + 0.9, 1, [[0, 1], [0.7, 1], [0.75, 1.2], [0.9, 1.2], [1.4, 0.8], [1.9, 0.3], [2, 0]], WHITE, 8);
    finial(k, x, z, ROOF + 2.8, 0.17);
  }
  // Shrine and spire.
  solid(box(-1733, -1724.4, 3083.2, 3092), ROOF, WHITE);
  spire(k, -1728.7, MID, ROOF + 0.9, 4.4, 12.6, 3);
  for (const [x, z, r] of [[-1734.4, MID, 1.7], [-1728.7, 3081.6, 1.7], [-1728.7, 3093.6, 1.7]]) spire(k, x, z, ROOF + 0.9, r, 5, 0);
  // Three goddesses on a silver throne behind the hall.
  const X = -1733.02;
  quad([X, FLOOR, 3090.6], [X, FLOOR, 3084.6], [X, 4, 3084.6], [X, 4, 3090.6], 0x7d2430);
  solid(box(X - 1.3, X, 3084.4, 3090.8), 0.55, 0xc9ccd0, FLOOR);
  for (const s of [-3.1, 3.1]) solid(box(X - 0.4, X, MID + s - 0.2, MID + s + 0.2), 3.7, 0xc9ccd0, FLOOR);
  solid(box(X - 0.5, X, MID - 3.3, MID + 3.3), 0.4, 0xc9ccd0, 4.1);
  for (const [i, z, robe] of [[0, MID, 0xc42a3a], [1, MID - 2, 0x2a4f8f], [2, MID + 2, 0xf0e8d8]]) {
    const { oval, rod, garland: flowers } = sculptor(face)(X - 0.62, FLOOR + 0.55, z, -Math.PI / 2, i ? 0.82 : 1);
    oval(robe, 0, 0.55, 0, 0.42, 0.6, 0.3);
    oval(robe, 0, 1.25, 0, 0.28, 0.36, 0.2);
    oval(i === 1 ? 0x3a4a66 : 0xe3b489, 0, 1.78, 0.02, 0.15, 0.19, 0.15);
    oval(0x17120f, 0, 1.83, -0.06, 0.18, 0.2, 0.15);
    for (const [y, w] of [[1.98, 0.2], [2.12, 0.15], [2.26, 0.08]]) oval(GOLD, 0, y, 0.02, w, 0.1, w);
    for (const s of [-1, 1]) {
      rod(robe, 0.075, [0.25 * s, 1.42, 0], [0.42 * s, 1.1, 0.16]);
      rod(0xe3b489, 0.05, [0.42 * s, 1.1, 0.16], [0.2 * s, 1.12, 0.36]);
    }
    oval(GOLD, 0.05, 1.12, 0.4, 0.2, 0.08, 0.14);
    flowers(1.5, 0.3, 0.75, 0.3);
  }
  garland(face, [X - 0.52, 4.2, 3084.6], [X - 0.52, 4.2, 3090.6], 0.7);
  signs.add("श्री अन्नपूर्णा माता", X - 0.53, 4.3, MID, -1, 0, 3.6, 0.36, RED);
  // Low jali railing round the hall, open at the steps.
  function jali(a, b) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l, p = (s, y) => [a[0] + dx * s, FLOOR + y, a[1] + dz * s];
    for (const y of [0, 0.8]) quad(p(0, y), p(l, y), p(l, y + 0.14), p(0, y + 0.14), SHADE);
    for (let s = 0; s < l - 0.3; s += 0.45) {
      quad(p(s, 0.14), p(s + 0.07, 0.14), p(s + 0.45, 0.8), p(s + 0.38, 0.8), WHITE);
      quad(p(s + 0.38, 0.14), p(s + 0.45, 0.14), p(s + 0.07, 0.8), p(s, 0.8), WHITE);
    }
  }
  for (const z of [zs[0], zs[3]]) jali([xs[0], z], [xs[5], z]);
  jali([xs[5], zs[0]], [xs[5], zs[3]]);
  jali([xs[0], zs[0]], [xs[0], zs[1]]);
  jali([xs[0], zs[2]], [xs[0], zs[3]]);
  ring(-1738.4, MID, 4.4, 0.24, [[0, 1.1], [0.1, 0.95], [0.4, 0.6], [0.5, 0.2]], GOLD, 10);
  curtain([-1738.42, 4.9, MID], [-1738.38, 4.9, MID], [-1738.38, 5.6, MID], [-1738.42, 5.6, MID], 0x8a6a3a);
  for (const [x, z] of [[-1741, 3081.5], [-1741, 3093.6], [-1736, MID]]) light(x, 5.2, z);
  [[-1735.6, MID - 1, 0], [-1736.6, MID + 1.2, 1], [-1740.6, 3081.6, 3], [-1741.4, 3094, 4], [-1737.2, MID + 3.2, 5]].forEach(([x, z, i]) => devotee(k, x, z, -Math.PI / 2 + Math.PI, i, FLOOR));
}

// Paving, the round pool and lamps between the gate and the temple.
function court(k) {
  const { solid, quad, ring, light, clear } = k;
  for (let x = -1770; x < -1719; x += 2.5) for (let z = 3074; z < 3104; z += 2.5) {
    if (x > -1746 && z > 3076 && z < 3097) continue;
    quad([x, 0.05, z], [x + 2.5, 0.05, z], [x + 2.5, 0.05, z + 2.5], [x, 0.05, z + 2.5], (Math.round(x / 2.5) + Math.round(z / 2.5)) % 2 ? 0xb8ae9e : 0xaea493);
  }
  ring(-1754, 3080.5, 0, 3.9, [[0, 1], [0.5, 1], [0.5, 0.92], [0.25, 0.92]], WHITE, 26);
  for (let i = 0; i < 26; i++) {
    const p = (t, r) => [-1754 + Math.cos((t * Math.PI) / 13) * r, 0.34, 3080.5 + Math.sin((t * Math.PI) / 13) * r];
    quad(p(i, 0), p(i + 1, 0), p(i + 1, 3.6), p(i, 3.6), 0x3f8a92);
  }
  ring(-1754, 3080.5, 0.3, 0.6, [[0, 0.8], [0.4, 0.4], [1, 0.3], [1.15, 1.1], [1.35, 1.2], [1.3, 0.8], [1.25, 0.2], [1.7, 0.15], [1.9, 0]], WHITE, 14);
  for (const [x, z] of [[-1764, 3098], [-1747, 3099], [-1764, 3077]]) {
    if (!clear(x, z, 0.4)) continue;
    solid(box(x - 0.06, x + 0.06, z - 0.06, z + 0.06), 4, 0x2f3335);
    ring(x, z, 3.95, 0.24, [[0, 0.4], [0.15, 1], [0.4, 0.9], [0.55, 0]], 0xfff0cc, 10);
    light(x, 4.2, z);
  }
}

// Ved Mandir: three storeys with niches, windows and three small towers.
function ved(k, signs) {
  const { front, solid } = tools(k, signs);
  solid([[-1719, 3093.6], [-1719.6, 3114.2], [-1682.6, 3116.2], [-1681.5, 3095.4]], 9.6, 0xd9cbb2);
  const f = front([-1719, 3093.6], [-1719.6, 3114.2]);
  for (const y of [3.2, 6.4, 9.4]) f.box(-0.4, f.L + 0.4, y, 0.24, 0, 1.1, 0xb9a88c);
  for (const [i, u] of [2.6, f.L / 2, f.L - 2.6].entries()) {
    const w = i === 1 ? 3 : 2;
    f.box(u - w, u + w, 0, 9.6, 0, 1, 0xe2d6bf);
    for (const y of [3.5, 6.7]) for (let j = 0; j < 2 + (i === 1); j++) {
      const q = u + (j - (1 + (i === 1)) / 2) * 1.7;
      f.panel(q - 0.65, q + 0.65, y, y + 2.3, 1.02, 0x4a6a80);
      figure(k, ...[f.at(q, y + 0.05, 1.12)].flat(), false, 1.2, i + j, true);
    }
    tier(k, front(f.flat(0, 0.8), f.flat(f.L, 0.8)), u - w * 0.8, u + w * 0.8, 9.7, 1.5, 2.6, 2 + (i === 1), { both: false, seed: i });
    tier(k, front(f.flat(0, 0.4), f.flat(f.L, 0.4)), u - w * 0.55, u + w * 0.55, 11.2, 1.1, 1.9, 1 + (i === 1), { both: false, seed: i + 2 });
    cap(k, f, u, 12.3, 0.85, -0.6);
  }
  f.panel(f.L / 2 - 1.5, f.L / 2 + 1.5, 0.1, 2.9, 1.03, 0x3a2c22);
  f.board("श्री वेद मंदिर", f.L / 2, 3, 4.6, 0.6, RED, 1.3);
  for (const u of [6.1, f.L - 6.1]) for (const y of [0.9, 4, 7.1]) {
    f.sheet(u - 0.9, u + 0.9, y, y + 1.6, 0.08, 0x33424a);
    for (const q of [-0.9, -0.03, 0.84]) f.box(u + q, u + q + 0.06, y, 1.6, 0.06, 0.06, 0xefe8d8);
  }
}

export const MODELS = [
  { at: [-1757, 3090], draw: () => {} },
  { at: [-1768, 3103], draw: () => {} },
  { at: [-1700, 3105], draw: ved },
];
export const SCENES = [
  { at: [-1774, 3092], draw: gate },
  { at: [-1773, 3079], draw: stalls([-1778.3, 3073], [-1778.3, 3083.8], ["फूल माला प्रसाद", "अन्नपूर्णा पूजन सामग्री", "नारियल अगरबत्ती"]) },
  { at: [-1773, 3106], draw: stalls([-1778.3, 3101.2], [-1778.3, 3112], ["प्रसाद भण्डार", "चुनरी श्रृंगार", "फूल माला"]) },
  { at: [-1735, 3088], draw: temple },
  { at: [-1755, 3095], draw: court, trees: [[-1744, 3103.5, 12]] },
];
