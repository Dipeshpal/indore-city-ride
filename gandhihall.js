import { box, finial } from "./khajrana.js";
import { tools } from "./vijaynagar.js";

// Gandhi Hall, the town hall of 1904, in red sandstone with four domed corner
// towers and a clock tower over its porch. The plan follows the mapped outline;
// the fronts follow Commons photos of 2012 to 2022. Heights are scaled from
// those photos; the north side was not seen. RAJWADA-DATA.md has the sources.
const RED = 0xb5583a, DEEP = 0x9a4730, BUFF = 0xdcbd94, STONE = 0x8d8374, PLINTH = 0x8f8579, INSIDE = 0xe6d5a0, DARK = 0x2e2622, ROSE = 0xc07a68,
  X0 = 1197, X1 = 1242.5, Z0 = -260.5, Z1 = -239, MID = 1219.8;

function hall(k, signs) {
  const { front, solid } = tools(k, signs), { ring, quad, light } = k;
  // A ribbed dome on a drum, with a pot on top.
  function dome(x, z, y, r) {
    ring(x, z, y, r, [[0, 1.12], [r * 0.12, 1.12], [r * 0.14, 0.96], [r * 0.4, 1.04], [r * 0.75, 1], [r * 1.05, 0.82], [r * 1.3, 0.5], [r * 1.42, 0.2], [r * 1.5, 0.24], [r * 1.58, 0]], STONE, 16);
    for (let i = 0; i < 16; i++) {
      const c = Math.cos((i * Math.PI) / 8), s = Math.sin((i * Math.PI) / 8), p = (h, q, w) => [x + c * r * q - s * w, y + h * r, z + s * r * q + c * w];
      for (const [h, q, j, t] of [[0.2, 1.02, 0.55, 1.07], [0.55, 1.07, 0.9, 0.98], [0.9, 0.98, 1.25, 0.6]]) quad(p(h, q, -0.05 * r), p(h, q, 0.05 * r), p(j, t, 0.05 * r), p(j, t, -0.05 * r), 0x746b5e);
    }
    finial(k, x, z, y + r * 1.52, r * 0.12);
  }
  const faces = (x, z, h) => [front([x - h, z + h], [x + h, z + h]), front([x + h, z + h], [x + h, z - h]), front([x + h, z - h], [x - h, z - h]), front([x - h, z - h], [x - h, z + h])];
  // Window in a buff frame with a pointed head and a sill on brackets.
  function lancet(f, u, y, w, h) {
    f.box(u - w - 0.28, u + w + 0.28, y - 0.2, h + 0.55, 0, 0.14, BUFF);
    f.panel(u - w, u + w, y, y + h - w, 0.16, DARK);
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 6, b = ((i + 1) * Math.PI) / 6;
      quad(f.at(u, y + h - w, 0.16), f.at(u + w * Math.cos(b), y + h - w + w * Math.sin(b), 0.16), f.at(u + w * Math.cos(a), y + h - w + w * Math.sin(a), 0.16), f.at(u, y + h - w, 0.16), DARK);
    }
    f.box(u - 0.04, u + 0.04, y, h, 0.15, 0.05, BUFF);
    f.box(u - w - 0.45, u + w + 0.45, y - 0.42, 0.24, 0, 0.42, BUFF);
    f.box(u - w - 0.45, u + w + 0.45, y + h + 0.32, 0.18, 0, 0.45, BUFF);
  }
  function balustrade(f, u0, u1, y, out, color = BUFF) {
    f.box(u0, u1, y, 0.14, out - 0.12, 0.24, color);
    f.box(u0, u1, y + 0.78, 0.16, out - 0.14, 0.28, color);
    for (let u = u0 + 0.2; u < u1; u += 0.4) f.box(u - 0.07, u + 0.07, y + 0.14, 0.64, out - 0.07, 0.14, color);
  }

  // Hall behind the arcade, crested with small merlons.
  solid(box(X0 + 1, X1 - 1, Z0 + 1, Z1 - 3), 9.8, RED);
  solid(box(X0 + 0.5, X1 - 0.5, Z0 + 0.5, Z1), 0.95, PLINTH);
  const south = front([X0, Z1], [X1, Z1]), wall = front([X0, Z1 - 3], [X1, Z1 - 3]), north = front([X1 - 1, Z0 + 1], [X0 + 1, Z0 + 1]);
  for (const f of [wall, north]) {
    f.box(0, f.L, 9.4, 0.3, 0, 0.55, BUFF);
    f.box(0, f.L, 9.7, 0.45, -0.3, 0.5, DEEP);
    for (let u = 0.3; u < f.L; u += 0.75) f.box(u, u + 0.48, 10.15, 0.5, -0.2, 0.3, STONE);
  }
  wall.panel(6, 39.5, 0.95, 5.4, 0.04, INSIDE);
  for (let u = 7.4; u < 39; u += 2.55) {
    if (Math.abs(u - 22.8) < 3.4) continue;
    wall.panel(u - 0.62, u + 0.62, 0.95, 3.6, 0.07, 0x3a2f2a);
    wall.panel(u - 0.45, u + 0.45, 3.8, 4.5, 0.07, 0x55483c);
    lancet(wall, u, 7, 0.5, 1.6);
  }
  for (let u = 4; u < north.L - 3; u += 4.2) {
    lancet(north, u, 1.7, 0.7, 2.6);
    lancet(north, u, 6.6, 0.6, 1.9);
  }
  // Arcade of scalloped arches with a terrace above, on both sides of the tower.
  for (const [a, b] of [[6, 19.3], [26.3, 39.5]]) {
    const n = 5, w = (b - a) / n;
    for (let i = 0; i < n; i++) south.arch(a + i * w + 0.2, a + (i + 1) * w - 0.2, 3.3, 4.75, 5.4, 0, 0.35, RED, 5, BUFF);
    for (let i = 0; i <= n; i++) {
      const [x, z] = south.flat(a + i * w, -0.18);
      ring(x, z, 0.95, 0.21, [[0, 1.6], [0.35, 1.6], [0.45, 1], [1.9, 0.9], [2, 1.2], [2.35, 1.7]], BUFF, 10);
      south.box(a + i * w - 0.22, a + i * w + 0.22, 3.3, 2.1, -0.36, 0.38, RED);
    }
    balustrade(south, a, b, 0.95, -0.15, ROSE);
    south.box(a, b, 5.4, 0.28, -3, 3.5, BUFF);
    south.box(a, b, 5.05, 0.3, 0, 0.2, BUFF);
    balustrade(south, a, b, 5.68, 0.1);
    light(...south.at((a + b) / 2, 4.9, -1.5));
  }

  // Corner towers.
  for (const [x, z] of [[X0 + 3, Z1 - 2.4], [X1 - 3, Z1 - 2.4], [X0 + 3, Z0 + 3], [X1 - 3, Z0 + 3]]) {
    solid(box(x - 3.1, x + 3.1, z - 3.1, z + 3.1), 1.1, PLINTH);
    solid(box(x - 2.9, x + 2.9, z - 2.9, z + 2.9), 12.6, RED);
    for (const f of faces(x, z, 2.9)) {
      for (const u of [0.35, f.L - 0.35]) f.box(u - 0.35, u + 0.35, 1.1, 11.2, 0, 0.14, DEEP);
      f.box(-0.1, f.L + 0.1, 6, 0.3, 0, 0.3, BUFF);
      f.box(-0.1, f.L + 0.1, 6.5, 0.14, 0, 0.16, BUFF);
      lancet(f, f.L / 2, 2.3, 0.75, 2.7);
      lancet(f, f.L / 2, 7.6, 0.75, 2.6);
      // Stone eaves on brackets.
      f.box(-0.95, f.L + 0.95, 12.2, 0.2, 0, 0.95, STONE);
      for (let u = 0.3; u < f.L; u += 0.88) f.box(u - 0.1, u + 0.1, 11.6, 0.6, 0, 0.55, BUFF);
    }
    solid(box(x - 2.7, x + 2.7, z - 2.7, z + 2.7), 0.7, RED, 12.4);
    for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) dome(x + a * 2.35, z + b * 2.35, 13.1, 0.42);
    dome(x, z, 13.1, 2.35);
  }

  // Clock tower with slender turrets.
  const Z = Z1 - 1.6, H = 3.2;
  solid(box(MID - H, MID + H, Z - H, Z + H), 19.4, RED);
  const now = new Date(Date.now() + 5.5 * 36e5), minutes = now.getUTCHours() * 60 + now.getUTCMinutes();
  for (const f of faces(MID, Z, H)) {
    for (const u of [0.45, f.L - 0.45]) f.box(u - 0.45, u + 0.45, 6, 12.6, 0, 0.16, DEEP);
    for (const y of [9.7, 12.7, 18.6]) f.box(-0.1, f.L + 0.1, y, 0.26, 0, 0.32, BUFF);
    lancet(f, f.L / 2, 10.4, 0.55, 1.8);
    const m = f.L / 2, y = 15.6, disc = (r0, r1, out, color) => {
      for (let i = 0; i < 24; i++) {
        const p = (t, r) => f.at(m + r * Math.sin((t * Math.PI) / 12), y + r * Math.cos((t * Math.PI) / 12), out);
        quad(p(i, r0), p(i + 1, r0), p(i + 1, r1), p(i, r1), color);
      }
    };
    disc(1.35, 1.62, 0.2, STONE);
    disc(0, 1.36, 0.18, 0xf4f1e6);
    // Hours and hands, set to the time in Indore when the tower loads.
    const hand = (turn, long, wide, from = 0) => {
      const s = Math.sin(turn), c = Math.cos(turn), p = (r, w) => f.at(m + s * r + c * w, y + c * r - s * w, 0.23);
      quad(p(from, -wide), p(from, wide), p(long, wide * 0.6), p(long, -wide * 0.6), 0x1b1a19);
    };
    for (let i = 0; i < 12; i++) hand((i * Math.PI) / 6, 1.26, i % 3 ? 0.03 : 0.055, 1.02);
    hand((minutes / 720) * 2 * Math.PI, 0.72, 0.07);
    hand((minutes / 60) * 2 * Math.PI, 1.08, 0.045);
    // Curved hood over the clock.
    for (let i = 0; i < 10; i++) {
      const p = (t, out) => f.at(m - 2 * Math.cos((t * Math.PI) / 10), 16.4 + 1.6 * Math.sin((t * Math.PI) / 10), out);
      quad(p(i, 0), p(i + 1, 0), p(i + 1, 0.95), p(i, 0.95), STONE);
    }
    f.box(-0.9, f.L + 0.9, 19.1, 0.22, 0, 0.9, STONE);
    for (let u = 0.35; u < f.L; u += 0.82) f.box(u - 0.09, u + 0.09, 18.86, 0.3, 0, 0.55, BUFF);
  }
  solid(box(MID - 2.9, MID + 2.9, Z - 2.9, Z + 2.9), 0.7, RED, 19.3);
  for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) dome(MID + a * 2.55, Z + b * 2.55, 20, 0.5);
  dome(MID, Z, 20, 2.6);
  for (const s of [-1, 1]) {
    const x = MID + s * (H + 0.25), z = Z + H + 0.1;
    ring(x, z, 0, 0.85, [[0, 1.25], [1.1, 1.25], [1.1, 1], [13, 0.95]], DEEP, 8);
    for (const y of [5.4, 9.7, 12.6]) ring(x, z, y, 0.85, [[0, 1.05], [0.05, 1.2], [0.28, 1.2], [0.32, 1.05]], BUFF, 8);
    ring(x, z, 13, 0.85, [[0, 1], [0.1, 1.45], [0.25, 1.45], [0.3, 0.8], [1.5, 0.75], [1.6, 1.25], [1.75, 1.25]], BUFF, 8);
    dome(x, z, 14.7, 0.72);
  }
  // Porch open on three sides.
  const p0 = Z + H, p1 = p0 + 5.6, porch = front([MID - 3.6, p1], [MID + 3.6, p1]);
  const sides = [porch, front([MID + 3.6, p1], [MID + 3.6, p0]), front([MID - 3.6, p0], [MID - 3.6, p1])];
  for (const [i, f] of sides.entries()) {
    if (i) f.arch(0.8, f.L - 0.6, 3, 4.7, 5.6, 0, 0.5, RED, 7, BUFF);
    else for (const [a, b] of [[0.8, 2.4], [2.8, 4.4], [4.8, 6.4]]) f.arch(a, b, 3.2, 4.4, 5.6, 0, 0.5, RED, 5, BUFF);
    f.box(-0.2, f.L + 0.2, 5.6, 0.32, 0, 0.4, BUFF);
    balustrade(f, 0.4, f.L - 0.4, 5.9, 0);
  }
  for (const s of [-1, 1]) {
    solid(box(MID + s * 3.2 - 0.45, MID + s * 3.2 + 0.45, p1 - 0.85, p1 + 0.05), 6.9, RED);
    solid(box(MID + s * 3.2 - 0.6, MID + s * 3.2 + 0.6, p1 - 1, p1 + 0.2), 0.8, PLINTH);
    dome(MID + s * 3.2, p1 - 0.4, 6.9, 0.5);
    for (const d of [-0.2, 0.2]) ring(MID + s * 1 + d, p1 - 0.25, 0, 0.17, [[0, 2], [0.7, 2], [0.8, 1.1], [2.8, 0.95], [2.9, 1.3], [3.2, 1.8]], BUFF, 10);
    solid(box(MID + s - 0.4, MID + s + 0.4, p1 - 0.5, p1), 2.4, RED, 3.2);
  }
  solid(box(MID - 3.6, MID + 3.6, p0, p1), 0.3, DEEP, 5.6);
  quad([MID - 3.6, 5.58, p0], [MID + 3.6, 5.58, p0], [MID + 3.6, 5.58, p1], [MID - 3.6, 5.58, p1], BUFF);
  porch.board("GANDHI HALL", porch.L / 2, 5.15, 3.4, 0.5, 0x7a3424, 0.14);
  light(MID, 4.8, (p0 + p1) / 2);
}

