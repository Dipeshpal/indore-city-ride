import { contains } from "./fixes.js";
import { sculptor } from "./monuments.js";
import { post } from "./flyovers.js";
import { tools } from "./vijaynagar.js";

// Khajrana Ganesh Temple with its court and gates, and Bengali Square. Layout
// follows the map and aerial photos; shapes and colours follow street photos
// of 2017 to 2025. Heights and small details are estimates. RAJWADA-DATA.md
// lists the viewpoints and what is uncertain. Nothing here copies a photo.
const WHITE = 0xf4f1e8, SHADE = 0xd9d3c4, GOLD = 0xd9a441, RED = 0xb8322a, MAROON = 0x7d2430, SAFFRON = 0xe2701e, BEIGE = 0xcdb594,
  STONE = 0x9a5a45, STEEL = 0xaab0b3, DARK = 0x2b2a2c, MARIGOLD = 0xf0920f, SINDOOR = 0xd9481c;

// Ground kept for visitors on foot: the hall, the shrines and their forecourt.
const PRECINCT = [[5440, -1484], [5480, -1472], [5469, -1452.5], [5464, -1450.5], [5440, -1450.5]];
export const mandir = (X, Z) => X > 5439 && X < 5481 && Z > -1485 && Z < -1450 && contains(PRECINCT, X, Z);

export const box = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

// Gilded pot finial with a pole and pennant.
export function finial({ ring, face, solid }, x, z, y, r, flag = 0) {
  ring(x, z, y, r, [[0, 0.5], [r * 0.5, 1], [r * 1.2, 0.95], [r * 1.7, 0.35], [r * 2, 0.6], [r * 2.6, 0.2], [r * 3.6, 0]], GOLD, 10);
  if (!flag) return;
  post(solid, x + r, z + r, y - 1, flag + 1.6, 0.04, 0x8a6a4a);
  const top = y + flag + 0.5;
  face([x + r, top, z + r], [x + r, top - 1.1, z + r], [x + r + 1.9, top - 0.7, z + r + 0.7], RED);
}

// A stepped square plan with projecting middles, as on a carved spire.
const RIB = [[1, 0.34], [0.9, 0.34], [0.9, 0.62], [0.76, 0.62], [0.76, 0.76], [0.62, 0.76], [0.62, 0.9], [0.34, 0.9], [0.34, 1]],
  PLAN = [0, 1, 2, 3].flatMap((q) => RIB.map(([a, b]) => [[a, b], [-b, a], [-a, -b], [b, -a]][q]));
export function spire(k, x, z, y, r, tall, flag) {
  const { quad, ring, solid } = k, layers = 13;
  const girth = (t) => r * (1 - 0.63 * t ** 1.8);
  function band(y0, r0, y1, r1, color) {
    PLAN.forEach(([a, b], i) => {
      const [c, d] = PLAN[(i + 1) % PLAN.length];
      quad([x + a * r0, y0, z + b * r0], [x + c * r0, y0, z + d * r0], [x + c * r1, y1, z + d * r1], [x + a * r1, y1, z + b * r1], color);
    });
  }
  for (let i = 0; i < layers; i++) {
    const y0 = y + (tall * i) / layers, y1 = y + (tall * (i + 1)) / layers, a = girth(i / layers), b = girth((i + 1) / layers), m = y0 + (y1 - y0) * 0.8;
    band(y0, a, m, b, WHITE);
    band(m, b, m, b * 0.93, WHITE);
    band(m, b * 0.93, y1, b * 0.93, SHADE);
    band(y1, b * 0.93, y1, b, WHITE);
  }
  // Framed figures on the four faces.
  for (const t of [0.1, 0.42, 0.66])
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const reach = girth(t + 0.05), w = r * 0.2 * (1 - t * 0.4), h = tall * 0.13, base = y + tall * t,
        slab = (half, near, far) => [[near, -half], [far, -half], [far, half], [near, half]].map(([o, s]) => [x + dx * o - dz * s, z + dz * o + dx * s]);
      solid(slab(w * 1.35, reach * 0.9, reach + 0.14), h, WHITE, base);
      solid(slab(w * 1.6, reach * 0.9, reach + 0.24), 0.14, SHADE, base - 0.1);
      solid(slab(w * 1.6, reach * 0.9, reach + 0.24), 0.14, SHADE, base + h);
      solid(slab(w, reach, reach + 0.17), h * 0.8, 0x4c3a30, base + h * 0.08);
      solid(slab(w * 0.5, reach, reach + 0.24), h * 0.56, 0xb98a3c, base + h * 0.12);
    }
  // Small spires against the corners.
  for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]])
    ring(x + a * r * 0.78, z + b * r * 0.78, y, r * 0.24, [[0, 1], [tall * 0.1, 0.95], [tall * 0.2, 0.7], [tall * 0.27, 0.35], [tall * 0.28, 0.5], [tall * 0.31, 0.15], [tall * 0.35, 0]], WHITE, 8);
  const c = r * 0.37;
  ring(x, z, y + tall, c, [[0, 0.8], [c * 0.35, 0.8], [c * 0.4, 1.35], [c * 0.75, 1.5], [c * 1.1, 1.3], [c * 1.15, 0.9], [c * 1.5, 1], [c * 1.9, 0.75], [c * 2.3, 0.3], [c * 2.4, 0]], WHITE, 16);
  finial(k, x, z, y + tall + c * 2.2, c * 0.42, flag);
}

// A ribbon of marigolds hanging between two points.
export function garland(face, a, b, sag, color = MARIGOLD) {
  const at = (t, h) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t) + h, a[2] + (b[2] - a[2]) * t];
  for (let i = 0; i < 10; i++) {
    const c = i % 3 ? color : 0xc93a1c;
    face(at(i / 10, 0), at((i + 1) / 10, 0), at((i + 1) / 10, 0.15), c);
    face(at(i / 10, 0), at((i + 1) / 10, 0.15), at(i / 10, 0.15), c);
  }
}

