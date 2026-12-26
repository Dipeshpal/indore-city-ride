import { devotee, garland, spire } from "./khajrana.js";
import { sculptor } from "./monuments.js";
import { tools } from "./vijaynagar.js";

// Bijasan Tekri near the airport: the temple of Bijasan Mata, the covered way to
// it between stalls of red scarves, and the round lake with its platform. The
// ground is flat here; in reality this is a hill. The outlines are mapped, the
// rest follows visitors' panoramas and an aerial photo, see RAJWADA-DATA.md.
const PINK = 0xe8c4b4, SAND = 0xd2a78a, DEEP = 0xb07f62, ORANGE = 0xe86a1c, RED = 0xb8231f, SILVER = 0xbfc4c8, GOLD = 0xd9a632, CREAM = 0xe9ddc4, CONCRETE = 0xb9b2a4, WHITE = 0xf3efe6, TIN = 0x5f8f86,
  // South-east corner of the hall, the way along its front and the way in.
  O = [-5816.1, -1358.3], E = [0.126, -0.992], N = [-0.992, -0.126], WIDE = 12.6, DEEP_IN = 22, REAR = 31, CEILING = 4.3, FLOOR = 0.3,
  at = (u, v) => [O[0] + E[0] * u + N[0] * v, O[1] + E[1] * u + N[1] * v],
  slab = (u0, u1, v0, v1) => [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)],
  EAST = Math.atan2(-N[0], -N[1]),
  // Platform in the lake, and the shore.
  ISLE = [-5772.6, -1304, 10],
  SHORE = [[-5786, -1332], [-5794.5, -1327], [-5799, -1313], [-5797.5, -1300], [-5792, -1289], [-5781, -1280.5], [-5767, -1277], [-5753, -1280], [-5742, -1287], [-5731, -1298], [-5726, -1311], [-5729, -1326], [-5746, -1334]];

// Walkers only.
export const mandir = (X, Z) => {
  const x = X - O[0], z = Z - O[1], u = x * E[0] + z * E[1], v = x * N[0] + z * N[1];
  return u > -0.3 && u < WIDE + 0.3 && v > -0.3 && v < REAR;
};

