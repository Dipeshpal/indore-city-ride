import * as T from "./node_modules/three/build/three.module.js";
import { glow } from "./daylight.js";

// Street vehicles built from bevelled side profiles. Each model merges its
// parts into one mesh per material, so a car costs about six draw calls.
// Forward is -z, matching the traffic paths in street.js.
const mats = new Map();
function mat(key, make) {
  if (!mats.has(key)) mats.set(key, make());
  return mats.get(key);
}
const paint = (c) => mat("p" + c, () => new T.MeshStandardMaterial({ color: c, roughness: 0.3, metalness: 0.2, envMapIntensity: 1.1 }));
const glass = () => mat("glass", () => new T.MeshStandardMaterial({ color: 0x1b252b, roughness: 0.04, metalness: 0.1, envMapIntensity: 1.6 }));
const rubber = () => mat("rubber", () => new T.MeshStandardMaterial({ color: 0x161514, roughness: 0.92 }));
const plastic = () => mat("plastic", () => new T.MeshStandardMaterial({ color: 0x232322, roughness: 0.7 }));
const chrome = () => mat("chrome", () => new T.MeshStandardMaterial({ color: 0xd8d8d8, roughness: 0.22, metalness: 1 }));
const lamp = (c) => mat("l" + c, () => glow(new T.MeshStandardMaterial({ color: c, emissive: c, roughness: 0.3 }), 0.6, 5));
const plate = () => mat("plate", () => new T.MeshStandardMaterial({ color: 0xf4f1e6, roughness: 0.5 }));
const canvas = (c) => mat("c" + c, () => new T.MeshStandardMaterial({ color: c, roughness: 0.85, side: T.DoubleSide }));

class Kit {
  constructor() {
    this.parts = new Map();
  }
  add(geometry, material, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    const m = new T.Matrix4().compose(
      new T.Vector3(x, y, z),
      new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)),
      new T.Vector3(1, 1, 1),
    );
    const g = (geometry.index ? geometry.toNonIndexed() : geometry.clone()).applyMatrix4(m);
    if (!this.parts.has(material)) this.parts.set(material, []);
    this.parts.get(material).push(g);
    return this;
  }
  box(material, x, y, z, w, h, d) {
    return this.add(new T.BoxGeometry(w, h, d), material, x, y, z);
  }
  // Side profile [[z, y], ...] extruded across the width with rounded edges.
  profile(material, points, width, x = 0, bevel = 0.05) {
    const shape = new T.Shape(points.map(([z, y]) => new T.Vector2(z, y)));
    const g = new T.ExtrudeGeometry(shape, {
      depth: Math.max(0.01, width - 2 * bevel), bevelEnabled: bevel > 0,
      bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, curveSegments: 6,
    });
    g.translate(0, 0, -(width - 2 * bevel) / 2);
    return this.add(g, material, x, 0, 0, 0, -Math.PI / 2, 0);
  }
  wheel(x, y, z, r, w, hub = chrome()) {
    this.add(new T.CylinderGeometry(r, r, w, 20), rubber(), x, y, z, 0, 0, Math.PI / 2);
    this.add(new T.CylinderGeometry(r * 0.58, r * 0.58, w + 0.02, 14), hub, x, y, z, 0, 0, Math.PI / 2);
    return this;
  }
  build(live) {
    const g = new T.Group();
    for (const [material, list] of this.parts) {
      let count = 0;
      for (const p of list) count += p.attributes.position.count;
      const pos = new Float32Array(count * 3), nor = new Float32Array(count * 3);
      let o = 0;
      for (const p of list) {
        pos.set(p.attributes.position.array, o * 3);
        nor.set(p.attributes.normal.array, o * 3);
        o += p.attributes.position.count;
      }
      const merged = new T.BufferGeometry();
      merged.setAttribute("position", new T.BufferAttribute(pos, 3));
      merged.setAttribute("normal", new T.BufferAttribute(nor, 3));
      const mesh = new T.Mesh(merged, material);
      mesh.castShadow = live;
      g.add(mesh);
    }
    return g;
  }
}

const bodies = [0xf2f0ea, 0xb7bcc0, 0x8f1f1b, 0x3c4146, 0x23497a, 0x16181a, 0xe8e4d8];