// Sindoor-coloured Ganesh, seated and crowned, in a silver frame. Faces east.
function murti(k, x, z, y) {
  const { oval, rod, garland: flowers } = sculptor(k.face)(x, y, z, Math.PI / 2, 1);
  oval(0xc9ccd0, 0, 0.12, 0, 1.15, 0.13, 0.72);
  oval(SINDOOR, 0, 0.85, 0, 0.55, 0.6, 0.42);
  oval(SINDOOR, 0, 1.62, 0.05, 0.37, 0.36, 0.32);
  for (const s of [-1, 1]) {
    oval(SINDOOR, 0.42 * s, 0.36, 0.22, 0.46, 0.2, 0.28, 0.2 * s);
    oval(SINDOOR, 0.46 * s, 1.62, -0.04, 0.24, 0.3, 0.06, 0.2 * s);
    oval(0xf0a070, 0.45 * s, 1.61, 0.02, 0.15, 0.2, 0.04, 0.2 * s);
    oval(0xffffff, 0.14 * s, 1.68, 0.34, 0.07, 0.05, 0.03);
    oval(0x1c1512, 0.14 * s, 1.68, 0.365, 0.03, 0.035, 0.02);
    rod(SINDOOR, 0.12, [0.48 * s, 1.18, 0.05], [0.72 * s, 0.86, 0.3]);
    rod(SINDOOR, 0.1, [0.72 * s, 0.86, 0.3], [0.62 * s, 1.2, 0.46]);
    oval(SINDOOR, 0.62 * s, 1.27, 0.48, 0.11, 0.13, 0.09);
    rod(0xfaf3e0, 0.035, [0.16 * s, 1.48, 0.3], [0.24 * s, 1.36, 0.47]);
  }
  const trunk = [[0, 1.56, 0.32], [0, 1.36, 0.44], [0.02, 1.14, 0.5], [0.09, 0.96, 0.54], [0.22, 0.88, 0.55], [0.31, 0.96, 0.55]];
  for (let i = 1; i < trunk.length; i++) rod(SINDOOR, 0.13 - i * 0.012, trunk[i - 1], trunk[i]);
  for (const [h, w] of [[1.92, 0.33], [2.05, 0.28], [2.2, 0.2], [2.34, 0.12], [2.48, 0.06]]) oval(GOLD, 0, h, 0.02, w, 0.1, w);
  oval(0xf6d23a, 0, 1.8, 0.36, 0.12, 0.02, 0.02);
  oval(0xf6d23a, 0, 1.86, 0.33, 0.1, 0.018, 0.02);
  flowers(1.42, 0.5, 0.72, 0.36);
}

// Someone standing with folded hands. Local +Z is the way they face.
const CLOTHES = [0xc2325a, 0xe0a030, 0x2f6fa8, 0x3b8a63, 0xf0e6d0, 0x8a3a6a, 0xd05a2a, 0x5a6a8a];
export function devotee(k, x, z, angle, i, y = 0) {
  const { oval, rod } = sculptor(k.face, 9)(x, y, z, angle, 0.98 + 0.05 * (i % 3)), cloth = CLOTHES[i % 8], skin = [0x8a5a3c, 0x9c6b48, 0x75492f][i % 3];
  if (i % 2) {
    k.ring(x, z, y, 1, [[0.02, 0.27], [0.5, 0.21], [0.95, 0.16], [1.1, 0.17]], cloth, 10);
    oval(cloth, 0.05, 1.12, -0.03, 0.23, 0.36, 0.16);
  } else {
    for (const s of [-1, 1]) rod(0x3a4250, 0.085, [0.1 * s, 0.05, 0], [0.1 * s, 0.86, 0]);
    oval(cloth, 0, 1.12, 0, 0.23, 0.36, 0.15);
  }
  oval(skin, 0, 1.6, 0.02, 0.11, 0.14, 0.12);
  oval(0x17120f, 0, 1.65, -0.03, 0.12, 0.13, 0.12);
  for (const s of [-1, 1]) {
    rod(cloth, 0.05, [0.22 * s, 1.36, 0], [0.24 * s, 1.08, 0.12]);
    rod(skin, 0.036, [0.24 * s, 1.08, 0.12], [0.03 * s, 1.26, 0.27]);
  }
}

