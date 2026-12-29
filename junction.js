import { contains } from "./fixes.js";
import { post } from "./flyovers.js";
import { box, devotee } from "./khajrana.js";
import { tools } from "./vijaynagar.js";

// Indore Junction: the entrance block on Railway Station Road, four platforms
// and two footbridges. Platforms and bridges are mapped; the front follows
// Commons photos of 2010 to 2019, the roofs an aerial photo. Platforms are kept
// low enough for riders and walkers. RAJWADA-DATA.md has the sources.
const CREAM = 0xe6c795, MAROON = 0x7a2f28, WHITE = 0xf2efe6, YELLOW = 0xf0c02a, GLASS = 0x5f9aa3, STEEL = 0x8f979b, SHEET = 0xb6bfc2, PAVE = 0xb9ae9d, DARK = 0x2b3033,
  FLOOR = 0.48,
  PLATFORMS = {
    1: [[1388.3, -165], [1386.5, -148.2], [1372.6, -53.4], [1370.4, -26.8], [1354.4, 300], [1364.2, 300], [1382.1, -42.6], [1385.6, -85.4], [1394.7, -146.4], [1396.4, -165]],
    2: [[1340.1, 326], [1336.3, 270.2], [1334.9, 236.3], [1345.8, 9.4], [1352, -49.5], [1359.8, -88.7], [1372.6, -137.3], [1375.4, -152.7], [1378.6, -182], [1374, -182], [1366.3, -147.6], [1360.2, -124.4], [1339, -13.9], [1336, 12.5], [1326.3, 227.1], [1330.2, 272.7]],
    4: [[1323.4, 312], [1315, 269.5], [1309.4, 244.1], [1307.1, 222.4], [1306.9, 190.2], [1317.9, -23.6], [1322.7, -49.7], [1342, -112], [1335.3, -114], [1314, -51.9], [1310.4, -35], [1308.4, -19.1], [1295.8, 190.8], [1296.7, 224.3], [1298.6, 245.9], [1308, 285.6], [1318.7, 299.6]],
  };

export const onPlatform = (x, z) => x > 1294 && x < 1397 && z > -183 && z < 327 &&
  Object.values(PLATFORMS).some(p => contains(p, x, z));

// Left and right edge of a platform at one z.
function edges(p, z) {
  const xs = [];
  p.forEach(([x, a], i) => {
    const [u, b] = p[(i + 1) % p.length];
    if (a <= z !== b <= z) xs.push(x + ((u - x) * (z - a)) / (b - a));
  });
  return xs.length > 1 ? [Math.min(...xs), Math.max(...xs)] : null;
}

