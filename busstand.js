import { box, devotee } from "./khajrana.js";
import { tools } from "./vijaynagar.js";

// Sarwate Bus Stand as rebuilt by 2022: a wedge-shaped terminal with a finned
// tower, a glass entrance under a rising fascia, and striped canopies over the
// bays. The plan follows an aerial photo, the front a visitor's panorama of
// March 2022. Heights, the buses and the side to the bays are estimates.
const CREAM = 0xe8e2cf, DARK = 0x3c4145, FIN = 0x2c3033, STONE = 0x55595a, PALE = 0xb8b4a8, RED = 0xb52b32, STRIPE = [0xc98c7c, 0xf0e9dc], STEEL = 0xaab0b2, FLOOR = 1.05,
  // The front runs from north to south and faces the station road.
  A = [1385.6, 431], B = [1372.4, 494], L = Math.hypot(B[0] - A[0], B[1] - A[1]), E = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], N = [E[1], -E[0]],
  // Along the front, and inwards from it.
  p = (u, v) => [A[0] + E[0] * u + N[0] * v, A[1] + E[1] * u + N[1] * v],
  TIP = [1414, 470],
  // Rounded capitals, five rows of dots to a letter.
  FONT = { S: ["1111", "1000", "1111", "0001", "1111"], A: ["1111", "1001", "1111", "1001", "1001"], R: ["1110", "1001", "1110", "1010", "1001"], W: ["10001", "10001", "10101", "11011", "10001"], T: ["11111", "00100", "00100", "00100", "00100"], E: ["1111", "1000", "1110", "1000", "1111"], B: ["1110", "1001", "1110", "1001", "1110"], U: ["1001", "1001", "1001", "1001", "1111"], N: ["1001", "1101", "1011", "1001", "1001"], D: ["1110", "1001", "1001", "1001", "1110"], " ": ["00", "00", "00", "00", "00"],
    M: ["10001", "11011", "10101", "10001", "10001"], H: ["1001", "1001", "1111", "1001", "1001"], G: ["1111", "1000", "1011", "1001", "1111"], I: ["1", "1", "1", "1", "1"], O: ["1111", "1001", "1001", "1001", "1111"], L: ["1000", "1000", "1000", "1000", "1111"], C: ["1111", "1000", "1000", "1000", "1111"] };
// Letters that stand clear of a front, centred on u. `y` gives their foot.
export function letters(g, text, { u, y, dot, out, depth, color }) {
  const wide = [...text].reduce((s, c) => s + FONT[c][0].length + 1, -1) * dot;
  u -= wide / 2;
  for (const c of text) {
    FONT[c].forEach((row, r) => {
      for (const run of row.matchAll(/1+/g)) {
        const a = u + run.index * dot;
        g.box(a, a + run[0].length * dot + 0.01, y(a) + (4 - r) * dot * 0.93, dot * 0.95, out, depth, color);
      }
    });
    u += (FONT[c][0].length + 1) * dot;
  }
}

