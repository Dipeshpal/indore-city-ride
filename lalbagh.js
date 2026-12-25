import { post } from "./flyovers.js";
import { tools } from "./vijaynagar.js";

// Lal Bagh Palace, its forecourt and south garden, and the pillared gate at the
// head of the avenue. The plan follows the mapped outline and aerial photos;
// fronts and colours follow Commons photos of 2016 to 2019 and a street photo
// of November 2025. Heights are scaled from those photos; the east side was not
// seen and repeats the west. RAJWADA-DATA.md has the sources.
const CREAM = 0xece6d6, TRIM = 0xf6f2e6, SHADE = 0xd3ccba, PLINTH = 0x8a7263, BROWN = 0x4b2e26, AWNING = 0x7a3c2e, GLASS = 0x3a4448, BRICK = 0xa65a4a, YELLOW = 0xd2ae52, IRON = 0x25282a,
  LONG = 116, WIDE = 27, HIGH = 11.8;

// The palace's own frame: w metres east and u metres south of its north-west
// corner, turned a few degrees.
const P = (w, u) => [-819.3 + 0.9936 * w - 0.113 * u, 1933.9 + 0.113 * w + 0.9936 * u],
  rect = (w0, w1, u0, u1) => [P(w0, u0), P(w1, u0), P(w1, u1), P(w0, u1)];