function temple(k, signs) {
  const { solid, quad, light, raise, face, ring } = k, { front } = tools(k, signs), w = WIDE / 3, d = DEEP_IN / 4;
  for (let i = 0; i < 4; i++) for (let j = 0; j < 8; j++) {
    const p = slab((i * WIDE) / 4, ((i + 1) * WIDE) / 4, (j * DEEP_IN) / 8, ((j + 1) * DEEP_IN) / 8);
    raise(p, FLOOR);
    quad(...p.map(([x, z]) => [x, FLOOR, z]), (i + j) % 2 ? 0xe6d6d2 : 0xdccac8);
  }
  const step = slab(w, w * 2, -0.8, 0);
  solid(step, 0.15, CREAM);
  raise(step, 0.15);
  const east = front(at(0, 0), at(WIDE, 0)), north = front(at(WIDE, 0), at(WIDE, DEEP_IN)), south = front(at(0, DEEP_IN), at(0, 0));
  for (const g of [east, north, south]) {
    g.box(0, g.L, 0, FLOOR, -0.1, 0.1, DEEP);
    g.box(-0.6, g.L + 0.6, CEILING, 0.18, -0.3, 1, ORANGE);
    g.box(-0.1, g.L + 0.1, CEILING + 0.18, 0.8, -0.2, 0.3, PINK);
    for (let u = 0.3; u < g.L; u += 0.7) g.box(u, u + 0.35, CEILING + 0.98, 0.25, -0.15, 0.2, ORANGE);
  }
  // Open bays with scalloped arches and railings of rings.
  for (const [g, long, n, gate] of [[east, w, 3, 1], [north, d, 4, -1], [south, d, 4, 1]]) for (let i = 0; i < n; i++) {
    g.arch(i * long + 0.25, (i + 1) * long - 0.25, 2.8, 3.75, CEILING, 0.1, 0.26, SAND, 7, PINK);
    if (i === gate) continue;
    for (const y of [0.5, 1.15]) g.box(i * long + 0.25, (i + 1) * long - 0.25, FLOOR + y, 0.05, -0.08, 0.05, SILVER);
    for (let u = i * long + 0.45; u < (i + 1) * long - 0.4; u += 0.36) for (let q = 0; q < 8; q++) {
      const p = (t, r) => g.at(u + Math.cos((t * Math.PI) / 4) * r, FLOOR + 0.85 + Math.sin((t * Math.PI) / 4) * r, -0.05);
      quad(p(q, 0.12), p(q + 1, 0.12), p(q + 1, 0.15), p(q, 0.15), SILVER);
    }
  }
  for (let i = 0; i <= 3; i++) for (let j = 0; j <= 4; j++) {
    const u = Math.min(WIDE - 0.25, Math.max(0.25, i * w)), v = Math.min(DEEP_IN - 0.25, Math.max(0.25, j * d)), box = (r, y, h, c) => solid(slab(u - r, u + r, v - r, v + r), h, c, y);
    box(0.32, FLOOR, 0.6, SAND);
    box(0.23, FLOOR + 0.6, 1.8, PINK);
    for (const [r, y, c] of [[0.3, 2.4, DEEP], [0.4, 2.58, SAND], [0.5, 2.76, DEEP]]) box(r, FLOOR + y, 0.19, c);
  }
  quad(...slab(0, WIDE, 0, DEEP_IN).map(([x, z]) => [x, CEILING, z]), WHITE);
  quad(...slab(-0.2, WIDE + 0.2, -0.2, DEEP_IN).map(([x, z]) => [x, CEILING + 0.2, z]), 0xcfc8bb);
  // Orange beams, strings of bulbs and a crowd of bells.
  for (let j = 1; j < 4; j++) solid(slab(0, WIDE, j * d - 0.16, j * d + 0.16), 0.36, j % 2 ? ORANGE : 0xd4481a, CEILING - 0.36);
  for (const u of [w, w * 2]) solid(slab(u - 0.16, u + 0.16, 0, DEEP_IN), 0.3, ORANGE, CEILING - 0.3);
  for (let j = 0; j < 4; j++) for (const [u0, u1] of [[0.4, w * 1.5], [w * 1.5, WIDE - 0.4]]) for (let q = 1; q < 10; q++) {
    const t = q / 10, [x, z] = at(u0 + (u1 - u0) * t, (j + 0.5) * d + 0.4 * Math.sin(q));
    ring(x, z, CEILING - 0.5 - 2.4 * t * (1 - t) * 0.5, 0.05, [[0, 0], [0.04, 1], [0.1, 0.7], [0.14, 0.3]], 0xffe6b0, 6);
  }
  for (let j = 0; j < 9; j++) {
    const [x, z] = at(w * (1.2 + 0.3 * (j % 3)), 1.5 + j * 1.9), y = 2.7 + 0.12 * (j % 3);
    ring(x, z, y + 0.38, 0.015, [[0, 1], [CEILING - y - 0.4, 1]], GOLD, 4);
    ring(x, z, y, 0.17, [[0, 1], [0.04, 0.95], [0.2, 0.7], [0.32, 0.35], [0.38, 0]], 0xa8752a, 12);
  }
  for (const v of [d * 0.5, d * 2, d * 3.4]) { const [x, z] = at(WIDE / 2, v); light(x, 3.9, z); }

  // Sanctum at the west end: counter, nine forms of the goddess, silver wall.
  solid([at(0, DEEP_IN), at(WIDE, DEEP_IN), at(WIDE, REAR), at(0, REAR)], CEILING + 1.6, PINK);
  const inner = front(at(0.2, DEEP_IN - 0.02), at(WIDE - 0.2, DEEP_IN - 0.02));
  inner.panel(0, inner.L, FLOOR, CEILING, 0.01, 0xc7a39a);
  inner.box(1, inner.L - 1, FLOOR, 1, 1.6, 0.35, SILVER);
  inner.board("दान पात्र", inner.L / 2, 0.85, 2.4, 0.4, RED, 2.02);
  inner.box(1.2, inner.L - 1.2, FLOOR, 0.8, 0, 1, WHITE);
  inner.arch(1, inner.L - 1, 3, 3.9, CEILING, 0.6, 0.5, SAND, 11, GOLD);
  inner.board("॥ जय माता दी ॥", inner.L / 2, 4.05, 3.6, 0.42, RED, 0.75);
  for (let i = 0; i < 9; i++) {
    const u = 1.9 + (i * (inner.L - 3.8)) / 8, tall = 1 + 0.35 * (1 - Math.abs(i - 4) / 4), [x, , z] = inner.at(u, 0, 0.45), { oval } = sculptor(face, 11)(x, FLOOR + 0.8, z, EAST, tall);
    // Draped in red scarves, with silver faces and crowns.
    oval(RED, 0, 0.32, 0, 0.27, 0.36, 0.2); oval(i % 2 ? 0xe0a21c : 0xd8405a, 0, 0.5, 0.05, 0.2, 0.25, 0.18); oval(SILVER, 0, 0.86, 0.02, 0.14, 0.17, 0.13);
    oval(RED, 0, 0.93, -0.04, 0.18, 0.18, 0.14); oval(GOLD, 0, 1.07, 0, 0.13, 0.12, 0.11); oval(GOLD, 0, 1.2, 0, 0.05, 0.09, 0.05);
    for (const s of [-1, 1]) oval(0x1a1210, 0.05 * s, 0.88, 0.145, 0.02, 0.014, 0.012);
    oval(RED, 0, 0.95, 0.142, 0.014, 0.03, 0.01);
  }
  for (const [a, b] of [[1.2, inner.L / 2], [inner.L / 2, inner.L - 1.2]]) for (const s of [0.3, 0.65]) garland(face, inner.at(a, 3.7, 0.7), inner.at(b, 3.7, 0.7), s, s > 0.5 ? RED : undefined);
  spire(k, ...at(WIDE / 2, (DEEP_IN + REAR) / 2), CEILING + 1.6, 3.2, 10, 3);
  for (const [u, v, a, i] of [[6, 13, Math.PI, 1], [7.1, 15.2, Math.PI, 3], [5.4, 17.6, Math.PI, 0], [9.6, 8, 0.7, 7], [3, 6, 2.4, 5]]) devotee(k, ...at(u, v), a + EAST, i, FLOOR);
}