function terminal(k, signs) {
  const { solid, quad, light, raise } = k, { front } = tools(k, signs), up = ([x, z], y) => [x, y, z], f = front(A, B);
  const wedge = [p(0, 0), p(L, 0), p(L, 5), [1382, 483], TIP, [1398, 438], p(0, 6)];
  solid(wedge, FLOOR, STONE);
  // North wing, tower, plain wall and entrance hall.
  const inner = (u0, u1, v0, d) => [p(u0, v0), p(u1, v0), p(u1, v0 + d), p(u0, v0 + d)];
  solid([p(0.3, 0.8), p(22, 0.8), [1406, 456], [1398, 439], p(0.3, 6)], 7.4, CREAM, FLOOR);
  solid([p(22, 0.8), p(32, 0.8), [1408, 474], [1412, 468], [1404, 451]], 12.6, CREAM, FLOOR);
  solid([p(32, 0.8), p(L - 0.3, 3), p(L - 0.3, 5), [1382, 482], [1411, 473]], 9.4, CREAM, FLOOR);
  const g = front(p(0, 0.8), p(L, 0.8));
  // Dark frames round long strips of window.
  g.box(0, 22, FLOOR + 6.4, 1.3, 0, 0.7, DARK);
  g.box(0, 1, FLOOR, 6.4, 0, 0.7, DARK);
  for (const u of [10.6, 21]) g.box(u, u + 0.9, FLOOR, 6.4, 0, 0.55, DARK);
  for (const [a, b] of [[1.4, 10.2], [11.9, 20.6]]) for (const y of [2.6, 5.2]) {
    g.sheet(a, b, FLOOR + y, FLOOR + y + 0.62, 0.08, 0x2d4149);
    for (let u = a; u < b; u += 1.1) g.box(u, u + 0.05, FLOOR + y, 0.62, 0.08, 0.06, STEEL);
  }
  // Tower: metal panels to the left, upright fins to the right, set at an angle on top.
  g.box(22, 27.6, FLOOR + 2.6, 9.6, 0, 1.2, DARK);
  g.box(22.5, 27.1, FLOOR + 7.4, 4, 1.2, 0.22, 0x4a5054);
  for (const y of [5, 7.4]) g.box(22, 27.6, FLOOR + y, 0.05, 1.2, 0.03, 0x5c6266);
  for (let u = 23.4; u < 27.5; u += 1.4) g.box(u, u + 0.04, FLOOR + 2.6, 9.6, 1.2, 0.03, 0x5c6266);
  for (let i = 0; i < 5; i++) g.box(27.9 + i * 0.95, 28.4 + i * 0.95, FLOOR + 2.4, 10.4 + i * 0.32, 0, 1.35, FIN);
  for (let i = 0; i < 5; i++) for (const y of [3.4, 5.6, 7.8, 10]) g.sheet(28.4 + i * 0.95, 28.85 + i * 0.95, FLOOR + y, FLOOR + y + 1.4, 0.3, 0x32505c);
  g.sheet(24, 29, FLOOR + 0.5, FLOOR + 1.9, 0.08, 0x2f5058);
  // Strips of window on the south end.
  const s = front(p(L - 0.3, 3), p(L - 0.3, 5));
  for (const y of [2.4, 6]) s.sheet(0.2, s.L - 0.2, FLOOR + y, FLOOR + y + 1.4, 0.05, 0x32505c);
  const back = front(p(L - 0.3, 5), [1382, 482]);
  for (const y of [2.4, 6]) if (back.L > 2) back.sheet(0.6, back.L - 0.6, FLOOR + y, FLOOR + y + 1.4, 0.05, 0x32505c);
  // Entrance: glass between dark piers, and the fascia that rises towards the south.
  g.sheet(37.4, L - 1, FLOOR, FLOOR + 7.6, 0.1, 0x5d7680);
  for (const u of [37, 43.6, 50.2, 56.8, L - 1.4]) g.box(u, u + 1.2, FLOOR, 7.8, 0.1, 0.8, DARK);
  for (const u of [39.2, 45.8, 52.4, 59]) {
    g.panel(u, u + 3, FLOOR, FLOOR + 2.7, 0.16, 0x4a3f33);
    g.box(u - 0.2, u + 3.2, FLOOR + 2.7, 0.18, 0.1, 0.5, STEEL);
    for (const w of [1, 2]) g.box(u + w, u + w + 0.05, FLOOR, 2.7, 0.16, 0.05, STEEL);
  }
  const rise = (u) => FLOOR + 7.4 + (u - 31.5) * 0.045, u0 = 31.5, u1 = L + 0.8;
  for (const [out, back] of [[3, 0]]) {
    const c = (u, y, o) => g.at(u, rise(u) + y, o);
    quad(c(u0, 0, out), c(u1, 0, out), c(u1, 1.7, out), c(u0, 1.7, out), DARK);
    quad(c(u0, 0, back), c(u1, 0, back), c(u1, 0, out), c(u0, 0, out), 0x6a6f72);
    quad(c(u0, 1.7, back), c(u1, 1.7, back), c(u1, 1.7, out), c(u0, 1.7, out), 0x4b5054);
    for (const u of [u0, u1]) quad(c(u, 0, back), c(u, 0, out), c(u, 1.7, out), c(u, 1.7, back), DARK);
  }
  // Red letters stand clear of the fascia.
  letters(g, "SARWATE BUS STAND", { u: (u0 + u1) / 2, y: (a) => rise(a) + 0.24, dot: 0.262, out: 3.02, depth: 0.16, color: RED });
  g.board("सरवटे बस स्टैण्ड", 6, FLOOR + 7.1, 6.4, 0.9, DARK, 0.76);

  // Plinth with broad steps, planted ledge and steel rails.
  for (const [a, b, n] of [[37, L, 6], [14, 20, 6]]) for (let i = 0; i < n; i++) {
    const step = inner(a, b, -0.45 * (n - i), 0.45 * (n - i) + 0.1);
    solid(step, (FLOOR * (i + 1)) / n, i % 2 ? 0x62676a : 0x4b5053);
    raise(step, (FLOOR * (i + 1)) / n);
  }
  raise(inner(0, L, 0, 0.9), FLOOR);
  for (const [a, b] of [[0, 14], [20, 37]]) {
    f.box(a, b, 0, FLOOR + 0.12, 0, 1.3, FIN);
    f.box(a, b, FLOOR + 0.12, 0.05, 0.1, 1.1, 0x4d8a3c);
    for (let v = a + 0.5; v < b; v += 0.9) { const [x, z] = f.flat(v, 0.65); k.ring(x, z, FLOOR + 0.1, 0.34, [[0, 0.8], [0.25, 1], [0.5, 0.6], [0.6, 0]], v % 2 < 1 ? 0x4f9140 : 0x68a348, 7); }
  }
  const rail = (a, b, out) => { for (const y of [0.5, 0.9]) f.box(a, b, FLOOR + y, 0.05, out, 0.05, STEEL); for (let v = a; v <= b + 0.01; v += (b - a) / Math.max(1, Math.round((b - a) / 1.6))) f.box(v - 0.03, v + 0.03, FLOOR, 0.95, out, 0.05, STEEL); };
  rail(20, 37, 1.34);
  rail(0, 14, 1.34);
  for (const a of [42.5, 49, 55.5]) for (const y of [0.55, 0.95]) quad(f.at(a, FLOOR + y, 0), f.at(a + 0.05, FLOOR + y, 0), f.at(a + 0.05, y, 2.7), f.at(a, y, 2.7), STEEL);

  // Striped canopies over the bays on the two sides behind, on steel trees.
  for (const [a, b, c, d] of [[[1391.5, 440], [1397, 434.5], [1423, 466.5], [1416, 470.5]], [[1411.5, 474.5], [1421.5, 474.5], [1380.5, 490], [1382, 483.5]]]) {
    const n = 24, m = (q, r, t) => [q[0] + (r[0] - q[0]) * t, q[1] + (r[1] - q[1]) * t], swap = b[1] < c[1] && a[0] < c[0], [i0, i1, o0, o1] = swap ? [a, d, b, c] : [a, d, b, c];
    for (let i = 0; i < n; i++) {
      const w = [m(i0, i1, i / n), m(i0, i1, (i + 1) / n), m(o0, o1, (i + 1) / n), m(o0, o1, i / n)], hi = 6.4, lo = 5.6;
      quad(up(w[0], lo), up(w[1], lo), up(w[2], hi), up(w[3], hi), STRIPE[i % 2]);
      quad(up(w[3], hi), up(w[2], hi), up(w[2], hi - 0.35), up(w[3], hi - 0.35), RED);
      if (i % 4 === 2) {
        const at = m(w[0], w[3], 0.4), out = m(w[0], w[3], 0.92);
        k.ring(...at, 0, 0.14, [[0, 2], [0.3, 2], [0.32, 1], [5.6, 1]], STEEL, 8);
        quad(up(at, 3.6), up([at[0] + 0.1, at[1] + 0.1], 3.6), up([out[0] + 0.1, out[1] + 0.1], 6.2), up(out, 6.2), STEEL);
        light(...up(out, 5.3));
        // Bay number, facing the buses.
        const s = front(m(o1, o0, 1 - (i - 0.8) / n), m(o1, o0, 1 - (i + 0.8) / n)), turned = front(m(o1, o0, 1 - (i + 0.8) / n), m(o1, o0, 1 - (i - 0.8) / n)), far = (h) => Math.hypot(h.flat(0.5, 1)[0] - 1395, h.flat(0.5, 1)[1] - 462);
        (far(s) > far(turned) ? s : turned).board(`प्लेटफार्म ${(i - 2) / 4 + (o0 === b && b[1] < 460 ? 1 : 7)}`, s.L / 2, 5.4, 2.1, 0.5, 0x1f4f8a, 0.05);
      }
    }
    // Paved platform with a yellow edge.
    quad(up(i0, 0.16), up(i1, 0.16), up(o1, 0.16), up(o0, 0.16), PALE);
    raise([i0, i1, o1, o0], 0.16);
    const q = [m(i0, o0, 0.94), m(i1, o1, 0.94)];
    solid([o0, o1, q[1], q[0]], 0.17, 0xe2b93a);
  }
  // Openings from the hall to the bays.
  for (const [a, b] of [[TIP, [1398.6, 439]], [[1382.4, 483], [1411, 474]]]) {
    const w = front(a, b), v = front(b, a), h = Math.hypot(w.flat(9, 2)[0] - 1395, w.flat(9, 2)[1] - 462) > Math.hypot(v.flat(9, 2)[0] - 1395, v.flat(9, 2)[1] - 462) ? w : v;
    for (let q = 2; q + 3 < h.L; q += 4.6) {
      h.panel(q, q + 3, 0.1, FLOOR + 2.8, 0.3, 0x1b2022);
      h.box(q - 0.2, q + 3.2, FLOOR + 2.8, 0.25, 0.25, 0.4, DARK);
    }
  }
  // Water tanks and a cooling plant on the roof.
  for (const [a, b] of [[12, 9], [15, 9], [44, 6.5]]) { const [x, z] = p(a, b); k.ring(x, z, FLOOR + (a > 40 ? 9.4 : 7.4), 0.85, [[0, 1], [1.3, 1], [1.5, 0.8], [1.6, 0.3], [1.7, 0.3]], 0x22282b, 12); }
  solid(inner(17, 20, 5, 2.4), 1.5, STEEL, FLOOR + 7.4);
  for (const v of [6, 17, 41, 50, 58]) light(...f.at(v, 4.6, 2.4));
}