// The white hall on pillars, and three shrines under spires behind it.
function temple(k, signs) {
  const { solid, quad, face, curtain, ring, raise, light } = k, FLOOR = 0.48, ROOF = 5;
  // Shrines, with openings to the hall on the east.
  solid(box(5441, 5447.2, -1482.5, -1461.5), ROOF + 0.4, WHITE);
  const doors = [[-1479.2, 1.2], [-1472, 1.75], [-1464.8, 1.2]];
  let from = -1482.5;
  for (const [z, half] of [...doors, [-1461.5, 0]]) {
    solid(box(5447.2, 5449, from, z - half), ROOF + 0.4, WHITE);
    from = z + half;
    if (half) solid(box(5447.2, 5449, z - half, z + half), 1.9, WHITE, 3.5);
  }
  for (const [z, half] of doors) {
    curtain([5447.26, FLOOR, z + half], [5447.26, FLOOR, z - half], [5447.26, 3.5, z - half], [5447.26, 3.5, z + half], half > 1.5 ? 0xc4c8cc : 0x8a2f2a);
    // Silver door frame with a stepped head.
    for (const s of [-1, 1]) solid(box(5448.9, 5449.16, z + s * (half + 0.14) - 0.14, z + s * (half + 0.14) + 0.14), 3.3, 0xc9cdd0, FLOOR);
    for (const [w, y] of [[half + 0.3, 3.5], [half * 0.7, 3.72], [half * 0.35, 3.94]]) solid(box(5448.9, 5449.2, z - w, z + w), 0.24, 0xc9cdd0, y);
    garland(face, [5449.25, 3.55, z - half], [5449.25, 3.55, z + half], 0.4);
    // A low rail before each shrine.
    solid(box(5449.6, 5449.75, z - half, z + half), 0.5, STEEL, FLOOR);
  }
  murti(k, 5448, -1472, FLOOR + 0.35);
  solid(box(5447.3, 5448.8, -1473.4, -1470.6), 0.4, 0xc9cdd0, FLOOR);
  for (const z of [-1479.2, -1464.8]) {
    solid(box(5447.4, 5448.6, z - 0.7, z + 0.7), 0.7, 0xc9cdd0, FLOOR);
    ring(5448, z, FLOOR + 0.7, 0.32, [[0, 1], [0.5, 1.05], [0.9, 0.7], [1.1, 0]], z < -1470 ? 0xd98b2b : 0x3a3a40, 12);
    garland(face, [5448.4, FLOOR + 1.5, z - 0.4], [5448.4, FLOOR + 1.5, z + 0.4], 0.3);
  }
  for (const z of [-1479.2, -1472, -1464.8]) spire(k, 5445, z, ROOF + 0.4, z === -1472 ? 3.7 : 2.75, z === -1472 ? 12.6 : 8.6, z === -1472 ? 3 : 1.8);

  // Marble floor, low enough for walkers to step on, and stairs on the east.
  solid(box(5449, 5462.6, -1482.5, -1461.5), FLOOR, 0xe9e5da);
  // Raised ground is looked up by 5 m cell, so register it in small pieces.
  const lift = (x0, x1, z0, z1, h) => {
    for (let x = x0; x < x1; x += 4) for (let z = z0; z < z1; z += 4) raise(box(x, Math.min(x1, x + 4), z, Math.min(z1, z + 4)), h);
  };
  lift(5449, 5462.6, -1482.5, -1461.5, FLOOR);
  for (const [i, h] of [[0, 0.32], [1, 0.16]]) {
    const x = 5462.6 + i * 0.45;
    solid(box(x, x + 0.45, -1475.4, -1468.6), h, SHADE);
    lift(x, x + 0.45, -1475.4, -1468.6, h);
  }
  const line = (x0, x1, z0, z1) => quad([x0, FLOOR + 0.02, z0], [x1, FLOOR + 0.02, z0], [x1, FLOOR + 0.02, z1], [x0, FLOOR + 0.02, z1], MAROON);
  line(5450.6, 5461.4, -1481.2, -1480.9);
  line(5450.6, 5461.4, -1463.1, -1462.8);
  line(5461.1, 5461.4, -1480.9, -1463.1);
  // Balustrade around the floor, open at the stairs.
  for (const [x0, x1, z0, z1] of [[5449, 5462.6, -1482.5, -1482.3], [5449, 5462.6, -1461.7, -1461.5], [5462.4, 5462.6, -1482.3, -1475.4], [5462.4, 5462.6, -1468.6, -1461.7]]) {
    solid(box(x0, x1, z0, z1), 0.34, WHITE, FLOOR);
    for (const y of [1.05, 1.3]) curtain([x0, y, z0], [x1, y, z1], [x1, y + 0.05, z1], [x0, y + 0.05, z0], STEEL);
  }
  const xs = [5450.4, 5456, 5461.6], zs = [-1481.4, -1475.6, -1468.4, -1462.6];
  for (const x of xs)
    for (const z of zs) {
      solid(box(x - 0.42, x + 0.42, z - 0.42, z + 0.42), 0.5, WHITE, FLOOR);
      solid(box(x - 0.29, x + 0.29, z - 0.29, z + 0.29), 3.3, WHITE, FLOOR + 0.5);
      for (const [w, y] of [[0.36, 3.7], [0.46, 3.95], [0.6, 4.2]]) solid(box(x - w, x + w, z - w, z + w), 0.26, y > 3.9 ? SHADE : WHITE, y);
    }
  // Beams, ceiling and a roof with deep eaves and a raised middle.
  for (const z of zs) solid(box(5449, 5462.2, z - 0.25, z + 0.25), 0.5, WHITE, 4.46);
  for (const x of xs) solid(box(x - 0.25, x + 0.25, -1482, -1462), 0.5, WHITE, 4.46);
  quad([5449, 4.94, -1482], [5462, 4.94, -1482], [5462, 4.94, -1462], [5449, 4.94, -1462], 0xb9ad93);
  solid(box(5448.8, 5463.8, -1483.4, -1460.6), 0.42, WHITE, ROOF);
  const ridge = [5464.6, 6.9, -1472], rear = [5450, 6.9, -1472];
  for (const z of [-1476.6, -1467.4]) {
    quad([5464.6, 5.42, z], ridge, rear, [5450, 5.42, z], WHITE);
    quad([5464.6, 5.2, z], [5464.6, 6.65, -1472], ridge, [5464.6, 5.42, z], SHADE);
  }
  face([5464.4, 5.3, -1476.4], [5464.4, 5.3, -1467.6], [5464.4, 6.7, -1472], WHITE);
  signs.add("श्री गणेश मंदिर खजराना", 5464.02, 5.21, -1472, 1, 0, 8.6, 0.42, MAROON);
  ring(5456, -1472, 6.4, 1.5, [[0, 1], [0.8, 1], [0.85, 1.15], [1, 1.15], [1.6, 0.9], [2.2, 0.55], [2.5, 0.2], [2.6, 0]], WHITE, 16);
  finial(k, 5456, -1472, 8.9, 0.28, 1.6);
  for (let i = 1; i < 4; i++) {
    garland(face, [5462.05, 4.4, zs[i - 1]], [5462.05, 4.4, zs[i]], 0.7);
    if (i < 3) garland(face, [xs[i - 1], 4.4, -1462.2], [xs[i], 4.4, -1462.2], 0.7);
  }
  for (const z of [-1478.5, -1472, -1465.5]) light(5456, 4.3, z);
  // Floodlights on the roof for the spires.
  for (const z of [-1476, -1468]) light(5450.6, 9.5, z, false, 0.35);
  [[5453, -1472.6, 0], [5454.2, -1471.2, 1], [5455.5, -1473.4, 2], [5452.6, -1465.6, 3], [5453, -1478.2, 4], [5458.8, -1470.2, 5], [5459.6, -1477.6, 6]].forEach(([x, z, i]) => devotee(k, x, z, -Math.PI / 2, i, FLOOR));
}

