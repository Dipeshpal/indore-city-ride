import { tools } from "./vijaynagar.js";

// Government Holkar Science College: two long cream buildings of the Holkar years
// with white pilasters, arched windows and green hipped roofs. Outlines are
// mapped, roofs follow an aerial photo and the walls a visitor's panorama of 2019.
// Heights, and the fronts that the panorama does not show, are estimates.
const CREAM = 0xe6d6a8, WHITE = 0xf0ece0, BASE = 0xa8483c, GREEN = [0x2f8a5c, 0x277a50], WOOD = 0x5b3a28, DARK = 0x2b2a28, TIN = 0xb04a44, PAVE = 0xb5ada0,
  // Along the fronts to the north-east, and out of them to the south-east.
  E = [0.8745, -0.485], F = [0.485, 0.8745];

const plan = (O) => (u, v) => [O[0] + E[0] * u + F[0] * v, O[1] + E[1] * u + F[1] * v];

function builder(k, signs, O) {
  const { solid, quad, face } = k, { front } = tools(k, signs), p = plan(O),
    rect = (u0, u1, v0, v1) => [p(u0, v0), p(u1, v0), p(u1, v1), p(u0, v1)], at = (u, v, y) => { const [x, z] = p(u, v); return [x, y, z]; };
  // Window with a round head, a white surround and brown shutters.
  function arched(f, u, y, w, h) {
    const top = y + h - w, fan = (r, out, c) => { for (let i = 0; i < 8; i++) quad(f.at(u, top, out), f.at(u + r * Math.cos((i * Math.PI) / 8), top + r * Math.sin((i * Math.PI) / 8), out), f.at(u + r * Math.cos(((i + 1) * Math.PI) / 8), top + r * Math.sin(((i + 1) * Math.PI) / 8), out), f.at(u, top, out), c); };
    f.panel(u - w - 0.17, u + w + 0.17, y, top, 0.07, WHITE);
    fan(w + 0.17, 0.07, WHITE);
    f.panel(u - w, u + w, y, top, 0.1, DARK);
    fan(w, 0.1, 0x5d3a26);
    for (const s of [-1, 1]) f.panel(u + s * w * 0.52 - w * 0.44, u + s * w * 0.52 + w * 0.44, y + 0.06, top - 0.05, 0.13, WOOD);
    f.box(u - w - 0.3, u + w + 0.3, y - 0.14, 0.14, 0, 0.26, WHITE);
  }
  function square(f, u, y, w, h) {
    f.panel(u - w - 0.12, u + w + 0.12, y - 0.1, y + h + 0.12, 0.07, WHITE);
    f.panel(u - w, u + w, y, y + h, 0.1, DARK);
    f.panel(u - w * 0.94, u - w * 0.1, y + 0.05, y + h - 0.05, 0.13, WOOD);
    // Sloping shade over it.
    quad(f.at(u - w - 0.25, y + h + 0.5, 0), f.at(u + w + 0.25, y + h + 0.5, 0), f.at(u + w + 0.25, y + h + 0.12, 0.75), f.at(u - w - 0.25, y + h + 0.12, 0.75), 0x9a5a48);
  }
  // Two storeys: red plinth, pilasters, white bands and a panelled parapet.
  function wall(f, h, kind = "arched") {
    f.box(0, f.L, 0, 0.55, 0, 0.16, BASE);
    f.box(0, f.L, 0.55, 0.1, 0, 0.2, WHITE);
    f.box(-0.06, f.L + 0.06, h * 0.49, 0.2, 0, 0.24, WHITE);
    f.box(-0.06, f.L + 0.06, h * 0.49 + 0.3, 0.09, 0, 0.14, WHITE);
    f.box(-0.25, f.L + 0.25, h - 0.3, 0.3, 0, 0.45, WHITE);
    f.box(-0.05, f.L + 0.05, h, 0.95, -0.24, 0.3, CREAM);
    f.box(-0.12, f.L + 0.12, h + 0.95, 0.14, -0.32, 0.46, WHITE);
    const n = Math.max(1, Math.round(f.L / 3.6)), w = f.L / n;
    for (let i = 0; i <= n; i++) {
      const u = Math.min(f.L - 0.2, Math.max(0.2, i * w));
      f.box(u - 0.2, u + 0.2, 0.6, h - 0.9, 0, 0.17, WHITE);
      f.box(u - 0.26, u + 0.26, h, 1.2, -0.3, 0.44, WHITE);
    }
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) * w;
      f.panel(u - w * 0.32, u + w * 0.32, h + 0.2, h + 0.75, 0.08, WHITE);
      if (f.L < 2) continue;
      (kind === "mixed" && i % 3 ? square : arched)(f, u, 1.25, 0.56, 2);
      (kind === "mixed" && i % 3 === 1 ? square : arched)(f, u, h * 0.49 + 1.15, 0.56, 2.15);
    }
  }
  const sides = (u0, u1, v0, v1) => [front(p(u0, v1), p(u1, v1)), front(p(u1, v1), p(u1, v0)), front(p(u1, v0), p(u0, v0)), front(p(u0, v0), p(u0, v1))];
  // Hipped roof of green sheet with pale ridges, set behind the parapet.
  function hip(u0, u1, v0, v1, y, rise) {
    const wide = Math.min(u1 - u0, v1 - v0) / 2, long = u1 - u0 > v1 - v0, um = (u0 + u1) / 2, vm = (v0 + v1) / 2,
      a = long ? [u0 + wide, vm] : [um, v0 + wide], b = long ? [u1 - wide, vm] : [um, v1 - wide], c = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]], hi = y + rise,
      mix = (q, r, t) => q.map((v, i) => v + (r[i] - v) * t), P = (q, h) => at(q[0], q[1], h);
    const slope = (q, r, s, t) => { const n = Math.max(2, Math.round(Math.hypot(q[0] - r[0], q[1] - r[1]) / 1.1)); for (let i = 0; i < n; i++) quad(mix(P(q, y), P(r, y), i / n), mix(P(q, y), P(r, y), (i + 1) / n), mix(P(t, hi), P(s, hi), (i + 1) / n), mix(P(t, hi), P(s, hi), i / n), GREEN[i % 2]); };
    if (long) slope(c[0], c[1], b, a), slope(c[1], c[2], b, b), slope(c[2], c[3], a, b), slope(c[3], c[0], a, a);
    else slope(c[0], c[1], a, a), slope(c[1], c[2], b, a), slope(c[2], c[3], b, b), slope(c[3], c[0], a, b);
    const rib = (q, r) => { const d = r.map((v, i) => v - q[i]), l = Math.hypot(d[0], d[2]) || 1, x = (-d[2] / l) * 0.14, z = (d[0] / l) * 0.14; quad([q[0] - x, q[1] + 0.07, q[2] - z], [q[0] + x, q[1] + 0.07, q[2] + z], [r[0] + x, r[1] + 0.07, r[2] + z], [r[0] - x, r[1] + 0.07, r[2] - z], 0xdfe6df); };
    rib(P(a, hi), P(b, hi));
    c.forEach((q, i) => rib(P(q, y), P(long ? (i === 1 || i === 2 ? b : a) : i < 2 ? a : b, hi)));
  }
  function block(u0, u1, v0, v1, h, rise, kind) {
    solid(rect(u0, u1, v0, v1), h, CREAM);
    for (const f of sides(u0, u1, v0, v1)) wall(f, h, kind);
    hip(u0 + 0.5, u1 - 0.5, v0 + 0.5, v1 - 0.5, h + 0.25, rise);
  }
  // Porch for carriages: arches on three sides and a balustrade.
  function porch(u0, u1, v0, v1, h) {
    const [f, e, , w] = sides(u0, u1, v0, v1);
    for (const g of [f, e, w]) {
      const n = g === f ? Math.max(1, Math.round(g.L / 4.2)) : 1, l = g.L / n;
      for (let i = 0; i < n; i++) g.arch(i * l + 0.55, (i + 1) * l - 0.55, 2.2, 3.4, h, 0, 0.5, CREAM, 0, WHITE);
      for (let i = 0; i <= n; i++) {
        const u = Math.min(g.L - 0.55, Math.max(0, i * l - (i && i < n ? 0.55 : 0)));
        g.box(u, u + (i && i < n ? 1.1 : 0.55), 0, h, -0.5, 0.5, CREAM);
        g.box(u - 0.06, u + 0.61, 0, 0.5, -0.5, 0.6, BASE);
        g.box(u - 0.05, u + 0.6, 2.1, 0.14, -0.5, 0.58, WHITE);
      }
      g.box(-0.2, g.L + 0.2, h, 0.26, -0.5, 0.8, WHITE);
      for (let u = 0.2; u < g.L; u += 0.42) g.box(u - 0.07, u + 0.07, h + 0.26, 0.6, -0.2, 0.14, WHITE);
      g.box(-0.1, g.L + 0.1, h + 0.86, 0.14, -0.26, 0.32, WHITE);
    }
    quad(...rect(u0, u1, v0, v1).map(([x, z]) => [x, h, z]), WHITE);
    quad(...rect(u0, u1, v0, v1).map(([x, z]) => [x, h + 0.24, z]), PAVE);
    k.light(...at((u0 + u1) / 2, (v0 + v1) / 2, h - 0.4));
    return f;
  }
  return { p, rect, at, front, block, porch, sides, face };
}

