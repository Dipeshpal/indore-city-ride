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
// Car paint is a coloured metallic layer below clear lacquer. Set `rich` before
// the first vehicle is built; phones keep a single layer.
export const finish = { rich: false };
const paint = (c) => mat("p" + c, () => finish.rich
  ? new T.MeshPhysicalMaterial({ color: c, roughness: 0.46, metalness: 0.35, clearcoat: 1, clearcoatRoughness: 0.045 })
  : new T.MeshStandardMaterial({ color: c, roughness: 0.3, metalness: 0.2, envMapIntensity: 1.1 }));
const glass = () => mat("glass", () => new T.MeshStandardMaterial({ color: 0x1b252b, roughness: 0.04, metalness: 0.1, envMapIntensity: 1.6 }));
const rubber = () => mat("rubber", () => new T.MeshStandardMaterial({ color: 0x161514, roughness: 0.92 }));
const plastic = () => mat("plastic", () => new T.MeshStandardMaterial({ color: 0x232322, roughness: 0.7 }));
const chrome = () => mat("chrome", () => new T.MeshStandardMaterial({ color: 0xd8d8d8, roughness: 0.22, metalness: 1 }));
const lamp = (c) => mat("l" + c, () => glow(new T.MeshStandardMaterial({ color: c, emissive: c, roughness: 0.3 }), 0.6, 5));
const alloy = (c) => mat("a" + c, () => new T.MeshStandardMaterial({ color: c, roughness: 0.5 }));
const plate = () => mat("plate", () => new T.MeshStandardMaterial({ color: 0xf4f1e6, roughness: 0.5 }));
const canvas = (c) => mat("c" + c, () => new T.MeshStandardMaterial({ color: c, roughness: 0.85, side: T.DoubleSide }));

const dull = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, side: T.DoubleSide }), glowing = (material) => material.emissive.getHex() > 0;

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
  // A body lofted through rings along z: [z, foot, shoulder, half width, top width].
  loft(material, rings) {
    const across = (([z, y0, y1, w, t = w * 0.93]) => {
      const half = [[w * 0.86, y0], [w * 0.98, y0 + 0.07], [w, y0 + (y1 - y0) * 0.55], [w * 0.985, y1 - 0.09], [t, y1 - 0.015], [t * 0.5, y1 + 0.012]];
      return [...half, ...half.slice().reverse().map(([x, y]) => [-x, y])].map(([x, y]) => [x, y, z]);
    }), rows = rings.map(across), n = rows[0].length, g = new T.BufferGeometry(), index = [];
    for (let i = 1; i < rows.length; i++) for (let j = 0; j < n; j++) {
      const a = (i - 1) * n + j, b = (i - 1) * n + ((j + 1) % n), c = i * n + ((j + 1) % n), d = i * n + j;
      index.push(a, b, c, a, c, d);
    }
    for (const [row, turn] of [[0, 1], [rows.length - 1, 0]]) for (let j = 1; j < n - 1; j++) index.push(row * n, row * n + (turn ? j + 1 : j), row * n + (turn ? j : j + 1));
    g.setAttribute("position", new T.Float32BufferAttribute(rows.flat(2), 3));
    g.setIndex(index);
    g.computeVertexNormals();
    return this.add(g, material);
  }
  // A block whose top and foot differ: z from and to, height, half width.
  wedge(material, [z0, z1, y0, w0], [t0, t1, y1, w1]) {
    const g = new T.BoxGeometry(1, 1, 1), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const top = p.getY(i) > 0, end = p.getZ(i) > 0;
      p.setXYZ(i, Math.sign(p.getX(i)) * (top ? w1 : w0), top ? y1 : y0, top ? (end ? t1 : t0) : end ? z1 : z0);
    }
    g.computeVertexNormals();
    return this.add(g, material);
  }
  // A flat bar from a to b.
  bar(material, a, b, wide, thick = wide) {
    const from = new T.Vector3(...a), to = new T.Vector3(...b), l = from.distanceTo(to);
    return this.add(new T.BoxGeometry(wide, l, thick).applyMatrix4(new T.Matrix4().compose(from.clone().lerp(to, 0.5),
      new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), to.sub(from).normalize()), new T.Vector3(1, 1, 1))), material);
  }
  build(live) {
    const g = new T.Group(), groups = new Map();
    // Glass, lamps, chrome and the paint of the body keep their own material.
    // All dull parts are joined and carry their colour in the vertices.
    for (const [material, list] of this.parts) {
      const plain = material.roughness >= 0.45 && !glowing(material), key = plain ? dull : material;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(...list.map((p) => [p, material.color]));
    }
    for (const [material, list] of groups) {
      const count = list.reduce((sum, [p]) => sum + p.attributes.position.count, 0),
        pos = new Float32Array(count * 3), nor = new Float32Array(count * 3), col = new Float32Array(count * 3);
      let o = 0;
      for (const [p, { r, g: green, b }] of list) {
        pos.set(p.attributes.position.array, o * 3);
        nor.set(p.attributes.normal.array, o * 3);
        for (let i = 0; i < p.attributes.position.count; i++) col.set([r, green, b], (o + i) * 3);
        o += p.attributes.position.count;
      }
      const merged = new T.BufferGeometry();
      merged.setAttribute("position", new T.BufferAttribute(pos, 3));
      merged.setAttribute("normal", new T.BufferAttribute(nor, 3));
      if (material === dull) merged.setAttribute("color", new T.BufferAttribute(col, 3));
      const mesh = new T.Mesh(merged, material);
      mesh.castShadow = live;
      g.add(mesh);
    }
    return g;
  }
}