// Everything between the temple and the car park.
function court(k, signs) {
  const { solid, quad, face, curtain, ring, light } = k, { front } = tools(k, signs);
  const paved = [[5464, -1451], [5481, -1474], [5512, -1464], [5514, -1430], [5514, -1370], [5496, -1366], [5470, -1378], [5452, -1394], [5464, -1412]];
  for (let x = 5440; x < 5516; x += 1.6)
    for (let z = -1484; z < -1364; z += 1.6) {
      const inPrecinct = contains(PRECINCT, x + 0.8, z + 0.8);
      if (!inPrecinct && !contains(paved, x + 0.8, z + 0.8)) continue;
      const n = Math.floor(x / 1.6) + Math.floor(z / 1.6), band = Math.floor((x + z) / 11) % 2,
        color = inPrecinct ? (n % 9 ? 0xe6e1d5 : 0xb05a4e) : band ? (n % 2 ? 0xb06a4c : 0xa46044) : n % 2 ? 0xb3aa99 : 0xa8a08f;
      quad([x, 0.07, z], [x + 1.6, 0.07, z], [x + 1.6, 0.07, z + 1.6], [x, 0.07, z + 1.6], color);
    }
  // Lamp tower with tiers of niches.
  const X = 5473.5, Z = -1465.6, TALL = 19, radius = (h) => 2.1 - 1.2 * (h / TALL) ** 0.8;
  ring(X, Z, 0, 2.7, [[0, 1], [0.5, 1], [0.55, 0.94], [0.9, 0.94], [0.95, 0.8]], 0xb89a7a, 12);
  ring(X, Z, 0.9, 1, Array.from({ length: 11 }, (_, i) => [(i * TALL) / 10, radius((i * TALL) / 10)]), BEIGE, 12);
  ring(X, Z, 0.9 + TALL, 1, [[0, 0.9], [0.1, 1.15], [0.4, 1.15], [0.45, 0.8], [0.8, 0.8], [0.85, 0]], 0xb89a7a, 12);
  for (let tier = 0; tier < 9; tier++)
    for (let i = 0; i < 6; i++) {
      const h = 1.8 + tier * 2, a = ((i + (tier % 2) / 2) * Math.PI) / 3, c = Math.cos(a), s = Math.sin(a), r = radius(h) * 0.96, w = 0.34 - tier * 0.018,
        slab = (half, out) => [[r - 0.1, -half], [r + out, -half], [r + out, half], [r - 0.1, half]].map(([o, q]) => [X + c * o - s * q, Z + s * o + c * q]);
      solid(slab(w, 0.1), 0.75, 0x6b5140, h);
      solid(slab(w * 1.3, 0.34), 0.12, 0x8a6a52, h - 0.12);
      solid(slab(w * 0.7, 0.2), 0.16, 0x8a6a52, h + 0.75);
    }

  // Painted arcade before the forecourt.
  const arcade = front([5469, -1453.2], [5480, -1471.4]), bays = 7, bay = arcade.L / bays;
  for (let i = 0; i <= bays; i++) {
    const u = i * bay;
    arcade.box(u - 0.26, u + 0.26, 0, 2.5, -0.26, 0.52, 0xeee3c8);
    for (const [y, c] of [[0.3, 0x3a78a8], [1.1, RED], [1.9, 0x3b8a63]]) arcade.box(u - 0.3, u + 0.3, y, 0.16, -0.3, 0.6, c);
    const [x, z] = arcade.flat(u, 0);
    ring(x, z, 3.05, 0.24, [[0, 0.6], [0.15, 1], [0.35, 1], [0.5, 0.5], [0.6, 0.7], [0.68, 0]], 0xa8583a, 10);
  }
  arcade.box(-0.3, arcade.L + 0.3, 2.75, 0.3, -0.32, 0.64, WHITE);
  for (let i = 0; i < bays; i++) {
    if (i === 3) continue;
    // Scalloped arch, then a steel rail that keeps the queue inside.
    for (let j = 0; j < 8; j++) {
      const u = i * bay + 0.26 + ((bay - 0.52) * j) / 8, e = (bay - 0.52) / 8, t = (j + 0.5) / 4 - 1;
      arcade.panel(u, u + e, 1.55 + 0.85 * Math.sqrt(1 - t * t), 2.75, 0.02, j % 2 ? 0xe7d3a0 : 0xd98f4a);
    }
    arcade.box(i * bay + 0.26, (i + 1) * bay - 0.26, 0, 0.62, -0.06, 0.12, 0xd9cdb0);
    for (const y of [0.85, 1.1]) arcade.sheet(i * bay + 0.26, (i + 1) * bay - 0.26, y, y + 0.05, 0, STEEL);
  }
  // Fabric parasols over the forecourt.
  for (const [x, z, r] of [[5468.2, -1460, 2.3], [5466.8, -1477.5, 2.1]]) {
    ring(x, z, 0, 0.09, [[0, 1], [4.3, 1]], DARK, 6);
    ring(x, z, 3.3, r, [[0, 1], [0.12, 1], [0.5, 0.55], [1, 0.16], [1.5, 0]], 0x4a443d, 12);
  }

  // Shrine with a bell dome on an open pavilion, joined by a long colonnade.
  const PX = 5460, PZ = -1454.6;
  for (const [a, b] of [[-3.6, -3], [3.6, -3], [-3.6, 3], [3.6, 3], [0, -3], [0, 3]]) solid(box(PX + a - 0.24, PX + a + 0.24, PZ + b - 0.24, PZ + b + 0.24), 4, WHITE);
  solid(box(PX - 4, PX + 4, PZ - 3.5, PZ + 3.5), 0.4, WHITE, 4);
  ring(PX, PZ, 4.4, 3.1, [[0, 1], [0.35, 1.03], [0.45, 0.96], [1.9, 0.95], [2, 1.04], [2.2, 1.04], [3, 0.88], [3.7, 0.62], [3.85, 0.68], [4.1, 0.6], [4.5, 0.4], [4.7, 0.46], [5, 0.38], [5.5, 0.2], [5.7, 0.26], [6, 0.12], [6.1, 0]], WHITE, 18);
  for (let i = 0; i < 9; i++) {
    const a = (i * 2 * Math.PI) / 9, c = Math.cos(a), s = Math.sin(a);
    solid([[2.85, -0.42], [3.06, -0.42], [3.06, 0.42], [2.85, 0.42]].map(([o, q]) => [PX + c * o - s * q, PZ + s * o + c * q]), 1.1, SHADE, 4.95);
  }
  finial(k, PX, PZ, 10.4, 0.3, 1.8);
  const walk = front([5463.6, -1417], [5463.6, -1450.6]);
  for (let u = 0; u <= walk.L + 0.1; u += 3.36) for (const out of [-0.2, -4.4]) walk.box(u - 0.18, u + 0.18, 0, 3.7, out - 0.18, 0.36, WHITE);
  walk.box(-0.4, walk.L + 0.4, 3.7, 0.35, -4.8, 5.1, WHITE);
  for (let u = 0; u < walk.L; u += 0.84) {
    // Scalloped edge below the roof and balusters above it.
    walk.panel(u, u + 0.84, 3.42, 3.7, 0.28, WHITE);
    walk.panel(u + 0.2, u + 0.64, 3.24, 3.42, 0.28, SHADE);
    walk.box(u + 0.32, u + 0.52, 4.05, 0.62, 0, 0.16, WHITE);
  }
  walk.box(-0.4, walk.L + 0.4, 4.67, 0.14, -0.05, 0.28, WHITE);
  walk.sheet(0, walk.L, 0, 3.4, -4.7, 0x9fb7a8);

  // Fountain with a blue mosaic bowl, and round floor mosaics.
  const FX = 5483, FZ = -1438.6;
  ring(FX, FZ, 0, 5.3, [[0, 1], [0.85, 1], [0.9, 1.05], [1, 1.05], [1, 0.9], [0.5, 0.88]], 0x4d4f52, 28);
  ring(FX, FZ, 0.5, 4.75, [[0, 1], [0.48, 1.005]], 0x2f86b8, 28);
  curtain([FX - 3.3, 0.62, FZ - 3.3], [FX + 3.3, 0.62, FZ - 3.3], [FX + 3.3, 0.62, FZ + 3.3], [FX - 3.3, 0.62, FZ + 3.3], 0x3f93b5);
  for (let i = 0; i < 28; i++) {
    const p = (j) => [FX + 4.7 * Math.cos((j * Math.PI) / 14), 0.61, FZ + 4.7 * Math.sin((j * Math.PI) / 14)];
    face([FX, 0.61, FZ], p(i + 1), p(i), 0x3f93b5);
  }
  ring(FX, FZ, 0.5, 1.1, [[0, 0.5], [0.9, 0.4], [1, 1], [1.2, 1.05], [1.25, 0.3], [1.9, 0.2], [2, 0.55], [2.12, 0.55], [2.2, 0]], 0xd8d2c2, 14);
  for (const [x, z, r] of [[5497, -1456.5, 3], [5486, -1421, 3.4], [5474, -1404, 3], [5503, -1405, 2.6]])
    for (let i = 0; i < 24; i++) {
      const p = (j, q) => [x + q * Math.cos((j * Math.PI) / 12), 0.095, z + q * Math.sin((j * Math.PI) / 12)];
      quad(p(i, r), p(i + 1, r), p(i + 1, r * 0.82), p(i, r * 0.82), 0xe9e2d0);
      quad(p(i, r * 0.82), p(i + 1, r * 0.82), p(i + 1, r * 0.4), p(i, r * 0.4), i % 2 ? 0xd9a441 : 0xf0ead8);
      face(p(i, r * 0.4), p(i + 1, r * 0.4), [x, 0.095, z], MAROON);
    }
  // Planters with clipped flowers, benches and lamps.
  for (const [x, z, turn] of [[5506, -1451, 0.3], [5508, -1422, 1.5], [5507, -1394, 1.6], [5488, -1382, 0.7]]) {
    const c = Math.cos(turn), s = Math.sin(turn), at = (a, b) => [x + c * a - s * b, z + s * a + c * b];
    solid([at(-3, -0.9), at(3, -0.9), at(3, 0.9), at(-3, 0.9)], 0.65, 0x77716a);
    for (let i = 0; i < 14; i++) {
      const [u, w] = at(-2.5 + (i % 7) * 0.83, i < 7 ? -0.35 : 0.4);
      ring(u, w, 0.6, 0.45, [[0, 0.7], [0.25, 1], [0.5, 0.7], [0.62, 0]], [0x55793a, 0x7a2f45, 0xe0b52c][i % 3], 7);
    }
  }
  for (const [x, z] of [[5491, -1467], [5509, -1443], [5509, -1410], [5494, -1376], [5470, -1391]]) {
    post(solid, x, z, 0, 6.4, 0.08, 0x55585a);
    for (const s of [-1, 1]) {
      quad([x, 6.3, z], [x + s * 1.3, 6.7, z], [x + s * 1.3, 6.78, z], [x, 6.38, z], 0x55585a);
      light(x + s * 1.2, 6.65, z);
    }
  }
  [[5490, -1451, -1.1, 1], [5491.2, -1450.2, -1.1, 4], [5484, -1456, -0.9, 3], [5500, -1436, 2.2, 0], [5476, -1430, -0.5, 7], [5493, -1427, -1.3, 5], [5486, -1449, 0.6, 2], [5478.5, -1450.5, -1.2, 6], [5465.5, -1470, -1.57, 1], [5466.4, -1473.4, -1.57, 6], [5502, -1415, -2.6, 3]]
    .forEach(([x, z, a, i]) => devotee(k, x, z, a, i, 0.05));

  // Painted boundary along Ganeshpuri Main Road.
  const wall = [[5441.5, -1497], [5437, -1485], [5427.5, -1458], [5425.8, -1446], [5424, -1433.5]], paint = [0x2f5f9a, 0x8a2f35, 0x3a7a8a, 0xc98a2a, 0x5a3f7a];
  let n = 0;
  for (let i = 1; i < wall.length; i++) {
    const f = front(wall[i - 1], wall[i]), panels = Math.max(1, Math.round(f.L / 4)), w = f.L / panels;
    f.box(0, f.L, 0, 2.5, -0.25, 0.25, 0xe3d6bc);
    f.box(0, f.L, 2.5, 0.16, -0.32, 0.4, MAROON);
    for (let j = 0; j < panels; j++, n++) {
      f.panel(j * w + 0.18, (j + 1) * w - 0.18, 0.3, 2.3, 0.03, paint[n % 5]);
      rosette(f, (j + 0.5) * w, 1.3, 0.75, n);
    }
  }
}
// A flower of eight petals on a wall.
function rosette(f, u, y, r, n) {
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4, s = r * 0.2, x = u + Math.cos(a) * r * 0.62, h = y + Math.sin(a) * r * 0.62;
    f.panel(x - s, x + s, h - s, h + s, 0.05, i % 2 ? 0xf0d9a0 : 0xe9863a);
  }
  f.panel(u - r * 0.3, u + r * 0.3, y - r * 0.3, y + r * 0.3, 0.05, n % 2 ? 0xf4f1e8 : 0xf0c040);
}