// A parked coach. The front points along `a`.
const COATS = [[0xd8342c, 0xf4f0e6], [0xf2efe6, 0x2f62b0], [0x2f8f4e, 0xf0d23a], [0xe88a22, 0xfaf4e4], [0x2f7fc4, 0xf2f2ee], [0xf4f2ec, 0xc8322c], [0xf0c22e, 0x24524a]];
function coach(k, x, z, a, i) {
  const { solid, quad, ring } = k, c = Math.cos(a), s = Math.sin(a), q = (u, v) => [x + c * u - s * v, z + s * u + c * v], up = (u, v, y) => { const [X, Z] = q(u, v); return [X, y, Z]; }, slab = (u0, u1, v0, v1) => [q(u0, v0), q(u1, v0), q(u1, v1), q(u0, v1)],
    [body, band] = COATS[i % COATS.length], glass = 0x1d2a31, R = 5.1;
  solid(slab(-R, R, -1.25, 1.25), 1.15, body, 0.42);
  solid(slab(-R, R - 0.12, -1.22, 1.22), 1.05, glass, 1.57);
  solid(slab(-R, R - 0.3, -1.25, 1.25), 0.42, body, 2.62);
  solid(slab(-R + 1, R - 1.6, -0.9, 0.9), 0.16, 0xd9d9d2, 3.04);
  for (const w of [-1.265, 1.265]) {
    // Sweep of the second colour, posts, wheels and arches.
    quad(up(-R, w, 0.7), up(R * 0.2, w, 0.7), up(R * 0.75, w, 1.5), up(-R, w, 1.5), band);
    quad(up(R * 0.3, w, 0.45), up(R * 0.55, w, 0.45), up(R, w, 1.3), up(R * 0.86, w, 1.45), i % 2 ? 0x24282b : 0xf0b428);
    for (let u = -R + 0.02; u < R; u += 1.36) quad(up(u, w, 1.57), up(u + 0.1, w, 1.57), up(u + 0.1, w, 2.62), up(u, w, 2.62), body);
    for (const u of [-R + 2.2, R - 2.1]) {
      const wheel = (r, o, color, n = 12) => { for (let t = 0; t < n; t++) { const m = (h) => up(u + r * Math.cos((h * 2 * Math.PI) / n), w + Math.sign(w) * o, 0.5 + r * Math.sin((h * 2 * Math.PI) / n)); k.face(m(t), m(t + 1), up(u, w + Math.sign(w) * o, 0.5), color); } };
      wheel(0.6, 0.005, 0x101213);
      wheel(0.5, 0.02, 0x1c1e20);
      wheel(0.26, 0.03, 0x9aa0a4);
    }
  }
  // Windscreen, name board, lamps and mirrors.
  quad(up(R + 0.01, -1.12, 1.3), up(R + 0.01, 1.12, 1.3), up(R - 0.1, 1.12, 2.55), up(R - 0.1, -1.12, 2.55), 0x2b3d46);
  quad(up(R - 0.05, -0.8, 2.6), up(R - 0.05, 0.8, 2.6), up(R - 0.2, 0.8, 2.98), up(R - 0.2, -0.8, 2.98), 0xf3c53a);
  for (const w of [-0.95, 0.95]) {
    quad(up(R + 0.02, w - 0.2, 0.75), up(R + 0.02, w + 0.2, 0.75), up(R + 0.02, w + 0.2, 1), up(R + 0.02, w - 0.2, 1), 0xfff6d8);
    quad(up(-R - 0.02, w - 0.15, 0.8), up(-R - 0.02, w + 0.15, 0.8), up(-R - 0.02, w + 0.15, 1.3), up(-R - 0.02, w - 0.15, 1.3), 0xb3201c);
    solid(slab(R - 0.1, R + 0.25, w * 1.42 - 0.06, w * 1.42 + 0.06), 0.45, 0x1a1c1e, 1.75);
  }
  quad(up(-R - 0.01, -1, 1.7), up(-R - 0.01, 1, 1.7), up(-R - 0.01, 1, 2.5), up(-R - 0.01, -1, 2.5), glass);
  solid(slab(R - 0.02, R + 0.1, -1.2, 1.2), 0.28, 0x3a3f42, 0.4);
  ring(...q(-R + 3.6, 0), 3.2, 0.3, [[0, 1], [0.12, 1], [0.14, 0]], 0x7a8084, 8);
}

