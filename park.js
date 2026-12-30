import { WATER_Y } from "./water.js";
import * as T from "./node_modules/three/build/three.module.js";
import { devotee } from "./khajrana.js";
import { sculptor } from "./monuments.js";
import { cladding, tools } from "./vijaynagar.js";

// Regional Park on Pipliyapala lake (Atal Bihari Vajpayee Kshetriya Udyan).
// The lake, paths and buildings are mapped. The layout of canopy, stepped
// pools, plaza, maze and fountain follows an aerial photo, the painted wall a
// street photo of October 2025. RAJWADA-DATA.md has the sources and guesses.
const TAN = 0xcdb58c, PALE = 0xe9dfc8, PINK = 0xd99a8c, WHITE = 0xf3efe6, STEEL = 0x8b9094, WOOD = 0x8a6440, WATER = 0x3f8a94, RED = 0xb8483a,
  LEAF = [0x3f6b2c, 0x4a7a33, 0x37602a, 0x54823a];

// Fountain court: its middle and the directions along its short and long side.
const POOL = [289, 4557], E = [0.959, -0.286], S = [0.286, 0.959], STEP = 0.38,
  pool = (u, v) => [POOL[0] + E[0] * u + S[0] * v, POOL[1] + E[1] * u + S[1] * v],
  // An original tune in the five-note Bhoopali scale. -1 rests.
  TUNE = [0, 2, 3, -1, 4, 3, 2, -1, 3, 4, 5, -1, 4, 3, 2, 1, 0, 1, 2, -1, 3, 2, 1, -1, 2, 1, 0, -1, 1, 0, 0, -1],
  SCALE = [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3, 2];

// Small shelters that the map draws as houses: [x, z, angle].
const SHELTERS = [[255.9, 4419.6, 0.5], [262, 4420.5, 0.75], [266.6, 4427.2, 0.7], [270.6, 4430.9, 0.5], [286, 4433, 0.5], [283.1, 4422.2, 0.65], [280.9, 4416.5, 0.35], [294.6, 4409.5, 0.25],
  [302.8, 4407, 0.1], [306.7, 4400.6, 0.35], [189.7, 4484.9, 0.65], [180.5, 4492.6, 0.55], [171.2, 4500.4, 0.7], [257.3, 4460.5, 0.4], [218.2, 4537.6, 0.1], [212.2, 4537.8, 0.1], [205.7, 4537.8, 0]];
// Paving and shade cloth that the map draws as houses.
const FLAT = [[111, 4570.7], [105.4, 4570], [99.3, 4571], [110.2, 4581], [101, 4591.5], [92, 4569.7], [91, 4577.6], [129.5, 4551], [267, 4551], [252.8, 4416], [269.2, 4436.7], [284.2, 4438], [288, 4435.8]];

function shelter(k, x, z, angle) {
  const c = Math.cos(angle), s = Math.sin(angle), at = (u, v) => [x + c * u - s * v, z + s * u + c * v], slab = (u, v, a, b) => [at(u - a, v - b), at(u + a, v - b), at(u + a, v + b), at(u - a, v + b)];
  for (const u of [-1.3, 1.3]) for (const v of [-1.3, 1.3]) k.solid(slab(u, v, 0.14, 0.14), 2.5, PALE);
  for (const v of [-1.3, 1.3]) k.solid(slab(0, v, 1.9, 0.09), 0.2, WOOD, 2.5);
  for (let u = -1.7; u <= 1.71; u += 0.42) k.solid(slab(u, 0, 0.05, 1.8), 0.14, WOOD, 2.7);
  k.solid(slab(0, 0, 0.9, 0.24), 0.44, TAN);
}

