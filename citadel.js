import { post } from "./flyovers.js";
import { tools } from "./vijaynagar.js";

// Phoenix Citadel mall on the bypass, on its mapped outline. Fronts, colours
// and proportions follow street photos of December 2022 and December 2025;
// roof domes and skylights follow aerial photos. Heights are scaled from those
// photos. The garden's planting is simplified. RAJWADA-DATA.md has the sources.
const CREAM = 0xe9d9ba, PALE = 0xf3ead6, WARM = 0xe2c89a, LINE = 0xf7f0df, SHADE = 0xcdb990, DOME = 0xb7b3a8, GLASS = 0x7f9aa3, IRON = 0x23282b,
  WALL = 12.5, TOWER = 16.8;

// The outline from the west entrance southwards, round to the north-west tower.
const WEST = [[8258, -3125], [8256.3, -3113.5], [8244.2, -3093.2]],
  SOUTHWEST = [[8244.2, -3093.2], [8241.6, -3078.3], [8241.8, -3058.1], [8252.4, -3044.6], [8277.2, -3039.8]],
  SOUTH = [[8277.2, -3039.8], [8297.9, -3038.1], [8325.4, -3037.5], [8361.7, -3044], [8381.6, -3040.7], [8398.4, -3034.9]],
  SOUTHEAST = [[8398.4, -3034.9], [8410.2, -3038.6], [8410, -3056]],
  EAST = [[8410, -3056], [8409.2, -3187.1], [8407.8, -3290]],
  PARKING = [[8407.8, -3290], [8407.2, -3336.1], [8413, -3344.9], [8412.7, -3359.4], [8404.2, -3368], [8394, -3368.8], [8384.1, -3359.2], [8378, -3368.5], [8336.1, -3355.9], [8338.7, -3290]],
  NORTH = [[8338.7, -3290], [8340.8, -3235.9], [8327, -3220.2], [8290, -3217.8]],
  NORTHWEST = [[8290, -3217.8], [8260.1, -3215.8], [8246.1, -3209.2], [8244.8, -3182.8], [8253, -3163.2]],
  ENTRANCE = [[8253, -3163.2], [8258.1, -3150.9], [8258, -3139]];