function platforms(k, signs) {
  const { quad, solid, ring, raise, light } = k, { front } = tools(k, signs);
  for (const [name, p] of Object.entries(PLATFORMS)) {
    const zs = p.map(([, z]) => z), low = Math.min(...zs) + 0.5, high = Math.max(...zs) - 0.5;
    let step = 0;
    for (let z = low; z < high - 1; z += 4, step++) {
      const e = Math.min(high, z + 4), a = edges(p, z), b = edges(p, e);
      if (!a || !b) continue;
      const at = (t, s, y) => { const l = a[0] + (b[0] - a[0]) * t, r = a[1] + (b[1] - a[1]) * t; return [l + (r - l) * s, y, z + (e - z) * t]; };
      quad(at(0, 0, FLOOR), at(0, 1, FLOOR), at(1, 1, FLOOR), at(1, 0, FLOOR), step % 2 ? PAVE : 0xb2a795);
      for (const s of [0, 1]) quad(at(0, s, 0), at(1, s, 0), at(1, s, FLOOR), at(0, s, FLOOR), 0x8d8375);
      const wide = Math.max(a[1] - a[0], 1), n = Math.ceil(wide / 4);
      // A yellow line along every edge beside a track.
      for (const s of name === "1" ? [0] : name === "4" ? [1] : [0, 1]) {
        const q = 0.45 / wide, r = s ? 1 - q : q, t = s ? 1 - 2.2 * q : 2.2 * q;
        quad(at(0, r, FLOOR + 0.012), at(1, r, FLOOR + 0.012), at(1, t, FLOOR + 0.012), at(0, t, FLOOR + 0.012), YELLOW);
      }
      for (let i = 0; i < n; i++) raise([[0, i / n], [0, (i + 1) / n], [1, (i + 1) / n], [1, i / n]].map(([t, s]) => { const [x, , w] = at(t, s, 0); return [x, w]; }), FLOOR);
      // Roof on steel posts over the middle of the platform.
      const roofed = z > (name === "1" ? -60 : -30) && z < (name === "1" ? 286 : 200);
      if (roofed) {
        const y = name === "1" ? 5 : 4.7;
        for (const [s, t, h, g] of [[-0.04, 0.5, 0.55, 0], [0.5, 1.04, 0, 0.55]]) quad(at(0, s, y + h), at(1, s, y + h), at(1, t, y + g), at(0, t, y + g), step % 2 ? SHEET : 0xaab4b8);
        if (step % 3 === 0) {
          for (const s of wide > 8 ? [0.33, 0.67] : [0.5]) {
            const [x, , w] = at(0.5, s, 0);
            post(solid, x, w, FLOOR, y - FLOOR + 0.2, 0.1, MAROON);
          }
          quad(at(0.5, 0, y + 0.4), at(0.5, 0.5, y - 0.1), at(0.5, 0.5, y - 0.22), at(0.5, 0, y + 0.28), STEEL);
          quad(at(0.5, 0.5, y - 0.1), at(0.5, 1, y + 0.4), at(0.5, 1, y + 0.28), at(0.5, 0.5, y - 0.22), STEEL);
        }
      }
      if (step % 6 === 2) light(...at(0.5, 0.5, roofed ? 4.5 : 5.2), roofed);
      const [cx, , cz] = at(0.5, 0.5, 0);
      if (step % 9 === 4) {
        // Bench with a back, facing both ways.
        solid(box(cx - 0.45, cx + 0.45, cz - 1.1, cz + 1.1), 0.44, 0x7a4a34, FLOOR);
        solid(box(cx - 0.05, cx + 0.05, cz - 1.1, cz + 1.1), 0.5, 0x7a4a34, FLOOR + 0.44);
      } else if (step % 9 === 7 && roofed) {
        // Tea stall.
        solid(box(cx - 1, cx + 1, cz - 1.3, cz + 1.3), 1, [0xc4262e, 0x24599c, 0xe0a020][step % 3], FLOOR);
        solid(box(cx - 1.1, cx + 1.1, cz - 1.4, cz + 1.4), 0.5, WHITE, FLOOR + 2.2);
        for (const [dx, dz] of [[-0.95, -1.25], [0.95, -1.25], [-0.95, 1.25], [0.95, 1.25]]) post(solid, cx + dx, cz + dz, FLOOR + 1, 1.2, 0.04, STEEL);
        for (let i = -2; i <= 2; i++) ring(cx, cz + i * 0.45, FLOOR + 1, 0.15, [[0, 1], [0.3, 1], [0.34, 0.6], [0.4, 0]], [0xd9a13c, 0xc9ccd0, 0xb8322a][(i + 2) % 3], 8);
        signs.add("चाय · नाश्ता", cx + 1.12, FLOOR + 2.45, cz, 1, 0, 2.4, 0.4, 0xb8322a);
        signs.add("चाय · नाश्ता", cx - 1.12, FLOOR + 2.45, cz, -1, 0, 2.4, 0.4, 0xb8322a);
      }
      if (step % 4 === 1 && roofed) for (const s of [0.24, 0.76]) {
        const [x, , w] = at(0.4 + s * 0.3, s, 0);
        devotee(k, x, w, s < 0.5 ? -1.3 : 1.4, step + (s > 0.5 ? 3 : 0), FLOOR);
      }
    }
    // Yellow name boards near both ends, readable from both directions.
    for (const z of [low + 14, high - 34, 60]) {
      const e = edges(p, z);
      if (!e) continue;
      const x = (e[0] + e[1]) / 2, half = Math.min(1.9, (e[1] - e[0]) / 2 - 0.4);
      if (half < 1) continue;
      for (const f of [front([x - half, z], [x + half, z]), front([x + half, z], [x - half, z])]) {
        f.board("इन्दौर जंक्शन", f.L / 2, 3.25, f.L, 0.66, YELLOW, 0.08);
        f.board("INDORE JN.", f.L / 2, 2.59, f.L, 0.66, YELLOW, 0.08);
      }
      for (const s of [-1, 1]) post(solid, x + s * (half - 0.1), z, FLOOR, 1.8, 0.06, YELLOW);
    }
  }
}