// Red-roofed shelter beside the covered way.
function shelter(k, signs) {
  const p = [[-5799.4, -1368.4], [-5780.6, -1369.8], [-5779.8, -1380.6], [-5799.6, -1382]], { quad, solid, face } = k, { front } = tools(k, signs), mid = [[-5794, -1375.3], [-5785.4, -1375.4]], up = ([x, z], y) => [x, y, z];
  for (let i = 0; i < 4; i++) {
    const [a, b] = [p[i], p[(i + 1) % 4]], g = front(a, b), n = Math.round(g.L / 4);
    for (let q = 0; q < n; q++) g.box((q * g.L) / n - 0.11, (q * g.L) / n + 0.11, 0, 3.3, -0.4, 0.22, ORANGE);
    g.box(-0.3, g.L + 0.3, 3.2, 0.4, -0.35, 0.4, 0xf0c22e);
    if (i) for (const y of [0.45, 0.95]) g.box(0, g.L, y, 0.06, -0.33, 0.06, RED);
    const [m0, m1] = [mid[i === 1 || i === 2 ? 1 : 0], mid[i === 0 || i === 1 ? 1 : 0]], [c, d] = [g.flat(-0.7, 0.6), g.flat(g.L + 0.7, 0.6)];
    quad(up(c, 3.45), up(d, 3.45), up(m1, 5.7), up(m0, 5.7), i % 2 ? 0xb5443c : 0xc4524a);
  }
  solid([[-5790, -1375.6], [-5789.4, -1375.6], [-5789.4, -1375], [-5790, -1375]], 1, 0xf0c22e, 5.6);
  solid([[-5789.75, -1375.35], [-5789.65, -1375.35], [-5789.65, -1375.25], [-5789.75, -1375.25]], 3, 0x8a6a4a, 6.4);
  face([-5789.7, 9.3, -1375.3], [-5789.7, 8.1, -1375.3], [-5787.6, 8.6, -1374.8], RED);
}