function palace(k, signs) {
  const { front, solid } = tools(k, signs), { quad, ring } = k,
    slab = (w0, w1, u0, u1, y, h, color) => solid(rect(w0, w1, u0, u1), h, color, y);
  slab(0, WIDE, 0, LONG, 0, HIGH, CREAM);

  function mouldings(f, top = HIGH) {
    f.box(-0.12, f.L + 0.12, 0, 0.95, 0, 0.22, PLINTH);
    f.box(-0.15, f.L + 0.15, 0.95, 0.2, 0, 0.28, TRIM);
    f.box(-0.2, f.L + 0.2, 6, 0.22, 0, 0.3, TRIM);
    f.box(-0.3, f.L + 0.3, 6.22, 0.2, 0, 0.5, TRIM);
    f.box(-0.2, f.L + 0.2, top - 1.5, 0.2, 0, 0.28, TRIM);
    f.box(-0.35, f.L + 0.35, top - 0.75, 0.25, 0, 0.55, TRIM);
    f.box(-0.45, f.L + 0.45, top - 0.5, 0.2, 0, 0.8, TRIM);
    f.box(-0.1, f.L + 0.1, top - 0.3, 0.8, -0.3, 0.45, CREAM);
  }
  // A framed window with glazing bars and a small tin awning.
  function sash(f, u, y, h) {
    f.box(u - 0.95, u + 0.95, y - 0.15, h + 0.35, 0, 0.1, TRIM);
    f.sheet(u - 0.62, u + 0.62, y, y + h, 0.12, GLASS);
    f.box(u - 0.03, u + 0.03, y, h, 0.1, 0.06, TRIM);
    f.box(u - 0.62, u + 0.62, y + h * 0.6, 0.06, 0.1, 0.06, TRIM);
    f.box(u - 1.1, u + 1.1, y - 0.3, 0.16, 0, 0.3, TRIM);
    f.box(u - 1.2, u + 1.2, y + h + 0.42, 0.18, 0, 0.36, TRIM);
    quad(f.at(u - 0.8, y + h + 0.1, 0.12), f.at(u + 0.8, y + h + 0.1, 0.12), f.at(u + 0.85, y + h - 0.5, 0.75), f.at(u - 0.85, y + h - 0.5, 0.75), AWNING);
  }
  function pilaster(f, u, w = 0.9) {
    for (const [y, h] of [[1.15, 4.8], [6.4, 3.9]]) {
      f.box(u - w / 2, u + w / 2, y, h, 0, 0.16, TRIM);
      f.box(u - w / 2 - 0.1, u + w / 2 + 0.1, y + h - 0.3, 0.3, 0, 0.26, TRIM);
    }
  }
  function windows(f, from, to, pitch) {
    const n = Math.max(1, Math.round((to - from) / pitch)), w = (to - from) / n;
    for (let i = 0; i < n; i++) {
      const u = from + (i + 0.5) * w;
      sash(f, u, 2, 2);
      sash(f, u, 7.4, 1.9);
      if (i % 2 === 0 && i < n - 1) {
        // Oval medallion between two windows.
        const c = (t, r, out) => f.at(u + w / 2 + Math.cos(t) * r * 0.62, 8.4 + Math.sin(t) * r, out);
        for (let j = 0; j < 10; j++) quad(c(j * 0.628, 0.48, 0.05), c(j * 0.628 + 0.628, 0.48, 0.05), c(j * 0.628 + 0.628, 0.7, 0.08), c(j * 0.628, 0.7, 0.08), SHADE);
      }
    }
  }
  const column = (x, z, y, h, r) => ring(x, z, y, r, [[0, 1.45], [0.25, 1.45], [0.32, 1.1], [0.45, 1], [h - 0.45, 0.85], [h - 0.38, 1.1], [h - 0.2, 1.4], [h, 1.4]], TRIM, 12);
  // Balustrade between two points of the palace frame.
  function balusters(a, b, y) {
    const [x, z] = P(...a), [u, v] = P(...b), l = Math.hypot(u - x, v - z), f = front([x, z], [u, v]);
    f.box(0, l, y, 0.14, -0.14, 0.28, TRIM);
    f.box(0, l, y + 0.72, 0.16, -0.16, 0.32, TRIM);
    for (let s = 0.2; s < l; s += 0.42) f.box(s - 0.07, s + 0.07, y + 0.14, 0.58, -0.07, 0.14, TRIM);
  }

  // North front, facing the forecourt.
  const north = front(P(WIDE, 0), P(0, 0)), mid = WIDE / 2;
  mouldings(north);
  for (const u of [0.6, 5.2, WIDE - 5.2, WIDE - 0.6]) pilaster(north, u);
  windows(north, 0.8, 6.6, 3);
  windows(north, WIDE - 6.6, WIDE - 0.8, 3);
  slab(mid - 6.4, mid + 6.4, -2.2, 1, 0, 8.3, CREAM);
  slab(mid - 6.7, mid + 6.7, -2.5, 1, 8.1, 0.3, TRIM);
  slab(mid - 6.4, mid - 5.9, -2.2, 0, 8.4, 0.9, TRIM);
  slab(mid + 5.9, mid + 6.4, -2.2, 0, 8.4, 0.9, TRIM);
  // Three dark windows between short columns above the porch.
  for (const u of [-2.6, 0, 2.6]) {
    north.sheet(mid + u - 1, mid + u + 1, 8.7, 10.3, 0.1, 0x22282b);
    for (const s of [-0.5, 0, 0.5]) north.box(mid + u + s - 0.03, mid + u + s + 0.03, 8.7, 1.6, 0.08, 0.06, BROWN);
  }
  for (const u of [-3.9, -1.3, 1.3, 3.9]) column(...north.flat(mid + u, 0.45), 8.5, 2, 0.17);
  // Stepped attic behind the parapet.
  slab(5, WIDE - 5, 3, 16, HIGH, 1.6, CREAM);
  slab(mid - 4.6, mid + 4.6, 1.4, 12, HIGH, 2.9, CREAM);
  slab(mid - 4.9, mid + 4.9, 1.1, 12.3, HIGH + 2.7, 0.3, TRIM);
  const attic = front(P(mid + 4.6, 1.4), P(mid - 4.6, 1.4));
  for (const u of [1.8, 4.6, 7.4]) attic.panel(u - 0.85, u + 0.85, HIGH + 1.1, HIGH + 1.7, 0.04, 0x2b3033);

  // Entrance: door in a round arch below a dark curved iron canopy.
  const porch = front(P(mid + 6.4, -2.2), P(mid - 6.4, -2.2)), c = porch.L / 2;
  porch.box(-0.1, porch.L + 0.1, 0, 0.95, 0, 0.15, PLINTH);
  for (const u of [0.6, porch.L - 0.6]) porch.box(u - 0.5, u + 0.5, 1, 6.6, 0, 0.18, TRIM);
  porch.box(-0.2, porch.L + 0.2, 6, 0.4, 0, 0.35, TRIM);
  const turn = (i, r) => [c - r * Math.cos((i * Math.PI) / 12), 2.9 + r * Math.sin((i * Math.PI) / 12)];
  porch.panel(c - 1.35, c + 1.35, 0.5, 2.9, 0.08, 0x1f1512);
  for (let i = 0; i < 12; i++) {
    const [a, y] = turn(i, 1.35), [b, h] = turn(i + 1, 1.35), [d, j] = turn(i + 1, 2), [e, g] = turn(i, 2);
    quad(porch.at(c, 2.9, 0.08), porch.at(b, h, 0.08), porch.at(a, y, 0.08), porch.at(c, 2.9, 0.08), 0x1f1512);
    quad(porch.at(a, y, 0.12), porch.at(b, h, 0.12), porch.at(d, j, 0.12), porch.at(e, g, 0.12), 0xc9a574);
  }
  for (const s of [-1, 1]) {
    porch.box(c + s * 1.68 - 0.33, c + s * 1.68 + 0.33, 0.5, 2.4, 0, 0.12, 0xc9a574);
    porch.box(c + s * 0.68 - 0.62, c + s * 0.68 + 0.62, 0.5, 3, 0.08, 0.05, 0x4a2c1d);
  }
  for (let i = 0; i < 3; i++) porch.box(c - 3.4 - i * 0.35, c + 3.4 + i * 0.35, 0, 0.51 - i * 0.17, 0, 3.6 + i * 0.35, 0xdcdad3);
  for (const u of [-3, 3]) for (const out of [0.5, 3.1]) {
    const [x, z] = porch.flat(c + u, out);
    for (const d of [-0.22, 0.22]) post(solid, x + d, z, 0.5, 4, 0.08, BROWN);
    solid([[x - 0.42, z - 0.3], [x + 0.42, z - 0.3], [x + 0.42, z + 0.3], [x - 0.42, z + 0.3]], 0.9, BROWN, 0.5);
  }
  // The canopy bows outwards and ends in a fringe and a crest.
  const bow = (t) => 2.7 + 1.3 * Math.sin(t * Math.PI);
  for (let i = 0; i < 14; i++) {
    const [s, t] = [i / 14, (i + 1) / 14], u = (q) => c - 3.6 + 7.2 * q;
    quad(porch.at(u(s), 5.9, 0), porch.at(u(t), 5.9, 0), porch.at(u(t), 5.05, bow(t)), porch.at(u(s), 5.05, bow(s)), 0x5a3a30);
    quad(porch.at(u(s), 5.12, bow(s)), porch.at(u(t), 5.12, bow(t)), porch.at(u(t), 4.45, bow(t)), porch.at(u(s), 4.45, bow(s)), BROWN);
    for (const q of [s, (s + t) / 2]) quad(porch.at(u(q), 4.47, bow(q)), porch.at(u(q) + 0.24, 4.47, bow(q)), porch.at(u(q) + 0.12, 4.22, bow(q)), porch.at(u(q), 4.47, bow(q)), BROWN);
    quad(porch.at(u(s), 4.45, bow(s)), porch.at(u(t), 4.45, bow(t)), porch.at(u(t), 4.45, 0), porch.at(u(s), 4.45, 0), 0x33201a);
  }
  ring(...porch.flat(c, 3.7), 5.1, 0.5, [[0, 1.6], [0.2, 1.5], [0.35, 0.8], [0.7, 0.55], [1, 0.12], [1.3, 0]], BROWN, 10);
  for (const s of [-1, 1]) ring(...porch.flat(c + s * 3.7, 3.4), 2.6, 0.2, [[0, 0.4], [0.15, 1], [0.5, 1.2], [0.6, 0.3]], 0xf2e6c4, 8);
  // Iron urns with cycads on both sides of the steps.
  for (const s of [-1, 1]) {
    const [x, z] = porch.flat(c + s * 5.6, 3.4);
    ring(x, z, 0, 0.6, [[0, 0.7], [0.15, 0.7], [0.3, 0.35], [0.5, 0.4], [0.7, 0.95], [0.95, 1.1], [0.95, 0.9]], IRON, 12);
    for (let i = 0; i < 9; i++) {
      const a = i * 0.7, r = 1.05, tip = [x + Math.cos(a) * r, 1.15, z + Math.sin(a) * r], bend = [x + Math.cos(a) * 0.55, 1.65, z + Math.sin(a) * 0.55], o = [-Math.sin(a) * 0.12, Math.cos(a) * 0.12];
      quad([x, 0.95, z], [bend[0] - o[0], bend[1], bend[2] - o[1]], tip, [bend[0] + o[0], bend[1], bend[2] + o[1]], 0x3c6a34);
    }
  }

  // Long sides: windows, two pillared verandas and a terrace with steps.
  const west = front(P(0, 0), P(0, LONG)), east = front(P(WIDE, LONG), P(WIDE, 0));
  for (const f of [west, east]) {
    mouldings(f);
    for (let u = 0.6; u < LONG; u += 11.48) pilaster(f, u);
    for (const [a, b] of [[1, 24], [44, 72], [92, 115]]) windows(f, a, b, 3.8);
    for (const [a, b] of [[24, 44], [72, 92]]) {
      f.panel(a, b, 1, 5.8, 0.05, 0x8d8576);
      f.panel(a, b, 6.6, 10.2, 0.05, 0x7b4a40);
      for (let u = a + 1; u < b; u += 3) {
        f.panel(u + 0.6, u + 1.9, 1, 3.7, 0.08, 0x3b2f2a);
        f.panel(u + 0.5, u + 2, 7, 9.6, 0.08, 0x5a2e26);
        for (const d of [-0.28, 0.28]) column(...f.flat(u + d, 1.7), 0.95, 4.9, 0.2);
      }
      f.box(a, b, 0, 0.95, 0, 3, SHADE);
      f.box(a, b, 5.85, 0.45, 0, 2.2, TRIM);
      f.box(a - 0.2, b + 0.2, 6.3, 0.18, 0, 2.5, TRIM);
      f.box(a + 7, b - 7, 0, 0.62, 3, 0.4, SHADE);
      f.box(a + 7, b - 7, 0, 0.31, 3, 0.8, SHADE);
    }
  }
  for (const [a, b] of [[24, 31], [37, 44], [72, 79], [85, 92]]) balusters([-2.9, a], [-2.9, b], 0.95);
  // Low terrace range on the north-east.
  slab(WIDE, WIDE + 8.8, 1.6, 44, 0, 5.4, CREAM);
  slab(WIDE, WIDE + 9.1, 1.3, 44.3, 5.4, 0.3, TRIM);
  balusters([WIDE + 8.8, 44], [WIDE + 8.8, 1.6], 5.7);
  windows2(front(P(WIDE + 8.8, 44), P(WIDE + 8.8, 1.6)));
  windows2(front(P(WIDE + 8.8, 1.6), P(WIDE, 1.6)));
  function windows2(f) {
    f.box(-0.1, f.L + 0.1, 0, 0.95, 0, 0.2, PLINTH);
    for (let u = 2.2; u < f.L - 1; u += 4) sash(f, u, 2, 2);
  }

  // South front with a pillared portico towards the garden.
  const south = front(P(0, LONG), P(WIDE, LONG));
  mouldings(south);
  for (const u of [0.6, 7.4, WIDE - 7.4, WIDE - 0.6]) pilaster(south, u);
  windows(south, 1, 7, 3);
  windows(south, WIDE - 7, WIDE - 1, 3);
  south.panel(mid - 5, mid + 5, 1, 5.8, 0.05, 0x8d8576);
  south.panel(mid - 1.3, mid + 1.3, 1, 4.4, 0.08, 0x3b2f2a);
  for (const u of [-3.2, 0, 3.2]) sash(south, mid + u, 7.4, 1.9);
  south.box(mid - 6, mid + 6, 0, 0.95, 0, 6.2, SHADE);
  for (let i = 0; i < 2; i++) south.box(mid - 3, mid + 3, 0, 0.62 - i * 0.31, 6.2, 0.4 + i * 0.4, SHADE);
  for (const u of [-5.4, -4.7, -1.9, -1.2, 1.2, 1.9, 4.7, 5.4]) column(...south.flat(mid + u, 5.5), 0.95, 4.7, 0.27);
  for (const s of [-5.4, 5.4]) for (const out of [0.7, 3]) column(...south.flat(mid + s, out), 0.95, 4.7, 0.27);
  south.box(mid - 6, mid + 6, 5.65, 0.6, 0, 6.2, TRIM);
  south.box(mid - 6.3, mid + 6.3, 6.25, 0.2, 0, 6.6, TRIM);
  balusters([mid - 6, LONG + 6], [mid + 6, LONG + 6], 6.45);

  // Roof: raised rooms and the long glazed ridge.
  slab(4, WIDE - 4, 18, 30, HIGH, 1.7, 0xb9b8b2);
  slab(10, 17, 44, 108, HIGH, 1.1, SHADE);
  for (let u = 46; u < 106; u += 4) {
    const [a, b, e, d] = [P(10.4, u), P(16.6, u), P(16.6, u + 3.6), P(10.4, u + 3.6)], ridge = [P(13.5, u), P(13.5, u + 3.6)];
    k.curtain([a[0], 12.9, a[1]], [ridge[0][0], 14.2, ridge[0][1]], [ridge[1][0], 14.2, ridge[1][1]], [d[0], 12.9, d[1]], 0x8fa3a6);
    k.curtain([b[0], 12.9, b[1]], [ridge[0][0], 14.2, ridge[0][1]], [ridge[1][0], 14.2, ridge[1][1]], [e[0], 12.9, e[1]], 0x8fa3a6);
  }
}