// Pink building beside the entrance.
function hall(k, signs) {
  const p = [[124, 4572.3], [120.1, 4575.5], [115, 4575.2], [113.8, 4593.6], [122, 4594.2], [128.5, 4603.2], [137.5, 4596.8], [131.7, 4588.5], [132.2, 4580.1], [149.4, 4565.7], [142.1, 4557.1], [133.7, 4564.1], [130.7, 4560.5], [120.9, 4568.5]], { front } = tools(k, signs);
  k.solid(p, 4.4, 0xe6cfc0);
  // The outline runs anticlockwise as seen from above.
  p.forEach((a, i) => {
    const f = front(a, p[(i + 1) % p.length]);
    f.box(-0.15, f.L + 0.15, 4.3, 0.75, -0.25, 0.45, PINK);
    f.box(0, f.L, 0, 0.5, 0, 0.12, PINK);
    const n = Math.floor(f.L / 3);
    for (let q = 0; q < n; q++) {
      const u = ((q + 0.5) * f.L) / n;
      f.panel(u - 0.65, u + 0.65, 1.2, 3, 0.05, 0x35434a);
      f.box(u - 0.8, u + 0.8, 3.05, 0.14, 0, 0.45, PINK);
    }
  });
}

// Stepped seats under a roof, facing the fountain.
function stand(k, signs) {
  const f = tools(k, signs).front([269.9, 4605.9], [251.1, 4542.8]);
  for (let i = 0; i < 8; i++) {
    f.box(0, f.L, 0, 0.42 * (i + 1), -1.5 * (i + 1), 1.5, i % 2 ? 0xc4bdae : 0xb7b0a1);
    for (let u = 2; u < f.L - 1; u += 9) f.box(u, u + 6.5, 0.42 * (i + 1), 0.06, -1.5 * (i + 1) + 0.3, 0.5, [0x2f6fa8, 0xd8a02c, 0x3f8a55][Math.round(u / 9) % 3]);
  }
  for (let u = 0.5; u < f.L; u += 8.1) {
    f.box(u - 0.14, u + 0.14, 0, 7.6, -13.2, 0.28, STEEL);
    f.box(u - 0.11, u + 0.11, 0, 6.5, -3, 0.22, STEEL);
  }
  k.quad(f.at(-0.8, 6.5, -1.4), f.at(f.L + 0.8, 6.5, -1.4), f.at(f.L + 0.8, 7.7, -13.8), f.at(-0.8, 7.7, -13.8), 0x8d9aa0);
  k.quad(f.at(-0.8, 6.62, -1.4), f.at(f.L + 0.8, 6.62, -1.4), f.at(f.L + 0.8, 7.82, -13.8), f.at(-0.8, 7.82, -13.8), 0x7f8c93);
}