// Hatchback, sedan or a Magic-style shared van.
export function car(i, live) {
  const kind = ["hatch", "sedan", "van", "hatch", "sedan"][i % 5],
    c = bodies[(i * 3) % bodies.length],
    w = kind === "van" ? 1.5 : 1.72,
    L = kind === "sedan" ? 4.3 : kind === "van" ? 3.8 : 3.8,
    h = L / 2,
    k = new Kit();
  const roof = kind === "van" ? 1.95 : 1.45;
  const line = kind === "sedan"
    ? [[-h, 0.32], [-h - 0.03, 0.62], [-h + 0.12, 0.8], [-h + 1.05, 0.88], [-0.5, roof - 0.04], [0.75, roof], [1.35, 0.98], [h - 0.05, 0.93], [h + 0.02, 0.55], [h - 0.05, 0.32]]
    : kind === "van"
      ? [[-h, 0.34], [-h - 0.02, 0.8], [-h + 0.25, 1.05], [-h + 0.85, roof - 0.05], [h - 0.05, roof], [h + 0.01, 0.4], [h - 0.05, 0.34]]
      : [[-h, 0.32], [-h - 0.03, 0.64], [-h + 0.12, 0.82], [-h + 0.95, 0.9], [-0.35, roof - 0.03], [h - 0.45, roof], [h - 0.02, 1.0], [h + 0.01, 0.42], [h - 0.06, 0.32]];
  k.profile(paint(c), line, w);
  // Greenhouse glass inset just outside the body sides.
  const top = roof - 0.08, sill = kind === "van" ? 1.12 : 0.95;
  const front = kind === "sedan" ? -0.42 : kind === "van" ? -h + 0.9 : -0.28,
    back = kind === "sedan" ? 0.68 : kind === "van" ? h - 0.25 : h - 0.52;
  for (const s of [-1, 1])
    k.profile(glass(), [[front + 0.12, sill], [front + 0.42, top], [back - 0.1, top], [back + 0.12, sill]], 0.01, s * (w / 2 + 0.004), 0);
  // Windscreen and rear glass lie on the body's own pillar lines.
  const strip = ([az, ay], [bz, by]) => {
    const l = Math.hypot(bz - az, by - ay), nz = -(by - ay) / l * 0.02, ny = (bz - az) / l * 0.02;
    const lerp = (t) => [az + (bz - az) * t, ay + (by - ay) * t];
    const [a, b] = [lerp(0.06), lerp(0.94)];
    k.profile(glass(), [a, b, [b[0] + nz, b[1] + ny], [a[0] + nz, a[1] + ny]], w - 0.16, 0, 0);
  };
  const pillars = { sedan: [[3, 4], [5, 6]], hatch: [[3, 4], [5, 6]], van: [[2, 3]] }[kind];
  for (const [a, b] of pillars) strip(line[a], line[b]);
  if (kind === "van") k.box(glass(), 0, 1.5, h + 0.015, w - 0.3, 0.5, 0.02);
  for (const s of [-1, 1]) {
    for (const q of [-1, 1]) k.wheel(s * (w / 2 - 0.12), 0.31, q * (h - 0.72), 0.31, 0.2, plastic());
    k.box(lamp(0xfff1c8), s * (w / 2 - 0.25), 0.72, -h - 0.06, 0.32, 0.11, 0.05);
    k.box(lamp(0xc4160c), s * (w / 2 - 0.2), 0.8, h + 0.06, 0.26, 0.12, 0.05);
    k.box(plastic(), s * (w / 2 + 0.06), sill + 0.05, front + 0.2, 0.1, 0.09, 0.16);
  }
  k.box(plastic(), 0, 0.5, -h - 0.02, w - 0.2, 0.16, 0.06);
  k.box(plastic(), 0, 0.45, h + 0.01, w - 0.15, 0.14, 0.05);
  k.box(plate(), 0, 0.5, -h - 0.06, 0.5, 0.12, 0.02);
  k.box(plate(), 0, 0.62, h + 0.04, 0.5, 0.12, 0.02);
  const g = k.build(live);
  Object.assign(g.userData, { w: w / 2, l: h, kind: "car" });
  return g;
}

