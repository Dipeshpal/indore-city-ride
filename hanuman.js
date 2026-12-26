import { devotee, garland, spire } from "./khajrana.js";
import { sculptor } from "./monuments.js";
import { tools } from "./vijaynagar.js";

// Ranjeet Hanuman Temple in Gumasta Nagar: an open hall of carved sandstone on
// its mapped outline, and the shady court before it. The hall follows visitors'
// panoramas of February 2023, see RAJWADA-DATA.md. What the front looks like
// from the street, the sanctum and the gate are guesses.
const SAND = 0xc9a07a, DEEP = 0xa67a55, PALE = 0xdcbb95, MARBLE = 0xece7dd, STRIPE = 0x8f3a2e, ORANGE = 0xf07818, STEEL = 0xb4b8ba, GOLD = 0xd9a632, CREAM = 0xeadfc2, BRICK = 0xb06a58,
  // The hall's south-west corner, the way along its front and the way in.
  O = [-1980.7, 1970.7], E = [0.97, -0.241], N = [-0.241, -0.97], WIDE = 29.4, DEEPNESS = 27.8, CEILING = 4.6, FLOOR = 0.3,
  at = (u, v) => [O[0] + E[0] * u + N[0] * v, O[1] + E[1] * u + N[1] * v],
  slab = (u0, u1, v0, v1) => [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)],
  SOUTH = Math.atan2(-N[0], -N[1]),
  TREES = [[3, -8, 10], [15.6, -10.5, 11], [25, -8, 9.5], [21.5, -16.5, 11.5], [2.5, -23, 10.5], [10, -25, 12], [26.5, -26, 10], [19.5, -31, 11], [5, -35, 9.5], [28, -37, 10.5]];

// Walkers only.
export const mandir = (X, Z) => {
  const x = X - O[0], z = Z - O[1], u = x * E[0] + z * E[1], v = x * N[0] + z * N[1];
  return u > -0.3 && u < WIDE + 0.3 && v > -0.3 && v < DEEPNESS + 0.3;
};

function pillar({ solid, quad }, u, v) {
  const step = (r, y, h, c) => solid(slab(u - r, u + r, v - r, v + r), h, c, y);
  step(0.46, FLOOR, 0.75, SAND);
  step(0.5, FLOOR + 0.75, 0.1, DEEP);
  step(0.31, FLOOR + 0.85, 1.6, PALE);
  // Lotus panels on the shaft, and brackets that widen towards the beam.
  for (const [du, dv] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) for (const [y0, y1, w] of [[0.95, 1.4, 0.2], [1.5, 2.25, 0.16]]) {
    const p = (s, y) => { const [x, z] = at(u + du * 0.322 + dv * s, v + dv * 0.322 + du * s); return [x, FLOOR + y, z]; };
    quad(p(-w, y0), p(w, y0), p(w, y1), p(-w, y1), DEEP);
  }
  [[0.38, 2.45], [0.46, 2.65], [0.56, 2.86], [0.68, 3.08]].forEach(([r, y], i) => step(r, y + FLOOR, 0.22, i % 2 ? SAND : DEEP));
}

