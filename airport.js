import * as T from "./node_modules/three/build/three.module.js";
import { post } from "./flyovers.js";
import { devotee } from "./khajrana.js";
import { tools } from "./vijaynagar.js";

// Devi Ahilyabai Holkar Airport: runway, taxiways, aprons and stands as mapped,
// the terminal with its wave roof from Commons photos of 2018 to 2021 and an
// aerial photo. Aircraft are plain airliners without any airline's marks, and
// their timetable is invented. RAJWADA-DATA.md has the sources.
const CONCRETE = 0xa9a397, ASPHALT = 0x4b4d4f, WHITE = 0xf2f1ec, YELLOW = 0xe6b82a, BRICK = 0xa65a48, GLASS = 0x2f4a5a, PALE = 0x5f8496, ROOF = 0xd7dbdc, STEEL = 0x8f979b, BLUE = 0x24498c,
  // Runway 07/25, east end first.
  EAST = [-4531, -876], WEST = [-6990, 268], WIDE = 45,
  APRONS = [
    [[-4709, -975], [-4688, -968], [-4669, -1021], [-4962, -1128], [-5077, -1076], [-5255, -995], [-5173, -826], [-4883, -963], [-4732, -911]],
    [[-5398, -920], [-5321, -756], [-5674, -594], [-5724, -702], [-5488, -804], [-5516, -865]],
    [[-5774, 48], [-5652, -11], [-5707, -124], [-5779, -95], [-5808, -83], [-5828, -74]],
  ],
  TAXIWAYS = [
    [[-5935, -424], [-4910, -902]], [[-5676, -695], [-5395, -824]], [[-5884, -246], [-5951, -390], [-5951, -408], [-5935, -424]], [[-5638, -563], [-5689, -670], [-5676, -695]],
    [[-5395, -824], [-5369, -817], [-5320, -711]], [[-4824, -961], [-4845, -953], [-4871, -880], [-4870, -860]], [[-4722, -998], [-4756, -889], [-4718, -789]], [[-4967, -1066], [-4894, -910], [-4831, -775], [-4819, -763], [-4789, -756]],
    [[-5027, -645], [-5058, -650], [-5074, -665], [-5174, -881], [-5163, -908], [-4954, -1004], [-4763, -939]], [[-5074, -665], [-5073, -640], [-5087, -617]], [[-5808, -83], [-5870, -216], [-5857, -259]],
  ],
  // Stands in use all day: nose and tail end of the mapped guide line.
  PARKED = [[-5165, -1000, -5128, -924], [-5122, -1017, -5088, -943], [-5048, -1051, -5014, -978], [-5033, -969, -5008, -916], [-5091, -942, -5065, -890], [-5446, -877, -5417, -814], [-5496, -778, -5467, -715], [-5578, -740, -5550, -677]],
  BRIDGES = [[[-5237, -1010], [-5227, -987], [-5209, -970]], [[-5199, -1027], [-5191, -1005], [-5174, -992]], [[-5155, -1048], [-5144, -1024], [-5125, -1014]], [[-5118, -1065], [-5109, -1046], [-5091, -1026]], [[-5088, -1086], [-5070, -1059], [-5052, -1046]]];

const way = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l, l]; },
  [RX, RZ, RUN] = way(EAST, WEST),
  // s metres down the runway from its east end, w to the right.
  strip = (s, w, y) => [EAST[0] + RX * s - RZ * w, y, EAST[1] + RZ * s + RX * w];