// Shade sail on masts, forecourt, and the painted wall along the lane.
function entrance(k, signs) {
  const { quad, solid, ring, clear, light } = k, { front } = tools(k, signs);
  // Zigzag bands of light and dark paving.
  for (let i = 0; i < 9; i++) for (let j = 0; j < 14; j++) {
    const x = 84 + j * 2, z = 4544 + i * 3.1, y = 0.03, up = (q) => (q % 2 ? 1.1 : 0);
    quad([x, y, z + up(j)], [x + 2, y, z + up(j + 1)], [x + 2, y, z + 3.1 + up(j + 1)], [x, y, z + 3.1 + up(j)], i % 2 ? 0x8f8b84 : 0xc2b49a);
  }
  // Leaf-shaped sail, high along the middle.
  const N = 12, a = [102, 4521.5], b = [120, 4565.5], L = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], sail = (i, side) => {
    const t = i / N, w = 7.2 * Math.sin(Math.PI * t) ** 0.7 * side;
    return [a[0] + d[0] * L * t - d[1] * w, side ? 4.9 - 0.5 * Math.sin(t * Math.PI * 6) ** 2 : 7.6 - 2.4 * (2 * t - 1) ** 2, a[1] + d[1] * L * t + d[0] * w];
  };
  for (let i = 0; i < N; i++) for (const s of [-1, 1]) quad(sail(i, 0), sail(i + 1, 0), sail(i + 1, s), sail(i, s), i % 2 ? 0xf1ead9 : 0xe7dfcb);
  for (const i of [1, 4, 8, 11]) for (const s of [-1, 1]) {
    const [x, y, z] = sail(i, s);
    if (clear(x, z, 0.5)) ring(x, z, 0, 0.11, [[0, 2], [0.2, 1], [y, 1]], WHITE, 8);
  }
  for (const [x, z] of [[108, 4548], [116, 4551]]) light(x, 4.6, z);
  // Name over the way in, read from the road.
  const g = front([88, 4541], [88, 4557]);
  for (const u of [0.4, g.L - 0.4]) if (clear(...g.flat(u, 0), 0.4)) g.box(u - 0.3, u + 0.3, 0, 4.4, -0.3, 0.6, PINK);
  g.box(0, g.L, 4.1, 1.7, -0.2, 0.35, PALE);
  g.board("क्षेत्रीय उद्यान पिपल्यापाला", g.L / 2, 5.25, 13, 0.9, 0x2f6b3a, 0.55);
  g.board("REGIONAL PARK", g.L / 2, 4.5, 9, 0.55, 0x2f6b3a, 0.55);
  // Rainbow bands with grilles between painted panels.
  const lane = [[81.6, 4314], [81, 4330], [79, 4365], [71, 4495], [69.4, 4526]], BANDS = [0x4a9bd4, 0xe486b4, 0x74bf52, 0xf0cf3a, 0xe88b2e];
  let n = 0;
  for (let i = 1; i < lane.length; i++) {
    const [p, q] = [lane[i - 1], lane[i]], long = Math.hypot(q[0] - p[0], q[1] - p[1]), parts = Math.max(1, Math.round(long / 11)), at = (t) => [p[0] + (q[0] - p[0]) * t + 4.6, p[1] + (q[1] - p[1]) * t];
    for (let j = 0; j < parts; j++, n++) {
      // West faces the lane, so left to right runs from north to south.
      const w = front(at(j / parts), at((j + 1) / parts)), out = 0.02;
      if (!clear(...w.flat(w.L / 2, 0), 0.5) || !clear(...w.flat(0, 0), 0.4)) continue;
      w.box(0, w.L, 0, 1.9, -0.22, 0.22, 0xd9d2c4);
      BANDS.forEach((c, y) => w.panel(0, w.L, 0.15 + y * 0.34, 0.15 + (y + 1) * 0.34, out, c));
      w.box(0, w.L, 1.88, 0.14, -0.28, 0.36, RED);
      for (const [u, wide, c] of [[w.L - 2.2, 1.3, RED], [w.L - 1.1, 0.4, 0xf0cf3a], [w.L - 0.4, 0.4, 0x2f62b0]]) {
        w.panel(u - wide / 2 - 0.12, u + wide / 2 + 0.12, 0.35, 1.7, out + 0.02, c);
        w.panel(u - wide / 2, u + wide / 2, 0.48, 1.56, out + 0.03, 0x4c5a44);
        for (let v = u - wide / 2 + 0.12; v < u + wide / 2; v += 0.2) w.box(v - 0.02, v + 0.02, 0.48, 1.08, out + 0.03, 0.04, 0xe8e4da);
      }
      if (n % 3 === 1) signs.add(["स्वच्छ इन्दौर", "इन्दौर", "हरा भरा इन्दौर"][Math.floor(n / 3) % 3], ...w.at(3.8, 1.05, 0.07), w.at(0, 0, 1)[0] - w.at(0, 0, 0)[0], w.at(0, 0, 1)[2] - w.at(0, 0, 0)[2], 4.6, 0.9, BANDS[2]);
    }
  }
}