// Entrances on Ganeshpuri Main Road: maroon walls and a guard's cabin.
function entrance(k, signs) {
  const { front } = tools(k, signs), { solid } = k;
  const south = [[5519, -1344.4], [5498, -1344.6], [5484, -1349.4], [5474, -1351.4], [5466, -1350.6], [5447, -1346], [5429, -1343.4]];
  let n = 0;
  for (let i = 1; i < south.length; i++) {
    const f = front(south[i], south[i - 1]), g = front(south[i - 1], south[i]), panels = Math.max(1, Math.round(f.L / 3.2)), w = f.L / panels;
    f.box(0, f.L, 0, 1.8, -0.24, 0.24, 0xa8463c);
    for (let j = 0; j < panels; j++, n++)
      for (const e of [f, g]) {
        e.panel(j * w + 0.15, (j + 1) * w - 0.15, 0.25, 1.6, e === g ? 0.03 : 0.27, MAROON);
        if (e === f) for (const [u, y, s] of [[0, 0.9, 0.22], [-0.6, 0.9, 0.13], [0.6, 0.9, 0.13], [0, 1.35, 0.1], [0, 0.48, 0.1], [-0.33, 1.15, 0.08], [0.33, 1.15, 0.08], [-0.33, 0.65, 0.08], [0.33, 0.65, 0.08]])
          e.panel((j + 0.5) * w + u - s, (j + 0.5) * w + u + s, y - s, y + s, 0.29, 0xefe3d2);
      }
  }
  solid(box(5421.2, 5423, -1364.4, -1362.6), 2.7, WHITE);
  solid(box(5420.8, 5423.4, -1364.8, -1362.2), 0.22, WHITE, 2.7);
  const board = front([5421, -1364.6], [5421, -1362.4]);
  board.panel(0.5, 1.7, 1, 2, 0.05, 0x4a5a62);
  board.board("प्रवेश", 1.1, 3.25, 2, 0.6, RED, 0.2);
}