// The little shrines north of the temple, under one roof.
function shrines(k, signs) {
  const p = [[-5811.6, -1393.2], [-5812.7, -1397.4], [-5842.8, -1389.7], [-5846.7, -1385.6], [-5843.9, -1382.5], [-5840.4, -1385.7]], { front } = tools(k, signs), g = front(p[5], p[0]);
  k.solid(p, 3.3, 0xe9b184);
  g.box(-0.2, g.L + 0.2, 3.2, 0.25, -0.2, 0.9, ORANGE);
  ["श्री गणेश मंदिर", "श्री पंचमुखी हनुमान", "श्री शीतला माता"].forEach((name, i) => {
    const u = 5 + i * 9.6, [x, z] = g.flat(u, -2);
    g.panel(u - 1, u + 1, 0.2, 2.3, 0.05, 0x5a2418);
    g.board(name, u, 2.75, 4, 0.55, i % 2 ? RED : 0xc97a12, 0.3);
    spire(k, x, z, 3.3, 1.3, 3.6, 1.2);
  });
}

// A stall of offerings: scarves on a line, coconuts, marigolds and bangles.
function stall(k, x, z, angle, i) {
  const { solid, quad, ring } = k, c = Math.cos(angle), s = Math.sin(angle), p = (u, v) => [x + c * u - s * v, z + s * u + c * v], block = (u0, u1, v0, v1) => [p(u0, v0), p(u1, v0), p(u1, v1), p(u0, v1)], up = ([X, Z], y) => [X, y, Z],
    tarp = [0xd8c24a, 0x2f6f94, 0x3f8f6a, 0xd9d2bc, 0x3a7fa8][i % 5];
  solid(block(-1.8, 1.8, 0.2, 1.1), 0.75, [0x9a3a2a, 0x7a5a3a, 0xb07a2c][i % 3]);
  for (const u of [-1.85, 1.85]) for (const [v, h] of [[-0.9, 2.9], [1.5, 2.25]]) solid(block(u - 0.04, u + 0.04, v - 0.04, v + 0.04), h, 0x6a4a34);
  quad(up(p(-2.1, -1.1), 2.95), up(p(2.1, -1.1), 2.95), up(p(2.1, 1.9), 2.15), up(p(-2.1, 1.9), 2.15), tarp);
  for (let q = 0; q < 8; q++) {
    const u = -1.6 + q * 0.42, low = 1 + 0.15 * (q % 3);
    quad(up(p(u, -0.85), 2.7), up(p(u + 0.36, -0.85), 2.7), up(p(u + 0.36, -0.8), low), up(p(u, -0.8), low), [RED, 0xc8283a, 0xe0a21c, 0x9a1f4a][(q + i) % 4]);
    quad(up(p(u, -0.78), low + 0.12), up(p(u + 0.36, -0.78), low + 0.12), up(p(u + 0.36, -0.78), low), up(p(u, -0.78), low), GOLD);
  }
  for (let q = 0; q < 14; q++) {
    const [X, Z] = p(-1.55 + (q % 7) * 0.24, 0.45 + Math.floor(q / 7) * 0.3);
    ring(X, Z, 0.75, 0.095, [[0, 0.6], [0.07, 1], [0.15, 0.7], [0.2, 0]], q % 5 === 4 ? 0x9fae4a : 0x7a5230, 7);
  }
  for (let q = 0; q < 6; q++) {
    const [X, Z] = p(0.45 + (q % 3) * 0.42, 0.45 + Math.floor(q / 3) * 0.36);
    ring(X, Z, 0.75, 0.18, [[0, 1], [0.1, 0.8], [0.2, 0]], [0xf09a1c, 0xd8401c, 0xf2c23a][q % 3], 9);
  }
  devotee(k, ...p(0.4, -0.35), Math.PI * 2 - angle, i * 3 + 1);
}