function paving(from, to) {
  return ({ quad, light }) => {
    const part = (s, e, w0, w1, y, c) => quad(strip(s, w0, y), strip(e, w0, y), strip(e, w1, y), strip(s, w1, y), c);
    part(from, to, -WIDE / 2 - 7, WIDE / 2 + 7, 0.03, 0x8d877b);
    part(from, to, -WIDE / 2, WIDE / 2, 0.05, ASPHALT);
    for (const s of [-1, 1]) part(from, to, s * (WIDE / 2 - 1.2) - 0.45, s * (WIDE / 2 - 1.2) + 0.45, 0.065, WHITE);
    for (let s = Math.ceil(from / 50) * 50; s < to; s += 50) if (s > 120 && s < RUN - 120) part(s, s + 30, -0.45, 0.45, 0.065, WHITE);
    for (const [near, dir] of [[0, 1], [RUN, -1]]) {
      const at = (d) => near + dir * d;
      // Threshold bars, aiming points and touchdown marks.
      if (at(20) >= from && at(20) < to) for (let i = 0; i < 6; i++) for (const w of [-1, 1]) part(Math.min(at(12), at(42)), Math.max(at(12), at(42)), w * (3.6 + i * 2.9) - 0.9, w * (3.6 + i * 2.9) + 0.9, 0.065, WHITE);
      for (const [d, long, wide, w] of [[400, 45, 6, 8], [150, 22, 5, 7], [650, 22, 3.6, 7]]) if (at(d) >= from && at(d) < to) for (const s of [-1, 1]) part(Math.min(at(d), at(d + long)), Math.max(at(d), at(d + long)), s * (w + wide / 2) - wide / 2, s * (w + wide / 2) + wide / 2, 0.065, WHITE);
    }
    for (let s = Math.ceil(from / 60) * 60; s < to; s += 60) for (const w of [-1, 1]) {
      const [x, , z] = strip(s, w * (WIDE / 2 + 2.5), 0);
      quad([x - 0.12, 0.05, z - 0.12], [x + 0.12, 0.05, z - 0.12], [x + 0.12, 0.35, z + 0.12], [x - 0.12, 0.35, z + 0.12], 0xfff2c0);
      if (s % 120 === 0) light(x, 1.2, z, false, 2);
    }
  };
}
function apron(ring) {
  return ({ quad, face, light, solid, clear }) => {
    for (const [i, j, k] of T.ShapeUtils.triangulateShape(ring.map((p) => new T.Vector2(...p)), [])) face([ring[k][0], 0.035, ring[k][1]], [ring[j][0], 0.035, ring[j][1]], [ring[i][0], 0.035, ring[i][1]], CONCRETE);
    // Floodlight masts at two corners.
    for (const [x, z] of [ring[0], ring[Math.floor(ring.length / 2)]]) {
      if (!clear(x, z, 0.6)) continue;
      post(solid, x, z, 0, 22, 0.16, STEEL);
      for (let a = 0; a < 6; a++) quad([x + Math.cos(a) * 0.4, 21.4, z + Math.sin(a) * 0.4], [x + Math.cos(a) * 1.3, 21.4, z + Math.sin(a) * 1.3], [x + Math.cos(a) * 1.3, 22.1, z + Math.sin(a) * 1.3], [x + Math.cos(a) * 0.4, 22.1, z + Math.sin(a) * 0.4], 0xf6f2e0);
      light(x, 20, z, false, 0.5);
    }
  };
}
function taxiway(path) {
  return ({ quad }) => {
    for (let i = 1; i < path.length; i++) {
      const a = path[i - 1], [dx, dz, l] = way(a, path[i]), p = (s, w, y) => [a[0] + dx * s - dz * w, y, a[1] + dz * s + dx * w], from = i > 1 ? -5 : 0, to = l + (i + 1 < path.length ? 5 : 0);
      quad(p(from, -9, 0.043), p(to, -9, 0.043), p(to, 9, 0.043), p(from, 9, 0.043), 0x5d5f60);
      quad(p(0, -0.12, 0.07), p(l, -0.12, 0.07), p(l, 0.12, 0.07), p(0, 0.12, 0.07), YELLOW);
    }
  };
}

// The terminal's frame: u along the road front, w towards the apron.
const A = [-5280, -1087], [UX, UZ, LONG] = way(A, [-5118, -1158]), DEEP = 86, P = (u, w) => [A[0] + UX * u - UZ * w, A[1] + UZ * u + UX * w];