// Red paving before the porch, and the round pool with its paths behind.
function grounds({ solid, quad, ring, light, clear }) {
  const flat = (w0, w1, u0, u1, y, color) => {
    const [a, b, c, d] = rect(w0, w1, u0, u1);
    quad([a[0], y, a[1]], [b[0], y, b[1]], [c[0], y, c[1]], [d[0], y, d[1]], color);
  };
  flat(-9, 30, -34, -0.1, 0.05, BRICK);
  for (let w = -6; w < 30; w += 5.4) flat(w, w + 0.28, -34, -0.1, 0.062, YELLOW);
  for (let i = 0; i < 6; i++) {
    const [x, z] = P(13.5, -19), a = (i * Math.PI) / 3, p = (t, r) => [x + Math.cos(t) * r, 0.07, z + Math.sin(t) * r];
    quad([x, 0.07, z], p(a - 0.35, 1.5), p(a, 2.4), p(a + 0.35, 1.5), YELLOW);
  }
  const [X, Z] = [-820.5, 2078];
  for (let i = 0; i < 8; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 4, c = Math.cos(a), s = Math.sin(a), p = (r, w) => [X + c * r - s * w, 0.05, Z + s * r + c * w];
    quad(p(5, -0.9), p(21, -0.9), p(21, 0.9), p(5, 0.9), 0xc3a27c);
  }
  const circle = (r0, r1, y, color) => {
    for (let i = 0; i < 32; i++) {
      const p = (t, r) => [X + Math.cos((t * Math.PI) / 16) * r, y, Z + Math.sin((t * Math.PI) / 16) * r];
      quad(p(i, r0), p(i + 1, r0), p(i + 1, r1), p(i, r1), color);
    }
  };
  circle(3.4, 5.6, 0.06, 0xc3a27c);
  circle(20.4, 22, 0.055, 0xc3a27c);
  circle(0, 3, 0.36, 0x46787c);
  ring(X, Z, 0, 3.3, [[0, 1], [0.55, 1], [0.55, 0.9], [0.3, 0.9]], TRIM, 32);
  ring(X, Z, 0.2, 0.9, [[0, 0.7], [0.3, 0.35], [1.2, 0.25], [1.4, 1], [1.6, 1.05], [1.55, 0.8], [1.5, 0.3], [2.3, 0.2], [2.45, 0.55], [2.6, 0.5], [2.7, 0]], TRIM, 14);
  // Clipped hedges beside the forecourt and four beds round the pool.
  for (const [w0, w1, u0, u1] of [[-11, -10, -34, -6], [31, 32, -34, -8]]) solid(rect(w0, w1, u0, u1), 0.75, 0x47703a);
  for (let i = 0; i < 4; i++) {
    const a = Math.PI / 8 + (i * Math.PI) / 2, x = X + Math.cos(a) * 12, z = Z + Math.sin(a) * 12;
    if (clear(x, z, 2)) ring(x, z, 0, 1.9, [[0, 1], [0.6, 1.02], [0.75, 0.8], [0.85, 0]], i % 2 ? 0x4f7a3e : 0x5b8544, 14);
  }
  for (const [w, u] of [[-10.5, -20], [31.5, -20], [-10.5, -4], [31.5, -5]]) {
    const [x, z] = P(w, u);
    if (!clear(x, z, 0.4)) continue;
    post(solid, x, z, 0, 3.4, 0.06, IRON);
    ring(x, z, 3.3, 0.22, [[0, 0.4], [0.15, 1], [0.4, 0.9], [0.55, 0]], 0xfff0cc, 10);
    light(x, 3.6, z);
  }
}