function building(k, signs) {
  const { front, solid } = tools(k, signs), { quad, light, ring } = k, X = 1392.4, Z0 = 69, Z1 = 195, H = 9.4;
  // Leave a continuous ground-floor passage under the clock to platform 1.
  const rear = z => 1377.4 - 6 * (z - Z0) / (Z1 - Z0);
  for (const [a, b, y] of [[Z0,128,0], [128,136,3.8], [136,Z1,0]])
    solid([[rear(a), a], [X, a], [X, b], [rear(b), b]], H-y, CREAM, y);
  quad([1374,3.8,128],[1374,3.8,136],[X+3,3.8,136],[X+3,3.8,128],WHITE);
  for (const x of [1377, 1384, 1391]) {
    solid(box(x-0.15,x+0.15,130,134),0.08,WHITE,3.68);
    light(x,3.6,132);
  }
  // Seen from the road, left is south.
  const f = front([X, Z1], [X, Z0]), m = f.L / 2, back = front([1377.4, Z0], [1371.4, Z1]);
  for (const g of [f, back]) {
    for (const [a,b] of [[0,g.L/2-4.1],[g.L/2+4.1,g.L]]) g.box(a,b,0,0.8,0,0.15,MAROON);
    g.box(0, g.L, 4.7, 0.25, 0, 0.35, MAROON);
    g.box(-0.2, g.L + 0.2, H - 0.2, 0.35, -0.2, 0.6, MAROON);
  }
  // Wings with paired windows.
  for (const [a, b] of [[2, m - 15], [m + 15, f.L - 2]])
    for (let u = a + 2; u < b - 1; u += 4.6) for (const y of [1.4, 5.7]) {
      f.box(u - 1.25, u + 1.25, y - 0.15, 2.5, 0, 0.12, WHITE);
      for (const s of [-0.58, 0.58]) f.sheet(u + s - 0.5, u + s + 0.5, y, y + 2.2, 0.14, DARK);
      f.box(u - 1.4, u + 1.4, y + 2.35, 0.14, 0, 0.6, MAROON);
    }
  for (let u = 3; u < back.L - 3; u += 7) {
    if (Math.abs(u + 1.5 - back.L / 2) < 5.6) continue;
    back.panel(u, u + 3, 0.5, 3.4, 0.06, u % 2 ? 0x4a3a30 : 0x35424a);
    back.panel(u, u + 3, 3.4, 4.1, 0.08, [0x24599c, 0xb8322a, 0x2f7d5a][Math.round(u / 7) % 3]);
  }
  // Entrance block with glass corners, a ribbed canopy and the station clock.
  f.box(m - 14, m + 14, 3.8, 7.4, 0, 3, CREAM);
  for (const u of [m-14,m+4]) f.box(u,u+10,0,3.8,0,3,CREAM);
  f.box(m - 10.4, m + 10.4, 11.2, 1.5, 0, 3, CREAM);
  f.box(m - 14.2, m + 14.2, 11.1, 0.28, 0, 3.25, MAROON);
  f.box(m - 10.6, m + 10.6, 12.6, 0.28, 0, 3.25, MAROON);
  for (const s of [-1, 1]) {
    f.sheet(m + s * 12.4 - 1.4, m + s * 12.4 + 1.4, 1, 10.4, 3.06, GLASS);
    for (let y = 2.4; y < 10; y += 1.5) f.box(m + s * 12.4 - 1.4, m + s * 12.4 + 1.4, y, 0.08, 3.02, 0.1, WHITE);
  }
  for (const u of [-3.4, 0, 3.4]) f.sheet(m + u - 1.45, m + u + 1.45, 6.4, 8.5, 3.06, GLASS);
  f.box(m - 5.2, m + 5.2, 6.1, 0.2, 3, 0.2, MAROON);
  f.box(m - 5.2, m + 5.2, 8.6, 0.2, 3, 0.2, MAROON);
  for (const u of [-1.75, 1.75]) f.box(m + u - 0.16, m + u + 0.16, 4.9, 5.2, 3, 0.35, MAROON);
  for (let i = 0; i < 4; i++) f.box(m - 9.5, m + 9.5, 3.9 + i * 0.27, 0.16, 3, 8.1 - i * 0.08, i % 2 ? MAROON : CREAM);
  f.box(m - 9.3, m + 9.3, 3.95, 0.95, 3, 7.8, CREAM);
  f.board("PLATFORM 1", m, 3.35, 6, 0.72, 0x24599c, 3.04);
  for (const u of [-8.8, -4.4, 4.4, 8.8]) {
    const [x, , z] = f.at(m + u, 0, 10.7);
    solid(box(x - 0.3, x + 0.3, z - 0.3, z + 0.3), 3.95, WHITE);
  }
  for (const u of [-6.6, 6.6]) {
    f.panel(m + u - 1.7, m + u + 1.7, 0.1, 3, 3.07, 0x4a5a60);
    f.panel(m + u - 0.05, m + u + 0.05, 0.1, 3, 3.09, WHITE);
  }
  // Emblem disc and the clock tower, set to Indian time when it loads.
  const disc = (y, r, out, color, n = 24) => {
    for (let i = 0; i < n; i++) {
      const p = (t) => f.at(m + r * Math.sin((t * 2 * Math.PI) / n), y + r * Math.cos((t * 2 * Math.PI) / n), out);
      quad(f.at(m, y, out), p(i), p(i + 1), f.at(m, y, out), color);
    }
  };
  disc(10.2, 0.95, 3.08, MAROON);
  disc(10.2, 0.8, 3.1, WHITE);
  disc(10.2, 0.34, 3.12, 0xb98a3c, 12);
  f.box(m - 1.7, m + 1.7, 12.6, 3.4, 0.6, 2.7, CREAM);
  f.box(m - 1.85, m + 1.85, 15.9, 0.25, 0.45, 3, MAROON);
  disc(14.3, 1.3, 3.34, DARK);
  disc(14.3, 1.18, 3.36, WHITE);
  const now = new Date(Date.now() + 5.5 * 36e5), minutes = now.getUTCHours() * 60 + now.getUTCMinutes(), hand = (turn, long, wide, from = 0) => {
    const s = Math.sin(turn), c = Math.cos(turn), p = (r, w) => f.at(m + s * r + c * w, 14.3 + c * r - s * w, 3.4);
    quad(p(from, -wide), p(from, wide), p(long, wide * 0.6), p(long, -wide * 0.6), 0x15171a);
  };
  for (let i = 0; i < 12; i++) hand((i * Math.PI) / 6, 1.1, i % 3 ? 0.03 : 0.05, 0.92);
  hand((minutes / 720) * 2 * Math.PI, 0.62, 0.06);
  hand((minutes / 60) * 2 * Math.PI, 0.95, 0.04);
  f.board("इंदौर जं.", m - 6.4, 13.6, 8.4, 1.5, 0xf4f1e8, 2.6);
  f.board("INDORE JN.", m + 6.4, 13.6, 8.4, 1.5, 0xf4f1e8, 2.6);
  for (const u of [-7, 0, 7]) light(...f.at(m + u, 3.7, 5));
  for (const [u, out, i] of [[-6, 3.8, 1], [-5, 4.2, 4], [6, 12, 6], [7.4, 4, 3]]) {
    const [x, , z] = f.at(m + u, 0, out);
    if (k.clear(x, z, 0.4)) devotee(k, x, z, i * 1.3, i);
  }
  // Flag mast in the forecourt.
  const [x, , z] = f.at(m + 24, 0, 13);
  if (k.clear(x, z, 0.8)) {
    ring(x, z, 0, 0.7, [[0, 1.2], [0.4, 1.2], [0.4, 0.2], [18, 0.1]], WHITE, 8);
    [0xe8862a, 0xf6f4ee, 0x2f8a4a].forEach((c, i) => quad([x, 17.6 - i * 0.8, z], [x, 16.8 - i * 0.8, z], [x + 0.5, 16.7 - i * 0.8, z + 3.6], [x + 0.5, 17.5 - i * 0.8, z + 3.6], c));
    // The wheel in the middle of the white band.
    for (let i = 0; i < 12; i++) {
      const p = (t, r) => [x + 0.27, 16.35 + r * Math.sin((t * Math.PI) / 6), z + 1.8 + r * Math.cos((t * Math.PI) / 6)];
      for (const d of [-0.03, 0.03]) quad(...[p(i, 0.24), p(i + 1, 0.24), p(i + 1, 0.31), p(i, 0.31)].map(([a, b, c]) => [a + d, b, c]), 0x24407a);
    }
  }
}