// Paths, lawns' edge stones, the round fountain and the rose garden.
function garden({ quad, ring, light, clear, solid }) {
  const flat = (x0, x1, z0, z1, y, c) => quad([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], c),
    round = (X, Z, r0, r1, y, c, n = 28) => {
      for (let i = 0; i < n; i++) {
        const p = (t, r) => [X + r * Math.cos((t * 2 * Math.PI) / n), y, Z + r * Math.sin((t * 2 * Math.PI) / n)];
        quad(p(i, r0), p(i + 1, r0), p(i + 1, r1), p(i, r1), c);
      }
    };
  flat(1196, 1244, -238.5, -229.8, 0.045, 0xb9ab98);
  flat(1218.6, 1221.6, -224.6, -220.5, 0.05, 0xc7ab8a);
  round(1220.1, -216.6, 0, 4.6, 0.05, 0xc7ab8a);
  round(1220.1, -216.6, 0, 2.6, 0.34, 0x46787c);
  ring(1220.1, -216.6, 0, 2.8, [[0, 1], [0.5, 1], [0.5, 0.9], [0.25, 0.9]], BUFF, 28);
  ring(1220.1, -216.6, 0.2, 0.7, [[0, 0.8], [0.5, 0.35], [1.1, 0.3], [1.3, 1.2], [1.5, 1.25], [1.42, 0.8], [1.4, 0.2], [2, 0.12], [2.1, 0]], BUFF, 14);
  // Rose garden: petals of beds round a small pool.
  const [X, Z] = [1268, -243];
  round(X, Z, 0, 9.5, 0.045, 0xb77f5e);
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4 + 0.2, x = X + 6.1 * Math.cos(a), z = Z + 6.1 * Math.sin(a);
    if (!clear(x, z, 1.8)) continue;
    round(x, z, 0, 1.7, 0.09, 0x4c7a3a, 12);
    for (let j = 0; j < 9; j++) ring(x + 1.1 * Math.cos(j * 0.7) * (j % 2 ? 1 : 0.5), z + 1.1 * Math.sin(j * 0.7) * (j % 2 ? 1 : 0.5), 0.09, 0.2, [[0, 0.5], [0.25, 0.9], [0.42, 1], [0.55, 0]], [0xd2324e, 0xf0b8c4, 0xf2d24a][j % 3], 6);
  }
  ring(X, Z, 0, 1.5, [[0, 1], [0.45, 1], [0.45, 0.85], [0.2, 0.85]], BUFF, 18);
  round(X, Z, 0, 1.3, 0.3, 0x46787c, 18);
  for (const [x, z] of [[1203, -224], [1212, -224], [1229, -224], [1238, -224]]) {
    if (!clear(x, z, 0.4)) continue;
    solid(box(x - 0.06, x + 0.06, z - 0.06, z + 0.06), 3.6, 0x2b2f31);
    ring(x, z, 3.55, 0.22, [[0, 0.4], [0.15, 1], [0.4, 0.9], [0.5, 0]], 0xfff0cc, 10);
    light(x, 3.8, z);
  }
}

export const REPLACES = [[1220, -249]];
export const MODELS = [];
export const SCENES = [
  { at: [1219, -249], draw: hall },
  { at: [1221, -230], draw: garden, lawns: [[[1182, -224.5], [1262, -222.5], [1262, -213], [1182, -209]], [[1254, -262], [1290, -262], [1290, -229], [1254, -229]]] },
];
