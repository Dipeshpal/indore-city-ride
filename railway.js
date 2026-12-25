import * as T from "./node_modules/three/build/three.module.js";
import { post } from "./flyovers.js";
import { tools } from "./vijaynagar.js";

// The broad-gauge lines through Indore, on their mapped tracks, with trains to
// Khandwa and from Mhow to Dewas and Ujjain. Tracks, stations and level
// crossings are OpenStreetMap's. The timetable is invented; coaches, masts and
// gates are typical ones, not copies of particular trains.
const RAIL = 0.24, STONE = 0x6f675d, STEEL = 0x8d8f8e, SLEEPER = 0x8f897e, MAST = 0x9aa3a8, YELLOW = 0xf0c02a, RED = 0xc5342c, WHITE = 0xf2efe6,
  // Metres a second, gentle braking, seconds at the junction and between trains.
  SPEED = 20, EASE = 0.32, STOP = 40, HEADWAY = 300, COACH = 23.4, COACHES = 11, JUNCTION = [1362, 100],
  // Seconds after which each service starts, so that trains never meet on the
  // single track south of the junction.
  PHASE = [0, 37, 337], EVERY = [HEADWAY, HEADWAY * 2, HEADWAY * 2],
  NAMES = { "Rajendra Nagar": "राजेन्द्र नगर", "Lakshmibai Nagar": "लक्ष्मीबाई नगर", "Lokmanya Nagar": "लोकमान्य नगर", "Saifee Nagar": "सैफी नगर" };