function terminal(k, signs) {
  const { front, solid } = tools(k, signs), { quad, curtain, light, clear } = k, BAYS = 9, bay = LONG / BAYS, HIGH = 9.5,
    // Shallow arches side by side, higher in the middle of the building.
    crest = (u, w) => HIGH + 1.2 + 4.2 * Math.sin((Math.PI * Math.max(0, Math.min(1, (w + 7) / (DEEP + 14))))) + 2.5 * Math.sqrt(Math.abs(Math.sin((Math.PI * u) / bay))),
    at = (u, w, lift = 0) => { const [x, z] = P(u, w); return [x, crest(u, w) + lift, z]; };
  solid([P(0, 0), P(LONG, 0), P(LONG, DEEP), P(0, DEEP)], HIGH, 0xb9b6ae);
  for (let i = 0; i < BAYS; i++)
    for (let j = 0; j < 8; j++) for (let q = 0; q < 6; q++) {
      const u0 = (i + q / 6) * bay, u1 = (i + (q + 1) / 6) * bay, w0 = -7 + (j * (DEEP + 14)) / 8, w1 = -7 + ((j + 1) * (DEEP + 14)) / 8, valley = q === 0 || q === 5;
      (valley ? curtain : quad)(at(u0, w0), at(u1, w0), at(u1, w1), at(u0, w1), valley ? 0x86a0aa : ROOF);
      if (j === 0) quad(at(u0, w0), at(u1, w0), at(u1, w0, -0.5), at(u0, w0, -0.5), 0x9ca4a7);
      if (j === 7) quad(at(u0, w1), at(u1, w1), at(u1, w1, -0.5), at(u0, w1, -0.5), 0x9ca4a7);
    }
  const road = front(P(LONG, 0), P(0, 0)), air = front(P(0, DEEP), P(LONG, DEEP)), ends = [front(P(0, 0), P(0, DEEP)), front(P(LONG, DEEP), P(LONG, 0))];
  for (const f of [road, air, ...ends]) {
    const main = f === road || f === air, n = main ? BAYS : 4, w = f.L / n;
    for (let i = 0; i < n; i++) {
      const u = i * w;
      f.sheet(u + 0.2, u + w - 0.2, f === road ? 0.2 : 5.8, HIGH, 0.12, GLASS);
      // Light panes in a zigzag, as on the apron side.
      for (let q = 0; q < 4; q++) curtain(f.at(u + (q * w) / 4 + 0.3, 6, 0.15), f.at(u + ((q + 0.5) * w) / 4, 6, 0.15), f.at(u + ((q + (q % 2 ? 0.95 : 0.25)) * w) / 4, HIGH - 0.2, 0.15), f.at(u + ((q + (q % 2 ? 0.7 : 0.05)) * w) / 4 + 0.2, HIGH - 0.2, 0.15), PALE);
      f.box(u - 0.35, u + 0.35, 0, HIGH, 0, 0.6, WHITE);
      // Raking struts below the eaves.
      if (main) for (const s of [-3.4, 3.4]) quad(f.at(u, HIGH - 2.6, 0.5), f.at(u + 0.3, HIGH - 2.6, 0.5), f.at(u + s + 0.3, HIGH + 1.6, 6.2), f.at(u + s, HIGH + 1.6, 6.2), WHITE);
    }
    f.box(-0.3, f.L + 0.3, 4.4, 1.3, 0, 1.2, WHITE);
    if (f !== road) {
      f.panel(0, f.L, 0.1, 4.4, 0.05, BRICK);
      for (let u = 6; u < f.L - 4; u += 11) f.panel(u, u + 4.4, 0.1, 3.6, 0.08, 0x35393c);
    }
  }
  // Gables between the wall and the arched roof.
  for (const w of [0, DEEP]) for (let i = 0; i < BAYS * 6; i++) {
    const u0 = (i * bay) / 6, u1 = ((i + 1) * bay) / 6, [x, z] = P(u0, w), [v, y] = P(u1, w);
    curtain([x, HIGH, z], [v, HIGH, y], at(u1, w, -0.05), at(u0, w, -0.05), 0x4a6877);
  }
  // Road side: drop-off canopy, doors, names and travellers.
  const m = road.L / 2;
  road.box(8, road.L - 8, 4.4, 0.35, 1.2, 6.5, 0xe3e5e4);
  for (let u = 12; u < road.L - 8; u += 13) {
    const [x, , z] = road.at(u, 0, 7);
    if (clear(x, z, 0.5)) post(solid, x, z, 0, 4.4, 0.22, WHITE);
    light(...road.at(u, 4.1, 4));
  }
  for (const u of [30, 62, m, road.L - 62, road.L - 30]) {
    road.sheet(u - 3, u + 3, 0.1, 3.4, 0.4, 0x8fb0bb);
    road.box(u - 3.2, u + 3.2, 3.4, 0.3, 0, 0.6, STEEL);
    road.panel(u - 0.05, u + 0.05, 0.1, 3.4, 0.45, WHITE);
  }
  road.board("देवी अहिल्याबाई होलकर विमानतल", m - 21, 7.3, 34, 2, BLUE, 1.2);
  road.board("DEVI AHILYABAI HOLKAR AIRPORT", m + 21, 7.3, 34, 2, BLUE, 1.2);
  road.board("DEPARTURES · प्रस्थान", 46, 3.95, 15, 0.8, BLUE, 7.8);
  road.board("ARRIVALS · आगमन", road.L - 46, 3.95, 15, 0.8, BLUE, 7.8);
  air.board("इन्दौर", 40, 5.05, 5, 0.95, BLUE, 1.35);
  air.board("INDORE", air.L - 40, 5.05, 5, 0.95, BLUE, 1.35);
  [[28, 4, 1], [33, 5, 4], [60, 4.6, 6], [66, 3.6, 3], [m - 4, 5, 2], [m + 5, 4, 9], [road.L - 58, 5, 0], [road.L - 33, 4, 7], [road.L - 27, 5.4, 5]].forEach(([u, out, i]) => {
    const [x, , z] = road.at(u, 0, out);
    if (!clear(x, z, 0.3)) return;
    devotee(k, x, z, i * 0.8, i);
    // A suitcase on wheels.
    const [a, , b] = road.at(u + 0.55, 0, out);
    solid([[a - 0.16, b - 0.24], [a + 0.16, b - 0.24], [a + 0.16, b + 0.24], [a - 0.16, b + 0.24]], 0.62, [0x24498c, 0xb8323a, 0x33383c][i % 3], 0.06);
  });
}
// Glazed bridges on legs from the upper floor to the stands.
function bridges({ quad, solid, clear }) {
  for (const path of BRIDGES) path.slice(1).forEach((b, i) => {
    const a = path[i], [dx, dz, l] = way(a, b), p = (s, w, y) => [a[0] + dx * s - dz * w, y, a[1] + dz * s + dx * w];
    for (const w of [-1.6, 1.6]) {
      quad(p(-0.6, w, 4.6), p(l + 0.6, w, 4.6), p(l + 0.6, w, 5.3), p(-0.6, w, 5.3), WHITE);
      quad(p(-0.6, w, 5.3), p(l + 0.6, w, 5.3), p(l + 0.6, w, 6.5), p(-0.6, w, 6.5), GLASS);
      quad(p(-0.6, w, 6.5), p(l + 0.6, w, 6.5), p(l + 0.6, w, 7.3), p(-0.6, w, 7.3), WHITE);
    }
    for (const y of [4.6, 7.3]) quad(p(-0.6, -1.6, y), p(l + 0.6, -1.6, y), p(l + 0.6, 1.6, y), p(-0.6, 1.6, y), 0xc9cdce);
    const [x, , z] = p(l - 1, 0, 0);
    if (i && clear(x, z, 0.8)) solid([[x - 0.4, z - 0.4], [x + 0.4, z - 0.4], [x + 0.4, z + 0.4], [x - 0.4, z + 0.4]], 4.6, STEEL);
    if (i) quad(p(l + 0.6, -1.9, 4.4), p(l + 0.6, 1.9, 4.4), p(l + 0.6, 1.9, 7.5), p(l + 0.6, -1.9, 7.5), 0x33383c);
  });
}
// Baggage carts, a tug and steps between the stands.
function ramp({ solid, quad }) {
  for (const [x, z, a] of [[-5148, -975, 0.4], [-5104, -996, 0.5], [-5030, -1022, 0.4], [-5190, -944, 1.1]])
    for (let i = 0; i < 4; i++) {
      const c = Math.cos(a), s = Math.sin(a), X = x + c * i * 3.2, Z = z + s * i * 3.2, r = (l, w) => [X + c * l - s * w, Z + s * l + c * w], body = [r(-1.2, -0.7), r(1.2, -0.7), r(1.2, 0.7), r(-1.2, 0.7)];
      solid(body, i ? 0.5 : 1.1, i ? 0x3b4a8f : YELLOW, 0.3);
      if (i) solid([r(-1, -0.6), r(1, -0.6), r(1, 0.6), r(-1, 0.6)], 0.7, [0x7a4a34, 0x33383c, 0xb8323a][i - 1], 0.8);
      for (const l of [-0.8, 0.8]) for (const w of [-0.72, 0.72]) { const [u, v] = r(l, w); quad([u - 0.2, 0, v], [u + 0.2, 0, v], [u + 0.2, 0.4, v], [u - 0.2, 0.4, v], 0x1c1f21); }
    }
}