function tekri(k, signs) {
  const { quad, solid, ring, light, clear, raise, face } = k, { front } = tools(k, signs), up = ([x, z], y) => [x, y, z];
  temple(k, signs);
  // Covered way: striped floor, red posts, a curved tin roof and the name.
  const way = (u, v) => at(WIDE / 2 + u, v);
  for (let j = 0; j < 22; j++) quad(...[way(-2.6, -0.9 - j), way(2.6, -0.9 - j), way(2.6, -1.9 - j), way(-2.6, -1.9 - j)].map((p) => up(p, 0.035)), j % 2 ? 0x27343f : 0xd5d2c8);
  for (let j = 0; j < 8; j++) {
    const v = -1 - j * 3, w = v - 3;
    for (const u of [-3, 3]) { const [x, z] = way(u, v); if (clear(x, z, 0.3)) solid([[x - 0.07, z - 0.07], [x + 0.07, z - 0.07], [x + 0.07, z + 0.07], [x - 0.07, z + 0.07]], 4.4, RED); }
    if (j < 7) for (let q = 0; q < 6; q++) {
      const a = (t) => [-3.2 + (t * 6.4) / 6, 4.35 + 0.75 * Math.sin((t * Math.PI) / 6)], [u0, y0] = a(q), [u1, y1] = a(q + 1);
      quad(up(way(u0, v), y0), up(way(u1, v), y1), up(way(u1, w), y1), up(way(u0, w), y0), (q + j) % 2 ? TIN : 0x6d9b92);
    }
  }
  const sign = front(way(-3.2, -22.2), way(3.2, -22.2));
  sign.board("श्री बिजासन माता मन्दिर", 3.2, 4.75, 6.6, 0.95, 0xd8501c, 0.2);
  for (const v of [-5, -13]) light(...up(way(0, v), 4));

  // Lake wall and promenade. The water lies inside, see `waters`.
  const mx = -5764, mz = -1306, out = ([x, z], r) => { const l = Math.hypot(x - mx, z - mz); return [x + ((x - mx) / l) * r, z + ((z - mz) / l) * r]; };
  for (let i = 1; i < SHORE.length; i++) {
    const a = SHORE[i - 1], b = SHORE[i];
    quad(up(a, 0.035), up(b, 0.035), up(out(b, 3.4), 0.035), up(out(a, 3.4), 0.035), i % 2 ? 0xa9a294 : 0xb3ac9d);
    solid([a, b, out(b, 0.35), out(a, 0.35)], 0.75, CREAM);
    solid([out(a, -0.06), out(b, -0.06), out(b, 0.41), out(a, 0.41)], 0.1, ORANGE, 0.75);
  }
  // Deck, causeway and the round platform with its ringed flagpole.
  quad(...[[-5749.8, -1343.5], [-5778.3, -1348.6], [-5780.7, -1335.6], [-5752.5, -1328.3]].map((p) => up(p, 0.04)), CONCRETE);
  quad(...[[-5772, -1335], [-5764.7, -1333], [-5767.8, -1312], [-5775.6, -1313]].map((p) => up(p, 0.045)), 0xc2bbad);
  const [ix, iz, r] = ISLE;
  ring(ix, iz, 0, r, [[0.05, 0], [0.05, 1]], 0xc9c2b3, 36);
  for (let i = 0; i < 40; i++) {
    const p = (t, q) => [ix + Math.cos((t * Math.PI) / 20) * q, iz + Math.sin((t * Math.PI) / 20) * q], [x, z] = p(i + 0.5, r);
    // The parapet leaves the causeway open.
    if (Math.hypot(x + 5771.6, z + 1313.6) < 4.6) continue;
    solid([p(i, r - 0.3), p(i + 1, r - 0.3), p(i + 1, r), p(i, r)], 0.7, CREAM);
    solid([p(i, r - 1), p(i + 1, r - 1), p(i + 1, r - 0.3), p(i, r - 0.3)], 0.42, CONCRETE);
  }
  for (const [a, b] of [[[-5772.2, -1333.5], [-5775.4, -1314]], [[-5767.6, -1313], [-5764.6, -1331]]]) {
    const g = front(a, b);
    g.box(0, g.L, 0, 0.7, -0.2, 0.2, CREAM);
    for (let u = 0.3; u < g.L; u += 2.4) g.box(u - 0.12, u + 0.12, 0, 0.95, -0.24, 0.28, ORANGE);
  }
  ring(ix, iz, 0, 2.5, [[0, 1], [0.95, 1], [0.95, 0.84], [0.1, 0.84]], CONCRETE, 28);
  ring(ix, iz, 0, 0.07, [[0, 1.6], [0.2, 1], [8, 0.8]], SILVER, 8);
  face([ix, 7.9, iz], [ix, 6.3, iz], [ix + 2.8, 7, iz + 0.8], RED);
  for (const [x, z] of [[ix - 8.3, iz + 3], [ix + 8.3, iz + 3], [-5779.4, -1346], [-5752.6, -1331.5]]) if (clear(x, z, 0.3)) {
    ring(x, z, 0, 0.07, [[0, 2], [0.2, 1], [3.8, 1]], 0x2f3335, 6);
    ring(x, z, 3.75, 0.22, [[0, 0.4], [0.15, 1], [0.35, 0.9], [0.45, 0]], 0xfff0cc, 10);
    light(x, 3.9, z);
  }

  // Stalls along the lanes up to the temple.
  let n = 0;
  for (const [path, sides] of [[[[-5703, -1330], [-5710, -1333], [-5751, -1351], [-5765, -1358]], [-1, 1]], [[[-5816, -1290], [-5815, -1310], [-5813, -1323], [-5809, -1336]], [-1, 1]], [[[-5774, -1369.5], [-5800, -1358.4]], [1]]])
    for (let i = 1; i < path.length; i++) {
      const [a, b] = [path[i - 1], path[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l;
      for (let q = 2.4; q < l; q += 4.7) for (const side of sides) {
        const x = a[0] + dx * q - dz * side * 5.4, z = a[1] + dz * q + dx * side * 5.4;
        n++;
        if (n % 6 === 0 || ![-1.7, 0, 1.7].every((u) => clear(x + dx * u, z + dz * u, 1.7))) continue;
        // The counter faces the lane.
        stall(k, x, z, Math.atan2(dz, dx) + (side > 0 ? Math.PI : 0), n);
      }
    }
  for (const [x, z, a, i] of [[-5771, -1307.5, 0.4, 1], [-5776.6, -1300, 2, 4], [-5766.8, -1324, 2.6, 3], [-5767.4, -1340, 0.8, 6], [-5790, -1361.5, -1.4, 5], [-5792.4, -1366.4, -1.5, 7], [-5778, -1361, 1.8, 2]]) if (clear(x, z, 0.35)) devotee(k, x, z, a, i);
  for (const p of [slab(0, WIDE, -0.8, 0)]) raise(p, 0.15);
}

// Tarpaulins, tin roofs and the deck, which the map draws as houses.
const NONE = [[-5809, -1367.5], [-5810, -1361.5], [-5828, -1380], [-5768, -1340], [-5805, -1306], [-5807.3, -1351], [-5796.5, -1364.5], [-5790, -1353], [-5763, -1352], [-5749, -1346.6], [-5708, -1339], [-5700, -1345], [-5716, -1346], [-5714, -1339.6], [-5715, -1329],
  [-5727, -1337.2], [-5727, -1349], [-5744, -1355.6], [-5809, -1373.4]];
export const MODELS = [
  { at: [-5828, -1366], draw() {} },
  { at: [-5790, -1374], draw: shelter },
  { at: [-5835, -1390], draw: shrines },
  ...NONE.map((spot) => ({ at: spot, draw() {} })),
];
const around = Array.from({ length: 29 }, (_, i) => {
  // Round the platform from one side of the causeway to the other.
  const a = -1.98 - (i / 28) * 5.55;
  return [ISLE[0] + Math.cos(a) * ISLE[2], ISLE[1] + Math.sin(a) * ISLE[2]];
});
export const SCENES = [{
  at: [-5800, -1340], draw: tekri,
  waters: [[...SHORE, [-5752.5, -1330.5], [-5764.7, -1331], [-5767.8, -1313.2], ...around.slice().reverse(), [-5775.6, -1314], [-5772.2, -1334.2], [-5780.7, -1335.6]]],
  bare: [SHORE.map(([x, z]) => [x + (x + 5764) * 0.14, z + (z + 1306) * 0.14]), [[-5782, -1350], [-5748, -1346], [-5748, -1326], [-5782, -1332]], slab(-2, WIDE + 2, -26, REAR + 1), [[-5801, -1366], [-5778, -1367], [-5778, -1383], [-5801, -1384]]],
}];
