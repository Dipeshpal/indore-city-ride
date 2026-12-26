import { box, devotee, finial, garland } from "./khajrana.js";
import { sculptor } from "./monuments.js";
import { tools } from "./vijaynagar.js";

// Bada Ganpati with its great idol, and Kanch Mandir, the glass temple. Fronts
// follow street photos of December 2026 and Commons photos of 2013 and 2016.
// The idol can be seen from the road here, which the real front mostly hides.
// Heights and small details are estimates. RAJWADA-DATA.md has the sources.
const RED = 0xb8322a, ORANGE = 0xd9622c, GOLD = 0xe0a93c, WHITE = 0xf4f0e6, BLUE = 0x2f6fa8, PINK = 0xd98a8a, SINDOOR = 0xd9451c,
  CREAM = 0xeadfc6, TRIM = 0xf7f1e0, OCHRE = 0xd6b36c, SHADE = 0xcfc0a0, DARK = 0x2b2a2c;

function ganpati(k, signs) {
  const { front, solid } = tools(k, signs), { ring, face, light, quad } = k,
    // North-west corner first, along the front on Netaji Subhash Marg.
    A = [-1351.2, -293.9], B = [-1353.6, -281.5], f = front(A, B), L = f.L, HIGH = 10.2;
  const back = [[-1336.6, -290.8], [-1339.8, -278.7]], inset = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  // Side and rear walls round an open hall.
  for (const [p, q] of [[A, back[0]], [back[0], back[1]], [back[1], B]]) {
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = [(q[1] - p[1]) / l, -(q[0] - p[0]) / l], t = (v, s) => [v[0] - n[0] * s, v[1] - n[1] * s];
    solid([p, q, t(q, 0.35), t(p, 0.35)], HIGH, 0xe9c9a0);
  }
  solid([A, back[0], back[1], B], 0.4, 0xd8d0c0, HIGH);
  solid([A, back[0], back[1], B], 0.3, 0xe9e4d8);
  // Front: painted piers, a wide opening, murals and the name.
  for (const [u0, u1] of [[0, 1.5], [L - 1.5, L]]) {
    f.box(u0, u1, 0, 6.3, -0.5, 0.65, RED);
    f.panel(u0 + 0.2, u1 - 0.2, 0.9, 5.4, 0.17, BLUE);
    const [x, y, z] = f.at((u0 + u1) / 2, 1, 0.24), { oval } = sculptor(k.face, 9)(x, y, z, -Math.PI / 2 + 0.19, 1.5);
    oval(0x7a7f86, 0, 0.8, 0, 0.42, 0.5, 0.1);
    oval(0x7a7f86, 0, 1.6, 0, 0.32, 0.34, 0.12);
    oval(GOLD, 0, 2, 0, 0.2, 0.16, 0.1);
  }
  f.box(0, L, 6.3, 0.7, -0.5, 0.75, 0x1f3a5a);
  f.board("भारत के स्वच्छतम शहर इंदौर में आपका स्वागत है", L / 2, 6.65, L - 0.4, 0.6, 0x1f3a5a, 0.3);
  f.box(0, L, 7, 2.4, -0.5, 0.6, RED);
  for (let i = 0; i < 3; i++) {
    const u = 0.5 + (i * (L - 1)) / 3, w = (L - 1) / 3, m = u + w / 2;
    f.panel(u + 0.15, u + w - 0.15, 7.1, 9.3, 0.12, [0x3a86c0, 0x2f78b4, 0x3a86c0][i]);
    f.arch(u + 0.15, u + w - 0.15, 8.2, 9.05, 9.35, 0.16, 0.05, GOLD, 5);
    const [x, y, z] = f.at(m, 7.12, 0.2), { oval, rod } = sculptor(k.face, 9)(x, y, z, -Math.PI / 2 + 0.19, 0.95), robe = [0xe0a02a, 0xc42a3a, 0xe9e4f0][i];
    oval(robe, 0, 0.35, 0, 0.62, 0.34, 0.08);
    oval(robe, 0, 0.85, 0, 0.3, 0.42, 0.08);
    oval(i === 1 ? SINDOOR : 0xe3b489, 0, 1.45, 0.02, 0.2, 0.23, 0.08);
    oval(GOLD, 0, 1.72, 0, 0.17, 0.17, 0.07);
    for (const s of [-1, 1]) for (const h of [0.7, 1.35]) rod(i === 1 ? SINDOOR : 0xe3b489, 0.05, [0.24 * s, 1.1, 0], [0.62 * s, h, 0.04]);
  }
  f.box(-0.3, L + 0.3, 9.4, 1, -0.6, 1, 0xc24a34);
  f.board("श्री बड़ा गणपति जी मंदिर", L / 2, 9.9, L - 1.6, 0.86, 0xb8402c, 0.42);
  for (let u = 0; u < L; u += 0.5) f.box(u, u + 0.28, 10.4, 0.35, 0, 0.3, GOLD);

  // Pink spire with blue ribs over the idol.
  const [sx, sz] = inset(inset(A, B, 0.5), inset(...back, 0.5), 0.62);
  ring(sx, sz, HIGH + 0.4, 2.7, [[0, 1.05], [0.6, 1.05], [0.7, 0.95], [2.6, 0.9], [4.4, 0.72], [5.8, 0.48], [6.5, 0.3], [6.6, 0.42], [7, 0.44], [7.2, 0.3], [7.6, 0.1]], PINK, 12);
  for (let i = 0; i < 12; i++) {
    const a = ((i + 0.5) * Math.PI) / 6, p = (r, y, w) => [sx + Math.cos(a) * r - Math.sin(a) * w, HIGH + 0.4 + y, sz + Math.sin(a) * r + Math.cos(a) * w];
    for (const [r, y, q, h] of [[2.52, 0.8, 2.4, 2.6], [2.4, 2.6, 1.95, 4.4], [1.95, 4.4, 1.32, 5.8]]) quad(p(r, y, -0.2), p(r, y, 0.2), p(q, h, 0.16), p(q, h, -0.16), i % 2 ? 0x5a6ab0 : WHITE);
  }
  finial(k, sx, sz, HIGH + 7.8, 0.3, 1.8);

  // The idol, about 7 m from throne to crown, facing the road.
  const dir = Math.atan2(f.at(0, 0, 1)[0] - f.at(0, 0, 0)[0], f.at(0, 0, 1)[2] - f.at(0, 0, 0)[2]);
  const [ix, iz] = inset(inset(A, B, 0.5), inset(...back, 0.5), 0.66), { oval, rod, garland: flowers } = sculptor(face, 22)(ix, 0.3, iz, dir, 2.1);
  oval(0xd8d2c6, 0, 0.12, 0.1, 1.45, 0.3, 0.95);
  // Yellow and red robes over the folded legs and belly.
  oval(SINDOOR, 0, 1.05, 0, 0.78, 0.78, 0.56);
  oval(0xe9b72a, 0, 0.72, 0.18, 0.86, 0.34, 0.56);
  oval(SINDOOR, 0, 1.82, 0, 0.62, 0.36, 0.4);
  for (const s of [-1, 1]) {
    oval(0xe9b72a, 0.72 * s, 0.52, 0.42, 0.42, 0.3, 0.42, 0.25 * s);
    oval(SINDOOR, 0.74 * s, 0.22, 0.72, 0.17, 0.13, 0.32);
    rod(SINDOOR, 0.17, [0.56 * s, 1.92, 0], [0.98 * s, 1.5, 0.18]);
    rod(SINDOOR, 0.15, [0.98 * s, 1.5, 0.18], [0.8 * s, 1.18, 0.62]);
    oval(SINDOOR, 0.78 * s, 1.18, 0.68, 0.15, 0.17, 0.12);
    rod(GOLD, 0.18, [0.86 * s, 1.62, 0.12], [0.93 * s, 1.55, 0.15]);
    rod(SINDOOR, 0.13, [0.56 * s, 1.98, -0.1], [1.12 * s, 2.2, -0.08]);
    oval(SINDOOR, 1.16 * s, 2.3, -0.06, 0.13, 0.16, 0.12);
    // Ears, eyes and one whole tusk.
    oval(SINDOOR, 0.62 * s, 2.42, -0.06, 0.34, 0.42, 0.08, 0.2 * s);
    oval(0xf0a070, 0.6 * s, 2.4, 0.01, 0.22, 0.29, 0.05, 0.2 * s);
    oval(0xffffff, 0.19 * s, 2.52, 0.42, 0.1, 0.065, 0.05);
    oval(0x15110f, 0.19 * s, 2.52, 0.46, 0.045, 0.045, 0.03);
    rod(0xfaf3e0, 0.05, [0.24 * s, 2.2, 0.4], [s > 0 ? 0.3 : -0.38, 2.05, s > 0 ? 0.56 : 0.72]);
  }
  oval(SINDOOR, 0, 2.42, 0.02, 0.46, 0.48, 0.42);
  const trunk = [[0, 2.34, 0.42], [0, 2.02, 0.6], [0.02, 1.68, 0.68], [0.1, 1.4, 0.74], [0.27, 1.26, 0.78], [0.4, 1.36, 0.8]];
  for (let i = 1; i < trunk.length; i++) rod(SINDOOR, 0.19 - i * 0.018, trunk[i - 1], trunk[i]);
  for (const [i, y] of [2.16, 1.9, 1.62].entries()) oval([GOLD, 0x2f8a57, GOLD][i], 0.01, y, 0.62 + i * 0.1, 0.16 - i * 0.015, 0.05, 0.12);
  // Silver crown with coloured stones.
  for (const [y, w] of [[2.8, 0.44], [2.94, 0.37], [3.08, 0.27], [3.2, 0.17], [3.32, 0.08]]) oval(y > 3 ? GOLD : 0xc9ced4, 0, y, 0, w, 0.12, w);
  for (let i = -2; i <= 2; i++) oval([0xc42a3a, 0x2f8a57, 0x2f5fa8][(i + 2) % 3], i * 0.14, 2.8, 0.42 - Math.abs(i) * 0.05, 0.05, 0.05, 0.04);
  flowers(1.98, 0.56, 0.95, 0.5);
  flowers(1.98, 0.42, 0.6, 0.52);
  oval(0xf08a2a, -0.78, 1.38, 0.72, 0.13, 0.1, 0.13);
  // A mouse at the foot, offerings and a rail for visitors.
  for (const [u, c] of [[L / 2 - 2.4, 0xf0920f], [L / 2 + 2.4, 0xd23a4a]]) {
    const [x, , z] = f.at(u, 0, -4.4);
    ring(x, z, 0.3, 0.45, [[0, 0.8], [0.35, 1], [0.4, 0.9], [0.7, 0.4], [0.8, 0]], c, 10);
  }
  for (const y of [0.75, 1.15]) f.box(1.8, L - 1.8, y, 0.06, -4, 0.06, 0xb9bec2);
  garland(face, f.at(1.6, 6.25, 0.2), f.at(L / 2, 6.25, 0.2), 0.45);
  garland(face, f.at(L / 2, 6.25, 0.2), f.at(L - 1.6, 6.25, 0.2), 0.45);
  for (const u of [3, L - 3]) light(...f.at(u, 5.8, -2.4));
  light(...f.at(L / 2, 6.1, -2.6), false, 0.7);
  [[L / 2 - 1.2, -3.2], [L / 2 + 0.9, -3.3], [L / 2 - 2.6, -1.6], [L / 2 + 2.6, -1.8]].forEach(([u, out], i) => {
    const [x, , z] = f.at(u, 0, out);
    devotee(k, x, z, dir + Math.PI, i + 1, 0.3);
  });
}

