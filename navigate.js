import * as T from "./node_modules/three/build/three.module.js";

// The way to a place over mapped roads: arrows on the road ahead, the next turn
// in a banner and a line on the map. The road graph is fetched when it is first
// needed. One-way streets are followed unless there is no other way.
const AGAINST = 4, STEP = 9, ARROWS = 13;

async function network() {
  const { n, e } = await fetch("routes.json").then((res) => { if (!res.ok) throw Error("routes " + res.status); return res.json(); }),
    nodes = Array.from({ length: n.length / 2 }, (_, i) => [n[i * 2], n[i * 2 + 1]]), links = nodes.map(() => []);
  const roads = e.map(([a, b, single, ...mid], id) => {
    const p = [nodes[a]];
    for (let i = 0; i < mid.length; i += 2) p.push([mid[i], mid[i + 1]]);
    p.push(nodes[b]);
    const long = p.reduce((sum, q, i) => (i ? sum + Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0), 0);
    links[a].push([b, long, id, false]);
    links[b].push([a, long * (single ? AGAINST : 1), id, true]);
    return { a, b, single, p, long };
  });
  // Nearest road, and where on it: distance along, and how far off.
  function near(x, z) {
    let best = { far: Infinity };
    roads.forEach((road, id) => {
      let s = 0;
      for (let i = 1; i < road.p.length; i++) {
        const [a, b] = road.p[i - 1], dx = road.p[i][0] - a, dz = road.p[i][1] - b, l = Math.hypot(dx, dz) || 1, t = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / (l * l))),
          far = Math.hypot(x - a - dx * t, z - b - dz * t);
        if (far < best.far) best = { far, id, s: s + t * l };
        s += l;
      }
    });
    return best;
  }
  // Part of a road from s to e, backwards if e is smaller.
  function part(id, s, e) {
    const { p } = roads[id], out = [], from = Math.min(s, e), to = Math.max(s, e);
    let d = 0;
    for (let i = 1; i < p.length; i++) {
      const [a, b] = p[i - 1], l = Math.hypot(p[i][0] - a, p[i][1] - b), at = (q) => [a + ((p[i][0] - a) * (q - d)) / l, b + ((p[i][1] - b) * (q - d)) / l];
      if (from >= d && from <= d + l && !out.length) out.push(at(from));
      if (out.length && d + l < to) out.push(p[i]);
      if (to <= d + l && out.length) { out.push(at(to)); break; }
      d += l;
    }
    return s > e ? out.reverse() : out;
  }
  function find(x, z, X, Z) {
    const from = near(x, z), to = near(X, Z), start = roads[from.id], goal = roads[to.id];
    if (from.id === to.id && (!start.single || to.s > from.s)) return part(from.id, from.s, to.s);
    const cost = new Map(), came = new Map(), heap = [], push = (c, v) => {
      heap.push([c, v]);
      for (let i = heap.length - 1; i && heap[(i - 1) >> 1][0] > heap[i][0]; i = (i - 1) >> 1) [heap[i], heap[(i - 1) >> 1]] = [heap[(i - 1) >> 1], heap[i]];
    }, pop = () => {
      const top = heap[0], last = heap.pop();
      if (heap.length) {
        heap[0] = last;
        for (let i = 0; ; ) {
          let k = i;
          for (const c of [2 * i + 1, 2 * i + 2]) if (c < heap.length && heap[c][0] < heap[k][0]) k = c;
          if (k === i) break;
          [heap[i], heap[k]] = [heap[k], heap[i]];
          i = k;
        }
      }
      return top;
    };
    const reach = (v, c, how) => { if (c < (cost.get(v) ?? Infinity)) cost.set(v, c), came.set(v, how), push(c, v); };
    reach(start.b, start.long - from.s, null);
    reach(start.a, from.s * (start.single ? AGAINST : 1), null);
    // Leaving the last road's ends costs the way to the goal on it.
    const last = new Map([[goal.a, to.s], [goal.b, (goal.long - to.s) * (goal.single ? AGAINST : 1)]]);
    let best = Infinity, end = null;
    while (heap.length) {
      const [c, v] = pop();
      if (c > cost.get(v) || c >= best) { if (c >= best) break; continue; }
      if (last.has(v) && c + last.get(v) < best) (best = c + last.get(v)), (end = v);
      for (const [w, long, id, back] of links[v]) reach(w, c + long, [v, id, back]);
    }
    if (end === null) return null;
    const legs = [part(to.id, end === goal.a ? 0 : goal.long, to.s)];
    let v = end;
    while (came.get(v)) {
      const [u, id, back] = came.get(v);
      legs.unshift(back ? roads[id].p.slice().reverse() : roads[id].p);
      v = u;
    }
    legs.unshift(part(from.id, from.s, v === start.b ? start.long : 0));
    return legs.flat().filter((q, i, all) => !i || Math.hypot(q[0] - all[i - 1][0], q[1] - all[i - 1][1]) > 0.5);
  }
  return { find };
}

