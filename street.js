import * as T from "./node_modules/three/build/three.module.js";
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
function shadow(g, w, d) {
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
  // Everything added from here is the cyclist, except the pedals.
  const bodyStart = g.children.length;
  oval(g, 0x157c79, 0, 1.31, 0, 0.236, 0.37, 0.15).rotation.x = -0.57;
  oval(g, black, 0, 1.05, 0.17, 0.213, 0.145, 0.153);
  oval(g, skin, 0, 1.74, -0.26, 0.14, 0.177, 0.15);
  oval(g, 0xffb62d, 0, 1.84, -0.26, 0.162, 0.119, 0.193);
  for (const s of [-1, 1]) {
    const shoulder = [s * 0.18, 1.51, -0.13],
      elbow = [s * 0.264, 1.29, -0.26];
    rod(g, 0x157c79, 0.072, shoulder, elbow);
    rod(g, skin, 0.052, elbow, [s * 0.29, 1.07, -0.49]);
    legs.push({
      s,
      thigh: rod(g, black, 0.084, seat, crank),
      shin: rod(g, 0x283344, 0.055, seat, crank),
      shoe: box(g, 0xfff6de, 0, 0, 0, 0.124, 0.08, 0.25),
      pedal: rod(g, metal, 0.017, crank, seat),
    });
  }
  const pedals = new Set(legs.map((l) => l.pedal)),
    body = g.children.slice(bodyStart).filter((m) => !pedals.has(m));
  let spin = 0;
  return (x, y, z, yaw, v, dt, show, seated = true) => {
    g.visible = show;
    for (const m of body) m.visible = seated;
    g.position.set(x, y, z);
    g.rotation.y = -yaw;
    spin += (dt * v) / 0.34;
    for (const wheel of wheels) wheel.rotation.x = -spin;
    for (const { s, thigh, shin, shoe, pedal } of legs) {
      const hip = new V(0.135 * s, 1.035, 0.15),
        foot = new V(
          0.14 * s,
          0.424 + s * 0.17 * Math.sin(spin * 0.39),
          0.08 + s * 0.17 * Math.cos(spin * 0.39),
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
function person(i) {
  const g = new T.Group(),
    c = [0xc64d37, 0x34689f, 0xf0ae19, 0x158175, 0xf0e4cf, 0x995178][i % 6],
    skins = [0x8b4d31,0xb87550,0xd39468,0x6d3b2a,0xa9613f,0xc5825b],
    hairs = [0x161718,0x30231d,0x493124,0x171d25];
  const complexion=skins[(i*5+2)%skins.length], hair=hairs[(i*3+1)%hairs.length];
  shadow(g, 0.21, 0.14);
  const head=new T.Group(); head.position.set(0,1.58,0); g.add(head);
  oval(head, complexion, 0, 0, 0, 0.126, 0.168, 0.134);
  oval(head, hair, 0, 0.1, 0.015, 0.136, 0.094, 0.145);
  if(i%5===0) oval(head,[0x873c2c,0xe4b647,0x336e68][Math.floor(i/5)%3],0,0.035,0.009,0.137,0.122,0.141);
  const eyes=[];
  head.scale.set(.94+.035*(i%4),.96+.03*(i%3),1);
  if(i%4===1) oval(head,0xb52d25,0,.062,.123,.009,.01,.007);
  if(i%4===2) oval(head,hair,0,-.052,.132,.05,.012,.009);
  for(const side of [-1,1]){
    oval(head,complexion,side*.127,-.015,0,.036,.05,.04);
    const eye=oval(head,0xf4e5ce,side*.047,.013,.119,.027,.018,.012);
    const pupil=oval(head,0x211c18,side*.047,.013,.132,.012,.014,.007);
    oval(head,hair,side*.047,.047,.116,.033,.009,.009);
    eyes.push({eye,pupil,x:pupil.position.x});
  }
  oval(head,complexion,0,-.017,.132,.018,.035,.022);
  const mouth=oval(head,0x57352f,0,-.075,.126,.035,.008,.009);
  oval(g, c, 0, 1.14, 0, 0.225, 0.351, 0.145);
  const limbs = [];
  for (const side of [-1, 1]) {
    const leg = new T.Group();
    leg.position.set(side * 0.106, 0.91, 0); g.add(leg);
    box(leg, black, 0, -0.405, 0, 0.137, 0.81, 0.16);
    box(leg, 0x413433, 0, -0.81, -0.03, 0.15, 0.085, 0.25);
    const arm = new T.Group();
    arm.position.set(0.219 * side, 1.36, 0); g.add(arm);
    oval(arm, complexion, 0, -0.3, 0, 0.061, 0.35, 0.064);
    oval(arm, c, 0, -0.12, 0, 0.073, 0.19, 0.085);
    limbs.push([leg, arm, side]);
  }
  g.userData.walk = (t,time) => {
    for (const [l, a, side] of limbs) {
      l.rotation.x = side * 0.37 * Math.sin(t);
      a.rotation.x = -l.rotation.x;
    }
    const glance=Math.sin(time*1.14+i);
    head.rotation.y=Math.PI+.18*glance;
    head.rotation.x=.045*Math.sin(time*2+i);
    const phase=(time+i*1.71)%(3.2+.37*(i%5));
    const openness=Math.min(1,Math.abs(phase-.09)/.09);
    for(const {eye,pupil,x} of eyes){
      eye.scale.y=.018*Math.max(.06,openness);
      pupil.scale.y=.014*openness;
      pupil.visible=openness>.15;
      pupil.position.x=x+.006*glance;
    }
    mouth.scale.y=.008+.009*Math.max(0,Math.sin(time*2.1+i))**6;
  };
  return g;
}
// A visitor on foot, used when the rider parks the bike and walks.
export const pedestrian = (i) => person(i);
function scooter(i, parked = false) {
  const g = new T.Group(),
    c = [0x9e3026, 0xf0e9cc, 0x2b4960, 0x36313a][i % 4];
  g.userData.w = 0.37;
  g.userData.l = 0.93;
  shadow(g, 0.32, 0.94);
  for (const z of [-0.63, 0.63]) {
    const wheel = part(g, pipe, black, 0, 0.29, z, 0.243, 0.145, 0.243);
    wheel.rotation.z = Math.PI / 2;
    const rim = part(g, pipe, metal, 0, 0.29, z, 0.138, 0.15, 0.138);
    rim.rotation.z = Math.PI / 2;
  }
  oval(g, c, 0, 0.545, 0.39, 0.247, 0.223, 0.54);
  box(g, black, 0, 0.74, 0.3, 0.45, 0.115, 0.84);
  box(g, c, 0, 0.32, -0.17, 0.42, 0.11, 0.7);
  oval(g, c, 0, 0.71, -0.56, 0.244, 0.444, 0.15).rotation.x = 0.22;
  box(g, black, 0, 1.06, -0.47, 0.73, 0.055, 0.06);
  oval(g, 0xffedbd, 0, 1.06, -0.645, 0.135, 0.092, 0.069);
  for (const side of [-1, 1]) {
    rod(g, black, 0.014, [side * 0.22, 1.06, -0.5], [side * 0.31, 1.28, -0.47]);
    oval(g, black, side * 0.31, 1.28, -0.47, 0.074, 0.056, 0.027);
  }
  if (!parked) {
    oval(g, 0x477f83, 0, 1.08, 0.04, 0.24, 0.38, 0.17);
    oval(g, black, 0, 1.56, 0, 0.167, 0.193, 0.18);
    for (const side of [-1, 1]) {
      rod(
        g,
        0x427e80,
        0.071,
        [side * 0.18, 1.33, 0.02],
        [side * 0.31, 1.07, -0.45],
      );
      rod(
        g,
        black,
        0.095,
        [side * 0.16, 0.86, 0.06],
        [side * 0.25, 0.68, -0.28],
      );
      rod(
        g,
        black,
        0.071,
        [side * 0.25, 0.68, -0.28],
        [side * 0.23, 0.38, -0.19],
      );
    }
  }
  return g;
}
function vehicle(i) {
  if (i % 5 === 2 || i % 5 === 4) return scooter(i);

  const g = new T.Group(),
    auto = i % 3 === 0,
    c = auto ? 0x176739 : [0xf3ece0, 0xbb3d2a, 0x456687, 0x909499][i % 4],
    w = auto ? 1.32 : 1.74,
    d = auto ? 2.52 : 3.98;
  g.userData.w = w / 2;
  g.userData.l = d / 2;
  shadow(g, w * 0.62, d * 0.54);
  box(g, c, 0, 0.62, 0, w, 0.55, d);
  box(g, 0x263c45, 0, 1.13, 0.09, w * 0.93, auto ? 0.89 : 0.61, d * 0.63);
  box(g, auto ? 0xffb81d : c, 0, auto ? 1.65 : 1.47, 0.09, w, 0.17, d * 0.68);
  for (const s of [-1, 1]) {
    box(g, c, s * w * 0.465, 1.14, 0.06, 0.077, 0.61, 0.12);
    for (const q of [-1, 1]) {
      const wheel = part(
        g,
        pipe,
        black,
        s * w * 0.479,
        0.342,
        q * d * 0.305,
        0.297,
        0.16,
        0.297,
      );
      wheel.rotation.z = Math.PI / 2;
      box(
        g,
        q < 0 ? 0xfff2b5 : 0xd31e09,
        s * w * 0.34,
        0.692,
        q * d * 0.501,
        0.27,
        0.159,
        0.04,
      );
    }
  }
  box(g, 0xffc840, 0, 0.491, d * 0.507, 0.39, 0.14, 0.035);
  return g;
}
export function traffic(scene, tracks, ground, roads) {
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
    ...way(1618.7).slice(1),
    ...way(1538.9),
    [1169.2, -187.7],
  ];
  const actors = [];
  function lane(points, offset, speed, spacing, walk = false) {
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
        id: actors.length,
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
  for (const path of [east.slice(split), west]) {
    lane(path, 1.68, 10.6, 43);
    lane(path, 4.08, 1.18, 29, true);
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
  return (x, z, time, dt) => {
    const contacts = parked.slice();
    for (const a of actors) {
      const { path, total, walk, offset, speed } = a;
      let next = (a.s + speed * dt) % total;
      const p = path.getPoint(next / total);
      if (Math.hypot(x - p.x, z - p.y) > (walk ? 68 : 145)) {
        a.s = next;
        release(a);
        continue;
      }
      const d = path
        .getPoint(Math.min(1, (next + 1.5) / total))
        .sub(path.getPoint(Math.max(0, (next - 1.5) / total)))
        .normalize();
      if (!a.model) {
        a.model =
          idle.get(a.variant).pop() ?? (walk ? person(a.id) : vehicle(a.id));
        scene.add(a.model);
      }
      const g = a.model;
      const width = walk ? 0.23 : g.userData.w,
        length = walk ? 0.23 : g.userData.l;
      let X = p.x + d.y * offset,
        Z = p.y - d.x * offset;
      const gap = (x - X) * d.x + (z - Z) * d.y,
        lateral = Math.abs((x - X) * d.y - (z - Z) * d.x);
      const blocked =
        (gap > 0 && gap < length + 1.45 && lateral < width + 0.65) ||
        contacts.some((o) => {
          if (o.parked || o.walk !== walk) return false;
          const forward = (o.x - X) * d.x + (o.z - Z) * d.y;
          return (
            forward > 0 &&
            forward < length + o.length + 0.32 &&
            Math.abs((o.x - X) * d.y - (o.z - Z) * d.x) < width + o.width + 0.08
          );
        });
      if (blocked && a.prev && Math.hypot(X - a.prev.x, Z - a.prev.z) < 1) {
        X = a.prev.x;
        Z = a.prev.z;
      } else a.s = next;
      const body = {
        id: a.id,
        model: g.uuid,
        variant: a.variant,
        x: X,
        z: Z,
        dx: d.x,
        dz: d.y,
        width,
        length,
        walk,
      };
      a.prev = body;
      contacts.push(body);
      g.position.set(X, ground(X, Z), Z);
      g.rotation.y = -Math.atan2(d.x, -d.y);
      g.visible = true;
      if (walk) g.userData.walk(blocked ? 0 : time * 6 + a.id,time);
    }

    return contacts;
  };
}