// Pools that step down beside the walk from the sail to the plaza.
function walk(k) {
  const { quad, solid, clear, light, ring } = k, a = [121, 4529.1], d = [0.804, -0.594], n = [0.594, 0.804], at = (s, o) => [a[0] + d[0] * s + n[0] * o, a[1] + d[1] * s + n[1] * o],
    block = (s0, s1, o0, o1) => [at(s0, o0), at(s0, o1), at(s1, o1), at(s1, o0)];
  for (let i = 0; i < 15; i++) for (const side of [-1, 1]) {
    const s = 3 + i * 6.6, o = [side < 0 ? -7 : 2.6, side < 0 ? -2.6 : 7], y = 0.36 + 0.08 * Math.abs((i % 6) - 3);
    if (SHELTERS.some(([x, z]) => Math.hypot(x - at(s + 2.5, 4.8 * side)[0], z - at(s + 2.5, 4.8 * side)[1]) < 5.4) || ![o[0] + 0.3, o[1] - 0.3].every((q) => [s, s + 5.4].every((t) => clear(...at(t, q), 0.5)))) continue;
    if (i % 3 === 2) {
      solid(block(s, s + 5.4, ...o), 0.42, TAN);
      solid(block(s + 0.35, s + 5.05, o[0] + 0.35, o[1] - 0.35), 0.62, LEAF[i % 4], 0.3);
      continue;
    }
    for (const [s0, s1, p, q] of [[s, s + 0.4, ...o], [s + 5, s + 5.4, ...o], [s + 0.4, s + 5, o[0], o[0] + 0.4], [s + 0.4, s + 5, o[1] - 0.4, o[1]]]) solid(block(s0, s1, p, q), y + 0.16, i % 2 ? TAN : PALE);
    quad(...block(s + 0.4, s + 5, o[0] + 0.4, o[1] - 0.4).map(([x, z]) => [x, y, z]), WATER);
    ring(...at(s + 2.7, (o[0] + o[1]) / 2), y, 0.22, [[0, 1], [0.12, 1], [0.2, 0.4], [0.2, 0]], STEEL, 8);
  }
  for (let s = 10; s < 100; s += 26) {
    const [x, z] = at(s - 0.4, 2.1);
    if (!clear(x, z, 0.2)) continue;
    ring(x, z, 0, 0.06, [[0, 2], [0.2, 1], [3.2, 1]], 0x2f3335, 6);
    ring(x, z, 3.15, 0.2, [[0, 0.4], [0.15, 1], [0.35, 0.9], [0.45, 0]], 0xfff0cc, 10);
    light(x, 3.4, z);
  }
}

// Chequered plaza laid cornerwise, and the hedge maze beyond it.
function gardens(k, signs) {
  const { quad, solid, clear, light, ring } = k, { front } = tools(k, signs), X = 279, Z = 4424;
  for (let i = -5; i < 5; i++) for (let j = -5; j < 5; j++) {
    if (Math.abs(i + 0.5) + Math.abs(j + 0.5) > 7.5) continue;
    const p = (u, v) => [X + (u * 0.84 + v * 0.54) * 4.2, 0.032, Z + (v * 0.84 - u * 0.54) * 4.2];
    quad(p(i + 0.03, j + 0.03), p(i + 0.97, j + 0.03), p(i + 0.97, j + 0.97), p(i + 0.03, j + 0.97), (i + j) % 2 ? 0xd8c59c : 0xc5ae84);
  }
  // Hedges on five squares, one inside the other. Each has a gap or two, and
  // a cross hedge closes every lane between them at one place.
  const mx = 291, mz = 4488, R = [23.4, 18.8, 14.2, 9.6, 5], GAPS = [[3, 8], [1, 9], [0, -7], [2, 5], [3, 0]], hedge = (x0, z0, x1, z1) => {
    const long = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(long / 2.3));
    for (let i = 0; i < n; i++) {
      const a = [x0 + ((x1 - x0) * i) / n, z0 + ((z1 - z0) * i) / n], b = [x0 + ((x1 - x0) * (i + 1)) / n, z0 + ((z1 - z0) * (i + 1)) / n], t = 0.36, along = Math.abs(x1 - x0) > Math.abs(z1 - z0);
      if (!clear((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0.5)) continue;
      const p = along ? [[Math.min(a[0], b[0]), a[1] - t], [Math.max(a[0], b[0]), a[1] - t], [Math.max(a[0], b[0]), a[1] + t], [Math.min(a[0], b[0]), a[1] + t]] : [[a[0] - t, Math.min(a[1], b[1])], [a[0] + t, Math.min(a[1], b[1])], [a[0] + t, Math.max(a[1], b[1])], [a[0] - t, Math.max(a[1], b[1])]];
      solid(p, 1.25 + 0.05 * ((i * 7) % 3), LEAF[(i * 5 + Math.round(long)) % 4]);
    }
  };
  R.forEach((r, i) => {
    const [side, gap] = GAPS[i];
    // Sides: 0 north, 1 east, 2 south, 3 west.
    for (let s = 0; s < 4; s++) {
      const line = (from, to) => (s === 0 ? hedge(mx + from, mz - r, mx + to, mz - r) : s === 1 ? hedge(mx + r, mz + from, mx + r, mz + to) : s === 2 ? hedge(mx + from, mz + r, mx + to, mz + r) : hedge(mx - r, mz + from, mx - r, mz + to));
      if (s === side || (i === 0 && s === 1)) {
        const g = s === side ? gap : -12;
        line(-r, g - 1.9);
        line(g + 1.9, r);
      } else line(-r, r);
    }
  });
  hedge(mx + 3, mz - 23.4, mx + 3, mz - 18.8);
  hedge(mx - 6, mz + 14.2, mx - 6, mz + 18.8);
  hedge(mx - 14.2, mz + 4, mx - 9.6, mz + 4);
  hedge(mx + 5, mz - 3, mx + 9.6, mz - 3);
  // A small chhatri in the middle.
  for (const u of [-1.5, 1.5]) for (const v of [-1.5, 1.5]) ring(mx + u, mz + v, 0, 0.13, [[0, 1.5], [0.25, 1], [2.3, 1], [2.45, 1.5]], TAN, 8);
  solid([[mx - 2, mz - 2], [mx + 2, mz - 2], [mx + 2, mz + 2], [mx - 2, mz + 2]], 0.22, PALE, 2.45);
  ring(mx, mz, 2.67, 1.6, [[0, 1], [0.6, 0.94], [1.1, 0.7], [1.5, 0.3], [1.65, 0.06], [2, 0.03], [2.05, 0]], PINK, 18);
  light(mx, 2.3, mz);
  const g = front([mx - 25.5, mz + 14], [mx - 25.5, mz + 17.5]);
  if (clear(...g.flat(1.7, 0), 0.5)) {
    for (const u of [0.1, 3.4]) g.box(u - 0.06, u + 0.06, 0, 1.6, -0.06, 0.12, WOOD);
    g.board("भूलभुलैया  MAZE", 1.75, 1.95, 3.4, 0.7, 0x2f6b3a, 0.1);
  }
  for (const [x, z, a, i] of [[273, 4426, 1.2, 1], [274.1, 4426.6, -1.9, 4], [289, 4420, 0.4, 3], [258.8, 4431.5, 2.2, 2]]) if (clear(x, z, 0.35)) devotee(k, x, z, a, i);
}