// Sweets, flowers and offerings along the covered walk to the car park.
export function stalls(a, b, names) {
  return (k, signs) => {
    const f = tools(k, signs).front(a, b), { solid, light } = k, bays = Math.round(f.L / 4.2), w = f.L / bays;
    f.box(0, f.L, 0, 3.6, -4, 3.95, 0xe9e2d2);
    // Marble walkway with a red border.
    for (let u = 0; u < f.L; u += 1.5)
      for (const [near, far, c] of [[0.9, 1.5, 0xa8473a], [1.5, 3.6, 0xe4dccb]]) {
        const p = (q, out) => { const [x, z] = f.flat(q, out); return [x, 0.05, z]; };
        k.quad(p(u, near), p(Math.min(f.L, u + 1.5), near), p(Math.min(f.L, u + 1.5), far), p(u, far), c);
      }
    f.box(-0.2, f.L + 0.2, 3.6, 0.18, -4.2, 6, 0x8fb2c4);
    for (let i = 0; i < bays; i++) {
      const u = i * w, m = u + w / 2;
      f.box(u - 0.12, u + 0.12, 0, 3.6, 0, 0.3, RED);
      f.panel(u + 0.2, u + w - 0.2, 0.2, 2.75, 0.02, 0x5a3f38);
      // Shelves of boxes behind a sloping counter of laddoos.
      for (const y of [1.5, 1.95, 2.4])
        for (let j = 0; j < 9; j++) f.panel(u + 0.3 + (j * (w - 0.6)) / 9, u + 0.24 + ((j + 1) * (w - 0.6)) / 9, y, y + 0.3, 0.06, [0xd9446a, 0xf2e6c4, 0xe9a23a, 0xb8322a][(i + j + Math.round(y * 2)) % 4]);
      f.box(u + 0.3, u + w - 0.3, 0, 0.75, 0.05, 0.85, i % 2 ? 0xc23a2c : 0xd98a2a);
      for (let j = 0; j < 6; j++) {
        const s = u + 0.35 + (j * (w - 0.7)) / 6, e = s + (w - 0.7) / 6 - 0.06, p = (q, y, out) => { const [x, z] = f.flat(q, out); return [x, y, z]; };
        k.quad(p(s, 0.8, 0.85), p(e, 0.8, 0.85), p(e, 1.2, 0.15), p(s, 1.2, 0.15), [0xf0a818, 0xe88f12, 0xf6c23a, 0xc9661c][(i + j) % 4]);
      }
      // Garlands for sale hang from the front.
      for (let j = 0; j < 7; j++) f.panel(u + 0.45 + j * ((w - 0.9) / 6) - 0.06, u + 0.45 + j * ((w - 0.9) / 6) + 0.06, 1.75 + 0.2 * (j % 2), 2.75, 0.9, [MARIGOLD, 0xf6d23a, 0xc93a1c][j % 3]);
      f.board(names[i % names.length], m, 3.15, w - 0.5, 0.66, [0xc62a2a, 0x1f4fa0, 0xf2c230, 0xe86a1c][i % 4], 0.95);
      const [x, z] = f.flat(m, 1.2);
      if (i % 2) light(x, 2.9, z);
    }
    // Front posts of the canopy.
    for (let i = 0; i <= bays; i += 2) {
      const [x, z] = f.flat(i * w, 1.6);
      post(solid, x, z, 0, 3.6, 0.07, 0x5d6a70);
    }
  };
}