// Kanch Mandir: three storeys of fan arches, balconies and roof kiosks.
function kanch(k, signs) {
  const { front, solid } = tools(k, signs), { ring, light, quad, curtain } = k, X0 = -611.4, X1 = -592.4, Z = 188.6, H = 10.6;
  solid([[X0, Z], [X1, Z], [-592.5, 216.8], [-611.8, 216.6]], H, CREAM);
  // The street lies to the north.
  const f = front([X1, Z], [X0, Z]), L = f.L, m = L / 2;
  // Fan-shaped glass above a dark opening, framed by a round arch.
  function fan(u, r, y, door) {
    f.sheet(u - r, u + r, 0.9, y, 0.06, door ? 0x3a2c22 : 0x46565a);
    for (let i = 0; i < 12; i++) {
      const p = (t, q) => f.at(u - q * Math.cos((t * Math.PI) / 12), y + q * Math.sin((t * Math.PI) / 12), 0.08);
      curtain(p(i, 0), p(i, r), p(i + 1, r), p(i + 1, 0), [0x9fc4cc, 0xd9b45a, 0x86b0bc][i % 3]);
      quad(p(i, r), p(i + 1, r), p(i + 1, r + 0.4), p(i, r + 0.4), i % 2 ? OCHRE : TRIM);
      quad(p(i - 0.08, 0), p(i + 0.08, 0), p(i + 0.05, r), p(i - 0.05, r), TRIM);
    }
    for (const s of [-1, 1]) f.box(u + s * (r + 0.2) - 0.2, u + s * (r + 0.2) + 0.2, 0.6, y - 0.6, 0, 0.16, OCHRE);
    f.box(u - r, u + r, y - 0.08, 0.16, 0, 0.16, TRIM);
  }
  f.box(-0.1, L + 0.1, 0, 0.6, 0, 0.35, SHADE);
  fan(3.4, 1.9, 2.7);
  fan(L - 3.4, 1.9, 2.7);
  fan(m, 1.25, 2.6, true);
  // Glittering mosaic round the door: the inside is all mirrors.
  for (let i = 0; i < 90; i++) {
    const s = i % 2 ? 1 : -1, u = m + s * (1.8 + ((i * 7) % 10) * 0.085), y = 0.8 + ((i * 13) % 37) * 0.1;
    curtain(f.at(u - 0.05, y, 0.07), f.at(u + 0.05, y - 0.05, 0.07), f.at(u + 0.05, y + 0.06, 0.07), f.at(u - 0.05, y + 0.07, 0.07), [0xd23a4a, 0x2f8a57, 0xe0b53a, 0xc9dfe6, 0x2f6fa8][i % 5]);
  }
  for (const s of [-1, 1]) {
    // Yellow door guardians on brackets.
    const [x, , z] = f.at(m + s * 3.1, 0, 0.3), { oval, rod } = sculptor(k.face, 9)(x, 1.1, z, Math.PI, 1);
    oval(0xe0a83a, 0, 0.5, 0, 0.2, 0.5, 0.15);
    oval(0xe0a83a, 0, 1.12, 0, 0.21, 0.27, 0.14);
    oval(0xe3b489, 0, 1.52, 0.02, 0.12, 0.14, 0.12);
    oval(GOLD, 0, 1.7, 0, 0.13, 0.12, 0.12);
    rod(OCHRE, 0.03, [0.3 * s, 0, 0.1], [0.3 * s, 1.9, 0.1]);
    f.box(m + s * 3.1 - 0.35, m + s * 3.1 + 0.35, 0.85, 0.25, 0, 0.55, OCHRE);
    for (const u of [0.35, 6]) f.box(m + s * (m - u) - 0.25, m + s * (m - u) + 0.25, 0.6, 4.3, 0, 0.2, TRIM);
  }
  f.box(-0.3, L + 0.3, 4.95, 0.3, 0, 0.9, OCHRE);
  f.board("काँच मंदिर", m, 4.62, 3, 0.5, 0x7a5a2a, 0.24);
  // Balconies on brackets, each with three arches and small domes.
  function balcony(u, w) {
    f.box(u - w, u + w, 5.6, 0.3, 0, 1.3, TRIM);
    for (let q = u - w + 0.3; q < u + w; q += 0.7) f.box(q - 0.1, q + 0.1, 5.25, 0.38, 0, 0.9, OCHRE);
    f.box(u - w, u + w, 5.9, 0.85, 1.2, 0.1, CREAM);
    for (let q = u - w + 0.1; q < u + w - 0.1; q += 0.3) f.box(q, q + 0.12, 6, 0.62, 1.29, 0.04, OCHRE);
    const n = 3, s = (2 * w) / n;
    f.panel(u - w, u + w, 5.9, 8.2, 0.05, 0x4a4238);
    for (let i = 0; i < n; i++) f.arch(u - w + i * s + 0.12, u - w + (i + 1) * s - 0.12, 7.2, 7.95, 8.3, 1.25, 0.2, TRIM, 3, OCHRE);
    for (let i = 0; i <= n; i++) {
      const [x, z] = f.flat(u - w + i * s, 1.15);
      ring(x, z, 5.9, 0.1, [[0, 1.4], [0.9, 1.3], [1, 1], [1.9, 0.9], [2, 1.5], [2.4, 1.6]], TRIM, 8);
    }
    f.box(u - w - 0.25, u + w + 0.25, 8.3, 0.16, 0, 1.75, OCHRE);
    for (let i = 0; i < n; i++) {
      const [x, z] = f.flat(u - w + (i + 0.5) * s, 0.75);
      ring(x, z, 8.46, 0.44, [[0, 1.1], [0.1, 1.1], [0.2, 1], [0.45, 0.75], [0.62, 0.35], [0.68, 0.12], [0.9, 0]], TRIM, 10);
    }
  }
  balcony(3.4, 2.3);
  balcony(m, 2.2);
  balcony(L - 3.4, 2.3);
  // Curved eave over the middle balcony.
  for (let i = 0; i < 10; i++) {
    const p = (t, out) => f.at(m - 2.5 + t * 0.5, 9.1 + 0.75 * Math.sin((t * Math.PI) / 10), out);
    quad(p(i, 0), p(i + 1, 0), p(i + 1, 1.9), p(i, 1.9), OCHRE);
  }
  f.box(-0.4, L + 0.4, 10.2, 0.25, 0, 1.1, OCHRE);
  for (let u = 0.2; u < L; u += 0.6) f.box(u, u + 0.16, 9.8, 0.4, 0, 0.7, TRIM);
  // Roof balustrade, the triple kiosk and a corner kiosk.
  f.box(0, L, 10.6, 0.14, -0.2, 0.3, TRIM);
  f.box(0, L, 11.45, 0.16, -0.2, 0.3, TRIM);
  for (let u = 0.15; u < L; u += 0.36) f.box(u, u + 0.14, 10.74, 0.71, -0.12, 0.14, TRIM);
  function kiosk(u, w, n, y) {
    f.box(u - w, u + w, y, 0.3, -2.4, 2.7, TRIM);
    const s = (2 * w) / n;
    for (let i = 0; i < n; i++) for (const out of [0.2, -2.1]) f.arch(u - w + i * s + 0.12, u - w + (i + 1) * s - 0.12, y + 1.6, y + 2.3, y + 2.6, out, 0.2, TRIM, 3, OCHRE);
    for (let i = 0; i <= n; i++) for (const out of [0.1, -2.2]) {
      const [x, z] = f.flat(u - w + i * s, out);
      ring(x, z, y + 0.3, 0.13, [[0, 1.4], [0.8, 1.2], [0.9, 1], [1.9, 0.9], [2.3, 1.6]], TRIM, 8);
    }
    f.box(u - w, u + w, y + 0.3, 0.75, 0.1, 0.12, CREAM);
    f.box(u - w - 0.35, u + w + 0.35, y + 2.6, 0.18, -2.75, 3.4, OCHRE);
    for (let i = 0; i < n; i++) {
      const [x, z] = f.flat(u - w + (i + 0.5) * s, -1.05), r = s * 0.46;
      ring(x, z, y + 2.78, r, [[0, 1.05], [0.15, 1.05], [0.2, 0.95], [r * 0.5, 0.92], [r * 0.85, 0.62], [r * 1.05, 0.2], [r * 1.1, 0]], TRIM, 12);
      finial(k, x, z, y + 2.75 + r * 1.08, 0.13);
    }
  }
  kiosk(m, 2.7, 3, 11.3);
  kiosk(1.1, 0.95, 1, 11.1);
  for (const u of [3.4, m, L - 3.4]) light(...f.at(u, 5.4, 2.6), true, 1.6);
  for (let i = 0; i < 3; i++) {
    const [x, , z] = f.at(m - 1.4 + i * 1.3, 0, 2 + (i % 2));
    devotee(k, x, z, (i % 2) * 0.6, i * 3 + 1);
  }
}

export const REPLACES = [[-1345, -286], [-602, 203]];
export const MODELS = [];
export const SCENES = [
  { at: [-1345, -286], draw: ganpati },
  { at: [-602, 203], draw: kanch },
];