// Basin of the musical fountain. The water itself moves, see leisure().
function fountain(k) {
  const { quad, solid, clear, light, ring } = k, block = (u0, u1, v0, v1) => [pool(u0, v0), pool(u1, v0), pool(u1, v1), pool(u0, v1)];
  for (let i = -6; i < 6; i++) for (let j = -9; j < 9; j++) if (Math.abs(i + 0.5) > 4 || Math.abs(j + 0.5) > 6.5) quad(...block(i * 2 + 0.04, i * 2 + 1.96, j * 2 + 0.04, j * 2 + 1.96).map(([x, z]) => [x, 0.035, z]), (i + j) % 2 ? 0xa8654c : 0xb87358);
  for (const b of [[-8, 8, -13, -12.4], [-8, 8, 12.4, 13], [-8, -7.4, -12.4, 12.4], [7.4, 8, -12.4, 12.4]]) solid(block(...b), 0.6, PALE);
  quad(...block(-7.4, 7.4, -12.4, 12.4).map(([x, z]) => [x, 0.4, z]), 0x2c6a78);
  for (const { u, v } of JETS) ring(...pool(u, v), 0.38, 0.13, [[0, 1], [0.1, 1], [0.14, 0.6], [0.14, 0]], STEEL, 8);
  for (const [u, v] of [[10.6, -15.5], [10.6, 15.5], [-10.8, -15.5], [-10.8, 15.5]]) {
    const [x, z] = pool(u, v);
    if (!clear(x, z, 0.3)) continue;
    ring(x, z, 0, 0.07, [[0, 2], [0.2, 1], [4, 1]], 0x2f3335, 6);
    ring(x, z, 3.95, 0.24, [[0, 0.4], [0.15, 1], [0.35, 0.9], [0.45, 0]], 0xfff0cc, 10);
    light(x, 4.1, z);
  }
  [[9.6, -7, 1], [9.7, -5.9, 4], [9.5, 2, 3], [9.8, 6.4, 6], [9.6, 7.3, 7], [-9.6, 4, 2], [-9.8, -3, 5]].forEach(([u, v, i]) => {
    const [x, z] = pool(u, v);
    if (clear(x, z, 0.35)) devotee(k, x, z, u > 0 ? -1.28 : 1.86, i);
  });
}