function saiBaba(k, signs) {
  const { solid } = k, f = tools(k, signs).front([5440, -1410], [5440, -1424]);
  solid(box(5426, 5440, -1424, -1410), 4.2, WHITE);
  solid(box(5425.6, 5440.6, -1424.4, -1409.6), 0.25, SHADE, 4.2);
  for (let u = 1; u < f.L; u += 3) f.box(u - 0.16, u + 0.16, 0, 4.2, 0, 0.3, 0xf0d9a8);
  f.sheet(5.4, 8.6, 0.2, 2.9, 0.06, 0x4a3a34);
  f.board("साईं बाबा मंदिर", 7, 3.55, 5.4, 0.7, SAFFRON);
  spire(k, 5432, -1417, 4.45, 1.7, 5, 1.4);
}

// Red sandstone gateway over the road from Khajrana Square.
function gateway(k, signs) {
  const { solid, ring, face } = k, X = 4952, Z = -1506, HALF = 10.5;
  for (const s of [-1, 1]) {
    const z = Z + s * HALF, sq = (w) => box(X - w, X + w, z - w, z + w);
    solid(sq(1.45), 0.9, 0x86503d);
    solid(sq(1.2), 5.6, STONE, 0.9);
    for (const y of [2.4, 4.1]) solid(sq(1.28), 0.18, 0xb87860, y);
    for (const [w, y] of [[1.4, 6.3], [1.7, 6.6]]) solid(sq(w), 0.32, 0xb87860, y);
    for (const side of [-1, 1]) solid(box(X + side * 1.2 - 0.06, X + side * 1.2 + 0.06, z - 0.55, z + 0.55), 1.5, 0x6d3c2d, 2.6);
    solid(sq(0.9), 1.1, STONE, 8.2);
    ring(X, z, 9.3, 1, [[0, 1.1], [0.15, 1.1], [0.6, 0.85], [1, 0.4], [1.2, 0.15], [1.5, 0]], 0xb87860, 12);
  }
  // Beam with overhanging ends, then a stepped gable with an arched niche.
  solid(box(X - 0.9, X + 0.9, Z - HALF - 2.6, Z + HALF + 2.6), 1.15, STONE, 6.95);
  solid(box(X - 1.2, X + 1.2, Z - HALF - 3.1, Z + HALF + 3.1), 0.24, 0xb87860, 8.1);
  for (let i = 0; i < 6; i++) solid(box(X - 0.75, X + 0.75, Z - 6 + i, Z + 6 - i), 0.55, i % 2 ? 0xa8644e : STONE, 8.34 + i * 0.55);
  for (const s of [-1, 1]) {
    solid(box(X + s * 0.76 - 0.05, X + s * 0.76 + 0.05, Z - 0.95, Z + 0.95), 2, 0x5a2f24, 8.6);
    const { oval } = sculptor(face)(X + s * 0.85, 8.7, Z, (s * Math.PI) / 2, 0.75);
    for (const [y, w, h] of [[0.7, 0.55, 0.6], [1.5, 0.36, 0.36]]) oval(SAFFRON, 0, y, 0, w, h, 0.22);
    for (const q of [-1, 1]) oval(SAFFRON, 0.46 * q, 1.5, 0, 0.22, 0.28, 0.06);
    oval(GOLD, 0, 1.95, 0, 0.25, 0.25, 0.16);
    signs.add("श्री खजराना गणेश मंदिर", X + s * 0.93, 7.52, Z, s, 0, 13, 0.92, MAROON);
  }
  finial(k, X, Z, 11.6, 0.3, 1.7);
}

