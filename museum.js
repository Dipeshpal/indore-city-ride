import { devotee } from "./khajrana.js";
import { sculptor } from "./monuments.js";
import { tools } from "./vijaynagar.js";

// Central Museum on A.B. Road, on its mapped outline. The entrance follows a
// street photo of November 2025, the court an aerial photo. The sculptures
// outside are free shapes in the spirit of the stone figures shown there, not
// copies of particular pieces. RAJWADA-DATA.md has the sources.
const CREAM = 0xeadfb8, PALE = 0xf5efd8, RED = 0xb04a34, DARK = 0x2f2c28, BLUE = 0x24599c, STONE = 0xa58f74, BASE = 0xb9b0a0;

function museum(k, signs) {
  const { front, solid } = tools(k, signs), { quad } = k, HALL = 10.6, WING = 6.4;
  // Entrance hall, then the lower galleries round their court.
  solid([[2480.2, 1383.5], [2509.7, 1382.8], [2510, 1392], [2502, 1392], [2502.4, 1402.7], [2480.7, 1402.9]], HALL, CREAM);
  solid([[2490.1, 1402.9], [2502.4, 1402.9], [2502.5, 1420.3], [2517.3, 1419.9], [2517.5, 1428.6], [2506.4, 1428.8], [2506.7, 1444.4], [2497.1, 1444.7], [2496.9, 1438], [2487.1, 1438.2], [2486.9, 1431.8], [2490.8, 1431.7]], WING, CREAM);
  solid([[2509.7, 1391.1], [2510, 1382.8], [2509.6, 1379.7], [2520.1, 1379.4], [2521, 1419.3], [2510.3, 1419.6]], WING, CREAM);
  const f = front([2480.2, 1383.5], [2480.7, 1402.9]), m = f.L / 2, north = front([2509.6, 1382.8], [2480.2, 1383.5]), wing = front([2490.1, 1402.9], [2490.8, 1431.7]), south = front([2480.7, 1402.9], [2490.1, 1402.9]);
  for (const g of [f, north, wing, south]) g.box(-0.1, g.L + 0.1, 0, 0.7, 0, 0.2, BASE);
  // Deep eaves on stepped brackets round the tall hall.
  for (const g of [f, north, south]) {
    g.box(-1.1, g.L + 1.1, HALL - 0.1, 0.3, -0.2, 1.4, PALE);
    g.box(-0.9, g.L + 0.9, HALL + 0.2, 0.5, -0.4, 1.1, CREAM);
    for (let u = 0.5; u < g.L; u += 1.15) for (let i = 0; i < 3; i++) g.box(u - 0.16, u + 0.16, HALL - 0.45 - i * 0.32, 0.34, 0, 0.95 - i * 0.27, 0xd9c48e);
  }
  // Tall slit windows either side of the horseshoe.
  for (const u of [2.6, f.L - 2.6]) {
    f.box(u - 0.85, u + 0.85, 1.5, 6.4, 0, 0.14, PALE);
    for (let i = 0; i < 4; i++) {
      f.panel(u - 0.6, u + 0.6, 1.8 + i * 1.5, 3 + i * 1.5, 0.16, DARK);
      for (const y of [2.2, 2.6]) f.box(u - 0.6, u + 0.6, y + i * 1.5, 0.07, 0.15, 0.05, PALE);
    }
  }
  // Red horseshoe frame that ends in a point, round a pierced screen.
  const edge = (t, r) => {
    const a = -0.72 + t * (Math.PI + 1.44), tip = Math.max(0, 1 - Math.abs(t - 0.5) * 9) * 0.55;
    return [m - r * Math.cos(a), 6.35 + (r + tip) * Math.sin(a)];
  }, N = 26;
  for (let i = 0; i < N; i++) {
    const [a, y] = edge(i / N, 2.05), [b, h] = edge((i + 1) / N, 2.05), [c, j] = edge((i + 1) / N, 2.6), [d, l] = edge(i / N, 2.6);
    quad(f.at(a, y, 0.4), f.at(b, h, 0.4), f.at(c, j, 0.4), f.at(d, l, 0.4), RED);
    quad(f.at(d, l, 0), f.at(c, j, 0), f.at(c, j, 0.4), f.at(d, l, 0.4), 0x96402c);
    quad(f.at(a, y, 0), f.at(b, h, 0), f.at(b, h, 0.4), f.at(a, y, 0.4), 0x96402c);
    quad(f.at(m, 6.3, 0.05), f.at(a, y, 0.05), f.at(b, h, 0.05), f.at(m, 6.3, 0.05), 0x6a5f4c);
  }
  for (let i = -4; i <= 4; i++) {
    const half = Math.sqrt(Math.max(0, 1.98 ** 2 - (i * 0.45) ** 2));
    f.box(m + i * 0.45 - 0.05, m + i * 0.45 + 0.05, Math.max(5.05, 6.35 - half), 6.35 + half - Math.max(5.05, 6.35 - half), 0.06, 0.08, PALE);
    if (i > -3) f.box(m - half, m + half, 6.35 + i * 0.45 - 0.05, 0.1, 0.06, 0.09, PALE);
  }
  // Red porch, doors and the blue signboard.
  f.box(m - 3.1, m + 3.1, 4.05, 0.85, 0, 2.3, RED);
  for (const u of [-2.6, 2.6]) f.box(m + u - 0.25, m + u + 0.25, 0, 4.05, 1.7, 0.5, PALE);
  f.panel(m - 1.6, m + 1.6, 0.1, 3.3, 0.06, 0x4a3524);
  for (const u of [-0.8, 0, 0.8]) f.box(m + u - 0.05, m + u + 0.05, 0.1, 3.2, 0.06, 0.06, 0x8a6a3c);
  f.box(m - 3, m + 3, 0, 0.34, 0, 2.8, BASE);
  f.board("केन्द्रीय संग्रहालय इन्दौर", m + 2, 5.1, 4.2, 0.85, BLUE, 2.45);
  f.board("CENTRAL MUSEUM INDORE", m + 2, 4.42, 4.2, 0.5, BLUE, 2.45);
  // Galleries with a band of high windows.
  wing.box(-0.2, wing.L + 0.2, WING - 0.1, 0.35, -0.2, 0.7, PALE);
  for (let u = 1.6; u < wing.L - 1; u += 2.6) {
    wing.panel(u - 0.8, u + 0.8, 4.6, 5.6, 0.05, DARK);
    wing.box(u - 0.95, u + 0.95, 5.65, 0.12, 0, 0.35, PALE);
    if (u > 5) wing.panel(u - 0.75, u + 0.75, 1.3, 3.2, 0.05, 0x4a4a42);
  }
}

