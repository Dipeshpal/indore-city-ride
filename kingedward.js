import { tools } from "./vijaynagar.js";

// King Edward Medical School of 1878, a white Gothic building with red spires on
// the road to M.Y. Hospital. Its place and roofs follow an aerial photo, because
// the mapped outline lies some ten metres off; two sight lines from the street
// agree with the aerial. The fronts follow Street View of November 2025 and
// Commons photos of 2016. RAJWADA-DATA.md lists what is estimated.
const WHITE = 0xece8dd, SHADE = 0xd3cdbf, STAIN = 0xb9b2a2, RED = 0xa9564a, DEEP = 0x944840, WOOD = 0x6a2620, DARK = 0x241d1c, GOLD = 0x8a7a55,
  // Crossing of the roofs, to the right along the front, and out of the front.
  O = [2732, 625], E = [0.8486, 0.529], F = [-0.529, 0.8486],
  p = (u, v) => [O[0] + E[0] * u + F[0] * v, O[1] + E[1] * u + F[1] * v],
  at = (u, v, y) => { const [x, z] = p(u, v); return [x, y, z]; },
  rect = (u0, u1, v0, v1) => [p(u0, v0), p(u1, v0), p(u1, v1), p(u0, v1)];

function school(k, signs) {
  const { solid, quad, face, ring, light } = k, { front } = tools(k, signs),
    south = (u0, u1, v) => front(p(u0, v), p(u1, v)), north = (u0, u1, v) => front(p(u1, v), p(u0, v)),
    east = (v0, v1, u) => front(p(u, v1), p(u, v0)), west = (v0, v1, u) => front(p(u, v0), p(u, v1));
  // One slope of a roof in courses of tiles, from the eaves a-b to the ridge d-c.
  function slope(a, b, c, d, n = 9) {
    const mix = (q, r, t) => q.map((v, i) => v + (r[i] - v) * t);
    for (let i = 0; i < n; i++) quad(mix(a, d, i / n), mix(b, c, i / n), mix(b, c, (i + 1) / n), mix(a, d, (i + 1) / n), i % 2 ? RED : DEEP);
  }
  // Window with a pointed head in a pale moulding, with wooden tracery.
  function lancet(f, u, y, w, h) {
    const head = (r, t) => [-r + 2 * r * Math.cos((t * Math.PI) / 18), 2 * r * Math.sin((t * Math.PI) / 18)], top = y + h - w * 1.73;
    for (const [r, out, color] of [[w + 0.2, 0.1, SHADE], [w + 0.06, 0.13, WOOD], [w - 0.05, 0.15, DARK]]) {
      f.panel(u - r, u + r, y - (r > w ? 0.12 : 0), top, out, color);
      for (let t = 0; t < 6; t++) for (const s of [-1, 1]) {
        const [a, b] = head(r, t), [c, d] = head(r, t + 1);
        quad(f.at(u, top, out), f.at(u + s * a, top + b, out), f.at(u + s * c, top + d, out), f.at(u, top + d, out), color);
      }
    }
    f.box(u - 0.035, u + 0.035, y, h - w * 0.5, 0.14, 0.05, WOOD);
    for (let v = y + 0.8; v < top + 0.1; v += 0.8) f.box(u - w, u + w, v, 0.05, 0.14, 0.04, WOOD);
    f.box(u - w - 0.3, u + w + 0.3, y - 0.3, 0.2, 0, 0.3, WHITE);
  }
  // Mouldings, brackets under the eaves and buttresses of one wall.
  function trim(f, h, bays = []) {
    f.box(-0.1, f.L + 0.1, 0, 0.9, 0, 0.28, STAIN);
    f.box(-0.05, f.L + 0.05, 0.9, 0.16, 0, 0.36, WHITE);
    f.box(-0.05, f.L + 0.05, 4.9, 0.18, 0, 0.2, WHITE);
    f.box(-0.2, f.L + 0.2, h - 0.3, 0.32, 0, 0.42, WHITE);
    for (let u = 0.25; u < f.L; u += 0.62) f.box(u - 0.11, u + 0.11, h - 0.72, 0.42, 0, 0.26, SHADE);
    for (const u of bays) {
      f.box(u - 0.24, u + 0.24, 0, 5, 0, 0.62, WHITE);
      f.box(u - 0.2, u + 0.2, 5, h - 6.2, 0, 0.36, WHITE);
      const [x, z] = f.flat(u, 0.42);
      ring(x, z, 5, 0.22, [[0, 1.3], [0.2, 1], [0.75, 0]], SHADE, 4);
    }
  }
  // Two storeys of windows: tall below, a row of small ones above.
  function storeys(f, h, n) {
    const w = f.L / n;
    trim(f, h, Array.from({ length: n + 1 }, (_, i) => Math.min(f.L - 0.25, Math.max(0.25, i * w))));
    for (let i = 0; i < n; i++) {
      lancet(f, (i + 0.5) * w, 1.5, Math.min(0.62, w * 0.3), 3);
      for (const s of w > 2.6 ? [-0.5, 0.5] : [0]) lancet(f, (i + 0.5) * w + s * 1.05, 5.7, 0.36, 2.3);
    }
  }
  // Round turret with a spire of scales. `from` hangs it on a corbel.
  function turret(u, v, r, shaft, tip, from = 0, n = 12) {
    const [x, z] = p(u, v), tall = tip - shaft;
    if (from) ring(x, z, from - 1.3, r, [[0, 0.1], [0.5, 0.45], [0.6, 0.65], [1.1, 0.85], [1.3, 1.08]], SHADE, n);
    else ring(x, z, 0, r, [[0, 1.2], [0.9, 1.2], [1.05, 1]], STAIN, n);
    ring(x, z, from, r, [[from ? 0 : 1, 1], [shaft - from - 0.6, 1]], WHITE, n);
    ring(x, z, shaft - 0.6, r, [[0, 1], [0.12, 1.14], [0.35, 1.14], [0.45, 1.28], [0.6, 1.28], [0.6, 1.2]], SHADE, n);
    for (let i = 0; i < 14; i++) {
      const a = 1.2 * (1 - i / 14) + 0.03, b = 1.2 * (1 - (i + 1) / 14) + 0.03;
      ring(x, z, shaft + (tall * i) / 14, r, [[0, a + 0.035], [tall / 14, b]], i % 2 ? RED : DEEP, n);
    }
    ring(x, z, tip - 0.05, 0.16, [[0, 0.5], [0.15, 1], [0.3, 0.5], [0.36, 0.25], [1.1, 0.15], [1.25, 0]], GOLD, 6);
    return [x, z];
  }
  const slits = (u, v, r, y, tall, n = 8) => {
    for (let i = 0; i < n; i++) {
      const a = ((i + 0.5) * 2 * Math.PI) / n, [x, z] = p(u, v), c = Math.cos(a), s = Math.sin(a), f = front([x + c * r * 1.01 + s * 0.4, z + s * r * 1.01 - c * 0.4], [x + c * r * 1.01 - s * 0.4, z + s * r * 1.01 + c * 0.4]);
      lancet(f, 0.4, y, 0.2, tall);
    }
  };

  // Hall with the great window, and the many-sided end towards the garden.
  const H = 11.6, PEAK = 17.6, apse = [[-4, -6], [-4, -8.6], [-1.9, -11], [1.9, -11], [4, -8.6], [4, -6]];
  solid([...apse.map((q) => p(...q)), p(4, 9), p(-4, 9)], H, WHITE);
  const hall = south(-4, 4, 9);
  hall.box(0, 8, 0, 1, 0, 0.3, STAIN);
  face(hall.at(0, H, 0), hall.at(8, H, 0), hall.at(4, PEAK, 0), WHITE);
  for (const s of [-1, 1]) {
    const c = (t, y, out) => hall.at(4 + s * 4.35 * t, H - 0.4 + (PEAK + 0.55 - H) * (1 - t) + y, out);
    quad(c(0, 0, 0.32), c(1, 0, 0.32), c(1, 0.42, 0.32), c(0, 0.42, 0.32), SHADE);
    quad(c(0, 0.42, 0.32), c(1, 0.42, 0.32), c(1, 0.42, -0.3), c(0, 0.42, -0.3), WHITE);
    quad(c(0, 0, 0.32), c(1, 0, 0.32), c(1, 0, 0), c(0, 0, 0), SHADE);
    // Drops along the gable.
    for (let t = 0.12; t < 0.86; t += 0.105) { const a = c(t, -0.02, 0.2); face([a[0] - E[0] * 0.17, a[1], a[2] - E[1] * 0.17], [a[0] + E[0] * 0.17, a[1], a[2] + E[1] * 0.17], [a[0], a[1] - 0.42, a[2]], STAIN); }
  }
  ring(...p(0, 9), PEAK + 0.5, 0.3, [[0, 0.8], [0.3, 1], [0.5, 0.5], [0.9, 0.2], [1.4, 0]], SHADE, 6);
  lancet(hall, 4, 7.2, 1.15, 5.6);
  // Door inside the porch.
  lancet(hall, 4, 1, 1.05, 4);
  hall.box(3.1, 3.16, 7.2, 3.8, 0.14, 0.06, 0x8f3a30);
  hall.box(4.84, 4.9, 7.2, 3.8, 0.14, 0.06, 0x8f3a30);
  for (const s of [-1, 1]) slope(at(4.35 * s, 9.1, H - 0.1), at(4.35 * s, -6.2, H - 0.1), at(0, -6.2, PEAK), at(0, 9.1, PEAK), 12);
  apse.forEach((q, i) => {
    if (i === apse.length - 1) return;
    const r = apse[i + 1], f = front(p(...r), p(...q)), m = (a) => at(a[0] * 1.07, a[1] * 1.03, H - 0.1);
    trim(f, H, [0.12, f.L - 0.12]);
    if (f.L > 2.7) { lancet(f, f.L / 2, 1.6, 0.6, 3); lancet(f, f.L / 2, 6.1, 0.72, 4.2); }
    face(m(q), m(r), at(0, -6.2, PEAK), i % 2 ? RED : DEEP);
  });
  ring(...p(0, -6.2), PEAK - 0.1, 0.2, [[0, 1], [0.4, 0.7], [0.6, 1.1], [0.8, 0.5], [2, 0.15], [2.2, 0]], GOLD, 6);
  trim(west(4.6, 9, -4), H);
  trim(east(3.7, 9, 4), H);
  lancet(west(4.6, 9, -4), 2.2, 7, 0.5, 3);

  // West wing under a double roof.
  const W = 9.4;
  solid(rect(-14, -4, -6.8, 4.5), W, WHITE);
  storeys(south(-14, -4, 4.5), W, 4);
  storeys(north(-14, -4, -6.8), W, 4);
  const end = west(-6.8, 4.5, -14);
  storeys(end, W, 4);
  for (const [a, b] of [[-6.8, -1.15], [-1.15, 4.5]]) {
    const m = (a + b) / 2;
    face(at(-14, a, W), at(-14, b, W), at(-14, m, 12.7), WHITE);
    for (const v of [a, b]) slope(at(-14.3, v + Math.sign(v - m) * 0.3, W - 0.1), at(-3.5, v + Math.sign(v - m) * 0.3, W - 0.1), at(-3.5, m, 12.8), at(-14.3, m, 12.8));
    lancet(end, m + 6.8, 9.4, 0.3, 1.5);
  }
  turret(-14, -6.8, 1.15, 10.4, 15.6);
  slits(-14, -6.8, 1.15, 6.6, 2);

  // East wing, the block across its end with half an octagon to the street.
  solid(rect(4, 14.4, -3.6, 3.6), W, WHITE);
  storeys(south(4.4, 14, 3.6), W, 4);
  storeys(north(4, 14, -3.6), W, 4);
  for (const s of [-1, 1]) slope(at(3.6, 3.95 * s, W - 0.1), at(16.5, 3.95 * s, W - 0.1), at(16.5, 0, 13.3), at(3.6, 0, 13.3));
  const B = 9.9, bay = [[14, 4.4], [15.6, 6.8], [18.6, 6.8], [20.2, 4.4]];
  solid([p(14, -7), p(20.2, -7), ...bay.toReversed().map((q) => p(...q))], B, WHITE);
  const walls = [front(p(14, 3.6), p(...bay[0])), ...bay.slice(1).map((q, i) => front(p(...bay[i]), p(...q))), east(-7, 4.4, 20.2), north(14, 20.2, -7), west(-7, -3.6, 14)];
  walls.forEach((f, i) => {
    if (i === 4) return storeys(f, B, 4);
    trim(f, B, f.L > 2 ? [0.15, f.L - 0.15] : []);
    if (f.L < 2) return;
    lancet(f, f.L / 2, 1.5, 0.6, 3.1);
    lancet(f, f.L / 2, 5.8, i === 5 ? 0.95 : 0.6, i === 5 ? 4.3 : 2.9);
  });
  const ridge = (v) => at(17.1, v, 14.6), low = (q) => at(17.1 + (q[0] - 17.1) * 1.1, q[1] * 1.06, B - 0.1);
  bay.slice(1).forEach((q, i) => face(low(bay[i]), low(q), ridge(2.6), i % 2 ? DEEP : RED));
  for (const u of [13.7, 20.5]) slope(at(u, 4.66, B - 0.1), at(u, -7.2, B - 0.1), ridge(-7.2), ridge(2.6));
  face(at(14, -7, B), at(20.2, -7, B), at(17.1, -7, 14.5), WHITE);
  ring(...p(17.1, 2.6), 14.5, 0.16, [[0, 1], [0.4, 0.6], [0.6, 1.2], [0.8, 0.4], [1.7, 0]], GOLD, 6);
  turret(20.4, -7, 1.4, 11, 17.2, 0, 8);
  slits(20.4, -7, 1.4, 6.8, 2.2);

  // Turrets beside the great window, and the tall spire behind the right one.
  for (const s of [-1, 1]) turret(3.75 * s, 9.1, 0.95, 12.9, 18.2, 6.6);
  turret(5.7, 5.6, 1.5, 15.8, 25.6, 0, 8);
  slits(5.7, 5.6, 1.5, 12.2, 2.4);

  // Carriage porch: pointed arches under gables on three sides.
  const R = 2.9, V = 12.4, q0 = 4.1, q1 = 6.9;
  for (const f of [south(-R, R, V + R), west(V - R, V + R, -R), east(V - R, V + R, R)]) {
    const n = 14, half = 1.95, arch = (x) => 2.1 + Math.sqrt(Math.max(0, 4 * half * half - (Math.abs(x) + half) ** 2)), top = (x) => q0 + (q1 - q0) * (1 - Math.abs(x) / R);
    for (let i = 0; i < n; i++) {
      const a = -half + (i * 2 * half) / n, b = a + (2 * half) / n;
      for (const out of [0, -0.5]) quad(f.at(R + a, arch(a), out), f.at(R + b, arch(b), out), f.at(R + b, top(b), out), f.at(R + a, top(a), out), WHITE);
      quad(f.at(R + a, arch(a), -0.5), f.at(R + b, arch(b), -0.5), f.at(R + b, arch(b), 0.06), f.at(R + a, arch(a), 0.06), SHADE);
      quad(f.at(R + a, arch(a), 0.06), f.at(R + b, arch(b), 0.06), f.at(R + b, arch(b) + 0.2, 0.06), f.at(R + a, arch(a) + 0.2, 0.06), SHADE);
    }
    for (const s of [-1, 1]) {
      quad(f.at(R + s * half, 2.1, 0), f.at(R + s * R, 2.1, 0), f.at(R + s * R, q0, 0), f.at(R + s * half, top(half), 0), WHITE);
      quad(f.at(R, q1, 0.16), f.at(R + s * (R + 0.2), q0 - 0.15, 0.16), f.at(R + s * (R + 0.2), q0 + 0.2, 0.16), f.at(R, q1 + 0.35, 0.16), SHADE);
      quad(f.at(R, q1 + 0.35, 0.16), f.at(R + s * (R + 0.2), q0 + 0.2, 0.16), f.at(R + s * (R + 0.2), q0 + 0.2, -0.3), f.at(R, q1 + 0.35, -0.3), WHITE);
    }
  }
  for (const a of [-1, 1]) for (const b of [-1, 1]) {
    const u = a * (R - 0.45), v = V + b * (R - 0.45);
    for (const [r, y, h, c] of [[0.8, 0, 0.8, STAIN], [0.66, 0.8, 1.1, WHITE], [0.55, 1.9, 1.7, WHITE], [0.66, 3.6, 0.2, SHADE]]) solid(rect(u - r, u + r, v - r, v + r), h, c, y);
    ring(...p(u + a * 0.2, v + b * 0.2), 3.8, 0.42, [[0, 1.1], [0.3, 1.1], [0.35, 0.7], [0.8, 0.6], [0.9, 0.9], [1.05, 0.5], [1.35, 0]], WHITE, 8);
    face(at(a * (R + 0.1), V + b * (R + 0.1), q0), at(0, V + b * (R + 0.1), q1), at(0, V, q1), RED);
    face(at(a * (R + 0.1), V + b * (R + 0.1), q0), at(a * (R + 0.1), V, q1), at(0, V, q1), DEEP);
  }
  light(...at(0, V, 4.4));
  for (const u of [-9, 10]) light(...at(u, 7, 3.4));
  south(-R, R, V + R + 0.2).board("KING EDWARD MEDICAL SCHOOL", R, 5.1, 2.7, 0.34, 0x5a2420, 0.1);
}