function polyline(flat) {
  const p = [], marks = [0];
  for (let i = 0; i < flat.length; i += 2) p.push([flat[i], flat[i + 1]]);
  for (let i = 1; i < p.length; i++) marks.push(marks[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  const total = marks.at(-1);
  function at(s) {
    s = Math.max(0, Math.min(total - 0.001, s));
    let low = 0, high = marks.length - 1;
    while (high - low > 1) {
      const mid = (low + high) >> 1;
      if (marks[mid] <= s) low = mid;
      else high = mid;
    }
    const [x, z] = p[low], [u, v] = p[high], l = marks[high] - marks[low] || 1, t = (s - marks[low]) / l;
    return { x: x + (u - x) * t, z: z + (v - z) * t, dx: (u - x) / l, dz: (v - z) / l };
  }
  // Distance along the line of the point nearest to x, z, and how far off it is.
  function nearest(x, z) {
    let best = { far: Infinity, s: 0 };
    for (let i = 1; i < p.length; i++) {
      const [a, b] = p[i - 1], l = marks[i] - marks[i - 1] || 1, dx = (p[i][0] - a) / l, dz = (p[i][1] - b) / l, t = Math.max(0, Math.min(l, (x - a) * dx + (z - b) * dz)),
        far = Math.hypot(x - a - dx * t, z - b - dz * t);
      if (far < best.far) best = { far, s: marks[i - 1] + t };
    }
    return best;
  }
  const spot = (s, w, y) => {
    const q = at(s);
    return [q.x - q.dz * w, y, q.z + q.dx * w];
  };
  return { p, total, at, nearest, spot };
}

export function railway(scene, data, tileOf, { solid, quad, ring, glass, warn }) {
  const tracks = data.tracks.map(([flat, main]) => ({ ...polyline(flat), main })),
    routes = data.routes.map((flat) => {
      const line = polyline(flat), stop = line.nearest(...JUNCTION).s + (COACHES * COACH) / 2;
      return { ...line, stop };
    });
  // Six-metre pieces of track by tile.
  const pieces = new Map();
  for (const track of tracks)
    for (let s = 0; s < track.total; s += 6) {
      const { x, z } = track.at(Math.min(track.total, s + 3)), id = tileOf(x, z);
      if (!pieces.has(id)) pieces.set(id, []);
      pieces.get(id).push([track, s]);
    }
  const crossings = data.crossings.map(([x, z, angle, width]) => ({
    x, z, dx: Math.cos(angle), dz: Math.sin(angle), width, shut: 0,
    // Where each route passes, if it does.
    on: routes.map((r) => { const n = r.nearest(x, z); return n.far < 8 ? n.s : null; }),
  }));
  const near = (x, z, not) => tracks.reduce((best, t) => (t === not ? best : Math.min(best, Math.hypot(t.p[0][0] - x, t.p[0][1] - z) > t.total + 40 ? Infinity : t.nearest(x, z).far)), Infinity);

  // Ballast, sleepers and rails of one tile; masts and wires on lines in use.
  function build(id, clear, under, signs, light) {
    for (const [track, s] of pieces.get(id) || []) {
      const e = Math.min(track.total, s + 6), p = (t, w, y) => track.spot(t, w, y);
      quad(p(s, -1.7, 0.1), p(e, -1.7, 0.1), p(e, 1.7, 0.1), p(s, 1.7, 0.1), STONE);
      for (const side of [-1, 1]) quad(p(s, side * 1.7, 0.1), p(e, side * 1.7, 0.1), p(e, side * 2.3, 0.005), p(s, side * 2.3, 0.005), 0x7a7166);
      for (let t = s + 0.35; t < e; t += 0.75) quad(p(t, -1.35, 0.135), p(t + 0.27, -1.35, 0.135), p(t + 0.27, 1.35, 0.135), p(t, 1.35, 0.135), SLEEPER);
      for (const rail of [-0.84, 0.84]) {
        quad(p(s, rail - 0.04, RAIL), p(e, rail - 0.04, RAIL), p(e, rail + 0.04, RAIL), p(s, rail + 0.04, RAIL), track.main ? 0xb4b7b6 : STEEL);
        for (const side of [-0.04, 0.04]) quad(p(s, rail + side, 0.12), p(e, rail + side, 0.12), p(e, rail + side, RAIL), p(s, rail + side, RAIL), 0x6a4a38);
      }
      if (!track.main) continue;
      const wire = (y, w) => quad(p(s, w - 0.012, y), p(e, w - 0.012, y), p(e, w + 0.012, y + 0.02), p(s, w + 0.012, y + 0.02), 0x33373a);
      wire(5.02, 0);
      if (Math.round(s / 6) % 8) continue;
      const side = [2.9, -2.9].find((w) => { const [x, , z] = p(s, w, 0); return clear(x, z, 0.5) && !under(x, z) && near(x, z, track) > 2.5; });
      if (!side) continue;
      const [x, , z] = p(s, side, 0);
      post(solid, x, z, 0, 6.3, 0.09, MAST);
      quad(p(s, side, 5.9), p(s, 0, 5.6), p(s, 0, 5.68), p(s, side, 5.98), MAST);
      quad(p(s, side, 5.2), p(s, 0, 5.1), p(s, 0, 5.16), p(s, side, 5.26), MAST);
    }
    for (const c of crossings) if (tileOf(c.x, c.z) === id) crossing(c, clear, light);
    for (const [x, z, name] of data.stations) if (NAMES[name] && tileOf(x, z) === id) halt(x, z, name, signs, clear, light);
  }
  // Boards level with the rails, and at both sides a post for the gate.
  function crossing(c, clear, light) {
    const p = (along, across, y) => [c.x + c.dx * along - c.dz * across, y, c.z + c.dz * along + c.dx * across], w = c.width / 2 + 0.6;
    quad(p(-3.4, -w, 0.215), p(3.4, -w, 0.215), p(3.4, w, 0.215), p(-3.4, w, 0.215), 0x5b5a57);
    for (const s of [-1, 1]) quad(p(s * 3.4, -w, 0.215), p(s * 3.4, w, 0.215), p(s * 5, w, 0.03), p(s * 5, -w, 0.03), 0x65635f);
    for (const s of [-1, 1]) {
      const [x, , z] = p(s * 6.4, -s * (w + 0.35), 0);
      post(solid, x, z, 0, 1.25, 0.16, WHITE);
      const [u, , v] = p(s * 7.2, s * (w + 0.7), 0);
      if (!clear(u, v, 0.3)) continue;
      post(solid, u, v, 0, 2.6, 0.05, WHITE);
      for (const turn of [-1, 1]) {
        const q = (a, b) => [u - c.dz * a, 2.55 + b, v + c.dx * a];
        quad(q(-0.55, -0.35 * turn - 0.08), q(0.55, 0.35 * turn - 0.08), q(0.55, 0.35 * turn + 0.08), q(-0.55, -0.35 * turn + 0.08), turn > 0 ? RED : WHITE);
      }
      light(u, 3.2, v);
    }
  }
  // Two low platforms beside a suburban station's main line.
  function halt(X, Z, name, signs, clear, light) {
    const track = tracks.filter((t) => t.main).reduce((a, b) => (a.nearest(X, Z).far < b.nearest(X, Z).far ? a : b)), s0 = track.nearest(X, Z).s, half = 60;
    for (const side of [-1, 1]) {
      let boards = 0;
      for (let s = Math.max(0, s0 - half); s < Math.min(track.total, s0 + half); s += 6) {
        const p = (t, w) => { const [x, , z] = track.spot(t, side * w, 0); return [x, z]; }, m = p(s + 3, 4);
        if (near(...m, track) < 3.6 || !clear(...m, 1.7)) continue;
        solid(side > 0 ? [p(s, 2.2), p(s + 6, 2.2), p(s + 6, 5.8), p(s, 5.8)] : [p(s, 5.8), p(s + 6, 5.8), p(s + 6, 2.2), p(s, 2.2)], 0.85, 0xb7ab97);
        const q = (t, w, y) => track.spot(t, side * w, y);
        quad(q(s, 2.25, 0.87), q(s + 6, 2.25, 0.87), q(s + 6, 2.6, 0.87), q(s, 2.6, 0.87), YELLOW);
        const k = Math.round((s - s0 + half) / 6);
        if (k % 4 === 1) {
          post(solid, ...p(s, 4.6), 0.85, 3, 0.08, 0x6b2f2a);
          for (const [a, b] of [[2.6, 4.6], [4.6, 6.4]]) quad(q(s - 5, a, 3.95 + (a === 2.6 ? 0.35 : 0)), q(s + 5, a, 3.95 + (a === 2.6 ? 0.35 : 0)), q(s + 5, b, 3.95 + (b === 6.4 ? 0.35 : 0)), q(s - 5, b, 3.95 + (b === 6.4 ? 0.35 : 0)), 0xb9c3c6);
          light(...q(s, 4.4, 3.8));
        }
        if (k % 9 === 4 && boards++ < 2) board(name, NAMES[name], track, s, side * 5.2, signs);
      }
    }
  }
  function board(name, hindi, track, s, w, signs) {
    const { front } = tools({ solid, quad, glass }, signs), a = track.spot(s - 1.8, w, 0), b = track.spot(s + 1.8, w, 0);
    for (const [p, q] of [[a, b], [b, a]]) {
      const f = front([p[0], p[2]], [q[0], q[2]]);
      f.board(hindi, f.L / 2, 3.05, f.L, 0.62, YELLOW, 0.1);
      f.board(name, f.L / 2, 2.43, f.L, 0.62, YELLOW, 0.1);
    }
    for (const t of [s - 1.7, s + 1.7]) { const [x, , z] = track.spot(t, w, 0); post(solid, x, z, 0.85, 1.4, 0.06, YELLOW); }
  }

  // Trains follow the clock: cruise, brake for the junction, wait, go on.
  const brake = SPEED / EASE, room = (SPEED * SPEED) / (2 * EASE);
  function along(route, t) {
    const to = (route.stop - room) / SPEED;
    if (t < to) return [t * SPEED, SPEED];
    t -= to;
    if (t < brake) return [route.stop - room + SPEED * t - (EASE * t * t) / 2, SPEED - EASE * t];
    t -= brake;
    if (t < STOP) return [route.stop, 0];
    t -= STOP;
    if (t < brake) return [route.stop + (EASE * t * t) / 2, EASE * t];
    return [route.stop + room + (t - brake) * SPEED, SPEED];
  }
  const paint = (color) => new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.2, color }), LIMIT = 5 * COACHES,
    mesh = (geometry, n) => {
      const m = new T.InstancedMesh(geometry, paint(0xffffff), n);
      m.frustumCulled = false;
      m.castShadow = m.receiveShadow = true;
      m.count = 0;
      scene.add(m);
      return m;
    },
    engines = mesh(engine(), 6), coaches = mesh(coach(), LIMIT), booms = mesh(boom(), 24),
    matrix = new T.Matrix4(), turn = new T.Quaternion(), lift = new T.Quaternion(), up = new T.Vector3(0, 1, 0), axle = new T.Vector3(0, 0, 1), where = new T.Vector3(), size = new T.Vector3(1, 1, 1),
    LIVERY = [0xb8323a, 0x3f66a8, 0xc9673a, 0x4a8a8f].map((c) => new T.Color(c)), ENGINE = [0xf3efe6, 0xe8a33a, 0x4f8a5c].map((c) => new T.Color(c));
  let bodies = [], gates = [];
  // Every train on the move now: route, distance of its nose, speed, number.
  function* moving(clock) {
    for (const [i, route] of routes.entries()) {
      const run = (route.total + COACHES * COACH) / SPEED + brake + STOP;
      for (let k = Math.ceil((clock - PHASE[i] - run) / EVERY[i]); k <= (clock - PHASE[i]) / EVERY[i]; k++) {
        const [s, v] = along(route, clock - PHASE[i] - k * EVERY[i]);
        yield { route, i, s, v, k };
      }
    }
  }
  function run(x, z, clock, dt) {
    let e = 0, n = 0;
    bodies = [];
    for (const c of crossings) c.want = 0;
    for (const { route, i, s, v, k } of moving(clock)) {
      for (const c of crossings) {
        const p = c.on[i];
        if (p !== null && s > p - 230 && s - COACHES * COACH < p + 14) c.want = 1;
      }
      const mid = route.at(s - (COACHES * COACH) / 2);
      if (Math.hypot(mid.x - x, mid.z - z) > 900) continue;
      for (let j = 0; j <= COACHES; j++) {
        const m = s - (j + 0.5) * COACH;
        if (m < 0 || m > route.total) continue;
        // Each coach hangs between its two bogies.
        const a = route.at(m - 7.4), b = route.at(m + 7.4), l = Math.hypot(b.x - a.x, b.z - a.z) || 1, dx = (b.x - a.x) / l, dz = (b.z - a.z) / l;
        where.set((a.x + b.x) / 2, RAIL, (a.z + b.z) / 2);
        matrix.compose(where, turn.setFromAxisAngle(up, -Math.atan2(dz, dx)), size);
        if (Math.hypot(where.x - x, where.z - z) < 60)
          bodies.push({ id: `train${i}-${k}-${j}`, x: where.x, z: where.z, dx, dz, width: 1.65, length: COACH / 2 - 0.4, speed: v, kind: "train" });
        if (j === 0 && e < 6) {
          engines.setMatrixAt(e, matrix);
          engines.setColorAt(e++, ENGINE[Math.abs(k + i) % 3]);
        } else if (n < LIMIT) {
          coaches.setMatrixAt(n, matrix);
          coaches.setColorAt(n++, LIVERY[Math.abs(k * 2 + i) % 4]);
        }
      }
    }
    engines.count = e;
    coaches.count = n;
    // Gates: red and white booms that come down ahead of a train.
    gates = [];
    let b = 0;
    for (const c of crossings) {
      if (c.want && !c.shut && Math.hypot(c.x - x, c.z - z) < 260) warn?.(c.x, c.z);
      c.shut += Math.max(-dt / 5, Math.min(dt / 5, c.want - c.shut));
      if (Math.hypot(c.x - x, c.z - z) > 420) continue;
      const w = c.width / 2 + 0.95, long = 2 * w;
      for (const s of [-1, 1]) {
        if (b >= 24) break;
        const px = c.x + c.dx * s * 6.4 + c.dz * s * w, pz = c.z + c.dz * s * 6.4 - c.dx * s * w, ax = -c.dz * s, az = c.dx * s;
        where.set(px, 1.05, pz);
        turn.setFromAxisAngle(up, -Math.atan2(az, ax));
        lift.setFromAxisAngle(axle, (1 - c.shut) * 1.35);
        matrix.compose(where, turn.multiply(lift), size.set(long, 1, 1));
        booms.setMatrixAt(b++, matrix);
        if (c.shut > 0.6) gates.push({ id: `gate${c.x}${s}`, x: px + (ax * long) / 2, z: pz + (az * long) / 2, dx: ax, dz: az, width: 0.12, length: long / 2, speed: 0, kind: "gate" });
      }
    }
    size.set(1, 1, 1);
    booms.count = b;
    for (const m of [engines, coaches, booms]) {
      m.instanceMatrix.needsUpdate = true;
      if (m.instanceColor) m.instanceColor.needsUpdate = true;
    }
  }
  return {
    build, run,
    // Trains and closed gates near the rider, for collisions.
    get bodies() { return bodies.concat(gates); },
    // Traffic waits here while a gate is down.
    held: (X, Z) => gates.some((g) => Math.abs((X - g.x) * g.dx + (Z - g.z) * g.dz) < g.length + 0.6 && Math.abs((X - g.x) * g.dz - (Z - g.z) * g.dx) < 2.6),
    // The next train to call at the junction, in seconds.
    due(clock) {
      let best = Infinity;
      for (const { route, s, v } of moving(clock)) if (s <= route.stop) best = Math.min(best, s < route.stop - room ? (route.stop - room - s) / SPEED + brake : v / EASE);
      return best;
    },
    tracks,
  };
}