// Coaches at the bays, the mural by the road, kerbs, travellers and luggage.
function yard(k, signs) {
  const { solid, quad, light, clear } = k, { front } = tools(k, signs), up = ([x, z], y = 0.045) => [x, y, z];
  // Concrete forecourt with yellow lines and a drain.
  quad(up(p(0, -1.4)), up(p(L, -2.8)), up(p(L, -12)), up(p(0, -12)), 0xaaa596);
  quad(up(p(0, -3.4), 0.05), up(p(L, -3.4), 0.05), up(p(L, -4.1), 0.05), up(p(0, -4.1), 0.05), 0x8b887e);
  for (let u = 6; u < L; u += 9) quad(up(p(u, -5), 0.052), up(p(u + 0.14, -5), 0.052), up(p(u + 3.1, -11.4), 0.052), up(p(u + 2.96, -11.4), 0.052), 0xd9a92c);
  let i = 0;
  const park = (x, z, a) => {
    const c = Math.cos(a), s = Math.sin(a);
    if ([-5, -2.5, 0, 2.5, 5].every((u) => clear(x + c * u, z + s * u, 1.7))) coach(k, x, z, a, i);
    i++;
  };
  // Slanted at the bays, noses to the platforms, clear of the lane behind.
  for (let t = 0; t < 6; t++) { const u = 0.12 + t * 0.155; park(1397 + 26 * u + 3.6, 434.5 + 32 * u - 2.9, 1.38); }
  for (let t = 0; t < 6; t++) { const u = 0.06 + t * 0.155; park(1421.5 - 41 * u + 1.6, 474.5 + 15.5 * u + 4.3, 3.27); }
  for (const u of [8, 24, 47]) { const [x, z] = p(u, -14.6); park(x, z, Math.atan2(E[1], E[0]) + (u > 40 ? Math.PI : 0)); }
  // Blue wall painted with a red city bus, as in 2022.
  const [mx, mz] = p(9, -11.6), m = front([mx - E[0] * 4.4, mz - E[1] * 4.4], [mx + E[0] * 4.4, mz + E[1] * 4.4]);
  if ([0, 2.2, 4.4, 6.6, 8.8].every((u) => clear(...m.flat(u, 0), 0.6))) {
    for (const w of [m, front(m.flat(8.8, -0.25), m.flat(0, -0.25))]) {
      w.box(0, 8.8, 0, 3.6, -0.12, 0.12, 0x7cc4de);
      w.panel(0, 8.8, 0, 0.8, 0.02, 0x8b8f90);
      for (let u = 0.6; u < 8; u += 1.5) w.panel(u, u + 1, 2.7, 3.2, 0.02, 0x4f93b4);
      w.panel(1, 7.6, 0.7, 2.3, 0.03, RED);
      w.panel(1.2, 7.4, 1.5, 2.1, 0.04, 0x1f2a30);
      w.panel(1, 7.6, 1.05, 1.25, 0.04, 0xe8a83a);
      for (const u of [2.1, 6.4]) for (let t = 0; t < 10; t++) { const o = (h) => w.at(u + 0.34 * Math.cos(h * 0.628), 0.72 + 0.34 * Math.sin(h * 0.628), 0.05); k.face(o(t), o(t + 1), w.at(u, 0.72, 0.05), 0x15181a); }
    }
  }
  for (const u of [2, 22, 40, 60]) {
    const [x, z] = p(u, -5.6);
    if (!clear(x, z, 0.4)) continue;
    k.ring(x, z, 0, 0.09, [[0, 2], [0.3, 1.1], [7, 0.7]], 0x8a9195, 8);
    for (const s of [-1, 1]) { const [a, b] = [x + E[0] * s * 1.1, z + E[1] * s * 1.1]; solid(box(a - 0.35, a + 0.35, b - 0.16, b + 0.16), 0.1, 0xf6f3e6, 6.9); }
    light(x, 6.7, z);
  }
  // Travellers with bags on the platforms, on the steps and in the forecourt.
  const bag = (x, z, n, y) => solid(box(x - 0.24, x + 0.24, z - 0.15, z + 0.15), 0.5, [0xa8322e, 0x2c4a7a, 0x4a5a34, 0x5a3a28][n % 4], y);
  for (let n = 0; n < 26; n++) {
    const t = (n * 0.618) % 1, [x, z] = n % 2 ? [1394.6 + 24 * t + (n % 5) * 0.4, 437.6 + 31 * t] : [1417 - 34 * t, 476 + 10.4 * t + (n % 3) * 0.7];
    devotee(k, x, z, n * 1.7, n, 0.16);
    if (n % 3) bag(x + 0.5, z + 0.25, n, 0.16);
  }
  for (const [u, v, n] of [[41, -4.6, 1], [46, -6.2, 4], [52, -5, 7], [57.5, -7, 2], [30, -5.4, 5], [16, -4.4, 6], [35, -8, 3]]) {
    const [x, z] = p(u, v);
    if (!clear(x, z, 0.4)) continue;
    devotee(k, x, z, n * 0.9, n);
    bag(x + 0.45, z, n, 0);
  }
}

export const REPLACES = [];
export const MODELS = [];
export const SCENES = [
  { at: [1395, 460], draw: terminal, bare: [[p(-2, -13), p(L + 4, -13), [1386, 500], [1424, 485], [1430, 466], [1400, 428]]] },
  { at: [1396, 461], draw: yard },
];