// Main building: the tall block at the south-west end, the long wing and the porch.
function main(k, signs) {
  const { quad, light } = k, b = builder(k, signs, [1697.6, 2480.4]), { front, p, at } = b;
  b.block(0, 14, -17.4, 0.6, 9.2, 3, "mixed");
  b.block(14, 44, -14.6, -2, 8.4, 2.8, "arched");
  const gate = b.porch(31.5, 40.5, -2, 4.4, 4.3);
  gate.board("GOVERNMENT HOLKAR SCIENCE COLLEGE", gate.L / 2, 3.92, 7.4, 0.5, 0x7a2f28, 0.12);
  gate.board("शासकीय होलकर विज्ञान महाविद्यालय", gate.L / 2, 5.45, 6.2, 0.46, 0x7a2f28, 0.16);
  // Red tin shade along the wing, on thin posts.
  const f = front(p(14.4, -2), p(31, -2));
  quad(f.at(0, 3.5, 0), f.at(f.L, 3.5, 0), f.at(f.L, 2.9, 2.2), f.at(0, 2.9, 2.2), TIN);
  for (let u = 0.2; u < f.L + 0.1; u += 3.2) f.box(u - 0.04, u + 0.04, 0, 2.95, 2, 0.08, 0x6d6d68);
  // Notice boards on the end wall, as in the panorama.
  const end = front(p(0, -17.4), p(0, 0.6));
  end.panel(11.8, 13.4, 1, 2.3, 0.22, 0x33306e);
  end.panel(13.9, 14.8, 1, 2.8, 0.22, 0xcf4a5e);
  end.panel(15.4, 16.6, 0.9, 2.9, 0.22, 0xc9ced6);
  for (const u of [3, 20, 28]) light(...at(u, 2.6, 3.2));
  // Paved court, the kerbed round for the old tree and the drive.
  const flat = (q, y, c) => quad(...q.map(([x, z]) => [x, y, z]), c);
  flat([p(-14, -10), p(-0.4, -10), p(-0.4, 6), p(-14, 6)], 0.035, 0xa9a196);
  flat([p(-0.4, 0.8), p(44, 0.8), p(44, 8), p(-0.4, 8)], 0.02, 0x8f887e);
  const [tx, tz] = p(-6, 2);
  k.ring(tx, tz, 0, 2.2, [[0, 1], [0.28, 1], [0.28, 0.88], [0.12, 0.88], [0.12, 0]], 0xb9b2a4, 18);
  for (const [u, v] of [[16, 0.2], [20, 0.2], [24, 0.2], [28, 0.2], [3, 1.4], [8, 1.4]]) {
    const [x, z] = p(u, v);
    k.ring(x, z, 0, 0.26, [[0, 0.7], [0.4, 1], [0.42, 0.9]], 0xa8553c, 8);
    k.ring(x, z, 0.4, 0.4, [[0, 0.5], [0.3, 1], [0.6, 0.7], [0.85, 0]], 0x4f8040, 7);
  }
  // Low wall with red posts and a fence across the drive.
  const w = front(p(44, 10.6), p(-10, 10.6));
  for (let u = 0; u + 3 <= w.L; u += 3) {
    if (![0, 1.5, 3].every((q) => k.clear(...w.flat(u + q, 0), 0.8))) continue;
    w.box(u, u + 3, 0, 0.8, -0.12, 0.24, CREAM);
    w.box(u - 0.17, u + 0.17, 0, 1.7, -0.2, 0.4, BASE);
    w.box(u - 0.2, u + 0.2, 1.7, 0.1, -0.23, 0.46, WHITE);
    for (let q = 0.4; q < 2.8; q += 0.3) w.box(u + q - 0.015, u + q + 0.015, 0.8, 0.75, -0.015, 0.03, 0x4a4a46);
    w.box(u, u + 3, 1.45, 0.04, -0.02, 0.04, 0x4a4a46);
  }
}