function hall(k, signs) {
  const { solid, quad, light, raise, face, ring } = k, { front } = tools(k, signs), bays = 5, w = WIDE / bays, d = DEEPNESS / bays;
  // Marble floor with red lines, and steps before the middle bay.
  for (let i = 0; i < 10; i++) for (let j = 0; j < 10; j++) {
    const p = slab((i * WIDE) / 10, ((i + 1) * WIDE) / 10, (j * DEEPNESS) / 10, ((j + 1) * DEEPNESS) / 10);
    raise(p, FLOOR);
    quad(...p.map(([x, z]) => [x, FLOOR, z]), (i + j) % 2 ? MARBLE : 0xe2dccf);
  }
  for (const u of [w * 2, w * 3]) quad(...slab(u - 0.12, u + 0.12, 0.2, d * 4).map(([x, z]) => [x, FLOOR + 0.006, z]), STRIPE);
  for (let v = d; v < d * 4.5; v += d) quad(...slab(0.3, WIDE - 0.3, v - 0.12, v + 0.12).map(([x, z]) => [x, FLOOR + 0.006, z]), STRIPE);
  const step = slab(w * 2 + 0.3, w * 3 - 0.3, -0.8, 0);
  solid(step, 0.15, PALE);
  raise(step, 0.15);
  // Outer rows are open arches on the south and east, walls on the others.
  const south = front(at(0, 0), at(WIDE, 0)), east = front(at(WIDE, 0), at(WIDE, DEEPNESS)), north = front(at(WIDE, DEEPNESS), at(0, DEEPNESS)), west = front(at(0, DEEPNESS), at(0, 0));
  for (const g of [south, east, north, west]) {
    // A lane passes close behind the hall.
    if (g === north || g === west) g.box(0, g.L, 0, FLOOR, -0.1, 0.1, DEEP);
    else g.box(-0.1, g.L + 0.1, 0, FLOOR, -0.1, 0.35, DEEP);
    g.box(-0.9, g.L + 0.9, CEILING, 0.16, -0.3, 1.3, PALE);
    g.box(-0.2, g.L + 0.2, CEILING + 0.16, 0.85, -0.2, 0.3, SAND);
    g.box(-0.3, g.L + 0.3, CEILING + 1.01, 0.12, -0.3, 0.5, DEEP);
    for (let u = 0.4; u < g.L; u += 0.75) {
      g.panel(u, u + 0.45, CEILING + 0.35, CEILING + 0.82, 0.115, DEEP);
      g.box(u, u + 0.4, CEILING + 1.13, 0.24, -0.15, 0.2, PALE);
    }
    for (let u = 0.6; u < g.L; u += 1.2) g.box(u - 0.09, u + 0.09, CEILING - 0.5, 0.5, 0, 0.75, DEEP);
  }
  for (const [g, long, gate] of [[south, w, 2], [east, d, 3]]) for (let i = 0; i < bays; i++) {
    g.arch(i * long + 0.3, (i + 1) * long - 0.3, 2.75, 3.95, CEILING, 0.12, 0.3, SAND, 7, PALE);
    if (i === gate) continue;
    // Railings below and a pierced screen in the arch.
    g.box(i * long + 0.3, (i + 1) * long - 0.3, FLOOR, 0.5, -0.12, 0.2, SAND);
    for (let u = i * long + 0.6; u < (i + 1) * long - 0.4; u += 0.3) g.box(u - 0.018, u + 0.018, FLOOR + 0.5, 2.35, -0.04, 0.04, STEEL);
    for (const y of [1.6, 2.6]) g.box(i * long + 0.3, (i + 1) * long - 0.3, FLOOR + y, 0.05, -0.05, 0.06, STEEL);
  }
  for (const g of [north, west]) {
    g.box(0, g.L, FLOOR, CEILING - FLOOR, -0.3, 0.3, SAND);
    for (let i = 0; i < bays; i++) {
      const u = ((i + 0.5) * g.L) / bays;
      g.panel(u - 1.5, u + 1.5, 1, 3.6, 0.02, PALE);
      g.panel(u - 1.2, u + 1.2, 1.3, 3.3, 0.03, DEEP);
    }
  }
  // Pillars, with scalloped arches over the rows that lead to the sanctum.
  for (let i = 0; i <= bays; i++) for (let j = 0; j <= bays; j++) if (!((i === 2 || i === 3) && j === bays)) pillar(k, Math.min(WIDE - 0.3, Math.max(0.3, i * w)), Math.min(DEEPNESS - 0.3, Math.max(0.3, j * d)));
  for (let j = 1; j < 4; j++) {
    const g = front(at(0, j * d), at(WIDE, j * d));
    for (let i = 0; i < bays; i++) g.arch(i * w + 0.35, (i + 1) * w - 0.35, 2.95, 4.05, CEILING, 0.14, 0.28, j % 2 ? SAND : PALE, 7, DEEP);
  }
  quad(...slab(0, WIDE, 0, DEEPNESS).map(([x, z]) => [x, CEILING, z]), 0xe3dccd);
  quad(...slab(0, WIDE, 0, DEEPNESS).map(([x, z]) => [x, CEILING + 0.2, z]), 0xcfc7b8);
  for (let i = 0; i < bays; i++) for (let j = 0; j < 4; j++) {
    const [x, z] = at((i + 0.5) * w, (j + 0.5) * d);
    // Moulded roses on the ceiling.
    for (const [r, y, c] of [[1.1, 0.02, 0xd2c6b2], [0.75, 0.05, 0xf1ebdf], [0.35, 0.08, 0xd2c6b2]]) ring(x, z, CEILING - y, r, [[0, 1], [-0.03, 0.9], [-0.03, 0]], c, 14);
    if ((i + j) % 2 === 0) light(x, 4.2, z);
  }

  // Sanctum behind the middle bay, open to the south.
  const inner = front(at(w * 2, d * 4), at(w * 3, d * 4));
  inner.arch(0.35, w - 0.35, 2.8, 4, CEILING, 0.16, 0.34, PALE, 9, GOLD);
  for (const u of [w * 2, w * 3]) solid(slab(u - 0.16, u + 0.16, d * 4, DEEPNESS - 0.3), CEILING - FLOOR, SAND, FLOOR);
  inner.box(0.5, w - 0.5, FLOOR, 0.9, -0.08, 0.1, STEEL);
  inner.board("॥ जय श्री राम ॥", w / 2, 4.28, 3.2, 0.42, ORANGE, 0.42);
  const [bx, bz] = at(w * 2.5, DEEPNESS - 1.6);
  solid(slab(w * 2 + 1, w * 3 - 1, DEEPNESS - 2.6, DEEPNESS - 0.4), 0.9, MARBLE, FLOOR);
  const back = front(at(w * 2 + 0.4, DEEPNESS - 0.45), at(w * 3 - 0.4, DEEPNESS - 0.45));
  back.panel(0, back.L, FLOOR, CEILING, 0.02, 0xb8bcc0);
  for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) back.panel(0.12 + i * 0.57, 0.55 + i * 0.57, 0.6 + j * 0.56, 1.02 + j * 0.56, 0.04, (i + j) % 2 ? 0xd4d7d9 : 0xc3c7ca);
  hanuman(face, ring, bx, FLOOR + 0.9, bz, SOUTH, 1.25);
  for (const [u0, u1] of [[0.4, w / 2], [w / 2, w - 0.4]]) for (const sag of [0.35, 0.75]) garland(face, inner.at(u0, 4.05, 0.3), inner.at(u1, 4.05, 0.3), sag, ORANGE);

  // Shrine in the west wall, below an orange board.
  const side = front(at(0.4, d * 1.1), at(0.4, d * 2.9));
  side.box(0.6, side.L - 0.6, FLOOR, 1, 0, 1.1, MARBLE);
  for (const u of [2.6, side.L / 2, side.L - 2.6]) {
    side.box(u - 0.75, u + 0.75, 1.3, 0.1, 0.1, 0.8, GOLD);
    for (const s of [-0.7, 0.62]) side.box(u + s, u + s + 0.08, 1.4, 1.5, 0.75, 0.08, STEEL);
    side.panel(u - 0.7, u + 0.7, 1.4, 2.9, 0.06, 0xd8dadb);
    side.box(u - 0.8, u + 0.8, 2.9, 0.16, 0.05, 0.85, STEEL);
    const [x, , z] = side.at(u, 0, 0.45), { oval } = sculptor(face, 12)(x, 1.4, z, Math.PI / 2 + SOUTH, 1);
    oval(ORANGE, 0, 0.2, 0, 0.34, 0.22, 0.24); oval(ORANGE, 0, 0.55, 0, 0.24, 0.3, 0.18); oval(ORANGE, 0, 0.92, 0.02, 0.15, 0.17, 0.14); oval(GOLD, 0, 1.13, 0, 0.13, 0.13, 0.12); oval(0xc93a1c, 0, 0.42, 0.16, 0.22, 0.2, 0.06);
  }
  side.board("मनोजवं मारुततुल्यवेगं", side.L / 2, 3.5, 4.6, 0.7, 0xd8501c, 0.3);

  // Name over the entrance, marigolds and bells.
  south.board("श्री रणजीत हनुमान मंदिर", WIDE / 2, CEILING + 0.66, 9.5, 0.95, 0xd8501c, 0.62);
  for (let i = 0; i < bays; i++) for (const [a, b] of [[0.3, 0.5], [0.5, 0.7]]) garland(face, south.at((i + a) * w - (0.5 - a) * 2, 4.45, 0.3), south.at((i + b) * w + (b - 0.5) * 2, 4.45, 0.3), 0.45, i % 2 ? ORANGE : undefined);
  for (const [u, v] of [[w * 2.5, 0.6], [w * 2.5, d * 3], [w * 1.5, d * 2]]) {
    const [x, z] = at(u, v);
    ring(x, z, 3.25, 0.03, [[0, 1], [1.3, 1]], GOLD, 5);
    ring(x, z, 2.85, 0.22, [[0, 1], [0.05, 0.95], [0.25, 0.7], [0.38, 0.35], [0.42, 0]], 0xa8752a, 14);
  }
  // Railings that guide the queue.
  for (const u of [w * 2.12, w * 2.88]) for (let v = d * 1.2; v < d * 3.8; v += 1.5) {
    solid(slab(u - 0.03, u + 0.03, v, v + 1.4), 0.05, STEEL, FLOOR + 0.95);
    solid(slab(u - 0.02, u + 0.02, v, v + 1.4), 0.03, STEEL, FLOOR + 0.5);
    solid(slab(u - 0.03, u + 0.03, v, v + 0.06), 0.95, STEEL, FLOOR);
  }
  // Flag at the back of the roof.
  const [fx, fz] = at(w * 2.5, DEEPNESS - 3);
  solid([[fx - 0.05, fz - 0.05], [fx + 0.05, fz - 0.05], [fx + 0.05, fz + 0.05], [fx - 0.05, fz + 0.05]], 6, 0x8a6a4a, CEILING);
  face([fx, CEILING + 5.9, fz], [fx, CEILING + 4.4, fz], [fx + 2.6, CEILING + 5, fz + 0.8], ORANGE);
  for (const [u, v, a, i] of [[14.2, 12, Math.PI, 0], [15.8, 14.5, Math.PI, 1], [14.6, 18.5, Math.PI, 4], [4.6, 11.5, 4.6, 3], [22.5, 8, 0.8, 2], [23.4, 8.5, -2, 5], [9, 5, 2.6, 7], [26, 19, 1.7, 6]]) devotee(k, ...at(u, v), a + SOUTH, i, FLOOR);
}