// Stone gate pillars with urns and seated lions, and open iron leaves.
function gate({ solid, ring, quad, light }) {
  const Z = 1462, X = -841;
  for (const [dx, w, h] of [[-4.6, 0.75, 5.6], [4.6, 0.75, 5.6], [-9.6, 0.55, 4.4], [9.6, 0.55, 4.4]]) {
    const x = X + dx, sq = (r, y, tall, color) => solid([[x - r, Z - r], [x + r, Z - r], [x + r, Z + r], [x - r, Z + r]], tall, color, y);
    sq(w + 0.2, 0, 0.9, SHADE);
    sq(w, 0.9, h - 1.3, TRIM);
    sq(w + 0.15, h - 0.4, 0.2, TRIM);
    sq(w + 0.28, h - 0.2, 0.2, TRIM);
    ring(x, Z, h, 0.42, [[0, 0.7], [0.15, 0.4], [0.35, 0.8], [0.6, 1], [0.75, 0.6], [0.95, 0.15], [1.05, 0]], TRIM, 12);
    for (const y of [1.3, 1.5, h - 0.9]) sq(w + 0.03, y, 0.06, SHADE);
    if (w < 0.7) continue;
    // Lion on a block before each tall pillar.
    const z = Z - 1.7, o = (px, py, pz, a, b, c, color = 0xd8cdb4) => {
      const n = 8, p = (i, j) => [px + a * Math.cos((i * 2 * Math.PI) / n) * Math.sin((j * Math.PI) / 6), py - b * Math.cos((j * Math.PI) / 6), pz + c * Math.sin((i * 2 * Math.PI) / n) * Math.sin((j * Math.PI) / 6)];
      for (let j = 0; j < 6; j++) for (let i = 0; i < n; i++) quad(p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1), color);
    };
    solid([[x - 0.5, z - 0.75], [x + 0.5, z - 0.75], [x + 0.5, z + 0.75], [x - 0.5, z + 0.75]], 1.1, SHADE);
    o(x, 1.45, z + 0.3, 0.34, 0.36, 0.45);
    o(x, 1.85, z - 0.05, 0.28, 0.5, 0.28);
    o(x, 2.3, z - 0.2, 0.34, 0.36, 0.28, 0xc2b08d);
    o(x, 2.3, z - 0.42, 0.2, 0.22, 0.2);
    for (const s of [-0.18, 0.18]) solid([[x + s - 0.08, z - 0.5], [x + s + 0.08, z - 0.5], [x + s + 0.08, z - 0.32], [x + s - 0.08, z - 0.32]], 0.7, 0xd8cdb4, 1.1);
  }
  function railing(x0, z0, x1, z1, high) {
    const l = Math.hypot(x1 - x0, z1 - z0), n = Math.round(l / 0.22), a = (x1 - x0) / l, b = (z1 - z0) / l;
    for (let i = 0; i <= n; i++) {
      const x = x0 + (a * l * i) / n, z = z0 + (b * l * i) / n, top = high + 0.35 * Math.sin((i / n) * Math.PI);
      quad([x - a * 0.02, 0.12, z - b * 0.02], [x + a * 0.02, 0.12, z + b * 0.02], [x + a * 0.02, top, z + b * 0.02], [x - a * 0.02, top, z - b * 0.02], IRON);
    }
    for (const y of [0.3, 1.2, high - 0.15]) quad([x0, y, z0], [x1, y, z1], [x1, y + 0.07, z1], [x0, y + 0.07, z0], IRON);
  }
  // Both leaves of the middle gate stand open; the side gates are shut.
  railing(X - 3.8, Z, X - 3.5, Z + 3.6, 3.2);
  railing(X + 3.8, Z, X + 3.5, Z + 3.6, 3.2);
  for (const s of [-1, 1]) {
    railing(X + s * 5.4, Z, X + s * 9, Z, 2.8);
    solid([[X + s * 10.2, Z - 0.2], [X + s * 34, Z - 0.2], [X + s * 34, Z + 0.2], [X + s * 10.2, Z + 0.2]].slice(), 0.8, PLINTH);
    railing(X + s * 10.3, Z, X + s * 34, Z, 2.2);
    light(X + s * 4.6, 6.2, Z - 0.6);
  }
}