// Airliner along x with the nose at +x, wheels at y = 0. `trim` holds the parts
// that take a colour of their own on each aircraft.
function airliner() {
  const shells = { body: [], trim: [] }, add = (list, g, c) => {
    const flat = g.index ? g.toNonIndexed() : g;
    flat.computeVertexNormals();
    const tint = new T.Color(c);
    list.push([flat.attributes.position.array, flat.attributes.normal.array, tint]);
  }, { body, trim } = shells;
  // Fuselage as a turned shape: distance from the tail, radius, lift.
  const line = [[-18.5, 0.15, 1.5], [-16, 0.75, 1.15], [-12, 1.45, 0.5], [-8.5, 1.95, 0.08], [-5, 2, 0], [12, 2, 0], [14.4, 1.85, -0.05], [16.2, 1.45, -0.2], [17.5, 0.85, -0.42], [18.1, 0.1, -0.55]], hull = [], n = 18;
  for (let i = 1; i < line.length; i++) for (let j = 0; j < n; j++) {
    const p = ([x, r, up], t) => [x, 3.6 + up + r * Math.cos((t * 2 * Math.PI) / n), r * Math.sin((t * 2 * Math.PI) / n)], [a, b, c, d] = [p(line[i - 1], j), p(line[i], j), p(line[i], j + 1), p(line[i - 1], j + 1)];
    hull.push(...a, ...c, ...b, ...a, ...d, ...c);
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(hull, 3));
  add(body, g, 0xf4f5f4);
  const plate = (list, points, thick, c) => {
    // A flat wing panel from its outline, top and bottom.
    const v = [], put = (...q) => v.push(...q.flat());
    for (let i = 1; i + 1 < points.length; i++) {
      put(points[0], points[i], points[i + 1]);
      put(...[points[0], points[i + 1], points[i]].map((p) => [p[0] - thick[0], p[1] - thick[1], p[2] - thick[2]]));
    }
    points.forEach((p, i) => {
      const q = points[(i + 1) % points.length], low = (r) => [r[0] - thick[0], r[1] - thick[1], r[2] - thick[2]];
      put(p, low(p), q, q, low(p), low(q));
    });
    const h = new T.BufferGeometry();
    h.setAttribute("position", new T.Float32BufferAttribute(v, 3));
    add(list, h, c);
  };
  for (const s of [-1, 1]) {
    plate(body, [[3.6, 2.9, s * 1.6], [-3.6, 2.9, s * 1.6], [-5.6, 3.9, s * 16.8], [-4, 3.9, s * 16.8]], [0, 0.35, 0], 0xc9ced1);
    plate(trim, [[-4, 3.9, s * 16.8], [-5.6, 3.9, s * 16.8], [-6.6, 5.9, s * 17.3], [-5.9, 5.9, s * 17.3]], [0, 0, 0.12 * s], 0xffffff);
    plate(body, [[-13.2, 4.6, s * 0.8], [-16.6, 4.6, s * 0.8], [-17.6, 5, s * 6.1], [-16, 5, s * 6.1]], [0, 0.22, 0], 0xc9ced1);
    // Engine with a dark intake.
    add(trim, new T.CylinderGeometry(1.05, 0.8, 3.6, 14).rotateZ(-Math.PI / 2).translate(2.8, 1.75, s * 5.7), 0xffffff);
    add(body, new T.CylinderGeometry(0.88, 0.88, 0.12, 14).rotateZ(-Math.PI / 2).translate(4.62, 1.75, s * 5.7), 0x22262a);
    add(body, new T.BoxGeometry(2.6, 0.9, 0.3).translate(1.4, 2.6, s * 5.7), 0xc9ced1);
    // Windows, cockpit glass and wheels.
    for (let i = 0; i < 26; i++) add(body, new T.PlaneGeometry(0.28, 0.36).rotateY(s > 0 ? 0 : Math.PI).translate(-9 + i * 0.86, 4.15, s * 1.96), 0x2a3440);
    add(body, new T.BoxGeometry(0.9, 0.5, 1.1).rotateZ(-0.5).translate(16.2, 4.35, s * 0.62), 0x1a2129);
    add(body, new T.CylinderGeometry(0.55, 0.55, 0.4, 10).rotateX(Math.PI / 2).translate(-1.2, 0.55, s * 2.6), 0x1c1f21);
    add(body, new T.BoxGeometry(0.25, 1.9, 0.25).translate(-1.2, 1.6, s * 2.5), 0x9aa3a8);
  }
  add(body, new T.CylinderGeometry(0.4, 0.4, 0.5, 10).rotateX(Math.PI / 2).translate(12.6, 0.4, 0), 0x1c1f21);
  add(body, new T.BoxGeometry(0.2, 1.6, 0.2).translate(12.6, 1.2, 0), 0x9aa3a8);
  plate(trim, [[-11.2, 5.2, 0.14], [-16.4, 5.4, 0.14], [-18.2, 11, 0.14], [-16, 11, 0.14]], [0, 0, 0.28], 0xffffff);
  return Object.fromEntries(Object.entries(shells).map(([name, list]) => {
    const out = new T.BufferGeometry(), size = list.reduce((sum, [p]) => sum + p.length, 0), pos = new Float32Array(size), normal = new Float32Array(size), color = new Float32Array(size);
    let k = 0;
    for (const [p, q, c] of list) {
      pos.set(p, k);
      normal.set(q, k);
      for (let i = 0; i < p.length; i += 3) color.set([c.r, c.g, c.b], k + i);
      k += p.length;
    }
    for (const [key, data] of [["position", pos], ["normal", normal], ["color", color]]) out.setAttribute(key, new T.BufferAttribute(data, 3));
    return [name, out];
  }));
}