// City bus: a long box with a glass front, a door side and a lit route sign.
export function bus(i, live) {
  const k = new Kit(), c = [0xd9601f, 0xd9601f, 0xc23a72, 0x2f6fb0][i % 4], w = 2.36, h = 4.7, body = paint(c), pale = paint(0xeeeae0);
  k.profile(body, [[-h, 0.38], [-h - 0.04, 1.15], [h + 0.02, 1.15], [h, 0.38]], w, 0, 0.04);
  k.profile(pale, [[-h - 0.02, 2.5], [-h + 0.12, 2.98], [h - 0.1, 3], [h + 0.02, 2.5]], w, 0, 0.05);
  k.profile(glass(), [[-h - 0.02, 1.12], [-h - 0.01, 2.54], [h, 2.54], [h, 1.12]], w - 0.05, 0, 0);
  for (let q = -4; q <= 4; q++) for (const s of [-1, 1]) k.box(pale, s * (w / 2 - 0.01), 1.83, q * 1.13 + 0.2, 0.05, 1.45, 0.12);
  // Doors on the left, the kerb side in India.
  for (const z of [-3.35, 0.75]) {
    k.box(plastic(), -w / 2 - 0.012, 1.42, z, 0.03, 1.95, 1.05);
    for (const q of [-0.26, 0.26]) k.box(glass(), -w / 2 - 0.03, 1.55, z + q, 0.02, 1.5, 0.42);
  }
  k.box(lamp(0xffb43a), 0, 2.74, -h - 0.06, 1.7, 0.26, 0.05);
  k.box(plastic(), 0, 2.74, -h - 0.045, 1.95, 0.36, 0.04);
  k.box(pale, 0, 0.78, 0, w + 0.02, 0.12, 2 * h - 0.3);
  for (const s of [-1, 1]) {
    for (const z of [-2.75, 2.55]) k.wheel(s * (w / 2 - 0.16), 0.48, z, 0.48, 0.28, plastic());
    k.box(lamp(0xfff1c8), s * 0.86, 0.72, -h - 0.07, 0.4, 0.2, 0.05);
    k.box(lamp(0xc4160c), s * 0.98, 0.95, h + 0.05, 0.2, 0.44, 0.05);
    k.box(plastic(), s * (w / 2 + 0.17), 2.1, -h - 0.12, 0.2, 0.42, 0.1);
  }
  k.box(plate(), 0, 0.56, -h - 0.07, 0.6, 0.14, 0.02);
  k.box(plate(), 0, 0.62, h + 0.05, 0.6, 0.14, 0.02);
  k.box(plastic(), 0, 3.08, 1.2, 1.5, 0.2, 2.2);
  const g = k.build(live);
  Object.assign(g.userData, { w: w / 2, l: h, kind: "car" });
  return g;
}