const bodies = [0xf2f0ea, 0xb7bcc0, 0x8f1f1b, 0x3c4146, 0x23497a, 0x16181a, 0xe8e4d8, 0x7a5a3a, 0xf4f3ef, 0x8b9196, 0xb5401f];

// Everyday cars of an Indian city. Each kind lists the rings of its body, then
// the foot and the top of its cabin as [front, back, height, half width].
const CARS = {
  hatch: { h: 1.88, rings: [[-1.88, 0.42, 0.66, 0.6], [-1.8, 0.3, 0.8, 0.74], [-1.45, 0.24, 0.9, 0.81], [-0.95, 0.22, 0.99, 0.83], [0.6, 0.22, 1.02, 0.835], [1.5, 0.24, 1.04, 0.82], [1.8, 0.3, 1.02, 0.77], [1.87, 0.42, 0.82, 0.68]],
    foot: [-1.02, 1.74, 1, 0.78], top: [-0.36, 1.34, 1.47, 0.6], posts: [0.32] },
  sedan: { h: 2.08, rings: [[-2.08, 0.42, 0.64, 0.6], [-2, 0.3, 0.78, 0.75], [-1.55, 0.24, 0.88, 0.82], [-0.95, 0.22, 0.97, 0.84], [0.7, 0.22, 1, 0.845], [1.45, 0.24, 1.02, 0.83], [1.98, 0.3, 0.98, 0.77], [2.07, 0.42, 0.78, 0.68]],
    foot: [-1.05, 1.42, 0.98, 0.78], top: [-0.4, 0.82, 1.44, 0.6], posts: [0.22] },
  suv: { h: 2.1, rings: [[-2.1, 0.5, 0.84, 0.68], [-2.03, 0.38, 0.99, 0.82], [-1.6, 0.32, 1.08, 0.88], [-0.95, 0.3, 1.13, 0.9], [0.9, 0.3, 1.15, 0.9], [1.7, 0.32, 1.16, 0.885], [2.02, 0.38, 1.13, 0.84], [2.09, 0.5, 0.9, 0.76]],
    foot: [-1.05, 1.98, 1.12, 0.85], top: [-0.52, 1.78, 1.72, 0.7], posts: [0.3, 1.18] },
  van: { h: 1.8, rings: [[-1.8, 0.4, 0.86, 0.62], [-1.75, 0.3, 1.02, 0.7], [-1.45, 0.26, 1.1, 0.735], [0.8, 0.26, 1.12, 0.735], [1.7, 0.28, 1.12, 0.725], [1.79, 0.4, 0.98, 0.68]],
    foot: [-1.62, 1.77, 1.1, 0.71], top: [-1.12, 1.68, 1.86, 0.63], posts: [-0.45, 0.62] },
};
export function car(i, live) {
  const taxi = i % 8 === 6, kind = ["hatch", "sedan", "suv", "hatch", "van"][(i >> 1) % 5], { h, rings, foot, top, posts } = CARS[taxi ? "sedan" : kind],
    c = taxi ? 0xf1efe8 : bodies[(i * 3) % bodies.length], shell = paint(c), trim = plastic(), k = new Kit(), w = Math.max(...rings.map((r) => r[3])), tall = kind === "suv" && !taxi, r = tall ? 0.36 : 0.3,
    axle = h - (kind === "van" && !taxi ? 0.52 : 0.68);
  k.loft(shell, rings);
  // Glass all round, then the painted roof and pillars.
  k.wedge(glass(), foot, top);
  const [f0, f1, fy, fw] = foot, [t0, t1, ty, tw] = top, skin = 0.012;
  k.wedge(shell, [t0 - 0.03, t1 + 0.05, ty - 0.035, tw + 0.025], [t0 + 0.12, t1 - 0.1, ty + 0.045, tw - 0.12]);
  for (const s of [-1, 1]) {
    k.bar(shell, [s * fw, fy - 0.02, f0], [s * tw, ty, t0], 0.055, 0.07);
    k.bar(shell, [s * fw, fy - 0.02, f1 - 0.03], [s * tw, ty - 0.03, t1 - 0.03], 0.055, 0.13);
    for (const z of posts) k.bar(trim, [s * (fw + skin), fy - 0.02, z], [s * (tw + skin), ty, z], 0.03, 0.075);
    // Doors: joints, handles and a rubbing strip.
    for (const z of [f0 + 0.32, posts[0], (posts[1] ?? f1 - 0.45)]) k.box(trim, s * (w + 0.001), fy - 0.32, z, 0.006, 0.5, 0.012);
    for (const z of [posts[0] - 0.14, posts[0] + 0.72]) if (z < f1 - 0.4) k.box(chrome(), s * (w + 0.004), fy - 0.14, z, 0.02, 0.025, 0.12);
    k.box(trim, s * (w - 0.004), 0.36, 0, 0.03, 0.09, axle * 2 - 0.75);
    // Wheels in dark arches.
    for (const q of [-1, 1]) {
      k.add(new T.CylinderGeometry(r + 0.075, r + 0.075, 0.03, 22), trim, s * (w - 0.026), r + 0.02, q * axle, 0, 0, Math.PI / 2);
      k.wheel(s * (w - 0.085), r, q * axle, r, 0.19, alloy(0xa9adb1));
    }
    k.bar(shell, [s * (fw + 0.02), fy + 0.06, f0 + 0.3], [s * (fw + 0.15), fy + 0.07, f0 + 0.27], 0.05);
    k.box(shell, s * (fw + 0.16), fy + 0.08, f0 + 0.27, 0.12, 0.11, 0.08);
    // Lamps wrap round the corners.
    const [nose, tail] = [rings[1], rings.at(-2)];
    k.add(new T.SphereGeometry(1, 12, 8).scale(0.15, 0.065, 0.15), lamp(0xfff1c8), s * (nose[3] - 0.13), nose[2] - 0.13, nose[0] + 0.02);
    k.add(new T.SphereGeometry(1, 12, 8).scale(0.09, tall ? 0.16 : 0.1, 0.09), lamp(0xc4160c), s * (tail[3] - 0.06), tail[2] - 0.17, tail[0] - 0.01);
    k.box(lamp(0xffd9a0), s * (nose[3] - 0.2), nose[1] + 0.12, nose[0] - 0.03, 0.1, 0.05, 0.05);
    if (tall) k.box(trim, s * (tw - 0.05), ty + 0.09, (t0 + t1) / 2, 0.03, 0.03, t1 - t0 - 0.3);
  }
  const front = rings[0][0], back = rings.at(-1)[0], grille = rings[0][2] - 0.02;
  k.box(trim, 0, grille - 0.06, front - 0.005, 0.86, 0.13, 0.05);
  k.box(chrome(), 0, grille - 0.03, front - 0.034, 0.7, 0.018, 0.012);
  k.box(trim, 0, rings[1][1] + 0.05, rings[1][0] - 0.01, 1.3, 0.12, 0.09);
  k.box(trim, 0, rings.at(-2)[1] + 0.06, rings.at(-2)[0] + 0.01, 1.35, 0.14, 0.09);
  k.box(plate(), 0, rings[0][1] + 0.05, front - 0.035, 0.46, 0.1, 0.015);
  k.box(taxi ? paint(0xf2c21a) : plate(), 0, rings.at(-1)[1] + 0.2, back + 0.02, 0.46, 0.1, 0.02);
  if (taxi) k.box(lamp(0xffc23a), 0, ty + 0.11, 0.05, 0.42, 0.11, 0.16);
  const g = k.build(live);
  Object.assign(g.userData, { w: w + 0.02, l: h, kind: "car" });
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
export function autoRickshaw(i, live, riderParts) {
  const k = new Kit(), green = paint(0x1f6a3a), yellow = paint(0xf2bd1d), hood = canvas(0x17160f), trim = plastic();
  // Rounded nose over the single wheel, floor, and the tub with the bench.
  k.loft(green, [[-1.36, 0.5, 0.78, 0.13], [-1.31, 0.4, 0.93, 0.25], [-1.12, 0.33, 1.04, 0.37], [-0.86, 0.29, 1.07, 0.46], [-0.7, 0.28, 0.98, 0.5]]);
  k.loft(green, [[-0.74, 0.25, 0.42, 0.5], [0.1, 0.25, 0.42, 0.62], [0.16, 0.25, 0.7, 0.64], [0.34, 0.24, 0.8, 0.66], [1.12, 0.25, 0.84, 0.66], [1.27, 0.32, 0.8, 0.61], [1.31, 0.42, 0.7, 0.54]]);
  k.box(yellow, 0, 0.78, 1.0, 1.335, 0.07, 0.55);
  // Windscreen in a yellow frame.
  k.wedge(glass(), [-0.93, -0.91, 1.02, 0.42], [-0.7, -0.68, 1.6, 0.5]);
  for (const s of [-1, 1]) k.bar(yellow, [s * 0.44, 1, -0.93], [s * 0.53, 1.63, -0.69], 0.045);
  k.bar(yellow, [-0.45, 1.02, -0.93], [0.45, 1.02, -0.93], 0.04);
  k.bar(yellow, [-0.53, 1.62, -0.7], [0.53, 1.62, -0.7], 0.05);
  k.bar(trim, [0.02, 1.05, -0.95], [0.26, 1.42, -0.81], 0.014);
  // Hood: an arch of canvas from the windscreen to the back.
  const arch = (z, w, top) => Array.from({ length: 11 }, (_, q) => { const a = (q / 10) * Math.PI; return [-Math.cos(a) * w, top - 0.24 + 0.24 * Math.sin(a) ** 0.8, z]; }),
    ribs = [arch(-0.76, 0.56, 1.76), arch(-0.1, 0.63, 1.83), arch(0.7, 0.65, 1.82), arch(1.22, 0.62, 1.74)], cloth = [];
  for (let r = 1; r < ribs.length; r++) for (let q = 1; q < 11; q++) {
    const [a, b, c, d] = [ribs[r - 1][q - 1], ribs[r - 1][q], ribs[r][q], ribs[r][q - 1]];
    cloth.push(...a, ...b, ...c, ...a, ...c, ...d);
  }
  // The end of the arch above the back.
  for (let q = 1; q < 11; q++) cloth.push(...ribs[3][q - 1], ...ribs[3][q], 0, 1.5, 1.22);
  const roof = new T.BufferGeometry();
  roof.setAttribute("position", new T.Float32BufferAttribute(cloth, 3));
  roof.computeVertexNormals();
  k.add(roof, hood);
  for (const s of [-1, 1]) {
    k.bar(yellow, [s * 0.565, 1.52, -0.76], [s * 0.645, 1.58, 0.72], 0.04);
    k.bar(yellow, [s * 0.645, 1.58, 0.72], [s * 0.615, 1.5, 1.22], 0.04);
    k.bar(trim, [s * 0.63, 0.75, 0.24], [s * 0.64, 1.58, 0.24], 0.035);
    k.box(hood, s * 0.645, 1.2, 0.98, 0.02, 0.72, 0.5);
    k.wheel(s * 0.605, 0.25, 0.86, 0.25, 0.14, alloy(0xc8c8c4));
    k.add(new T.CylinderGeometry(0.31, 0.31, 0.02, 18), trim, s * 0.654, 0.28, 0.86, 0, 0, Math.PI / 2);
    k.bar(chrome(), [s * 0.46, 1.1, -0.9], [s * 0.66, 1.16, -0.94], 0.012);
    k.add(new T.SphereGeometry(0.07, 10, 6).scale(0.8, 1, 0.3), trim, s * 0.69, 1.18, -0.94);
    k.box(lamp(0xc4160c), s * 0.5, 0.62, 1.31, 0.09, 0.13, 0.03);
    k.box(lamp(0xffa21c), s * 0.27, 0.86, -1.28, 0.05, 0.05, 0.04);
  }
  // Back of the hood with its clear window.
  k.box(hood, 0, 1.2, 1.22, 1.24, 0.72, 0.02);
  k.box(glass(), 0, 1.32, 1.235, 0.62, 0.26, 0.012);
  k.box(yellow, 0, 0.98, 1.24, 1.24, 0.045, 0.02);
  // Mudguard, wheel, lamp, handlebar, benches and the meter.
  for (let q = 0; q < 6; q++) {
    const a = -1.1 + q * 0.4;
    k.add(new T.BoxGeometry(0.2, 0.02, 0.15), trim, 0, 0.27 + 0.3 * Math.cos(a), -1.06 + 0.3 * Math.sin(a), a);
  }
  k.wheel(0, 0.25, -1.06, 0.25, 0.12, alloy(0xc8c8c4));
  k.add(new T.SphereGeometry(0.115, 14, 10).scale(1, 1, 0.55), lamp(0xfff1c8), 0, 0.84, -1.32);
  k.add(new T.TorusGeometry(0.118, 0.016, 6, 20), chrome(), 0, 0.84, -1.335);
  k.bar(chrome(), [-0.33, 0.8, -0.58], [0.33, 0.8, -0.58], 0.03);
  k.box(trim, 0, 0.56, -0.02, 0.62, 0.1, 0.36);
  k.box(trim, 0, 0.62, 0.78, 1.16, 0.12, 0.44);
  k.box(trim, 0, 0.95, 1.08, 1.16, 0.5, 0.1);
  k.box(trim, 0.36, 0.98, -0.76, 0.14, 0.12, 0.1);
  k.box(plate(), 0, 0.47, 1.33, 0.36, 0.11, 0.015);
  k.box(plate(), 0, 0.6, -1.37, 0.28, 0.07, 0.015);
  const g = k.build(live);
  if (riderParts) riderParts(g);
  Object.assign(g.userData, { w: 0.68, l: 1.36, kind: "auto" });
  return g;
}

// Activa-style scooter or a commuter motorbike, optionally with a rider.
export function twoWheeler(i, live, riderParts) {
  const k = new Kit(), bike = i % 2 === 1,
    c = paint([0x9e3026, 0xf0e9cc, 0x2b4960, 0x36313a, 0x1a1a1a][i % 5]);
  if (bike) {
    k.profile(c, [[-0.25, 0.78], [-0.1, 0.95], [0.25, 0.92], [0.3, 0.78]], 0.3, 0, 0.06);
    k.profile(plastic(), [[0.25, 0.86], [0.85, 0.86], [0.85, 0.8], [0.25, 0.8]], 0.26, 0, 0.03);
    k.box(alloy(0x4a4e52), 0, 0.42, 0.02, 0.2, 0.26, 0.32);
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
  for (const z of [-0.62, 0.62]) k.wheel(0, 0.27, z, 0.27, 0.095, alloy(0x5d6166));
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