function mall(k, signs) {
  const { front, solid } = tools(k, signs), { quad, curtain, ring } = k,
    at = (f, u, y, out) => {
      const [x, z] = f.flat(u, out);
      return [x, y, z];
    },
    fronts = (line) => line.slice(1).map((b, i) => front(line[i], b));
  solid([...WEST, ...SOUTHWEST.slice(1), ...SOUTH.slice(1), ...SOUTHEAST.slice(1), ...EAST.slice(1), ...NORTH, ...NORTHWEST.slice(1), ...ENTRANCE.slice(1)], WALL, CREAM);
  solid(PARKING, 9.5, 0xcfc3a8);

  function cornice(f, y, teeth = true) {
    f.box(-0.3, f.L + 0.3, y - 1.5, 0.35, 0, 0.35, LINE);
    f.box(-0.4, f.L + 0.4, y - 0.35, 0.55, 0, 0.85, LINE);
    if (teeth) for (let u = 0.5; u < f.L - 0.3; u += 1.1) f.box(u, u + 0.45, y - 0.85, 0.5, 0, 0.55, PALE);
  }
  // A strip of plaster relief through [u, y] points on a front.
  function relief(f, points, w, color) {
    for (let i = 1; i < points.length; i++) {
      const [u, y] = points[i - 1], [v, h] = points[i], l = Math.hypot(v - u, h - y) || 1, a = ((h - y) / l) * w, b = ((v - u) / l) * w;
      quad(at(f, u - a, y + b, 0.14), at(f, v - a, h + b, 0.14), at(f, v + a, h - b, 0.14), at(f, u + a, y - b, 0.14), color);
    }
  }
  // Arched panel filled with a palm: the mall's repeated wall ornament.
  function palm(f, u, w, y, h) {
    const r = w / 2 - 0.12, spring = y + h - r, arch = [[u - r, y]];
    for (let i = 0; i <= 10; i++) arch.push([u - r * Math.cos((i * Math.PI) / 10), spring + r * Math.sin((i * Math.PI) / 10)]);
    relief(f, [...arch, [u + r, y]], 0.11, LINE);
    relief(f, [[u, y], [u, y + h - 0.3]], 0.09, LINE);
    for (let i = 0; i < 6; i++) {
      const foot = y + h * (0.06 + i * 0.12), reach = r * (0.93 - Math.max(0, i - 3) * 0.17), lift = h * 0.27;
      for (const s of [-1, 1]) relief(f, [[u, foot], [u + s * reach * 0.42, foot + lift * 0.72], [u + s * reach * 0.8, foot + lift], [u + s * reach, foot + lift * 0.86]], 0.08, PALE);
    }
  }
  function palms(f, from, to, y = 1.2, h = 9) {
    f.panel(from, to, 0.8, WALL - 1.6, 0.05, WARM);
    const n = Math.max(1, Math.round((to - from) / 3.5)), w = (to - from) / n;
    for (let i = 0; i < n; i++) palm(f, from + (i + 0.5) * w, w, y, h);
  }
  // Framed panels with a carved screen in the middle, between pilasters.
  function bays(f, from, to, y, pitch = 5.6) {
    const n = Math.max(1, Math.round((to - from) / pitch)), w = (to - from) / n;
    for (let i = 0; i < n; i++) {
      const u = from + i * w;
      f.box(u + 0.1, u + 1, 0.6, y - 2.2, 0, 0.55, LINE);
      f.box(u - 0.05, u + 1.15, y - 2, 0.35, 0, 0.75, PALE);
      f.panel(u + 1.7, u + w - 0.6, 1.4, y - 2.8, 0.08, PALE);
      f.panel(u + 2.2, u + w - 1.1, 2, y - 5.2, 0.12, SHADE);
      f.panel(u + 2.2, u + w - 1.1, y - 4.6, y - 3.4, 0.12, WARM);
      for (let h = 2.6; h < y - 5.4; h += 0.9) f.panel(u + 2.2, u + w - 1.1, h, h + 0.12, 0.15, LINE);
      for (let v = u + 2.75; v < u + w - 1.3; v += 0.62) f.panel(v, v + 0.1, 2, y - 5.2, 0.16, LINE);
    }
  }
  const plinth = (f) => f.box(-0.1, f.L + 0.1, 0, 0.75, 0, 0.35, SHADE);

  // Long walls: palms next to the entrances, framed bays elsewhere.
  for (const f of [...fronts(WEST), ...fronts(ENTRANCE)]) {
    plinth(f);
    cornice(f, WALL);
    palms(f, 0.3, f.L - 0.3);
  }
  fronts(SOUTH).forEach((f, i) => {
    plinth(f);
    cornice(f, WALL);
    if (i < 2) bays(f, 0.4, f.L - 0.4, WALL);
    else if (i === 2) {
      bays(f, 0.4, 20, WALL);
      palms(f, 20.6, f.L - 0.4);
    } else palms(f, 0.4, f.L - 0.4);
  });
  for (const f of [...fronts(EAST), ...fronts(NORTH)]) {
    plinth(f);
    cornice(f, WALL, false);
    for (let u = 4; u < f.L - 2; u += 9) f.box(u, u + 0.8, 0.7, WALL - 2.2, 0, 0.35, PALE);
  }
  for (const f of fronts(PARKING)) {
    f.box(0, f.L, 8.9, 0.7, 0, 0.3, PALE);
    if (f.L > 12) for (const y of [1.4, 5.2]) f.panel(1, f.L - 1, y, y + 2.2, 0.06, 0x4b4a45);
  }

  // Corner towers with a storey more.
  solid([...SOUTHWEST, [8277.2, -3085]], TOWER, CREAM);
  solid([...NORTHWEST, [8290, -3163.2]], TOWER, CREAM);
  solid([...SOUTHEAST, [8398.4, -3056]], TOWER - 0.8, CREAM);
  for (const [line, y] of [[SOUTHWEST, TOWER], [NORTHWEST, TOWER], [SOUTHEAST, TOWER - 0.8]])
    for (const f of fronts(line)) {
      plinth(f);
      cornice(f, y);
      f.box(-0.2, f.L + 0.2, 5.3, 0.6, 0, 0.7, LINE);
      f.box(-0.2, f.L + 0.2, 12.6, 0.4, 0, 0.5, LINE);
    }
  // A tall window between pairs of columns, with a balcony.
  function loggia(f, u) {
    f.sheet(u - 1.5, u + 1.5, 6.4, 12, 0.1, 0x5f6f73);
    for (const s of [-1, 1]) for (const d of [1.75, 2.35]) {
      const [x, z] = f.flat(u + s * d, 0.75);
      ring(x, z, 5.9, 0.2, [[0, 1.5], [0.25, 1.4], [0.3, 1], [5.7, 0.85], [5.75, 1.3], [6.1, 1.6]], LINE, 10);
    }
    f.box(u - 2.9, u + 2.9, 12, 0.6, 0, 1.2, LINE);
    f.box(u - 2.9, u + 2.9, 5.4, 0.5, 0, 1.3, LINE);
    for (let v = -1.4; v < 1.5; v += 0.25) f.box(u + v, u + v + 0.05, 5.9, 0.95, 1, 0.05, IRON);
    f.box(u - 1.5, u + 1.5, 6.85, 0.07, 0.98, 0.09, IRON);
  }
  const [s0, s1, s2, s3] = fronts(SOUTHWEST), [n0, n1, n2, n3] = fronts(NORTHWEST);
  loggia(s0, 4.5);
  s0.board("Phoenix Citadel", 10.6, 9.4, 6.4, 1.3, 0x6b4b2a);
  // Curved glazed bay of shop windows on the south-west corner.
  for (const [f, names] of [[s1, ["H&M", "PUMA", "Croma"]], [s2, ["Shoppers Stop", "Max", "Bata"]]]) {
    f.sheet(1, f.L - 1, 6.2, 12.3, 0.16, 0x4d5f66);
    for (let i = 0; i <= 3; i++) f.box(1 + (i * (f.L - 2)) / 3 - 0.2, 1 + (i * (f.L - 2)) / 3 + 0.2, 5.9, 6.7, 0, 0.5, LINE);
    names.forEach((name, i) => f.board(name, 1 + ((i + 0.5) * (f.L - 2)) / 3, 9.3, (f.L - 2) / 3 - 1.2, 2.2, [0x9c2b2b, 0x24282b, 0x23577a][i], 0.5));
  }
  loggia(s3, s3.L - 5);
  s3.board("Fabindia", 5, 9.3, 5, 3.4, 0x7a2f24);
  s3.board("KFC", 11.4, 9.3, 5, 3.4, 0xa3242b);
  s3.board("PHOENIX CITADEL", s3.L / 2, TOWER + 1.1, 17, 1.7, 0x3a3f43, -0.6);
  n1.board("INOX", n1.L / 2, 9.2, n1.L - 3, 5.6, 0x1d2a6b, 0.5);
  n2.board("INOX", 7, 9.2, 10, 5.8, 0x1d2a6b, 0.5);
  loggia(n2, n2.L - 6);
  loggia(n3, 5);
  bays(n3, 9, n3.L - 0.5, 12.6);
  for (let u = 2; u < n0.L - 2; u += 7) n0.box(u, u + 0.8, 0.7, WALL - 1.2, 0, 0.35, PALE);
  // Arches at street level of both western towers.
  for (const f of [s1, s2, n1, n2]) {
    const n = Math.floor(f.L / 4.2), w = f.L / n;
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) * w;
      f.sheet(u - w * 0.36, u + w * 0.36, 0.8, 4.7, 0.1, 0x39474c);
      const arch = Array.from({ length: 9 }, (_, j) => [u - w * 0.38 * Math.cos((j * Math.PI) / 8), 3 + 1.8 * Math.sin((j * Math.PI) / 8)]);
      relief(f, [[u - w * 0.38, 0.8], ...arch, [u + w * 0.38, 0.8]], 0.16, LINE);
    }
  }
  const [e0, e1] = fronts(SOUTHEAST);
  for (const f of [e0, e1]) f.sheet(2, f.L - 2, 6.4, 12.2, 0.14, 0x4d5f66);
  e0.board("PHOENIX CITADEL", e0.L / 2, 14.2, 9, 1, 0x3a3f43, 0.5);

  // West entrance: a vaulted porch over the drop-off lane, with a fan window.
  const gate = front([8257.2, -3140.5], [8257.2, -3123.5]), mid = gate.L / 2;
  solid([[8257.2, -3140.5], [8257.2, -3123.5], [8263, -3123.5], [8263, -3140.5]], 17, CREAM);
  cornice(gate, 17);
  gate.sheet(mid - 5, mid + 5, 0.1, 7, 0.1, 0x43555b);
  for (let u = -5; u <= 5; u += 2) gate.box(mid + u - 0.12, mid + u + 0.12, 0, 7, 0, 0.3, 0x8a6a3c);
  gate.box(mid - 5, mid + 5, 2.9, 0.18, 0, 0.3, 0x8a6a3c);
  for (const s of [-1, 1]) {
    gate.box(mid + s * 7.3 - 1.1, mid + s * 7.3 + 1.1, 0, 16.4, 0, 0.7, PALE);
    for (const u of [6, 7.9]) for (const out of [4.9, 12.6]) {
      const [x, z] = gate.flat(mid + s * u, out);
      ring(x, z, 0, 0.42, [[0, 1.6], [0.7, 1.6], [0.75, 1.15], [1, 1], [6.5, 0.86], [6.6, 1.2], [7, 1.55], [7.2, 1.55]], LINE, 14);
    }
    gate.box(mid + s * 6.95 - 1.75, mid + s * 6.95 + 1.75, 7.2, 1.9, 0, 13.6, PALE);
    gate.box(mid + s * 6.95 - 2, mid + s * 6.95 + 2, 9.1, 0.4, 0, 13.9, LINE);
  }
  gate.box(mid - 8.7, mid + 8.7, 7.2, 1.9, 12, 1.6, PALE);
  gate.box(mid - 9, mid + 9, 9.1, 0.4, 12, 2, LINE);
  const vault = (r, i, out) => at(gate, mid - r * Math.cos((i * Math.PI) / 16), 9.4 + r * Math.sin((i * Math.PI) / 16), out);
  for (let i = 0; i < 16; i++) {
    curtain(vault(5.1, i, 0.2), vault(5.1, i + 1, 0.2), vault(5.1, i + 1, 13.4), vault(5.1, i, 13.4), 0xa9bcc0);
    curtain(vault(0.9, i, 13.3), vault(0.9, i + 1, 13.3), vault(4.8, i + 1, 13.3), vault(4.8, i, 13.3), GLASS);
    quad(vault(4.8, i, 13.45), vault(4.8, i + 1, 13.45), vault(5.4, i + 1, 13.45), vault(5.4, i, 13.45), LINE);
    quad(vault(5.4, i, 13.45), vault(5.4, i + 1, 13.45), vault(5.4, i + 1, 12.7), vault(5.4, i, 12.7), LINE);
    if (i) quad(vault(0.9, i - 0.12, 13.4), vault(0.9, i + 0.12, 13.4), vault(4.8, i + 0.04, 13.4), vault(4.8, i - 0.04, 13.4), LINE);
    quad(vault(0, i, 13.42), vault(0.9, i, 13.42), vault(0.9, i + 1, 13.42), vault(0, i, 13.42), LINE);
  }
  gate.board("PHOENIX CITADEL", mid, 18.1, 14, 1.7, 0x3a3f43, 0.5);
  // Lodges beside the porch.
  for (const s of [-1, 1]) {
    const u = mid + s * 13.2;
    gate.box(u - 2.6, u + 2.6, 0, 4.2, 0.4, 4, PALE);
    gate.box(u - 3, u + 3, 4.2, 0.5, 0.2, 4.6, LINE);
    gate.panel(u - 1.9, u + 1.9, 0.9, 3.4, 4.45, 0x4c5a5e);
  }

  // South porch.
  const south = front([8354, -3042.9], [8376, -3041.9]), m = south.L / 2;
  solid([[8354, -3042.9], [8376, -3041.9], [8376, -3047], [8354, -3047]], 13.6, CREAM);
  cornice(south, 13.6);
  south.sheet(m - 5, m + 5, 0.1, 7.2, 0.4, 0x43555b);
  for (const u of [-7.6, -5.8, 5.8, 7.6]) {
    const [x, z] = south.flat(m + u, 7.9);
    ring(x, z, 0, 0.42, [[0, 1.6], [0.7, 1.6], [0.75, 1.15], [1, 1], [7.3, 0.86], [7.4, 1.2], [7.8, 1.55], [8, 1.55]], LINE, 14);
  }
  south.box(m - 9, m + 9, 8, 1.7, 0, 9, PALE);
  south.box(m - 9.5, m + 9.5, 9.7, 0.45, 0, 9.5, LINE);
  south.board("PHOENIX CITADEL", m, 11, 12, 1.4, 0x3a3f43, 8.6);

  // Roof: domes, the great vaulted hall and glazed barrel skylights.
  for (const [x, z, r] of [[8272, -3130, 9], [8354, -3201, 11], [8365, -3073, 11]]) {
    ring(x, z, WALL, r, [[0, 1.08], [1.3, 1.08], [1.35, 1]], LINE, 28);
    ring(x, z, WALL + 1.35, r, [[0, 1], [r * 0.2, 0.93], [r * 0.36, 0.78], [r * 0.48, 0.55], [r * 0.54, 0.25], [r * 0.56, 0]], DOME, 28);
    ring(x, z, WALL + 1.3 + r * 0.55, 0.9, [[0, 1], [0.9, 0.8], [1.3, 0]], LINE, 10);
  }
  const hall = [[8296, -3132], [8304, -3151], [8322.6, -3164], [8338.5, -3173], [8341, -3097], [8322.6, -3105], [8304, -3116]];
  solid(hall, 3.4, 0xc9b591, WALL);
  for (const [x, z, angle] of [[8301, -3176], [8281, -3155], [8282, -3107], [8296, -3092], [8316, -3077], [8341, -3071], [8377, -3095], [8379, -3132], [8372, -3170]].map(([x, z]) => [x, z, Math.atan2(z + 3134, x - 8322) + Math.PI / 2])) {
    const c = Math.cos(angle), s = Math.sin(angle), p = (l, i) => {
      const w = -3 * Math.cos((i * Math.PI) / 6), y = WALL + 0.5 + 2.2 * Math.sin((i * Math.PI) / 6);
      return [x + c * l - s * w, y, z + s * l + c * w];
    };
    for (let i = 0; i < 6; i++) {
      curtain(p(-9, i), p(-9, i + 1), p(9, i + 1), p(9, i), 0xb9c6c8);
      for (const l of [-9, 9]) quad(p(l, i), p(l, i + 1), p(l, 6), p(l, 0), LINE);
    }
  }
}