// Parts are boxes along x with the front at +x, wheels at y = 0. Panels in
// white take the livery of each instance.
function model(parts) {
  const pos = [], normal = [], color = [];
  for (const [w, h, d, x, y, z, tint, slope = 0] of parts) {
    const g = new T.BoxGeometry(w, h, d), v = g.attributes.position, c = new T.Color(tint);
    if (slope) for (let i = 0; i < v.count; i++) if (v.getY(i) > 0 && Math.sign(v.getX(i)) === Math.sign(slope)) v.setX(i, v.getX(i) - slope);
    const flat = g.toNonIndexed().translate(x, y, z);
    flat.computeVertexNormals();
    pos.push(...flat.attributes.position.array);
    normal.push(...flat.attributes.normal.array);
    for (let i = 0; i < flat.attributes.position.count; i++) color.push(c.r, c.g, c.b);
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new T.Float32BufferAttribute(normal, 3));
  g.setAttribute("color", new T.Float32BufferAttribute(color, 3));
  return g;
}
const bogies = (at) => at.flatMap((x) => [[3.2, 0.5, 2.3, x, 0.62, 0, 0x22262a], ...[-1.05, 1.05].flatMap((d) => [-0.86, 0.86].map((z) => [0.86, 0.86, 0.14, x + d, 0.44, z, 0x3a3f43]))]);
function coach() {
  const parts = [...bogies([-7.4, 7.4]), [21, 0.35, 2.6, 0, 1.02, 0, 0x2c3034], [22.6, 1.05, 3.1, 0, 1.7, 0, 0xffffff], [22.6, 0.95, 3.06, 0, 2.7, 0, 0x2a3238], [22.6, 0.55, 3.1, 0, 3.4, 0, 0xffffff],
    [22.4, 0.24, 2.7, 0, 3.78, 0, 0xc4c8ca], [22.2, 0.14, 1.9, 0, 3.95, 0, 0xb4b9bc], [22.64, 0.09, 3.13, 0, 2.24, 0, 0xf2f0e8], [0.8, 2.6, 1.5, 11.5, 2.3, 0, 0x1c2023], [6, 0.55, 2.3, 0, 0.7, 0, 0x33383c]];
  for (let i = -5; i <= 5; i++) parts.push([0.42, 0.97, 3.1, i * 1.72, 2.7, 0, 0xffffff]);
  for (const x of [-10.2, 10.2]) parts.push([0.95, 2.3, 3.14, x, 2.35, 0, 0xd9d6cc], [0.6, 0.7, 3.16, x, 2.85, 0, 0x2a3238]);
  return model(parts);
}
function engine() {
  const parts = [...bogies([-6.2, 6.2]), [19.4, 0.5, 2.7, 0, 1.15, 0, 0x2c3034], [19.6, 1.5, 3.1, 0, 2.15, 0, 0xffffff], [19.6, 0.4, 3.12, 0, 1.75, 0, 0xb8323a], [19.4, 1.05, 3, 0, 3.4, 0, 0xffffff], [16.8, 0.2, 2.4, 0, 4, 0, 0x8f979b],
    [0.5, 0.7, 2.9, 10.1, 0.95, 0, 0xc5342c], [0.5, 0.7, 2.9, -10.1, 0.95, 0, 0xc5342c], [3, 0.6, 2.3, 0, 0.75, 0, 0x33383c]];
  for (const s of [-1, 1]) {
    parts.push([0.12, 0.8, 1.2, s * 9.76, 3.35, 0.72, 0x1a2126], [0.12, 0.8, 1.2, s * 9.76, 3.35, -0.72, 0x1a2126], [0.14, 0.34, 0.34, s * 9.86, 2.55, 0, 0xfff3c8], [1.1, 0.75, 3.06, s * 8.5, 3.35, 0, 0x1a2126]);
    // Pantograph, the rear one raised to the wire.
    parts.push([1.8, 0.1, 1.5, s * 6, 4.2, 0, 0x5b6266]);
    if (s < 0) parts.push([0.08, 0.62, 0.08, -6.4, 4.5, 0.4, 0x7a2f2a], [0.08, 0.62, 0.08, -6.4, 4.5, -0.4, 0x7a2f2a], [0.25, 0.05, 1.7, -6.4, 4.78, 0, 0x33383c]);
  }
  for (let i = -3; i <= 3; i++) parts.push([1.5, 0.7, 3.06, i * 2, 3.3, 0, i % 2 ? 0x565d62 : 0xc9ccca]);
  return model(parts);
}
function boom() {
  return model(Array.from({ length: 8 }, (_, i) => [0.125, 0.13, 0.08, 0.0625 + i * 0.125, 0, 0, i % 2 ? 0xc5342c : 0xf6f3ea]));
}