// Old trees arch over the drive from the gate to the palace.
const avenue = Array.from({ length: 26 }, (_, i) => {
  const z = 1478 + i * 12, x = -842 - (z - 1478) * 0.081;
  return [[x - 5.6, z, 13 + ((i * 7) % 5)], [x + 5.8, z + 4, 13 + ((i * 5) % 6)]];
}).flat();

// The park's grass, cut at the edges of the 400 m tiles.
const edge = (z) => -985 - (z - 1465) * 0.095,
  lawn = (z0, z1) => [[edge(z0), z0], [-800, z0], [-800, z1], [edge(z1), z1]],
  strip = (z0, z1) => [[-800, z0], [-752, z0], [-752, z1], [-800, z1]];

export const MODELS = [{ at: [-813, 1990], draw: palace }];
export const SCENES = [
  { at: [-805, 1915], draw: grounds },
  { at: [-841, 1462], draw: gate, trees: avenue.filter(([, z]) => z < 1600), lawns: [lawn(1465, 1600)] },
  { at: [-855, 1700], draw: () => {}, trees: avenue.filter(([, z]) => z >= 1600), lawns: [lawn(1600, 2000)] },
  { at: [-855, 2050], draw: () => {}, lawns: [lawn(2000, 2120)] },
  { at: [-790, 1500], draw: () => {}, lawns: [strip(1465, 1600)] },
  { at: [-790, 1700], draw: () => {}, lawns: [strip(1600, 1830)] },
];