export function navigator({ scene, banner, height, note }) {
  const shape = new T.BufferGeometry(), corner = [[0, 2.6], [1.7, 0.2], [1.7, -1.5], [0, 0.9], [-1.7, -1.5], [-1.7, 0.2]];
  shape.setAttribute("position", new T.Float32BufferAttribute([[0, 1, 2], [0, 2, 3], [0, 3, 4], [0, 4, 5]].flat().flatMap((i) => [corner[i][0], 0, -corner[i][1]]), 3));
  const arrows = new T.InstancedMesh(shape, new T.MeshBasicMaterial({ color: 0x38e0a8, transparent: true, opacity: 0.82, side: T.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 }), ARROWS),
    icon = document.createElement("b"), text = document.createElement("span"), quit = document.createElement("button"), auto = document.createElement("button"), matrix = new T.Matrix4(), turn = new T.Quaternion(), up = new T.Vector3(0, 1, 0), place = new T.Vector3(), one = new T.Vector3(1, 1, 1);
  arrows.frustumCulled = false;
  arrows.visible = false;
  scene.add(arrows);
  quit.textContent = "Stop";
  auto.title = "Ride there by itself (O)";
  auto.onclick = () => steer(!cruising);
  quit.setAttribute("aria-label", "Stop directions");
  quit.onclick = () => (stop(), ended?.());
  banner.append(icon, text, auto, quit);
  let cruising = false, graph, ended, trip = null, lost = 0, shown = "", asked = 0;
  // Hands the bars to the route, or back to the rider.
  function steer(on) {
    cruising = on;
    auto.textContent = on ? "Steer" : "Auto";
    auto.setAttribute("aria-pressed", String(on));
    auto.blur();
  }
  function stop() {
    steer(false);
    trip = null;
    arrows.visible = false;
    banner.hidden = true;
  }
  function plan(goal, x, z) {
    const path = graph.find(x, z, goal.x, goal.z);
    if (!path || path.length < 1) return false;
    // Lock deliveries to a reachable road. A reroute must keep the same stop.
    if (goal.roadside && !goal.stop) {
      const stop = goal.roadside(path);
      if (!stop) return false;
      Object.assign(goal, { stop, x: stop.x, z: stop.z });
    }
    if (goal.stop) {
      if (path.length < 2) path.unshift([x,z]);
      path[path.length-1] = [goal.x,goal.z];
    } else path.push([goal.x, goal.z]);
    const marks = [0], line = new Path2D();
    path.forEach(([a, b], i) => {
      line[i ? "lineTo" : "moveTo"](a, b);
      if (i) marks.push(marks[i - 1] + Math.hypot(a - path[i - 1][0], b - path[i - 1][1]));
    });
    trip = { goal, path, marks, line, at: 0, total: marks.at(-1) };
    lost = 0;
    return true;
  }
  const spot = (s) => {
    const { path, marks, total } = trip;
    s = Math.max(0, Math.min(total, s));
    let i = Math.max(1, marks.findIndex((m) => m >= s));
    const [a, b] = path[i - 1], [u, v] = path[i], l = marks[i] - marks[i - 1] || 1, t = (s - marks[i - 1]) / l;
    return [a + (u - a) * t, b + (v - b) * t, (u - a) / l, (v - b) / l];
  };
  // The first real bend ahead: metres to it and its angle, right positive.
  function bend() {
    const { marks, at, total } = trip;
    for (const m of marks) {
      if (m < at + 4 || m > total - 14) continue;
      const [, , a, b] = spot(m - 11), [, , c, d] = spot(m + 11), angle = Math.atan2(a * d - b * c, a * c + b * d);
      if (Math.abs(angle) > 0.62) return [m - at, angle];
    }
    return null;
  }
  const far = (m) => (m < 950 ? `${Math.max(10, Math.round(m / 10) * 10)} m` : `${(m / 1000).toFixed(1)} km`);
  return {
    stop,
    steer,
    get cruising() { return cruising && !!trip; },
    // A point on the route and its direction, some metres ahead of the rider.
    ahead: (metres) => spot(trip.at + metres),
    // Where the road passes the goal, and its direction there.
    get kerb() {
      const { path } = trip, [a, b] = path.at(-2), [u, v] = path.length > 2 ? path.at(-3) : [2 * a - path[1][0], 2 * b - path[1][1]], l = Math.hypot(a - u, b - v) || 1;
      return [a, b, (a - u) / l, (b - v) / l];
    },
    get left() { return trip.total - trip.at; },
    // Called when the player ends the directions.
    set ended(work) { ended = work; },
    // Line for the map, in world units, or null.
    get line() { return trip?.line || null; },
    get goal() { return trip?.goal || null; },
    // Resolves to the length of the way. `done` is called on arrival, and `side`
    // gives words to show in front of the directions.
    async to(name, x, z, radius, from, { done, side, roadside, canFinish } = {}) {
      const call = ++asked;
      try { graph ||= await network(); } catch { return note("Directions need a connection. Try again"); }
      if (call !== asked) return;
      if (!plan({ name, x, z, radius, done, side, roadside, canFinish }, ...from())) return note("No road leads there from here");
      banner.hidden = false;
      // Jobs have to be ridden.
      auto.hidden = !!side;
      steer(false);
      shown = "";
      return trip.total;
    },
    update(x, z, clock, dt) {
      if (!trip) return;
      const { goal } = trip;
      if (goal.stop?.refine && Math.hypot(x-goal.x,z-goal.z) < 220) {
        const curb = goal.stop.refine();
        if (curb && plan({ ...goal, x: curb.x, z: curb.z }, x, z)) {
          // The customer and the route share this stop.
          Object.assign(goal.stop, curb);
          delete goal.stop.refine;
          return;
        }
      }
      const { path, marks } = trip;
      if (Math.hypot(x - goal.x, z - goal.z) < goal.radius && (!goal.canFinish || goal.canFinish())) {
        stop();
        if (goal.done) goal.done();
        else note("You have arrived: " + goal.name, 3500);
        return;
      }
      // Progress: the nearest stretch, not far behind and not far ahead.
      let best = Infinity, s = trip.at;
      for (let i = 1; i < path.length; i++) {
        if (marks[i] < trip.at - 60) continue;
        if (marks[i - 1] > trip.at + 260) break;
        const [a, b] = path[i - 1], dx = path[i][0] - a, dz = path[i][1] - b, l = marks[i] - marks[i - 1] || 1, t = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / (l * l))), off = Math.hypot(x - a - dx * t, z - b - dz * t);
        if (off < best) (best = off), (s = marks[i - 1] + t * l);
      }
      trip.at = s;
      lost = best > 38 ? lost + dt : 0;
      if (lost > 1.5 && !plan(goal, x, z)) return stop();
      const { total, at } = trip;
      let n = 0;
      for (let i = 0; i < ARROWS; i++) {
        const d = at + 6 + i * STEP + ((clock * 5) % STEP);
        if (d > total - 1) break;
        const [a, b, dx, dz] = spot(d), size = Math.min(1, (ARROWS - i) / 4);
        matrix.compose(place.set(a, height(a, b) + 0.12, b), turn.setFromAxisAngle(up, Math.atan2(-dx, -dz)), one.setScalar(size));
        arrows.setMatrixAt(n++, matrix);
      }
      arrows.count = n;
      arrows.visible = n > 0;
      arrows.instanceMatrix.needsUpdate = true;
      const next = bend(), hard = next && Math.abs(next[1]) > 2.4, sign = !next || next[0] > 900 ? "↑" : hard ? "↻" : next[1] > 0 ? "→" : "←",
        words = (goal.side ? goal.side() + " · " : "") + (next && next[0] < 900 ? `${hard ? "Turn back" : next[1] > 0 ? "Right" : "Left"} in ${far(next[0])}` : "Straight on") + ` · ${goal.name} ${far(total - at)}`;
      if (sign + words === shown) return;
      shown = sign + words;
      icon.textContent = sign;
      text.textContent = words;
    },
  };
}