// Two aircraft repeat a round: land from the east, taxi in, wait, push back,
// taxi out and take off to the west.
export function flights(scene) {
  const { body, trim } = airliner(), PERIOD = 400, SHIFT = [0, 150], LIVERY = [0x24498c, 0xb8323a, 0xe08a2a, 0x2f7d6a, 0x6a3f8a].map((c) => new T.Color(c)),
    finish = { vertexColors: true, side: T.DoubleSide, roughness: 0.35, metalness: 0.15 },
    // Haze hides everything a few hundred metres away, except in the sky.
    [ground, sky] = [true, false].map((fog) => [body, trim].map((g) => {
      const mesh = new T.InstancedMesh(g, new T.MeshStandardMaterial({ ...finish, fog }), PARKED.length + SHIFT.length);
      mesh.frustumCulled = false;
      mesh.castShadow = true;
      mesh.count = 0;
      scene.add(mesh);
      return mesh;
    }));
  const track = (points) => {
    const marks = [0];
    for (let i = 1; i < points.length; i++) marks.push(marks[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
    return { total: marks.at(-1), at(s) {
      s = Math.max(0, Math.min(marks.at(-1), s));
      let i = 1;
      while (i < marks.length - 1 && marks[i] < s) i++;
      const t = (s - marks[i - 1]) / (marks[i] - marks[i - 1] || 1), a = points[i - 1], b = points[i];
      return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    } };
  };
  const spot = (s) => { const p = strip(s, 0, 0); return [p[0], p[2]]; }, STAND = [-5207, -982], DOWN = 350, OFF = 1492,
    inward = track([spot(OFF), [-5951, -390], [-5951, -408], [-5935, -424], [-5160, -785], [-5180, -900], STAND]),
    back = track([STAND, [-5178, -905], [-5172, -880]]),
    outward = track([[-5172, -880], [-5074, -665], [-5066, -640], spot(640), spot(700)]),
    SLOW = 14, LEGS = [
      // Name, seconds.
      ["approach", 60], ["roll", (2 * (OFF - DOWN)) / (76 + 8)], ["in", inward.total / SLOW], ["wait", 45], ["back", back.total / 3], ["out", outward.total / SLOW], ["run", 34], ["climb", 62],
    ];
  const matrix = new T.Matrix4(), place = new T.Vector3(), turn = new T.Quaternion(), tip = new T.Euler(0, 0, 0, "YZX"), one = new T.Vector3(1, 1, 1);
  // Position, height, heading and pitch at a time of the round.
  function stage(t) {
    let i = 0;
    while (i < LEGS.length && t > LEGS[i][1]) t -= LEGS[i++][1];
    if (i >= LEGS.length) return null;
    const [name, time] = LEGS[i], course = [RX, RZ], along = (line, s, sign = 1) => {
      const [x, z] = line.at(s), a = line.at(s - 9), b = line.at(s + 9), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      return { x, z, y: 0, d: [(sign * (b[0] - a[0])) / l, (sign * (b[1] - a[1])) / l], pitch: 0 };
    };
    if (name === "approach") {
      const far = (time - t) * 76, [x, , z] = strip(DOWN - far, 0, 0);
      return { x, z, y: Math.max(0, far * 0.0524 - 0.6 * Math.min(1, far / 200)), d: course, pitch: 0.05 };
    }
    if (name === "roll") {
      const s = DOWN + 76 * t - ((76 - 8) / time / 2) * t * t, [x, , z] = strip(s, 0, 0);
      return { x, z, y: 0, d: course, pitch: Math.max(0, 0.05 - t * 0.02) };
    }
    if (name === "in") return along(inward, t * SLOW);
    if (name === "wait") return { ...along(inward, inward.total), d: way([-5178, -905], STAND).slice(0, 2) };
    if (name === "back") return along(back, t * 3, -1);
    if (name === "out") return along(outward, t * SLOW);
    const accel = 2.25;
    if (name === "run") {
      const [x, , z] = strip(700 + (accel * t * t) / 2, 0, 0);
      return { x, z, y: 0, d: course, pitch: Math.max(0, (t - 29) * 0.03) };
    }
    const s = 700 + (accel * 34 * 34) / 2 + t * 78, [x, , z] = strip(s, 0, 0);
    return { x, z, y: t * 78 * 0.13 * Math.min(1, t / 6), d: course, pitch: 0.16 };
  }
  function put(meshes, { x, z, y, d, pitch }, color) {
    place.set(x, y, z);
    tip.set(0, -Math.atan2(d[1], d[0]), pitch);
    matrix.compose(place, turn.setFromEuler(tip), one);
    for (const mesh of meshes) mesh.setMatrixAt(mesh.count++, matrix);
    meshes[1].setColorAt(meshes[1].count - 1, color);
  }
  return (x, z, clock) => {
    for (const mesh of [...ground, ...sky]) mesh.count = 0;
    if (Math.hypot(x + 5250, z + 850) < 1500)
      PARKED.forEach(([a, b, u, v], i) => {
        const [dx, dz] = way([u, v], [a, b]);
        put(ground, { x: a - dx * 21, z: b - dz * 21, y: 0, d: [dx, dz], pitch: 0 }, LIVERY[i % 5]);
      });
    SHIFT.forEach((shift, i) => {
      const now = stage((((clock - shift) % PERIOD) + PERIOD) % PERIOD);
      if (now && Math.hypot(now.x - x, now.z - z) < (now.y > 3 ? 4200 : 700)) put(now.y > 3 ? sky : ground, now, LIVERY[(i * 2 + 1) % 5]);
    });
    for (const mesh of [...ground, ...sky]) {
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
  };
}

const middle = (points) => [points.reduce((s, p) => s + p[0], 0) / points.length, points.reduce((s, p) => s + p[1], 0) / points.length];
// The terminal's outline, and boxes in the map that are its glazed bridges.
export const MODELS = [[-5180, -1085], [-5221.8, -975.8], [-5164.1, -1056.7], [-5139.4, -1011.3], [-5118.6, -1046.8], [-5105.2, -1032.8], [-5097.3, -1024.2], [-5068.5, -1049.3]].map((at) => ({ at, draw: () => {} }));
export const SCENES = [
  { at: [-5181, -1086], draw: terminal },
  ...Array.from({ length: Math.ceil(RUN / 120) }, (_, i) => { const [x, , z] = strip(i * 120 + 60, 0, 0); return { at: [x, z], draw: paving(i * 120, Math.min(RUN, (i + 1) * 120)) }; }),
  ...APRONS.map((ring) => ({ at: middle(ring), draw: apron(ring) })),
  ...TAXIWAYS.map((path) => ({ at: middle(path), draw: taxiway(path) })),
  { at: [-5150, -1020], draw: bridges },
  { at: [-5120, -980], draw: ramp },
];