// Boat landing, with boats tied up beside it.
function landing(k, signs) {
  const { solid, clear, light, ring } = k, { front } = tools(k, signs), z = 4480;
  solid([[343.6, z - 1.5], [364, z - 1.5], [364, z + 1.5], [343.6, z + 1.5]], 0.12, WOOD, 0.3);
  for (let x = 345; x < 364.5; x += 3.2) for (const s of [-1.45, 1.45]) ring(x, z + s, 0, 0.08, [[WATER_Y-.2, 1], [1.15, 1], [1.15, 0]], WOOD, 6);
  for (const s of [-1.45, 1.45]) solid([[345, z + s - 0.03], [364, z + s - 0.03], [364, z + s + 0.03], [345, z + s + 0.03]], 0.07, WHITE, 1.05);
  if (clear(339.5, z + 5.6, 2.2)) {
    solid([[338, z + 4], [341.4, z + 4], [341.4, z + 7.4], [338, z + 7.4]], 2.5, PALE);
    solid([[337.2, z + 3.4], [342, z + 3.4], [342, z + 8], [337.2, z + 8]], 0.16, RED, 2.5);
    const f = front([338, z + 4], [338, z + 7.4]);
    f.panel(0.7, 2.7, 1.1, 2, 0.04, 0x35434a);
    f.box(0.6, 2.8, 1, 0.08, 0, 0.4, WOOD);
    f.board("नौका विहार  BOATING", 1.7, 2.95, 3.8, 0.55, 0x24599c, 0.7);
  }
  light(344, 2.8, z - 2.2);
  for (const [x, s, a] of [[350, -2.9, 1.5], [355.4, -2.9, 1.7], [352, 2.9, 1.6], [358, 3, 1.4]]) swan(k, x, z + s, a, x > 355 ? 1 : 0);
}

// Pedal boat in the shape of a swan, facing +z before it is turned.
function swan(k, x, z, angle, tint, crew = false) {
  const { oval, rod } = sculptor(k.face, 12)(x, (crew ? 0 : WATER_Y) + 0.12, z, angle, 1), c = [0xf4f1ea, 0xf0c8d4, 0xf2dc7a][tint];
  oval(c, 0, 0.16, 0, 0.82, 0.34, 1.7);
  oval(0x6a4a34, 0, 0.36, -0.15, 0.6, 0.2, 1);
  for (const s of [-1, 1]) { oval(c, 0.76 * s, 0.5, -0.3, 0.14, 0.36, 0.95); rod(STEEL, 0.03, [0.55 * s, 0.5, -0.9], [0.55 * s, 1.75, -0.9]); rod(STEEL, 0.03, [0.55 * s, 0.5, 0.6], [0.55 * s, 1.75, 0.6]); }
  oval([0x2f6fa8, RED, 0x3f8a55][tint], 0, 1.8, -0.15, 0.82, 0.12, 1.1);
  for (const [p, q, r] of [[[0, 0.4, 1.4], [0, 1, 1.75], 0.17], [[0, 1, 1.75], [0, 1.6, 1.62], 0.14], [[0, 1.6, 1.62], [0, 1.95, 1.72], 0.12]]) rod(c, r, p, q);
  oval(c, 0, 1.98, 1.8, 0.16, 0.16, 0.23);
  rod(0xe8842a, 0.055, [0, 1.95, 1.98], [0, 1.88, 2.2]);
  if (crew) for (const s of [-1, 1]) {
    const shirt = s > 0 ? [0xc2413a, 0x2f8a6a, 0x7a4aa0][tint] : [0xe0a030, 0x3a62a8, 0xd86a8a][tint];
    oval(shirt, 0.28 * s, 0.86, -0.4, 0.2, 0.32, 0.15);
    oval(0x8a5a3c, 0.28 * s, 1.3, -0.36, 0.11, 0.14, 0.12);
    oval(0x1c1512, 0.28 * s, 1.37, -0.4, 0.12, 0.1, 0.13);
    rod(shirt, 0.06, [0.42 * s, 1, -0.36], [0.4 * s, 0.75, 0.1]);
  }
}