// Green and yellow three-wheeler with a canvas canopy.
export function autoRickshaw(i, live) {
  const k = new Kit(), green = paint(0x1f6a3a), yellow = paint(0xf2bd1d);
  // Rear tub, floor and the narrow front cowl over the single wheel.
  k.profile(green, [[-0.3, 0.25], [-0.3, 0.75], [1.2, 0.8], [1.25, 0.32]], 1.3);
  k.profile(green, [[-1.25, 0.3], [-1.32, 0.62], [-1.2, 1.05], [-0.95, 1.12], [-0.3, 0.75], [-0.3, 0.25]], 0.72);
  // Canopy: arched roof over the cab and passenger bench.
  const arc = new T.Shape();
  arc.moveTo(-0.66, 0);
  arc.lineTo(-0.66, 0.08);
  arc.quadraticCurveTo(-0.62, 0.32, 0, 0.36);
  arc.quadraticCurveTo(0.62, 0.32, 0.66, 0.08);
  arc.lineTo(0.66, 0);
  arc.lineTo(0.6, 0);
  arc.lineTo(0.6, 0.06);
  arc.quadraticCurveTo(0.56, 0.27, 0, 0.3);
  arc.quadraticCurveTo(-0.56, 0.27, -0.6, 0.06);
  arc.lineTo(-0.6, 0);
  const roof = new T.ExtrudeGeometry(arc, { depth: 2.05, bevelEnabled: false, curveSegments: 10 });
  k.add(roof, canvas(0x15140f), 0, 1.38, -0.92);
  k.add(new T.BoxGeometry(1.34, 0.05, 2.07), yellow, 0, 1.4, 0.115);
  for (const s of [-1, 1]) {
    k.box(plastic(), s * 0.62, 1.05, -0.85, 0.04, 0.68, 0.04);
    k.box(plastic(), s * 0.63, 1.05, 1.1, 0.04, 0.68, 0.04);
    k.box(canvas(0x15140f), s * 0.645, 1.12, 0.75, 0.02, 0.52, 0.65);
    k.box(yellow, s * 0.66, 0.84, 0.5, 0.02, 0.1, 1.4);
    k.wheel(s * 0.56, 0.24, 0.85, 0.24, 0.14, paint(0xc8c8c4));
  }
  k.wheel(0, 0.24, -1.05, 0.24, 0.13, paint(0xc8c8c4));
  k.box(glass(), 0, 1.25, -0.97, 1.0, 0.36, 0.03);
  k.box(chrome(), 0, 0.98, -0.78, 0.7, 0.03, 0.03);
  k.box(plastic(), 0, 0.92, 0.45, 1.1, 0.3, 0.45);
  k.box(lamp(0xfff1c8), 0, 0.92, -1.3, 0.17, 0.17, 0.05);
  k.box(lamp(0xc4160c), 0.5, 0.55, 1.26, 0.1, 0.08, 0.03);
  k.box(lamp(0xc4160c), -0.5, 0.55, 1.26, 0.1, 0.08, 0.03);
  k.box(plate(), 0, 0.42, 1.27, 0.34, 0.1, 0.02);
  const g = k.build(live);
  Object.assign(g.userData, { w: 0.66, l: 1.3, kind: "auto" });
  return g;
}

// Activa-style scooter or a commuter motorbike, optionally with a rider.
export function twoWheeler(i, live, riderParts) {
  const k = new Kit(), bike = i % 2 === 1,
    c = paint([0x9e3026, 0xf0e9cc, 0x2b4960, 0x36313a, 0x1a1a1a][i % 5]);
  if (bike) {
    k.profile(c, [[-0.25, 0.78], [-0.1, 0.95], [0.25, 0.92], [0.3, 0.78]], 0.3, 0, 0.06);
    k.profile(plastic(), [[0.25, 0.86], [0.85, 0.86], [0.85, 0.8], [0.25, 0.8]], 0.26, 0, 0.03);
    k.box(paint(0x4a4e52), 0, 0.42, 0.02, 0.2, 0.26, 0.32);
    for (let q = 0; q < 4; q++) k.box(chrome(), 0, 0.47 + q * 0.055, -0.08, 0.24, 0.018, 0.2);
    k.box(plastic(), 0, 0.66, 0.12, 0.05, 0.05, 0.75);
    k.add(new T.CylinderGeometry(0.04, 0.05, 0.9, 10), chrome(), 0.17, 0.32, 0.45, Math.PI / 2 + 0.1, 0, 0);
    k.add(new T.CylinderGeometry(0.025, 0.025, 0.75, 8), chrome(), 0, 0.62, -0.55, 0.45, 0, 0);
  } else {
    k.profile(c, [[-0.72, 0.3], [-0.8, 0.95], [-0.62, 1.0], [-0.48, 0.42], [0.2, 0.36], [0.35, 0.75], [0.8, 0.82], [0.82, 0.42], [0.6, 0.28]], 0.36);
    k.profile(plastic(), [[0.1, 0.82], [0.82, 0.86], [0.82, 0.78], [0.1, 0.76]], 0.32, 0, 0.04);
  }
  k.box(chrome(), 0, 1.04, -0.6, 0.62, 0.035, 0.035);
  // Round headlamp in a cowl, mirrors, mudguards and number plates.
  k.add(new T.SphereGeometry(0.105, 12, 8).scale(1, 0.9, 0.9), bike ? plastic() : c, 0, 0.98, -0.68);
  k.add(new T.SphereGeometry(0.082, 12, 8).scale(1, 1, 0.5), lamp(0xfff1c8), 0, 0.985, -0.755);
  for (const s of [-1, 1]) {
    k.add(new T.CylinderGeometry(0.008, 0.008, 0.2, 6), chrome(), s * 0.25, 1.14, -0.6, 0, 0, -0.25 * s);
    k.add(new T.SphereGeometry(0.055, 10, 6).scale(1.15, 0.8, 0.3), plastic(), s * 0.275, 1.25, -0.6);
    k.box(lamp(0xffa21c), s * 0.16, 0.9, -0.7, 0.05, 0.04, 0.04);
    k.box(plastic(), s * 0.335, 1.04, -0.6, 0.1, 0.062, 0.062);
  }
  for (const z of [-0.62, 0.62]) for (let q = 0; q < 5; q++) {
    const a = -0.85 + q * 0.42 + (z > 0 ? 0.35 : -0.1);
    k.add(new T.BoxGeometry(0.13, 0.02, 0.15), bike ? plastic() : c, 0, 0.27 + 0.31 * Math.cos(a), z + 0.31 * Math.sin(a), a);
  }
  k.box(plate(), 0, 0.66, 0.92, 0.2, 0.13, 0.012);
  k.box(plate(), 0, bike ? 0.8 : 0.66, bike ? -0.72 : -0.83, 0.2, 0.07, 0.012);
  k.box(lamp(0xc4160c), 0, 0.8, 0.85, 0.12, 0.06, 0.04);
  for (const z of [-0.62, 0.62]) k.wheel(0, 0.27, z, 0.27, 0.095, paint(0x5d6166));
  const g = k.build(live);
  if (riderParts) riderParts(g);
  Object.assign(g.userData, { w: 0.37, l: 0.93, kind: bike ? "motorbike" : "scooter" });
  return g;
}