// High masts, signals, crossings and the statue around Bengali Square.
function bengali(k, signs) {
  const { solid, quad, light, clear, ring, face } = k, { front } = tools(k, signs);
  // The nearest open spot to a wanted position.
  function open(X, Z, r) {
    for (let d = 0; d < 16; d += 0.8)
      for (let a = 0; a < 12; a++) {
        const x = X + d * Math.cos(a * 0.5236), z = Z + d * Math.sin(a * 0.5236);
        if (clear(x, z, r)) return [x, z];
      }
    return null;
  }
  for (const spot of [open(5203, -222, 0.7), open(5303, -204, 0.7)]) {
    if (!spot) continue;
    const [x, z] = spot;
    ring(x, z, 0, 0.5, [[0, 1], [0.6, 1], [0.65, 0.42], [9, 0.3], [18, 0.2]], STEEL, 8);
    for (let i = 0; i < 8; i++) {
      const c = Math.cos((i * Math.PI) / 4), s = Math.sin((i * Math.PI) / 4);
      quad([x, 17.6, z], [x + c * 1.5, 17.9, z + s * 1.5], [x + c * 1.5, 18, z + s * 1.5], [x, 17.75, z], STEEL);
      solid(box(x + c * 1.6 - 0.22, x + c * 1.6 + 0.22, z + s * 1.6 - 0.22, z + s * 1.6 + 0.22), 0.2, 0x3a3f42, 17.8);
    }
    for (const s of [-1, 1]) light(x + s * 2.4, 12, z);
  }
  // Signals: post, arm over the lane and three lamps facing the queue.
  for (const [X, Z, ax, az, fx, fz] of [[5214, -243, 0, 1, -1, 0], [5296, -188, 0, -1, 1, 0], [5207, -188, 1, 0, 0, 1], [5290, -240, -1, 0, 0, -1]]) {
    const spot = open(X, Z, 0.5);
    if (!spot) continue;
    const [x, z] = spot;
    post(solid, x, z, 0, 5.6, 0.09, 0x2f3335);
    quad([x, 5.4, z], [x + ax * 4, 5.6, z + az * 4], [x + ax * 4, 5.7, z + az * 4], [x, 5.52, z], 0x2f3335);
    for (const [px, pz, y] of [[x + ax * 3.8, z + az * 3.8, 4.6], [x, z, 2.7]]) {
      solid(box(px - 0.2, px + 0.2, pz - 0.2, pz + 0.2), 1.15, 0x17191a, y);
      [0xff3a2a, 0x5a4310, 0x123f22].forEach((c, i) => {
        const h = y + 0.86 - i * 0.35, p = (q, up) => [px + fx * 0.21 + fz * q, up, pz + fz * 0.21 + fx * q];
        quad(p(-0.11, h - 0.11), p(0.11, h - 0.11), p(0.11, h + 0.11), p(-0.11, h + 0.11), c);
      });
    }
  }
  // Zebra crossings wherever these lines cross a lane.
  for (const [x0, z0, x1, z1] of [[5213, -250, 5213, -196], [5289, -226, 5289, -176], [5206, -186, 5236, -186], [5272, -186, 5294, -186], [5206, -246, 5236, -246], [5272, -246, 5294, -246]]) {
    const l = Math.hypot(x1 - x0, z1 - z0), a = (x1 - x0) / l, d = (z1 - z0) / l;
    for (let t = 0; t < l; t += 1.1) {
      const x = x0 + a * t, z = z0 + d * t;
      if (clear(x, z, -0.5)) continue;
      const p = (s, w) => [x + a * s - d * w, 0.065, z + d * s + a * w];
      quad(p(0, -1.6), p(0.55, -1.6), p(0.55, 1.6), p(0, 1.6), 0xe9e9e4);
    }
  }
  // Statue of Madhavrao Scindia, at its mapped point.
  const at = open(5233, -172, 1.9);
  if (!at) return;
  const [x, z] = at;
  for (const [w, y, h] of [[1.7, 0, 0.35], [1.4, 0.35, 0.3], [0.95, 0.65, 2.1], [1.1, 2.75, 0.2]]) solid(box(x - w, x + w, z - w, z + w), h, y > 0.6 ? 0x8a3f36 : 0xb9b0a0, y);
  const plate = front([x - 0.96, z - 0.8], [x - 0.96, z + 0.8]);
  plate.board("माधवराव सिंधिया", 0.8, 1.8, 1.5, 0.45, 0x3a2a20, 0.06);
  const { oval, rod } = sculptor(face)(x, 2.95, z, -Math.PI / 2, 1.35), bronze = 0x6f5636;
  for (const s of [-1, 1]) {
    rod(bronze, 0.1, [0.12 * s, 0, 0], [0.11 * s, 0.9, 0]);
    rod(bronze, 0.07, [0.26 * s, 1.42, 0], [0.31 * s, 1.08, 0.05]);
    rod(bronze, 0.055, [0.31 * s, 1.08, 0.05], [0.27 * s, 0.8, 0.16]);
  }
  oval(bronze, 0, 0.98, 0, 0.25, 0.4, 0.17);
  oval(bronze, 0, 1.3, 0, 0.29, 0.2, 0.17);
  oval(bronze, 0, 1.68, 0.02, 0.12, 0.155, 0.13);
  oval(0x4d3b25, 0, 1.74, -0.02, 0.13, 0.13, 0.13);
}

// Mapped outlines that these drawings replace.
export const MODELS = [
  { at: [5453, -1468], draw: () => {} },
  { at: [5459, -1424], draw: () => {} },
  { at: [5487, -1460], draw: () => {} },
  { at: [5498, -1428.5], draw: () => {} },
  { at: [5432, -1417], draw: saiBaba },
  { at: [5547, -1446], draw: stalls([5528, -1449.2], [5565.8, -1439.2], ["प्रसाद भण्डार", "लड्डू प्रसाद", "फूल माला", "मोदक प्रसाद", "पूजन सामग्री"]) },
  { at: [5549, -1435], draw: stalls([5570.3, -1434.2], [5528.3, -1439.5], ["फूल माला", "प्रसाद भण्डार", "नारियल अगरबत्ती", "लड्डू प्रसाद"]) },
];
// Scenery that belongs to a place, not to one building. `at` picks its tile;
// `trees` adds x, z and height where aerial photos show large crowns.
export const SCENES = [
  { at: [5453, -1468], draw: temple },
  { at: [5485, -1440], draw: court, trees: [[5478, -1486, 15], [5487, -1489, 16], [5497, -1484, 15], [5505, -1476, 14], [5469, -1489, 13], [5450, -1438, 14], [5455, -1430, 13], [5447, -1445, 12], [5432, -1440, 11], [5497, -1474, 12]] },
  { at: [5450, -1357], draw: entrance },
  { at: [4952, -1506], draw: gateway },
  { at: [5250, -205], draw: bengali },
];