// Every nozzle: place in the basin, metres a second up and sideways, and its
// degree of the scale. Those without a degree play all the time.
const JETS = [
  ...Array.from({ length: 11 }, (_, i) => ({ u: 0, v: (i - 5) * 1.9, up: 9.6, across: 0, along: 0, note: Math.abs(i - 5) })),
  ...Array.from({ length: 24 }, (_, i) => {
    const s = i < 12 ? -1 : 1;
    return { u: 6.4 * s, v: ((i % 12) - 5.5) * 1.9, up: 6.2, across: -3.6 * s, along: 0, note: -1 };
  }),
];

// Boats on the lake and water that follows the tune. Built on the first visit.
export function leisure(scene, play) {
  let boats, spray, heard = -1;
  function wake() {
    boats = Array.from({ length: 6 }, (_, i) => {
      const hull = new T.Group(), kit = cladding(hull, { roughness: 0.6 });
      if (i < 5) swan(kit, 0, 0, 0, i % 3, true);
      else {
        // Open launch with a striped awning.
        const { oval, rod } = sculptor(kit.face, 12)(0, 0, 0, 0, 1);
        oval(0x2a5f94, 0, 0.35, 0, 1.25, 0.6, 3.6);
        kit.solid([[-0.95, -2.4], [0.95, -2.4], [0.95, 2.2], [-0.95, 2.2]], 0.1, WOOD, 0.82);
        for (const s of [-1, 1]) for (const v of [-2.2, 0, 2]) rod(STEEL, 0.035, [0.95 * s, 0.6, v], [0.95 * s, 2.5, v]);
        for (let q = 0; q < 6; q++) kit.solid([[-1.15, -2.5 + q * 0.8], [1.15, -2.5 + q * 0.8], [1.15, -1.7 + q * 0.8], [-1.15, -1.7 + q * 0.8]], 0.08, q % 2 ? WHITE : RED, 2.5);
        for (let q = 0; q < 6; q++) {
          const s = q % 2 ? 0.55 : -0.55, v = -1.7 + Math.floor(q / 2) * 1.3;
          oval([0xc2413a, 0x2f8a6a, 0xe0a030, 0x3a62a8, 0xd86a8a, 0xf0ece0][q], s, 1.25, v, 0.21, 0.34, 0.16);
          oval([0x8a5a3c, 0x75492f, 0x9c6b48][q % 3], s, 1.72, v, 0.11, 0.14, 0.12);
          oval(0x1c1512, s, 1.8, v - 0.03, 0.12, 0.1, 0.12);
        }
      }
      kit.flush();
      hull.traverse((m) => (m.castShadow = m.receiveShadow = !!m.isMesh));
      scene.add(hull);
      return hull;
    });
    const EACH = 230, n = JETS.length * EACH, position = new Float32Array(n * 3), speed = new Float32Array(n * 3), seed = new Float32Array(n * 3), g = new T.BufferGeometry();
    JETS.forEach(({ u, v, up, across, along, note }, j) => {
      const [x, z] = pool(u, v);
      for (let q = 0; q < EACH; q++) {
        const i = (j * EACH + q) * 3, loose = () => (Math.random() - 0.5) * 0.5;
        position.set([x, 0.5, z], i);
        speed.set([E[0] * across + S[0] * along + loose(), up * (0.93 + Math.random() * 0.1), E[1] * across + S[1] * along + loose()], i);
        seed.set([(q + Math.random()) / EACH, note, j], i);
      }
    });
    for (const [name, list] of Object.entries({ position, speed, seed })) g.setAttribute(name, new T.BufferAttribute(list, 3));
    spray = new T.Points(g, new T.ShaderMaterial({
      uniforms: { clock: { value: 0 }, dark: { value: 0 }, tune: { value: TUNE } }, transparent: true, depthWrite: false,
      // Each drop keeps the push that its jet had when it left the nozzle.
      vertexShader: `attribute vec3 speed; attribute vec3 seed; uniform float clock; uniform float dark; uniform float tune[${TUNE.length}]; varying vec4 vColor;
        void main() {
          float age = mod(clock + seed.x * 2.2, 2.2), start = clock - age, beat = start / ${STEP.toFixed(2)}, push = 0.0;
          if (seed.y < 0.0) push = 0.86 + 0.14 * sin(start * 1.7 + seed.z * 0.55);
          else {
            for (int back = 0; back < 3; back++) {
              float at = floor(beat) - float(back);
              float degree = tune[int(mod(at, ${TUNE.length}.0))];
              if (abs(degree - seed.y) < 0.5) push = max(push, exp(-(beat - at) * 0.75));
            }
            push = 0.42 + 0.58 * push;
          }
          vec3 p = position + speed * push * age;
          p.y -= 4.9 * age * age;
          float hue = seed.y < 0.0 ? fract(start * 0.06 + seed.z * 0.02) : fract(seed.y * 0.16 + start * 0.05);
          vec3 lit = clamp(abs(fract(hue + vec3(0.0, 0.667, 0.333)) * 6.0 - 3.0) - 1.0, 0.0, 1.0);
          vColor = vec4(mix(vec3(0.86, 0.93, 0.97), mix(vec3(0.75), lit, 0.82) * 2.1, dark), p.y < 0.4 ? 0.0 : 0.62 * (1.0 - age * 0.28));
          vec4 view = modelViewMatrix * vec4(p, 1.0);
          gl_Position = p.y < 0.4 ? vec4(0.0, 0.0, 2.0, 1.0) : projectionMatrix * view;
          gl_PointSize = clamp((0.13 + age * 0.17) * 620.0 / max(0.6, -view.z), 1.5, 60.0);
        }`,
      fragmentShader: `varying vec4 vColor;
        void main() {
          gl_FragColor = vec4(vColor.rgb, vColor.a * smoothstep(0.5, 0.1, length(gl_PointCoord - 0.5)));
        }`,
    }));
    spray.frustumCulled = false;
    scene.add(spray);
  }
  return (x, z, clock, dark) => {
    const near = Math.hypot(x - 380, z - 4450) < 420;
    if (near && !boats) wake();
    if (!boats) return;
    const far = Math.hypot(x - POOL[0], z - POOL[1]);
    spray.visible = near && far < 260;
    // The same clock every hour keeps the shader's numbers small.
    spray.material.uniforms.clock.value = clock % (STEP * TUNE.length * 200);
    spray.material.uniforms.dark.value = dark;
    boats.forEach((boat, i) => {
      boat.visible = near;
      const way = i % 2 ? -1 : 1, a = way * clock * (i === 5 ? 0.022 : 0.012 + 0.002 * i) + i * 1.05, rx = i === 5 ? 105 : 32 + i * 8, rz = i === 5 ? 120 : 30 + i * 14, cx = i === 5 ? 490 : 438, cz = i === 5 ? 4400 : 4460;
      boat.position.set(cx + Math.cos(a) * rx, WATER_Y + 0.03 * Math.sin(clock * 1.3 + i), cz + Math.sin(a) * rz);
      boat.rotation.set(0.012 * Math.sin(clock * 1.1 + i), Math.atan2(-Math.sin(a) * rx * way, Math.cos(a) * rz * way), 0.02 * Math.sin(clock * 0.9 + i * 2));
    });
    // The show has music from dusk on.
    const beat = Math.floor((clock % (STEP * TUNE.length * 200)) / STEP);
    if (beat === heard) return;
    heard = beat;
    const degree = TUNE[beat % TUNE.length];
    if (far < 130 && dark > 0.3 && degree >= 0) play(294 * SCALE[degree], ...POOL);
  };
}

export const MODELS = [
  { at: [125, 4585], draw: hall },
  { at: [253.8, 4576.3], draw: stand },
  ...SHELTERS.map(([x, z, angle]) => ({ at: [x, z], draw: (k) => shelter(k, x, z, angle) })),
  ...FLAT.map((at) => ({ at, draw() {} })),
];
export const SCENES = [{
  at: [291, 4488],
  draw(k, signs) {
    entrance(k, signs);
    walk(k);
    gardens(k, signs);
    fountain(k);
    landing(k, signs);
  },
  // Where baked trees would stand in hedges, water or paving.
  bare: [[[266, 4463], [316, 4463], [316, 4513], [266, 4513]], [pool(-13, -19), pool(13, -19), pool(13, 19), pool(-13, 19)], [[84, 4520], [122, 4520], [122, 4573], [84, 4573]], [[258, 4400], [302, 4400], [302, 4448], [258, 4448]],
    [[119, 4522], [205, 4458], [213, 4468], [127, 4533]]],
}];
