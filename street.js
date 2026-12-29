import * as T from "./node_modules/three/build/three.module.js";
import { bus, tipper, car, autoRickshaw, twoWheeler } from "./vehicles.js";
import { sky } from "./weather.js";
import { cab, dyed, person as figure, rider } from "./people.js";
const V = T.Vector3,
  paint = new Map(),
  cube = new T.BoxGeometry(),
  ball = new T.SphereGeometry(1, 12, 8),
  pipe = new T.CylinderGeometry(1, 1, 1, 8);
// ride.js turns this on when the sun shadow map refreshes every frame; actors
// then cast real shadows and the painted blobs stay hidden.
export const shading = { live: false };
function part(group, shape, c, x, y, z, w, h, d) {
  if (!paint.has(c)) paint.set(c, new T.MeshStandardMaterial({ color: c, roughness: 0.78 }));
  const m = new T.Mesh(shape, paint.get(c));
  m.castShadow = shading.live;
  group.add(m);
  m.position.set(x, y, z);
  m.scale.set(w, h, d);
  return m;
}
const box = (g, ...p) => part(g, cube, ...p),
  oval = (g, ...p) => part(g, ball, ...p);
const black = 0x17212a,
  skin = 0xac6940,
  metal = 0xc7cccc;
function link(m, a, b) {
  m.position.lerpVectors(a, b, 0.5);
  m.scale.y = a.distanceTo(b);
  m.quaternion.setFromUnitVectors(new V(0, 1, 0), b.clone().sub(a).normalize());
}
function rod(g, c, r, a, b) {
  const m = part(g, pipe, c, 0, 0, 0, r, 1, r);
  link(m, new V(...a), new V(...b));
  return m;
}
export function shadow(g, w, d) {
  const m = new T.Mesh(
    ball,
    new T.MeshBasicMaterial({
      color: 0x170e04,
      transparent: true,
      opacity: 0.34,
      depthWrite: false,
    }),
  );
  g.add(m);
  m.visible = !shading.live;
  m.position.y = 0.065;
  m.scale.set(w, 0.012, d);
}
// Replaces meshes of one group by a single mesh that keeps their colours.
function join(group, list) {
  const g = new T.BufferGeometry(), data = { position: [], normal: [], color: [] }, v = new V(), bend = new T.Matrix3();
  for (const m of list) {
    m.updateMatrix();
    bend.getNormalMatrix(m.matrix);
    const shape = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry, { position: p, normal: n } = shape.attributes;
    for (let i = 0; i < p.count; i++) {
      data.position.push(...v.fromBufferAttribute(p, i).applyMatrix4(m.matrix));
      data.normal.push(...v.fromBufferAttribute(n, i).applyMatrix3(bend).normalize());
      data.color.push(m.material.color.r, m.material.color.g, m.material.color.b);
    }
    group.remove(m);
  }
  for (const [name, values] of Object.entries(data)) g.setAttribute(name, new T.Float32BufferAttribute(values, 3));
  const mesh = new T.Mesh(g, dyed);
  mesh.castShadow = shading.live;
  group.add(mesh);
  return mesh;
}
export function cycle(scene) {
  const g = new T.Group();
  scene.add(g);
  const orange = 0xe65715,
    wheels = [],
    legs = [];
  shadow(g, 0.37, 1.04);
  for (const z of [-0.58, 0.58]) {
    const wheel = new T.Group();
    g.add(wheel);
    wheel.position.set(0, 0.38, z);
    wheels.push(wheel);
    const rim = part(
      wheel,
      new T.TorusGeometry(0.337, 0.032, 8, 40),
      black,
      0,
      0,
      0,
      1,
      1,
      1,
    );
    rim.rotation.y = Math.PI / 2;
    const bead = part(wheel, new T.TorusGeometry(.31, .008, 5, 40), metal, 0, 0, 0, 1, 1, 1);
    bead.rotation.y = Math.PI / 2;
    rod(wheel, metal, .035, [-.065,0,0], [.065,0,0]);
    box(wheel, 0xffab23, 0, .247, 0, .02, .034, .087);
    for (let j = 0; j < 10; j++) {
      const a = (j * Math.PI) / 10,
        y = Math.cos(a) * 0.32,
        t = Math.sin(a) * 0.32;
      rod(wheel, metal, 0.004, [0, y, t], [0, -y, -t]);
    }
  }
  const crank = [0, 0.39, 0.08],
    seat = [0, 0.95, 0.2],
    fork = [0, 0.91, -0.44];
  for (const [a, b] of [
    [crank, seat],
    [seat, fork],
    [fork, crank],
    [seat, [0, 0.38, 0.58]],
    [crank, [0, 0.38, 0.58]],
    [fork, [0, 0.38, -0.58]],
    [fork, [0, 1.07, -0.49]],
  ])
    rod(g, orange, 0.028, a, b);
  box(g, black, 0, 0.97, 0.2, 0.23, 0.08, 0.26);
  box(g, black, 0, 1.06, -0.49, 0.66, 0.04, 0.04);
  for (const s of [-1, 1]) {
    oval(g, black, s * 0.3, 1.062, -0.49, 0.06, 0.03, 0.03);
    rod(g, metal, 0.008, [s * 0.05, 0.38, 0.58], [s * 0.07, 0.8, 0.52]);
    rod(g, metal, 0.009, [s * 0.07, 0.8, 0.26], [s * 0.07, 0.8, 0.78]);
  }
  for (let k = 0; k < 4; k++) rod(g, metal, 0.007, [-0.07, 0.8, 0.33 + k * 0.14], [0.07, 0.8, 0.33 + k * 0.14]);
  for (const [z, from] of [[-0.58, -1.1], [0.58, -0.5]]) for (let k = 0; k < 6; k++) {
    const a = from + k * 0.31;
    box(g, orange, 0, 0.38 + 0.392 * Math.cos(a), z + 0.392 * Math.sin(a), 0.062, 0.014, 0.13).rotation.x = a;
  }
  oval(g, 0xc4160c, 0, 0.77, 0.8, 0.032, 0.026, 0.016);
  oval(g, 0xf4efdf, 0, 0.98, -0.6, 0.04, 0.04, 0.03);
  oval(g, metal, 0.15, 1.095, -0.49, 0.027, 0.022, 0.027);
  const ring = part(g, new T.TorusGeometry(0.088, 0.011, 6, 22), metal, 0.035, 0.39, 0.08, 1, 1, 1);
  ring.rotation.y = Math.PI / 2;
  rod(g, black, 0.007, [0.035, 0.475, 0.09], [0.035, 0.415, 0.57]);
  rod(g, black, 0.007, [0.035, 0.305, 0.09], [0.035, 0.345, 0.57]);
  // Everything added from here is the cyclist, except the pedals.
  const bodyStart = g.children.length;
  const shirt = 0x126963, helmet = 0xffb62d;
  oval(g, shirt, 0, 1.36, -0.05, 0.198, 0.27, 0.142).rotation.x = -0.57;
  oval(g, shirt, 0, 1.17, 0.08, 0.172, 0.2, 0.13).rotation.x = -0.45;
  // A light band across the back.
  const band = part(g, pipe, 0xf4efdf, 0, 1.3, -0.012, 0.201, 0.036, 0.156);
  band.rotation.x = -0.57;
  // Three jersey pockets with reflective piping, and a contrasting collar.
  for (const k of [-1, 0, 1]) {
    const z = .204 - Math.abs(k) * .023;
    for (const [y, depth, h, color] of [[1.17,z,.12,0x104845],[1.215,z-.019,.013,0xe5dac0]]) {
      const pocket = box(g, color, k*.09, y, depth, .086, h, .028);
      pocket.rotation.set(-.48, k*.41, 0, "YXZ");
    }
  }
  oval(g, black, 0, 1.56, -.192, .092, .047, .085).rotation.x = -.55;
  oval(g, black, 0, 1.03, 0.17, 0.186, 0.135, 0.158);
  rod(g, skin, 0.055, [0, 1.52, -0.17], [0, 1.66, -0.25]);
  oval(g, skin, 0, 1.73, -0.275, 0.118, 0.155, 0.13);
  oval(g, 0x1b1614, 0, 1.745, -0.245, 0.125, 0.125, 0.123);
  for (const s of [-1, 1]) {
    oval(g, skin, s * 0.121, 1.715, -0.265, 0.02, 0.037, 0.028);
    rod(g, black, 0.008, [s * 0.126, 1.79, -0.27], [s * 0.05, 1.59, -0.33]);
  }
  // Helmet: shell, raised ribs with dark vents between them, and a rim.
  oval(g, helmet, 0, 1.815, -0.262, 0.15, 0.108, 0.196);
  oval(g, black, 0, 1.79, -0.262, 0.153, 0.05, 0.199);
  oval(g, helmet, 0, 1.812, -0.262, 0.156, 0.052, 0.203);
  for (const k of [-1, 0, 1]) oval(g, helmet, k * 0.066, 1.872 - 0.014 * Math.abs(k), -0.25, 0.022, 0.066, 0.172);
  for (const k of [-0.55, 0.55]) oval(g, black, k * 0.066, 1.865, -0.25, 0.018, 0.058, 0.165);
  oval(g, black, 0, 1.804, -.065, .067, .025, .016);
  oval(g, 0xff3721, 0, 1.805, -.054, .046, .013, .011);
  for (const s of [-1, 1]) {
    const shoulder = [s * 0.18, 1.51, -0.13],
      elbow = [s * 0.264, 1.29, -0.26];
    oval(g, shirt, s * 0.172, 1.5, -0.125, 0.072, 0.075, 0.072);
    rod(g, shirt, 0.058, shoulder, [s * 0.236, 1.37, -0.21]);
    rod(g, skin, 0.045, [s * 0.225, 1.4, -0.195], elbow);
    oval(g, skin, ...elbow, 0.043, 0.043, 0.043);
    rod(g, skin, 0.039, elbow, [s * 0.29, 1.08, -0.47]);
    oval(g, black, s * 0.29, 1.085, -0.485, 0.047, 0.042, 0.055);
    legs.push({
      s,
      thigh: rod(g, black, 0.084, seat, crank),
      shin: rod(g, 0x283344, 0.055, seat, crank),
      shoe: box(g, 0xfff6de, 0, 0, 0, 0.124, 0.08, 0.25),
      pedal: rod(g, metal, 0.017, crank, seat),
    });
  }
  // Whatever keeps its place is joined: the frame, the rider and each wheel.
  const moving = new Set([...wheels, ...legs.flatMap(({ thigh, shin, shoe, pedal }) => [thigh, shin, shoe, pedal])]),
    still = (list) => join(g, list.filter((m) => m.isMesh && !moving.has(m) && !m.material.transparent)),
    parts = g.children.slice(), rider = still(parts.slice(bodyStart)),
    body = [rider, ...legs.flatMap(({ thigh, shin, shoe }) => [thigh, shin, shoe])];
  still(parts.slice(0, bodyStart));
  for (const wheel of wheels) join(wheel, wheel.children.slice());
  let spin = 0, cadence = 0, crankAngle = 0;
  g.rotation.order = "YXZ";
  return (x, y, z, yaw, v, dt, show, seated = true, lean = 0, pedaling = false) => {
    g.visible = show;
    for (const m of body) m.visible = seated;
    g.position.set(x, y + 0.2 * Math.max(0, Math.abs(lean) - 0.4), z);
    g.rotation.set(0, -yaw, -lean);
    // Freewheel when coasting. Shift up at speed so even a boost stays
    // below 105 rpm at the crank while the tyres follow actual distance.
    spin += (dt * v) / .369;
    cadence = T.MathUtils.damp(cadence, pedaling ? 10.9 * Math.tanh(v / 9) : 0, 10, dt);
    crankAngle += dt * cadence;
    rider.position.x = .014 * Math.sin(crankAngle) * cadence / 11;
    for (const wheel of wheels) wheel.rotation.x = -spin;
    for (const { s, thigh, shin, shoe, pedal } of legs) {
      const hip = new V(0.135 * s, 1.035, 0.15),
        foot = new V(
          0.14 * s,
          0.424 + s * 0.17 * Math.sin(crankAngle),
          0.08 + s * 0.17 * Math.cos(crankAngle),
        );
      const mid = hip.clone().lerp(foot, 0.5),
        delta = foot.clone().sub(hip);
      const knee = mid.add(
        new V(0, -delta.z, delta.y)
          .normalize()
          .multiplyScalar(
            Math.sqrt(Math.max(0, 0.425 ** 2 - delta.lengthSq() / 4)),
          ),
      );
      link(thigh, hip, knee);
      link(shin, knee, foot);
      link(pedal, new V(...crank), foot);
      shoe.position.copy(foot);
    }
  };
}
const canopyShape = new T.SphereGeometry(.56, 10, 4, 0, Math.PI * 2, 0, 1.15).scale(1, .52, 1).translate(0, -.22, 0);
function person(i) {
  const { g, man, stick, stride, head, blink, limbs } = figure(i, shading.live);
  shadow(g, 0.21, 0.14);
  // Two in three carry an umbrella when it rains.
  let umbrella;
  g.userData.walk = (t,time) => {
    if (sky.wet > .4 && i % 3 && !stick && !umbrella) {
      umbrella = new T.Group();
      const canopy = new T.Mesh(canopyShape, new T.MeshStandardMaterial({ color: [0x1c1f24, 0xb8322a, 0x24498c, 0x2f7d5a, 0x6a3f8a][i % 5], roughness: .7, side: T.DoubleSide }));
      canopy.castShadow = true;
      canopy.position.y = 2.02;
      box(umbrella, 0x33363a, 0, 1.62, 0, .02, .95, .02);
      umbrella.add(canopy);
      umbrella.position.set(.2, 0, -.14);
      umbrella.rotation.x = .07;
      man.add(umbrella);
    }
    if (umbrella) umbrella.visible = sky.wet > .4;
    for (const [l, a, side] of limbs) {
      const swing = side * 0.37 * Math.sin(t);
      l.rotation.x = swing * stride;
      a.rotation.x = umbrella?.visible && side > 0 ? 1.15 : stick && side > 0 ? .3 + .25 * Math.sin(t) : -swing * (.5 + .5 * stride);
    }
    const glance=Math.sin(time*1.14+i);
    head.rotation.y=Math.PI+.18*glance;
    head.rotation.x=.045*Math.sin(time*2+i);
    const phase=(time+i*1.71)%(3.2+.37*(i%5));
    blink.visible=phase<.18;
  };
  return g;
}
// A visitor on foot, used when the rider parks the bike and walks.
export const pedestrian = (i) => person(i);
function scooter(i, parked = false) {
  const g = twoWheeler(i, shading.live, parked ? null : (g) => g.add(rider(i, shading.live)));
  shadow(g, 0.32, 0.94);
  return g;
}
// Actor id of the waste tippers. audio.js plays their tune.
export const TIPPER = -10;
function vehicle(i) {
  if (i === TIPPER) {
    const g = tipper(shading.live);
    shadow(g, 1.9, 4.2);
    return g;
  }
  if (i < 0) {
    const g = bus(-i, shading.live);
    shadow(g, 2.9, 10);
    return g;
  }
  if (i % 5 === 2 || i % 5 === 4) return scooter(i);
  const g = i % 3 === 0 ? autoRickshaw(i, shading.live, (g) => g.add(cab(i, shading.live))) : car(i, shading.live);
  shadow(g, g.userData.w * 1.24, g.userData.l * 1.08);
  return g;
}
export function traffic(scene, tracks, ground, roads, shastri) {
  const way = (x) =>
    roads.find(
      ([p, name]) =>
        p[0][0] === x &&
        p.length > 1 &&
        ["Mahatma Gandhi Marg", "Shastri Flyover"].includes(name),
    )[0];
  const [market, square, east] = tracks;
  const approach = roads.find(
    ([p]) => p[0][0] === 270.7 && p.at(-1)[0] === 96,
  )[0];
  const west = [
    ...way(3242.8),
    ...way(2807.2),
    ...roads.find(([, n]) => n === "Gandhi Pratima Square")[0].slice(1, 12),
    ...shastri.decks[1].points,
  ];
  const actors = [];
  // Buses keep to main roads.
  let wide = false;
  function lane(points, offset, speed, spacing, walk = false, deck = null, crossing = null) {
    const path = new T.CurvePath();
    for (let i = 1; i < points.length; i++) {
      const a = new T.Vector2(...points[i - 1]),
        b = new T.Vector2(...points[i]);
      if (a.distanceTo(b) > 0.01) path.add(new T.LineCurve(a, b));
    }
    const total = path.getLength(),
      n = Math.ceil(total / spacing);
    for (let i = 0; i < n; i++)
      actors.push({
        path,
        total,
        s: ((i + 0.25) * total) / n,
        speed,
        walk,
        offset,
        // The flyover this lane runs on, if any.
        deck,
        crossing,
        wide,
        id: actors.length,
        // Sideways shift now and wanted, share of full speed, and timers.
        dodge: 0, aim: 0, pace: 1, slip: 0, wary: 0, hold: 0, stagger: 0, stuck: 0, stride: i, quiet: 0,
      });
  }
  function both(points, w, speed, gap, walk) {
    lane(points, w, speed, gap, walk);
    lane(points.slice().reverse(), w, speed, gap, walk);
  }
  both(market, 1.43, 1.03, 18, true);
  both(square, 3.94, 1.07, 13, true);
  both(square, 1.94, 4.6, 35, false);
  both(
    [
      [29, -72],
      [29, -24],
    ],
    0.62,
    1.16,
    14,
    true,
  );
  both(
    [
      [58.5, -16.1],
      [59.5, 7.3],
      [62.9, 15.6],
      [64.1, 41.6],
      [62.7, 78.1],
    ],
    1.96,
    5,
    37,
    false,
  );
  both(approach, 1.93, 6, 48, false);
  both(approach, 4.12, 1.2, 29, true);
  const split = east.findIndex(([x]) => x === 1169.2);
  both(east.slice(0, split + 1), 1.92, 8.2, 50, false);
  both(east.slice(0, split + 1), 4.12, 1.1, 35, true);
  for (const [i, path] of [east.slice(split), west].entries()) {
    lane(path, 1.68, 10.6, 43, false, null, shastri.decks[i]);
    lane(path, 4.08, 1.18, 29, true, null, shastri.decks[i]);
  }

  const parked = [];
  for (const [i, [X, Z]] of [
    [94.8, -81],
    [94.8, -78.5],
    [95, -65],
    [95, -61],
    [95, -53],
    [95, -51],
    [95, -46],
    [52, -102],
    [49, -102],
    [69, -102],
    [75, -21.4],
    [78, -22],
  ].entries()) {
    const g = scooter(i, true);
    g.position.set(X, 0, Z);
    g.rotation.y = X > 92 ? 1.38 : 2.7;
    scene.add(g);
    parked.push({
      x: X,
      z: Z,
      dx: -Math.sin(g.rotation.y),
      dz: -Math.cos(g.rotation.y),
      width: 0.37,
      length: 0.93,
      parked: true,
    });
  }
  // Keep a deterministic identity even when a rider turns away and back.
  const idle = new Map();
  function release(a) {
    if (!a.model) return;
    scene.remove(a.model);
    idle.get(a.variant).push(a.model);
    a.model = null;
    a.prev = null;
  }
  for (const a of actors) {
    a.variant = (a.walk ? "p" : "v") + (a.walk ? a.id : a.id % 60);
    idle.set(a.variant, []);
  }
  // Streamed tiles bring traffic for their own main roads and take it away again.
  const joined = new Map(), still = { x: 0, z: 0 };
  let seen = [];
  // Horns and shouts since the caller last emptied the list, and the caller's
  // test for ground that a walker or vehicle may use.
  crowd.events = [];
  crowd.open = () => true;
  crowd.join = (tag, streets) => {
    const first = actors.length;
    for (const [points, , width, half, deck] of streets) {
      wide = width >= 9;
      if (deck) {
        if (deck.two) for (const line of [points, points.slice().reverse()]) lane(line, width / 4, 9.4, 80, false, deck);
        else for (const [side, speed] of [[1, 9.4], [-1, 11]]) lane(points, (side * width) / 4, speed, 80, false, deck);
        continue;
      }
      if (half) {
        // One carriageway: everyone the same way, and the footpath on its left.
        lane(points, width / 4, 8.4, 56);
        lane(points, -width / 4, 9.6, 70);
        lane(points, width / 2 + 0.7, 1.15, 62, true);
        continue;
      }
      both(points, width / 4, 8.4, 70);
      both(points, width / 2 + 0.7, 1.15, 62, true);
    }
    const own = actors.splice(first);
    for (const [i, a] of own.entries()) {
      // Reuse a small set of looks so that riding on never piles up models.
      a.id = 1000 + ((i * 7 + Math.abs(Math.round(a.total * 3))) % 60);
      if (a.wide && !a.walk && i % 7 === 3) a.id = -1 - (i % 4);
      else if (!a.walk && i % 21 === 5) a.id = TIPPER;
      a.variant = (a.walk ? "p" : "v") + a.id;
      if (!idle.has(a.variant)) idle.set(a.variant, []);
    }
    actors.push(...own);
    wide = false;
    joined.set(tag, own);
  };
  crowd.leave = (tag) => {
    for (const a of joined.get(tag) || []) {
      release(a);
      actors.splice(actors.indexOf(a), 1);
    }
    joined.delete(tag);
  };
  // Someone the rider ran into: people stagger aside, drivers stop and honk.
  crowd.struck = (body, nx, nz, force) => {
    const a = actors.find((o) => o.prev === body);
    if (!a) return;
    a.hold = 1.6;
    crowd.events.push({ kind: a.walk ? "shout" : "horn", strong: force > 3, id: a.id, x: body.x, z: body.z });
    if (!a.walk) return;
    a.stagger = 0.9;
    const aside = a.dodge + (Math.sign(nx * body.dz - nz * body.dx) || 1) * Math.min(1.3, 0.5 + force * 0.12);
    if (free(a, body, aside)) a.aim = aside;
    a.wary = 1.6;
  };
  // Can this walker or vehicle move sideways to `aside` here and just ahead?
  // After a few seconds stuck, drivers squeeze by along the edge of the road.
  function free(a, at, aside) {
    const width = at.width, squeeze = a.stuck > 3, room = a.walk || squeeze ? 0.3 : 0.9;
    for (const ahead of a.walk ? [0, 1.5] : squeeze ? [0, 3] : [0, 4, 8])
      for (let k = 1, n = Math.ceil(Math.abs(aside - a.dodge) / 0.7); k <= n; k++) {
        const w = ((aside - a.dodge) * k) / n, X = at.x + at.dx * ahead + at.dz * w, Z = at.z + at.dz * ahead - at.dx * w;
        if (!crowd.open(X, Z, width, a.walk, squeeze ? 1.8 : 0, a.deck)) return false;
        for (const o of seen)
          if (o.id !== a.id && (o.deck || null) === a.deck && Math.abs((o.x - X) * at.dx + (o.z - Z) * at.dz) < at.length + o.length + room &&
            Math.abs((o.x - X) * at.dz - (o.z - Z) * at.dx) < width + o.width + 0.15) return false;
      }
    return true;
  }
  // `me` is the rider's velocity, so that others can see them coming, and
  // `me.deck` the flyover they are on.
  function crowd(x, z, time, dt, me = still) {
    const contacts = parked.slice();
    for (const a of actors) {
      const { path, total, walk, offset, speed } = a;
      const p = path.getPoint(a.s / total);
      if (Math.hypot(x - p.x, z - p.y) > (walk ? 68 : 145)) {
        a.s = (a.s + speed * dt) % total;
        a.dodge = a.aim = a.wary = a.hold = a.stagger = a.stuck = 0;
        a.pace = 1;
        release(a);
        continue;
      }
      if (a.crossing) a.deck = shastri.at(a.crossing, p.x, p.y) ? a.crossing : null;
      const d = path
        .getPoint(Math.min(1, (a.s + 1.5) / total))
        .sub(path.getPoint(Math.max(0, (a.s - 1.5) / total)))
        .normalize();
      if (!a.model) {
        a.model =
          idle.get(a.variant).pop() ?? (walk ? person(a.id) : vehicle(a.id));
        a.model.rotation.order = "YXZ";
        scene.add(a.model);
      }
      const g = a.model;
      const width = walk ? 0.23 : g.userData.w,
        length = walk ? 0.23 : g.userData.l;
      const body = {
        id: a.id,
        model: g.uuid,
        variant: a.variant,
        kind: g.userData.kind,
        voiceRole: g.userData.voiceRole,
        x: p.x + d.y * (offset + a.dodge),
        z: p.y - d.x * (offset + a.dodge),
        dx: d.x,
        dz: d.y,
        width,
        length,
        walk,
        deck: a.deck,
        speed: speed * a.pace,
      }, level = (me.deck || null) === a.deck;
      // The rider as seen from here: metres ahead and to the left, and how
      // soon the two would meet.
      const ahead = (x - p.x) * d.x + (z - p.y) * d.y,
        left = (x - p.x) * d.y - (z - p.y) * d.x,
        along = me.x * d.x + me.z * d.y,
        across = me.x * d.y - me.z * d.x,
        reach = length + 1.2,
        closing = ahead > 0 ? body.speed - along : along - body.speed,
        meet = Math.abs(ahead) < reach ? 0 : closing > 0.2 ? (Math.abs(ahead) - reach) / closing : Infinity,
        soon = level && meet < (walk ? 1.7 : 2.6) && (ahead > -reach || walk),
        there = left + across * Math.min(meet, 1.7),
        room = width + (walk ? 0.8 : a.stuck > 3 ? 0.65 : 0.95);
      if (soon) {
        a.wary = 0.7;
        if (Math.abs(there - offset - a.aim) < room) {
          // In the way: pass on whichever side is nearer and clear.
          const aside = [there + room + 0.2 - offset, there - room - 0.2 - offset]
            .filter((c) => Math.abs(c) < (walk ? 2.4 : 4.4))
            .sort((q, w) => Math.abs(q - a.dodge) - Math.abs(w - a.dodge))
            .find((c) => free(a, body, c));
          if (aside !== undefined) a.aim = aside;
        }
      } else if ((a.wary -= dt) <= 0) a.aim = 0;
      const drift = Math.min(1, dt * 3) * (a.aim - a.dodge), most = (walk ? (a.stagger > 0 ? 2.6 : 1.5) : 0.45 + 0.24 * body.speed) * dt,
        next = a.dodge + Math.max(-most, Math.min(most, drift)), beside = level && Math.abs(ahead) < length + 0.45;
      // Never swing into a rider alongside.
      const swing = beside && Math.abs(left - offset - next) < width + 0.5 && Math.abs(left - offset - next) < Math.abs(left - offset - a.dodge) ? 0 : next - a.dodge;
      a.dodge += swing;
      body.x += d.y * swing;
      body.z -= d.x * swing;

      const inWay = level && ahead > 0 && Math.abs(left - offset - a.dodge) < width + 0.6;
      let pace = inWay ? Math.max(0, Math.min(1, (ahead - length - 1.35) / (speed * 0.85))) : 1;
      a.hold = Math.max(0, a.hold - dt);
      if (
        a.hold > 0 ||
        contacts.some((o) => {
          if (o.parked || o.walk !== walk || o.deck !== a.deck) return false;
          const forward = (o.x - body.x) * d.x + (o.z - body.z) * d.y;
          return (
            forward > 0 &&
            forward < length + o.length + 0.32 + (walk ? 0 : body.speed * 0.35) &&
            Math.abs((o.x - body.x) * d.y - (o.z - body.z) * d.x) < width + o.width + 0.08
          );
        })
      ) pace = 0;
      // Brake harder than they pull away.
      a.pace += (pace - a.pace) * Math.min(1, dt * (pace < a.pace ? 9 : 1.6));
      if (a.pace < 0.02 && !pace) a.pace = 0;
      a.s = (a.s + speed * a.pace * dt) % total;
      a.stuck = a.pace < 0.05 && soon ? a.stuck + dt : Math.max(0, a.stuck - dt);

      if (time > a.quiet && ahead > 0) {
        if (!walk && ahead < 17 && inWay && body.speed + Math.max(0, -along) > 0.8) {
          a.quiet = time + 2.5 + (a.id % 4);
          crowd.events.push({ kind: "horn", id: a.id, x: body.x, z: body.z });
        } else if (walk && soon && meet < 0.7 && Math.hypot(me.x, me.z) > 5 && Math.abs(there - offset - a.dodge) < room) {
          a.quiet = time + 5;
          crowd.events.push({ kind: "shout", id: a.id, x: body.x, z: body.z });
        }
      }
      a.prev = body;
      contacts.push(body);
      const slip = dt ? Math.atan2(swing / dt, Math.max(walk ? 0.9 : 2.2, body.speed)) : 0;
      a.slip += (Math.max(-0.5, Math.min(0.5, slip)) - a.slip) * Math.min(1, dt * 7);
      a.stagger = Math.max(0, a.stagger - dt);
      g.position.set(body.x, ground(body.x, body.z, a.deck), body.z);
      g.rotation.set(walk ? 0.45 * Math.sin((a.stagger / 0.9) * Math.PI) : 0, a.slip - Math.atan2(d.x, -d.y), 0);
      g.visible = true;
      if (walk) {
        // Feet follow the distance covered, and shuffle when stepping aside.
        a.stride += (body.speed * 5.6 + (Math.abs(swing) / (dt || 1)) * 5 + a.stagger * 9) * dt;
        g.userData.walk(body.speed > 0.1 || Math.abs(swing) > 0.002 || a.stagger ? a.stride : 0, time);
      }
    }
    seen = contacts;
    return contacts;
  }
  return crowd;
}