// The second building, with two porches under red sheets, and its oval bed.
function second(k, signs) {
  const { quad, clear } = k, b = builder(k, signs, [1581.8, 2550.4]), { front, p, at } = b;
  b.block(0, 53, -15.4, -2.4, 8.6, 3, "arched");
  b.block(20.5, 32.5, -16.6, -1, 9.2, 3, "arched");
  for (const [u0, u1] of [[4, 15], [38, 49]]) {
    b.porch(u0, u1, -2.4, 2.6, 3.9);
    const f = front(p(u0 - 0.4, 3.2), p(u1 + 0.4, 3.2));
    quad(f.at(0, 4.1, 0), f.at(f.L, 4.1, 0), f.at(f.L, 5.6, -5.4), f.at(0, 5.6, -5.4), TIN);
  }
  k.light(...at(26, 0.6, 3.4));
  const [cx, cz] = p(64, 2);
  for (let i = 0; i < 22; i++) {
    const a = (i * Math.PI) / 11, x = cx + 7 * Math.cos(a), z = cz + 4.5 * Math.sin(a);
    if (!clear(x, z, 0.5)) continue;
    // Agaves round the bed.
    for (let q = 0; q < 6; q++) { const c = Math.cos(q * 1.05), s = Math.sin(q * 1.05); k.face([x - s * 0.1, 0, z + c * 0.1], [x + s * 0.1, 0, z - c * 0.1], [x + c * 0.55, 0.75, z + s * 0.55], q % 2 ? 0x5c7f4e : 0x6d9159); }
  }
}

export const MODELS = [
  { at: [1712, 2462], draw: () => {} },
  { at: [1600, 2530], draw: () => {} },
  { at: [1718, 2474], draw() {} },
  { at: [1692, 2486], draw() {} },
  { at: [1688, 2480], draw() {} },
  { at: [1612, 2539], draw() {} },
];
const A = plan([1697.6, 2480.4]), B = plan([1581.8, 2550.4]);
export const SCENES = [
  { at: [1712, 2462], draw: main, bare: [[A(-3, -19), A(46, -17), A(46, 9), A(-3, 9)]] },
  { at: [1601, 2531], draw: second, bare: [[B(-2, -18), B(55, -18), B(55, 5), B(-2, 5)]], lawns: [[B(56, -3), B(72, -3), B(72, 7), B(56, 7)]] },
];