// Hanuman standing with his mace on his shoulder.
function hanuman(face, ring, x, y, z, angle, size) {
  const { oval, rod, garland: chain } = sculptor(face, 18)(x, y, z, angle, size), skin = 0xf0691a, dark = 0xd4530f;
  for (const s of [-1, 1]) {
    rod(skin, 0.13, [0.17 * s, 0.05, 0], [0.16 * s, 0.75, 0]);
    oval(skin, 0.18 * s, 0.05, 0.08, 0.1, 0.06, 0.18);
    rod(GOLD, 0.145, [0.17 * s, 0.14, 0], [0.17 * s, 0.2, 0]);
    oval(skin, 0.36 * s, 1.52, 0, 0.17, 0.16, 0.16);
    oval(dark, 0.26 * s, 2.02, -0.02, 0.05, 0.1, 0.04);
    oval(0xffffff, 0.085 * s, 2.06, 0.18, 0.045, 0.035, 0.03);
    oval(0x14100e, 0.085 * s, 2.06, 0.205, 0.02, 0.022, 0.015);
  }
  oval(0xb8281c, 0, 0.82, 0, 0.32, 0.26, 0.24);
  oval(0xe8b030, 0, 0.62, 0.2, 0.1, 0.34, 0.05);
  oval(skin, 0, 1.22, 0, 0.3, 0.4, 0.21);
  oval(skin, 0, 1.46, 0.02, 0.38, 0.24, 0.23);
  rod(GOLD, 0.31, [0, 0.98, 0], [0, 1.03, 0]);
  oval(skin, 0, 2.02, 0, 0.22, 0.25, 0.2);
  oval(0xf79a58, 0, 1.92, 0.15, 0.15, 0.11, 0.12);
  oval(0x7a2a10, 0, 1.9, 0.265, 0.08, 0.012, 0.015);
  oval(0xc93a1c, 0, 2.14, 0.195, 0.022, 0.07, 0.015);
  for (const [r, h] of [[0.235, 2.2], [0.2, 2.32], [0.14, 2.44], [0.07, 2.56]]) oval(GOLD, 0, h, 0, r, 0.09, r);
  // Right arm up to the mace, left hand on the hip.
  rod(skin, 0.1, [-0.4, 1.5, 0.02], [-0.62, 1.2, 0.16]);
  rod(skin, 0.09, [-0.62, 1.2, 0.16], [-0.5, 1.58, 0.3]);
  rod(GOLD, 0.045, [-0.42, 1.2, 0.36], [-0.66, 2.25, 0.12]);
  oval(GOLD, -0.7, 2.44, 0.07, 0.21, 0.24, 0.21);
  rod(skin, 0.1, [0.4, 1.5, 0.02], [0.66, 1.18, 0.02]);
  rod(skin, 0.09, [0.66, 1.18, 0.02], [0.32, 0.95, 0.16]);
  // Tail that curls up behind him.
  const tail = [[0.1, 0.8, -0.2], [0.5, 0.7, -0.3], [0.85, 1, -0.32], [0.92, 1.5, -0.3], [0.72, 1.9, -0.28], [0.88, 2.2, -0.26]];
  for (let i = 1; i < tail.length; i++) rod(skin, 0.06, tail[i - 1], tail[i]);
  chain(1.72, 0.3, 0.75, 0.24);
  chain(1.72, 0.24, 0.5, 0.26);
}