// Paved court and the painted wall along the road, with gate no. 5.
const PAINT = [0xd8457a, 0x2f55b8, 0x5aa3d8, 0x2f8f4a, 0xe2502c, 0xf0cc34];
function court(k, signs) {
  const { quad, solid, face, clear } = k, { front } = tools(k, signs), up = ([x, z], y = 0.045) => [x, y, z];
  quad(up([2704, 634]), up([2722, 633]), up([2734, 647]), up([2713, 645]), 0x94665a);
  quad(up([2713, 645]), up([2734, 647]), up([2736, 662]), up([2714, 652]), 0x8e6055);
  quad(up([2702, 624], 0.042), up([2722, 630], 0.042), up([2722, 634], 0.042), up([2703, 635], 0.042), 0xb9b2a4);
  const road = [[2646, 638], [2680, 651], [2693, 656], [2735, 676], [2760, 688]];
  let n = 0;
  for (let i = 1; i < road.length; i++) {
    const [a, b] = [road[i - 1], road[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l, spot = (t) => [a[0] + dx * t + dz * 7.4, a[1] + dz * t - dx * 7.4];
    for (let t = 0; t + 2.6 <= l + 0.4; t += 2.6, n++) {
      const [x, z] = spot(t), [u, v] = spot(t + 2.6);
      // Open at the gate opposite the porch and where lanes come in.
      if (x > 2705 && x < 2713.4) continue;
      if (![0, 1.3, 2.6].every((q) => clear(...spot(t + q), 0.7))) continue;
      const f = front([x, z], [u, v]), c = PAINT[n % 6], d = PAINT[(n * 5 + 2) % 6], post = PAINT[(n + 3) % 6];
      f.box(0, f.L, 0, 1, -0.12, 0.24, 0xcfc8ba);
      for (const s of [0.14, -0.14]) {
        face(f.at(0, 0.12, s), f.at(f.L, 0.12, s), f.at(0, 1, s), c);
        face(f.at(f.L, 0.12, s), f.at(f.L, 1, s), f.at(0, 1, s), d);
      }
      solid([f.flat(-0.17, -0.2), f.flat(0.17, -0.2), f.flat(0.17, 0.2), f.flat(-0.17, 0.2)], 2.1, post);
      for (let q = 0.35; q < f.L - 0.1; q += 0.3) f.box(q - 0.015, q + 0.015, 1, 0.95, -0.015, 0.03, 0x4b3a33);
      f.box(0.1, f.L, 1.85, 0.04, -0.02, 0.04, 0x4b3a33);
    }
  }
  // Pillars, open leaves and the blue sign of the gate.
  const [gx, gz] = [2709.3, 656.6], g = front([gx - 4.3, gz - 2.05], [gx + 4.3, gz + 2.05]);
  for (const [u, c] of [[0, 0xe2502c], [g.L, 0xb84a8a]]) if (clear(...g.flat(u, 0), 0.5)) {
    g.box(u - 0.35, u + 0.35, 0, 2.7, -0.35, 0.7, c);
    const leaf = front(g.flat(u, -0.35), g.flat(u, -3.6));
    for (let q = 0.2; q < leaf.L; q += 0.22) leaf.box(q - 0.015, q + 0.015, 0.1, 2, 0, 0.03, 0x5a3b30);
    for (const y of [0.1, 1, 2.05]) leaf.box(0.1, leaf.L, y, 0.06, -0.01, 0.05, 0x5a3b30);
  }
  const s = front(g.flat(g.L + 0.6, 0.5), g.flat(g.L + 3.2, 0.5));
  s.board("द्वार क्रमांक 5", 1.3, 2.3, 2.2, 0.7, 0x1f4fa8, 0.05);
  for (const u of [0.3, 2.3]) s.box(u - 0.03, u + 0.03, 0, 2, -0.2, 0.06, 0x3a4a5a);
}

// The mapped box stands beside the real place, so it draws nothing.
export const MODELS = [{ at: [2730, 638], draw() {} }];
export const SCENES = [
  { at: [2732, 625], draw: school, bare: [rect(-17, 23, -13, 17), [[2703, 632], [2724, 632], [2738, 664], [2704, 652]]], lawns: [rect(-19, 24, -32, -12), rect(6, 24, 8, 26)] },
  { at: [2731, 640], draw: court },
];