// Forecourt with a round fountain and old stones on plinths.
function court(k, signs) {
  const { quad, ring, solid, light, clear, face } = k, { front } = tools(k, signs), X = 2480, Z = 1427;
  for (let i = 0; i < 28; i++) {
    const p = (t, r, y) => [X + Math.cos((t * Math.PI) / 14) * r, y, Z + Math.sin((t * Math.PI) / 14) * r];
    quad(p(i, 0, 0.05), p(i + 1, 0, 0.05), p(i + 1, 6.4, 0.05), p(i, 6.4, 0.05), i % 2 ? 0xb9a78c : 0xae9c82);
    quad(p(i, 0, 0.36), p(i + 1, 0, 0.36), p(i + 1, 1.9, 0.36), p(i, 1.9, 0.36), 0x4a7f86);
  }
  ring(X, Z, 0, 2.1, [[0, 1], [0.55, 1], [0.55, 0.88], [0.3, 0.88]], BASE, 24);
  ring(X, Z, 0.3, 0.5, [[0, 0.9], [0.6, 0.4], [1.1, 0.35], [1.25, 1.2], [1.4, 1.2], [1.35, 0.6], [1.8, 0.15], [1.95, 0]], STONE, 12);
  [[2473.5, 1409, 0], [2476.8, 1409.6, 1], [2480.1, 1410.2, 2], [2483.4, 1410.8, 3], [2472.6, 1416.5, 4], [2472.4, 1437, 2], [2476, 1438.6, 0], [2480, 1439.4, 3], [2484, 1439, 1]].forEach(([x, z, kind], n) => {
    if (!clear(x, z, 0.9)) return;
    solid([[x - 0.6, z - 0.45], [x + 0.6, z - 0.45], [x + 0.6, z + 0.45], [x - 0.6, z + 0.45]], 0.8, 0xc9c0ae);
    const look = n < 5 ? 0 : Math.PI, { oval, rod } = sculptor(face, 10)(x, 0.8, z, look, 1);
    if (kind === 0 || kind === 3) {
      // A deity standing in a carved slab with attendants.
      solid([[x - 0.55, z - 0.16], [x + 0.55, z - 0.16], [x + 0.55, z + 0.04], [x - 0.55, z + 0.04]], 1.75, 0x8f7a62, 0.8);
      oval(STONE, 0, 0.5, 0.12, 0.17, 0.52, 0.12); oval(STONE, 0, 1.12, 0.12, 0.2, 0.27, 0.12); oval(STONE, 0, 1.47, 0.14, 0.11, 0.13, 0.1); oval(STONE, 0, 1.64, 0.1, 0.13, 0.14, 0.09);
      for (const s of [-1, 1]) { rod(STONE, 0.045, [0.2 * s, 1.25, 0.12], [0.38 * s, 1.02, 0.16]); rod(STONE, 0.04, [0.2 * s, 1.2, 0.12], [0.4 * s, 1.42, 0.12]); oval(STONE, 0.4 * s, 0.26, 0.12, 0.09, 0.26, 0.07); oval(STONE, 0.4 * s, 0.56, 0.12, 0.06, 0.07, 0.06); }
    } else if (kind === 1) {
      // Seated figure with crossed legs.
      oval(STONE, 0, 0.2, 0.08, 0.52, 0.18, 0.3); oval(STONE, 0, 0.62, 0, 0.27, 0.36, 0.17); oval(STONE, 0, 1.1, 0.02, 0.15, 0.18, 0.15); oval(STONE, 0, 1.28, 0, 0.13, 0.09, 0.13);
      for (const s of [-1, 1]) rod(STONE, 0.07, [0.27 * s, 0.82, 0], [0.12 * s, 0.34, 0.24]);
    } else if (kind === 2) {
      // Fluted pillar with a cushion capital.
      ring(x, z, 0.8, 0.3, [[0, 1.3], [0.2, 1.3], [0.25, 1], [1.5, 0.92], [1.55, 1.25], [1.75, 1.35], [1.8, 1], [1.95, 1.5], [2.1, 1.5], [2.1, 0]], STONE, 12);
    } else {
      // Lion on its haunches.
      oval(STONE, 0, 0.4, -0.12, 0.28, 0.36, 0.42); oval(STONE, 0, 0.82, 0.14, 0.26, 0.4, 0.24); oval(0x937e64, 0, 1.18, 0.2, 0.32, 0.34, 0.27); oval(STONE, 0, 1.18, 0.38, 0.18, 0.19, 0.17);
      for (const s of [-1, 1]) rod(STONE, 0.08, [0.15 * s, 0.75, 0.26], [0.16 * s, 0.06, 0.34]);
    }
  });
  for (const [x, z] of [[2473, 1421.5], [2486, 1421]]) {
    if (!clear(x, z, 0.4)) continue;
    solid([[x - 0.05, z - 0.05], [x + 0.05, z - 0.05], [x + 0.05, z + 0.05], [x - 0.05, z + 0.05]], 3.4, 0x2f3335);
    ring(x, z, 3.35, 0.2, [[0, 0.4], [0.15, 1], [0.35, 0.9], [0.45, 0]], 0xfff0cc, 10);
    light(x, 3.6, z);
  }
  // Boundary wall towards the road, with a gate.
  const wall = front([2470.5, 1378], [2470.5, 1444]);
  for (const [a, b] of [[0, 12], [19, 36]]) if (clear(...wall.flat((a + b) / 2, 0), 0.6)) { wall.box(a, b, 0, 1.1, -0.15, 0.3, CREAM); wall.box(a, b, 1.1, 0.14, -0.22, 0.44, RED); }
  for (const [x, z, i] of [[2475.8, 1396, 1], [2477, 1397.6, 6], [2476.4, 1412.4, 3]]) if (clear(x, z, 0.35)) devotee(k, x, z, i === 3 ? 3.1 : i, i);
}

export const MODELS = [{ at: [2495, 1392], draw: museum }];
export const SCENES = [{ at: [2480, 1420], draw: court, lawns: [[[2468, 1404], [2489.5, 1404], [2489.5, 1442], [2468, 1442]]] }];