// Covered footbridges with stairs down to each platform.
function footbridges(k, signs) {
  const { quad, solid, light } = k, { front } = tools(k, signs);
  for (const [Z, x0, x1, stairs] of [[3, 1296, 1375, [1312.6, 1340.6, 1372.4]], [200, 1297, 1368, [1301.4, 1331.4, 1364.6]]]) {
    const Y = 6.3;
    solid(box(x0, x1, Z - 1.8, Z + 1.8), 0.3, 0x9a9488, Y);
    quad([x0, Y - 0.01, Z - 1.8], [x1, Y - 0.01, Z - 1.8], [x1, Y - 0.01, Z + 1.8], [x0, Y - 0.01, Z + 1.8], 0x6f6a62);
    for (const s of [-1, 1]) {
      const z = Z + s * 1.75;
      for (const y of [Y + 0.3, Y + 1.35]) quad([x0, y, z], [x1, y, z], [x1, y + 0.1, z], [x0, y + 0.1, z], 0xd9dee0);
      for (let x = x0; x < x1 - 1; x += 2.2) {
        quad([x, Y + 0.3, z], [x + 0.09, Y + 0.3, z], [x + 2.2, Y + 1.4, z], [x + 2.1, Y + 1.4, z], 0xd9dee0);
        quad([x + 2.1, Y + 0.3, z], [x + 2.2, Y + 0.3, z], [x + 0.09, Y + 1.4, z], [x, Y + 1.4, z], 0xd9dee0);
        quad([x, Y + 0.3, z], [x + 0.08, Y + 0.3, z], [x + 0.08, Y + 2.7, z], [x, Y + 2.7, z], STEEL);
      }
      quad([x0 - 0.4, Y + 2.7, Z + s * 2.3], [x1 + 0.4, Y + 2.7, Z + s * 2.3], [x1 + 0.4, Y + 3.3, Z], [x0 - 0.4, Y + 3.3, Z], SHEET);
    }
    for (const x of stairs) {
      for (const s of [-1, 1]) for (const d of [-1.5, 1.5]) if (Math.abs(d) > 1) post(solid, x + s * 1.1, Z + d, 0, Y, 0.12, STEEL);
      // The flight runs south from the deck.
      for (let i = 0; i < 18; i++) {
        const y = Y - ((i + 1) * (Y - FLOOR)) / 18, z = Z + 1.8 + i * 0.5;
        quad([x - 1.2, y + 0.32, z], [x + 1.2, y + 0.32, z], [x + 1.2, y + 0.32, z + 0.5], [x - 1.2, y + 0.32, z + 0.5], 0xb0a999);
        quad([x - 1.2, y, z + 0.5], [x + 1.2, y, z + 0.5], [x + 1.2, y + 0.32, z + 0.5], [x - 1.2, y + 0.32, z + 0.5], 0x8a8478);
      }
      for (const s of [-1.2, 1.2]) quad([x + s, Y + 1.2, Z + 1.8], [x + s, FLOOR + 1, Z + 10.8], [x + s, FLOOR + 1.1, Z + 10.8], [x + s, Y + 1.3, Z + 1.8], MAROON);
      solid(box(x - 1.2, x + 1.2, Z + 9, Z + 10.4), 0.9, 0x9a9488, FLOOR);
    }
    for (let x = x0 + 8; x < x1; x += 16) light(x, Y + 2.6, Z);
    const f = front([x0 + 20, Z + 1.8], [x0 + 32, Z + 1.8]);
    f.board("पैदल पुल · FOOT OVER BRIDGE", 6, Y + 0.85, 9, 0.7, 0x24599c, 0.12);
  }
}

export const REPLACES = [[1384, 132]];
export const MODELS = [];
export const SCENES = [
  { at: [1384, 132], draw: building },
  { at: [1340, 150], draw: platforms, bare: [...Object.values(PLATFORMS), box(1355,1405,127,137)] },
  { at: [1340, 100], draw: footbridges },
];
