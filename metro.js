import * as T from "./node_modules/three/build/three.module.js";

// Indore Metro's open Yellow Line, drawn along its mapped track. The trough
// girder, round piers and flared caps follow street photos of October 2025.
// Heights, station canopies and train colours are approximate.
const TOP = 10.6,
  // Half of the girder's outline: distance from the centre, height.
  GIRDER = [[0, 8.7], [2.2, 8.7], [4.5, 10.1], [4.5, 11.7], [4.25, 11.7], [4.25, TOP], [0, TOP]],
  CONCRETE = 0xaaa59a, PALE = 0xc6c2b8, STEEL = 0x8f979b,
  HALF = 70, WIDE = 10.5;

export function metro(scene, line, { solid, quad, curtain }) {
  const path = [], marks = [0];
  for (let i = 0; i < line.path.length; i += 2) path.push([line.path[i], line.path[i + 1]]);
  for (let i = 1; i < path.length; i++) marks.push(marks[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1]));
  const total = marks.at(-1), stations = line.stations;
  // Point and heading at a distance along the line. The lookup is binary
  // because trains ask for it every frame.
  function at(s) {
    s = Math.max(0, Math.min(total - 0.01, s));
    let low = 0, high = marks.length - 1;
    while (high - low > 1) {
      const mid = (low + high) >> 1;
      if (marks[mid] <= s) low = mid;
      else high = mid;
    }
    const [x, z] = path[low], [u, v] = path[high], l = marks[high] - marks[low] || 1, t = (s - marks[low]) / l;
    return { x: x + (u - x) * t, z: z + (v - z) * t, dx: (u - x) / l, dz: (v - z) / l };
  }
  // World point at distance s along the line, w to its right and y up.
  function spot(s, w, y) {
    const p = at(s);
    return [p.x - p.dz * w, y, p.z + p.dx * w];
  }
  function beam(s0, s1, w0, w1, y, height, color) {
    const a = spot(s0, w0, 0), b = spot(s1, w0, 0), c = spot(s1, w1, 0), d = spot(s0, w1, 0);
    solid([a, b, c, d].map(([x, , z]) => [x, z]), height, color, y);
    quad([a[0], y, a[2]], [b[0], y, b[2]], [c[0], y, c[2]], [d[0], y, d[2]], color);
  }
  const inStation = (s, margin = 0) => stations.some(([m]) => Math.abs(s - m) < HALF + margin);

  // A round column with a wider foot.
  function column(x, z, radius, height) {
    const circle = (r) => Array.from({ length: 14 }, (_, i) => [x + r * Math.cos((i * Math.PI) / 7), z + r * Math.sin((i * Math.PI) / 7)]);
    solid(circle(radius * 1.25), 0.55, CONCRETE);
    solid(circle(radius), height, CONCRETE);
  }
  // Everything of the line inside one tile. `clear` tells whether a column
  // of some radius can stand at a point without blocking a lane.
  function build(inside, clear, signs) {
    for (let s = 0; s < total; s += 9) {
      const m = at(s + 4.5), e = Math.min(total, s + 9);
      if (!inside(m.x, m.z)) continue;
      for (const side of [-1, 1])
        for (let k = 1; k < GIRDER.length; k++) {
          const [w0, y0] = GIRDER[k - 1], [w1, y1] = GIRDER[k];
          quad(spot(s, side * w0, y0), spot(e, side * w0, y0), spot(e, side * w1, y1), spot(s, side * w1, y1), k === 3 ? PALE : CONCRETE);
        }
      for (const track of [-2.1, 2.1])
        for (const rail of [-0.75, 0.75])
          quad(spot(s, track + rail - 0.05, TOP + 0.14), spot(e, track + rail - 0.05, TOP + 0.14),
            spot(e, track + rail + 0.05, TOP + 0.14), spot(s, track + rail + 0.05, TOP + 0.14), STEEL);
    }
    for (let s = 14; s < total; s += 28) {
      if (inStation(s, -4) || !inside(at(s).x, at(s).z)) continue;
      // Slide a pier along the girder until it stands clear of every lane.
      const shift = [0, 3, -3, 6, -6, 9, -9, 12, -12].find((d) => clear(at(s + d).x, at(s + d).z, 1.3));
      if (shift !== undefined) pier(s + shift);
    }
    for (const [s, name] of stations) if (inside(at(s).x, at(s).z)) station(s, name, clear, signs);
  }
  function pier(s) {
    const { x, z } = at(s);
    column(x, z, 1, 7);
    // The cap flares sideways to carry the girder.
    const low = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, w]) => spot(s + a, w, 6.9)),
      high = [[-1.1, -2.7], [1.1, -2.7], [1.1, 2.7], [-1.1, 2.7]].map(([a, w]) => spot(s + a, w, 8.1)),
      lid = [[-1.1, -2.7], [1.1, -2.7], [1.1, 2.7], [-1.1, 2.7]].map(([a, w]) => spot(s + a, w, 8.72));
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      quad(low[i], low[j], high[j], high[i], CONCRETE);
      quad(high[i], high[j], lid[j], lid[i], PALE);
    }
  }
  function station(s, name, clear, signs) {
    // Columns first: a pair or a single one, wherever the lanes below allow.
    for (let a = -63; a <= 63; a += 14)
      for (const w of [-7.5, 0, 7.5]) {
        const [x, , z] = spot(s + a, w, 0);
        if (clear(x, z, 1.1)) column(x, z, 0.85, 5.5);
      }
    for (let a = -HALF; a < HALF; a += 10) {
      const e = a + 10;
      beam(s + a + 1, s + a + 2.6, -WIDE, WIDE, 5.4, 0.9, CONCRETE);
      // Ticket hall under the tracks, platforms beside them.
      if (Math.abs(a + 5) < 46) {
        beam(s + a, s + e, -WIDE + 1, WIDE - 1, 6.2, 0.35, PALE);
        for (const side of [-1, 1]) {
          const w = side * (WIDE - 1.1);
          curtain(spot(s + a, w, 6.55), spot(s + e, w, 6.55), spot(s + e, w, 8.7), spot(s + a, w, 8.7), 0x6f8b99);
          beam(s + a, s + a + 0.5, w - 0.15, w + 0.15, 6.5, 3.4, PALE);
        }
      }
      for (const side of [-1, 1]) {
        beam(s + a, s + e, side * 4.6, side * WIDE, 11.1, 0.55, PALE);
        beam(s + a, s + e, side * (WIDE - 0.2), side * WIDE, 11.65, 1.3, 0xe9e6dc);
        beam(s + a + 4.8, s + a + 5.1, side * (WIDE - 0.5), side * (WIDE - 0.2), 11.6, 4.2, STEEL);
        // Yellow safety line for the Yellow Line.
        quad(spot(s + a, side * 5, 11.67), spot(s + e, side * 5, 11.67), spot(s + e, side * 5.2, 11.67), spot(s + a, side * 5.2, 11.67), 0xf0b91f);
      }
      // Arched canopy in five flat strips.
      for (let k = 0; k < 6; k++) {
        const w0 = -WIDE - 0.6 + (k * (2 * WIDE + 1.2)) / 6, w1 = w0 + (2 * WIDE + 1.2) / 6,
          y = (w) => 18.4 - 2.7 * (w / WIDE) ** 2;
        quad(spot(s + a, w0, y(w0)), spot(s + e, w0, y(w0)), spot(s + e, w1, y(w1)), spot(s + a, w1, y(w1)), k % 5 ? 0xdfe3e4 : 0xe3b63a);
      }
    }
    const p = at(s);
    for (const side of [-1, 1]) {
      const [x, , z] = spot(s, side * (WIDE + 0.08), 0);
      beam(s - 7, s + 7, side * WIDE - 0.05, side * WIDE + 0.05, 9.1, 1.6, 0x24407a);
      signs.add(name + " Metro", x, 9.9, z, -p.dz * side, p.dx * side, 13.4, 1.5, 0x24407a);
    }
  }

  // Three-coach trains running to a fixed timetable, so the same clock always
  // gives the same positions and nothing has to be simulated while unseen.
  const DWELL = 16, SPEED = 15, stops = stations.map(([s]) => s), legs = [];
  let round = 0;
  for (const list of [stops, [...stops].reverse()])
    list.forEach((s, i) => {
      legs.push({ start: round, from: s, to: s, time: DWELL });
      round += DWELL;
      if (i + 1 < list.length) {
        const time = Math.abs(list[i + 1] - s) / SPEED + 8;
        legs.push({ start: round, from: s, to: list[i + 1], time });
        round += time;
      }
    });
  function where(time) {
    const t = ((time % round) + round) % round, leg = legs.findLast((q) => q.start <= t),
      k = Math.min(1, (t - leg.start) / leg.time);
    // Ease out of and into each stop.
    const eased = k * k * (3 - 2 * k);
    return { s: leg.from + (leg.to - leg.from) * (0.35 * eased + 0.65 * smooth(k)), back: t >= round / 2 };
  }
  const smooth = (k) => (k < 0.12 ? k * k / 0.2112 : k > 0.88 ? 1 - (1 - k) ** 2 / 0.2112 : (0.12 * 0.12) / 0.2112 + ((k - 0.12) * (1 - (2 * 0.0144) / 0.2112)) / 0.76);
  const TRAINS = Math.max(2, Math.round(round / 420)), COACH = 21.6,
    coaches = new T.InstancedMesh(coach(), new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.35, metalness: 0.35 }), TRAINS * 3);
  coaches.frustumCulled = false;
  coaches.castShadow = true;
  coaches.count = 0;
  if (stops.length > 1) scene.add(coaches);
  const matrix = new T.Matrix4(), turn = new T.Quaternion(), up = new T.Vector3(0, 1, 0), size = new T.Vector3(1, 1, 1);
  function run(x, z, clock) {
    let n = 0;
    for (let i = 0; i < TRAINS && stops.length > 1; i++) {
      const { s, back } = where(clock + (i * round) / TRAINS), lead = at(s);
      if (Math.hypot(lead.x - x, lead.z - z) > 620) continue;
      for (let c = -1; c <= 1; c++) {
        const p = at(s + c * COACH), w = back ? 2.1 : -2.1;
        matrix.compose(new T.Vector3(p.x - p.dz * w, TOP + 0.2, p.z + p.dx * w), turn.setFromAxisAngle(up, -Math.atan2(p.dz, p.dx)), size);
        coaches.setMatrixAt(n++, matrix);
      }
    }
    coaches.count = n;
    coaches.instanceMatrix.needsUpdate = true;
  }
  return { build, run, length: total };
}

// One coach along x, wheels at y = 0.
function coach() {
  const pos = [], normal = [], color = [];
  const box = (w, h, d, x, y, tint) => {
    const g = new T.BoxGeometry(w, h, d).translate(x, y, 0).toNonIndexed(), c = new T.Color(tint);
    pos.push(...g.attributes.position.array);
    normal.push(...g.attributes.normal.array);
    for (let i = 0; i < g.attributes.position.count; i++) color.push(c.r, c.g, c.b);
  };
  box(20, 0.6, 2.2, 0, 0.5, 0x2c3034);
  box(21, 2.9, 2.8, 0, 2.25, 0xd9dde0);
  box(21.04, 0.35, 2.84, 0, 1.15, 0xf0b91f);
  box(20.4, 1, 2.86, 0, 2.6, 0x1d262c);
  for (const x of [-7.5, -2.5, 2.5, 7.5]) box(1.4, 2.1, 2.9, x, 2.05, 0xb9c0c4);
  box(20.6, 0.3, 2.4, 0, 3.85, 0xa9b0b4);
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new T.Float32BufferAttribute(normal, 3));
  g.setAttribute("color", new T.Float32BufferAttribute(color, 3));
  return g;
}