function court(k, signs) {
  const { quad, solid, ring, light, clear, face } = k, { front } = tools(k, signs);
  hall(k, signs);
  // Brick paving in the court and up the way from the gate.
  for (let i = -1; i < 16; i++) for (let j = 0; j < 25; j++) {
    const u = i * 2, v = -0.9 - j * 2;
    if (j > 18 && (u < 11 || u > 17)) continue;
    quad(...slab(u, u + 1.97, v - 1.97, v).map(([x, z]) => [x, 0.035, z]), [BRICK, 0xa8614f, 0xb87666][(i * 5 + j * 3 + 20) % 3]);
  }
  // Round seats about the trees, orange like the bands on the trunks.
  for (const [u, v] of TREES) {
    const [x, z] = at(u, v);
    ring(x, z, 0, 1.35, [[0, 1], [0.4, 1], [0.4, 0.78], [0.3, 0.78]], ORANGE, 14);
    ring(x, z, 0.3, 1.06, [[0, 1], [0.05, 0]], 0x6b4a32, 14);
    ring(x, z, 0.32, 0.36, [[0, 1], [0.9, 0.86]], WHITE, 10);
    ring(x, z, 1.22, 0.33, [[0, 1], [0.35, 0.97]], ORANGE, 10);
  }
  // Tin-roofed shed for lamps and water.
  for (const [u, v] of [[5.4, -12], [12, -12], [5.4, -18], [12, -18]]) solid(slab(u - 0.07, u + 0.07, v - 0.07, v + 0.07), 2.5, 0x6a4a3a);
  const [r0, r1, r2, r3] = [at(4.6, -10.9), at(12.8, -10.9), at(12.8, -19.1), at(4.6, -19.1)], top = [at(7.4, -15), at(10, -15)], up = ([x, z], y) => [x, y, z];
  for (const [p, q, a, b] of [[r0, r1, top[1], top[0]], [r2, r3, top[0], top[1]]]) quad(up(p, 2.45), up(q, 2.45), up(a, 3.7), up(b, 3.7), 0x8a6458);
  face(up(r1, 2.45), up(r2, 2.45), up(top[1], 3.7), 0x7d594e);
  face(up(r3, 2.45), up(r0, 2.45), up(top[0], 3.7), 0x7d594e);
  solid(slab(6, 11.4, -15.6, -14.4), 0.9, STEEL);
  for (let i = 0; i < 14; i++) {
    const [x, z] = at(6.3 + (i % 7) * 0.8, -15.3 + Math.floor(i / 7) * 0.55);
    ring(x, z, 0.9, 0.09, [[0, 0.5], [0.05, 1], [0.05, 0.7]], 0xa85a32, 8);
    ring(x, z, 0.94, 0.025, [[0, 0.8], [0.06, 1], [0.13, 0]], 0xffd060, 5);
  }
  const shed = front(at(5.4, -19), at(12, -19));
  shed.board("दीपक लगाने का स्थान", 3.3, 2.2, 3.6, 0.5, 0xc99a1c, 0.1);
  // Yellow lamp pillar with a pierced lantern.
  const [px, pz] = at(17.6, -20);
  if (clear(px, pz, 0.6)) {
    ring(px, pz, 0, 0.42, [[0, 1.5], [0.35, 1.5], [0.4, 1.1], [1, 1], [1.1, 1.2], [1.25, 0.8], [2.2, 0.7], [2.35, 1], [2.5, 0.75], [3, 0.7], [3.1, 1.3], [3.2, 1.3]], 0xdfa92e, 12);
    solid([[px - 0.4, pz - 0.4], [px + 0.4, pz - 0.4], [px + 0.4, pz + 0.4], [px - 0.4, pz + 0.4]], 0.7, 0xc98f1e, 3.2);
    ring(px, pz, 3.9, 0.72, [[0, 1], [0.12, 1], [0.4, 0.55], [0.6, 0.2], [0.9, 0]], 0xdfa92e, 12);
    light(px, 3.6, pz);
  }
  // Benches, signs on posts and people resting in the shade.
  for (const [u, v, turn] of [[12.4, -22, 0.4], [23, -11.5, 1.2], [6.5, -30, 2.6], [23.5, -29, -0.6]]) {
    const [x, z] = at(u, v), c = Math.cos(turn), s = Math.sin(turn), bench = (a, b, p, q) => [[a, p], [b, p], [b, q], [a, q]].map(([m, n]) => [x + c * m - s * n, z + s * m + c * n]);
    if (!clear(x, z, 0.9)) continue;
    solid(bench(-0.9, 0.9, -0.22, 0.22), 0.08, 0xb06a4a, 0.42);
    solid(bench(-0.9, 0.9, 0.2, 0.28), 0.45, 0xa05c3e, 0.5);
    for (const a of [-0.8, 0.65]) solid(bench(a, a + 0.15, -0.2, 0.2), 0.42, 0x8a5038);
  }
  // Gate and compound wall towards the road.
  const g = front(at(-3, -49), at(33, -49));
  for (const [a, b] of [[0, 13.4], [22.6, 36]]) if ([a + 1, (a + b) / 2, b - 1].every((u) => clear(...g.flat(u, 0), 0.5))) {
    g.box(a, b, 0, 1.7, -0.15, 0.3, CREAM);
    g.box(a, b, 1.7, 0.14, -0.22, 0.44, ORANGE);
    for (let u = a + 0.3; u < b; u += 3) g.box(u - 0.2, u + 0.2, 0, 2.1, -0.24, 0.48, 0xd98a5a);
  }
  if ([14, 22].every((u) => clear(...g.flat(u, 0), 0.7))) {
    for (const u of [14, 22]) {
      g.box(u - 0.6, u + 0.6, 0, 5, -0.6, 1.2, CREAM);
      for (const y of [0.9, 2.4, 3.9]) g.box(u - 0.66, u + 0.66, y, 0.14, -0.66, 1.32, ORANGE);
      const [x, z] = g.flat(u, 0);
      ring(x, z, 6.6, 0.75, [[0, 1], [0.35, 1.05], [0.75, 0.75], [1.05, 0.3], [1.2, 0.1], [1.5, 0]], ORANGE, 14);
    }
    g.arch(14.6, 21.4, 3.6, 4.7, 5.2, 0.5, 1, CREAM, 7, ORANGE);
    g.box(13.4, 22.6, 5.2, 1.4, -0.6, 1.2, CREAM);
    g.box(13.2, 22.8, 6.5, 0.16, -0.75, 1.5, ORANGE);
    g.board("श्री रणजीत हनुमान मंदिर", 18, 5.92, 8, 1, 0xd8501c, 0.68);
    for (const u of [15.6, 20.4]) light(...g.at(u, 3.4, 0));
  }
  for (const [u, v, a, i] of [[15, -4, Math.PI, 2], [14, -25, 2.8, 1], [12.9, -26, 0.4, 6], [16, -34, Math.PI, 3], [7.5, -20.6, 0.2, 5], [9.4, -20.4, 0, 0], [22, -21.5, 1.1, 7], [14.2, -43, 0.1, 4]]) {
    const [x, z] = at(u, v);
    if (clear(x, z, 0.35)) devotee(k, x, z, a + SOUTH, i);
  }
}
const WHITE = 0xf4f0e6;

// Small shrine of Shri Datta to the west.
function datta(k, signs) {
  const p = [[-2034.3, 1952.5], [-2042.1, 1959.5], [-2036.5, 1965.8], [-2028.6, 1958.7]], { front } = tools(k, signs), f = front(p[2], p[3]);
  k.solid(p, 3.8, CREAM);
  f.box(-0.4, f.L + 0.4, 3.6, 0.2, -0.2, 0.9, ORANGE);
  f.panel(f.L / 2 - 1.3, f.L / 2 + 1.3, 0.2, 2.6, 0.05, 0x5a2a20);
  f.board("श्री दत्त मंदिर", f.L / 2, 3.1, 4.4, 0.6, 0xd8501c, 0.35);
  spire(k, -2035.4, 1959.1, 3.8, 2.3, 7, 2);
}

export const MODELS = [
  { at: [-1972, 1955], draw() {} },
  { at: [-2035.4, 1959.1], draw: datta },
];
export const SCENES = [{
  at: at(15, 14), draw: court,
  trees: TREES.map(([u, v, high]) => [...at(u, v), high]),
  bare: [slab(-2, 32, -52, 30)],
}];