// Small waste tipper that collects from door to door. Indore's have a separate
// compartment for each kind of waste; the colours are the reported ones, the
// body itself is generic.
export function tipper(live) {
  const k = new Kit(), body = paint(0xf0b81c), h = 1.95, w = 1.5;
  k.profile(body, [[-h, 0.42], [-h - 0.03, 0.95], [-h + 0.3, 1.18], [-h + 0.62, 1.84], [-0.72, 1.86], [-0.72, 0.42]], w, 0, 0.05);
  k.profile(glass(), [[-h + 0.33, 1.2], [-h + 0.6, 1.72], [-0.86, 1.72], [-0.86, 1.2]], w + 0.02, 0, 0);
  k.add(new T.BoxGeometry(w - 0.2, 0.54, 0.05), glass(), 0, 1.54, -h + 0.38, 0.45);
  k.box(plastic(), 0, 0.5, 0.6, w - 0.1, 0.16, 2.7);
  // Wet, dry, sanitary, plastic, e-waste and hazardous, front to back.
  [0x2f8a3e, 0x2464b4, 0xe8c51f, 0xd8d6cc, 0x7d8387, 0x26282a].forEach((c, i) => {
    const z = [-0.2, 0.75, 1.32, 1.32, 1.72, 1.72][i], long = [1, 0.82, 0.34, 0.34, 0.34, 0.34][i], half = i > 1;
    k.box(paint(c), half ? (i % 2 ? 0.37 : -0.37) : 0, 1.15, z, half ? 0.72 : 1.48, 1.1, long);
  });
  k.box(paint(0xf4f1e8), 0, 1.14, 1.92, 1.1, 0.42, 0.03);
  for (const s of [-1, 1]) {
    k.box(paint(0xf4f1e8), s * 0.752, 1.2, 0.28, 0.02, 0.4, 1.5);
    for (const z of [-1.35, 1.15]) k.wheel(s * 0.62, 0.29, z, 0.29, 0.18, plastic());
    k.box(lamp(0xfff1c8), s * 0.52, 0.78, -h - 0.08, 0.24, 0.16, 0.05);
    k.box(lamp(0xc4160c), s * 0.62, 0.62, 1.93, 0.16, 0.16, 0.05);
    k.box(plastic(), s * 0.86, 1.4, -h + 0.42, 0.12, 0.22, 0.07);
  }
  // Loudspeaker on the cab roof.
  k.box(plastic(), 0, 1.93, -1.02, 0.5, 0.18, 0.26);
  k.box(plate(), 0, 0.55, -h - 0.05, 0.5, 0.12, 0.02);
  k.box(plate(), 0, 0.42, 1.95, 0.5, 0.12, 0.02);
  const g = k.build(live);
  Object.assign(g.userData, { w: 0.78, l: h, kind: "car" });
  return g;
}