// Garden between the bypass and the mall: pools, paving, hedges and lamps.
function garden({ solid, quad, ring, light, clear }) {
  const flat = (x0, x1, z0, z1, y, color) => quad([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], color),
    block = (x0, x1, z0, z1, y, h, color) => solid([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], h, color, y);
  flat(8206, 8230, -3182, -3094, 0.05, 0xcabb9f);
  for (const z of [-3164, -3132, -3104]) {
    flat(8222, 8229.5, z - 6, z + 6, 0.07, 0xa8503f);
    for (const [r, c] of [[4.6, 0xd9c7a2], [3.2, 0xa8503f], [1.7, 0xd9c7a2]]) flat(8225.75 - r * 0.8, 8225.75 + r * 0.8, z - r, z + r, 0.08 + (5 - r) * 0.004, c);
  }
  for (const z of [-3152, -3112]) {
    // A long pool with a stone rim and low jets.
    for (const [x0, x1, z0, z1] of [[8210, 8210.5, z - 12, z + 12], [8216.5, 8217, z - 12, z + 12], [8210.5, 8216.5, z - 12, z - 11.5], [8210.5, 8216.5, z + 11.5, z + 12]]) block(x0, x1, z0, z1, 0, 0.55, 0xddcfb2);
    flat(8210.5, 8216.5, z - 11.5, z + 11.5, 0.38, 0x3f7f86);
    for (let i = -2; i <= 2; i++) ring(8213.5, z + i * 4.4, 0.36, 0.5, [[0, 0.5], [0.35, 0.16], [1.3, 0.12], [1.5, 0.4], [1.1, 0.75], [0.6, 0.9]], 0xdcebed, 8);
  }
  // Clipped hedges, leaving the middle walk open.
  for (const z of [-3180, -3140.5, -3124, -3096]) block(8208, 8220, z - 0.6, z + 0.6, 0, 0.8, 0x3f6a35);
  for (const [x, z] of [[8207.5, -3172], [8207.5, -3160], [8207.5, -3148], [8207.5, -3116], [8207.5, -3104], [8219.5, -3172], [8219.5, -3148], [8219.5, -3116], [8230.5, -3140], [8230.5, -3124]]) {
    if (!clear(x, z, 0.7)) continue;
    ring(x, z, 0, 0.62, [[0, 0.8], [0.2, 0.85], [0.3, 0.5], [0.5, 0.55], [0.95, 1.05], [1.1, 1.1], [1.1, 0.85]], 0xe2d6bd, 12);
    ring(x, z, 1.05, 0.55, [[0, 0.9], [0.4, 1.1], [0.8, 0.8], [1, 0]], 0x4d7a3b, 9);
  }
  // Black lamp posts with twin globes.
  for (const [x, z] of [[8208, -3166], [8208, -3138], [8208, -3126], [8208, -3098], [8221, -3154], [8221, -3110], [8231, -3150], [8231, -3114]]) {
    if (!clear(x, z, 0.4)) continue;
    post(solid, x, z, 0, 4.4, 0.06, IRON);
    ring(x, z, 0, 0.2, [[0, 1.2], [0.5, 1], [0.7, 0.4]], IRON, 8);
    block(x - 0.05, x + 0.05, z - 0.75, z + 0.75, 4.1, 0.08, IRON);
    for (const s of [-0.7, 0.7]) ring(x, z + s, 4.18, 0.24, [[0, 0.4], [0.12, 0.9], [0.3, 1], [0.45, 0.7], [0.52, 0]], 0xfff1cf, 10);
    light(x, 4.4, z);
  }
}

export const MODELS = [
  { at: [8330, -3120], draw: mall },
  // Mapped shapes that are parts of the garden.
  { at: [8224, -3180], draw: () => {} },
  { at: [8214, -3095], draw: () => {} },
];
export const SCENES = [
  { at: [8220, -3135], draw: garden, trees: [[8205, -3176, 7], [8205, -3154, 7], [8205, -3110, 7], [8205, -3095, 7], [8221.5, -3177, 6], [8221.5, -3097, 6]] },
];
