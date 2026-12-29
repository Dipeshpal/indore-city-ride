import * as T from "./node_modules/three/build/three.module.js";

// People in the street. Each one is six meshes with painted vertices: head,
// body, two arms and two legs, so a crowd stays cheap to draw. They face -z.
export const dyed = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, side: T.DoubleSide });
// Heads and chests are round up close; hands, bangles and buttons need few faces.
const round = new T.SphereGeometry(1, 12, 8).toNonIndexed(), ball = new T.SphereGeometry(1, 8, 5).toNonIndexed(), cube = new T.BoxGeometry().toNonIndexed(), pipe = new T.CylinderGeometry(1, 1, 1, 7).toNonIndexed(),
  // Skirts and tunics: open cones, narrow end up. The share is top to hem.
  flare = (share) => new T.CylinderGeometry(share, 1, 1, 12, 1, true).toNonIndexed(), WIDE = flare(0.56), SLIM = flare(0.76),
  SKINS = [0x8b4d31, 0xb87550, 0xd39468, 0x6d3b2a, 0xa9613f, 0xc5825b], HAIRS = [0x161718, 0x241a16, 0x33241b, 0x171d25],
  SHIRTS = [0xc64d37, 0x34689f, 0xd9a02a, 0x158175, 0xeadfcd, 0x7d4666, 0x5a7d9a, 0x8a9a5a], TROUSERS = [0x232a33, 0x3b3f47, 0x5a5146, 0x2c3a55],
  // Saree or suit, and its border or scarf.
  SILKS = [[0xc2264e, 0xe8b13a], [0x1f7a5c, 0xe9c25a], [0xe07b1f, 0x8a1f3c], [0x5a2f86, 0xe6a8c8], [0x1d5fa0, 0xf0d9a0], [0xd8447f, 0x3aa08a], [0xe6c12c, 0xb5342a], [0x8f2430, 0xd8b45a]],
  LIGHTS = [0xf3efe4, 0xe9dcc0, 0xcfdce4, 0xf0d9a8, 0xd9cfe0, 0xc9d8bd],
  WEAR = ["shirt", "saree", "kurta", "suit", "tee", "shirt", "saree", "school", "elder", "kurti", "shirt", "suit", "tee", "school"];

const m = new T.Matrix4(), v = new T.Vector3(), n = new T.Vector3(), tint = new T.Color(), turn = new T.Quaternion(), tilt = new T.Euler();
// A shape, its colour, place and size, and a turn if it needs one.
function put(list, shape, color, x, y, z, w, h, d, rx = 0, ry = 0, rz = 0) {
  m.compose(new T.Vector3(x, y, z), turn.setFromEuler(tilt.set(rx, ry, rz)), new T.Vector3(w, h, d));
  list.push([shape, m.clone(), color]);
}
// A limb between two points.
function limb(list, color, r, a, b) {
  const from = new T.Vector3(...a), to = new T.Vector3(...b), l = from.distanceTo(to);
  m.compose(from.clone().lerp(to, 0.5), turn.setFromUnitVectors(n.set(0, 1, 0), v.copy(to).sub(from).divideScalar(l)), new T.Vector3(r, l, r));
  list.push([pipe, m.clone(), color]);
}
function fuse(list) {
  const count = list.reduce((sum, [shape]) => sum + shape.attributes.position.count, 0), pos = new Float32Array(count * 3), nor = new Float32Array(count * 3), col = new Float32Array(count * 3), g = new T.BufferGeometry();
  let o = 0;
  for (const [shape, place, color] of list) {
    const p = shape.attributes.position, q = shape.attributes.normal, bend = new T.Matrix3().getNormalMatrix(place);
    tint.set(color);
    for (let k = 0; k < p.count; k++, o += 3) {
      v.fromBufferAttribute(p, k).applyMatrix4(place).toArray(pos, o);
      n.fromBufferAttribute(q, k).applyMatrix3(bend).normalize().toArray(nor, o);
      col[o] = tint.r, col[o + 1] = tint.g, col[o + 2] = tint.b;
    }
  }
  for (const [name, data] of [["position", pos], ["normal", nor], ["color", col]]) g.setAttribute(name, new T.BufferAttribute(data, 3));
  return g;
}

const cache = new Map();
function figure(i) {
  if (cache.has(i)) return cache.get(i);
  const kind = i === 4 ? "tee" : WEAR[(i * 5 + 3) % WEAR.length], pick = (list, n) => list[(i * n + (i >> 3)) % list.length],
    skin = pick(SKINS, 5), hair = kind === "elder" ? 0xb9b4ab : pick(HAIRS, 3), girl = i % 2, woman = ["saree", "suit", "kurti"].includes(kind) || (kind === "school" && girl),
    // The visitor on foot keeps the colours of the cyclist.
    [cloth, trim] = i === 4 ? [0x157c79, 0xffb62d] : ["saree", "suit", "kurti"].includes(kind) ? pick(SILKS, 3) : kind === "kurta" || kind === "elder" ? [pick(LIGHTS, 5), 0xc9b68a] : kind === "school" ? [0xf2f1ec, 0x27365c] : [pick(SHIRTS, 7), 0xf0ece2],
    trousers = i === 4 ? 0x17212a : kind === "tee" || kind === "kurti" ? 0x34507a : kind === "kurta" || kind === "elder" ? 0xefebe0 : kind === "suit" ? trim : pick(TROUSERS, 3), shoe = kind === "school" ? 0x1a1a1c : woman || kind === "elder" ? 0x7a4a2c : [0x2b2523, 0xe9e6df, 0x5a3b28][i % 3],
    long = kind === "saree", fold = new T.Color(cloth).multiplyScalar(0.62).getHex(), parts = { head: [], body: [], arms: [[], []], legs: [[], []] };
  const { head, body, arms, legs } = parts;

  // Head, modelled facing +z and turned round by the walk.
  put(head, round, skin, 0, 0, 0, 0.122, 0.165, 0.132);
  put(head, pipe, skin, 0, -0.19, -0.01, 0.052, 0.14, 0.052);
  put(head, round, hair, 0, 0.075, -0.022, 0.134, 0.118, 0.137);
  put(head, ball, skin, 0, -0.022, 0.13, 0.018, 0.032, 0.024, -0.2);
  put(head, ball, woman ? 0xa03c38 : 0x7a4236, 0, -0.084, 0.113, 0.03, 0.01, 0.016);
  // The corners of the mouth turn up.
  for (const s of [-1, 1]) put(head, ball, woman ? 0xa03c38 : 0x7a4236, s * 0.03, -0.079, 0.107, 0.013, 0.007, 0.012, 0, 0, 0.5 * s);
  for (const s of [-1, 1]) {
    put(head, ball, skin, s * 0.123, -0.015, -0.005, 0.022, 0.04, 0.03);
    put(head, ball, 0xf4ece0, s * 0.045, 0.012, 0.112, 0.025, 0.016, 0.014);
    put(head, ball, 0x1c1411, s * 0.045, 0.012, 0.121, 0.012, 0.014, 0.008);
    put(head, ball, hair, s * 0.047, 0.045, 0.112, 0.031, 0.007, 0.012, 0, 0, -0.12 * s);
    if (woman) put(head, ball, 0xe4b54a, s * 0.13, -0.062, 0.002, 0.011, 0.02, 0.011);
  }
  if (woman) {
    if (kind !== "school") put(head, ball, 0xb52d25, 0, 0.06, 0.122, 0.01, 0.01, 0.008);
    if (kind === "saree") {
      put(head, ball, hair, 0, -0.03, -0.15, 0.075, 0.07, 0.06);
      for (let k = 0; k < 5; k++) put(head, ball, 0xf6f1e2, Math.cos(k * 0.75 - 1.5) * 0.07, 0.025 + 0.012 * (k % 2), -0.17, 0.016, 0.016, 0.016);
    } else for (const s of kind === "school" ? [-1, 1] : [0]) for (let k = 0; k < 6; k++) put(head, ball, k === 5 ? trim : hair, s * 0.11, -0.05 - k * 0.075, -0.115 - 0.02 * Math.sin(k * 0.6), 0.042 - k * 0.004, 0.052, 0.04 - k * 0.003);
  } else {
    if (i % 4 === 2 || kind === "elder") put(head, ball, hair, 0, -0.054, 0.122, 0.048, 0.013, 0.014);
    if (i % 7 === 3) put(head, ball, hair, 0, -0.095, 0.055, 0.1, 0.075, 0.085);
    if (kind === "elder") {
      // A wound turban.
      for (let k = 0; k < 4; k++) put(head, ball, [0xe88a2a, 0xd8457a, 0xf3efe4][i % 3], 0, 0.1 + k * 0.028, -0.01, 0.166 - k * 0.016, 0.036, 0.168 - k * 0.016, 0.1, k, k % 2 ? 0.12 : -0.12);
    } else if (kind === "kurta" && i % 3 === 0) {
      put(head, cube, 0xf6f4ee, 0, 0.142, -0.005, 0.12, 0.085, 0.235);
      put(head, ball, 0xf6f4ee, 0, 0.11, -0.005, 0.139, 0.052, 0.146);
    } else if (kind === "tee" && i !== 4 && i % 3 === 1) {
      put(head, ball, cloth, 0, 0.085, -0.01, 0.142, 0.115, 0.146);
      put(head, ball, cloth, 0, 0.07, 0.15, 0.085, 0.012, 0.075);
    }
  }

  // Chest, shoulders and hips.
  const chest = woman ? 0.176 : 0.198;
  put(body, round, long ? trim : cloth, 0, 1.24, 0, chest, 0.24, 0.128);
  put(body, round, long ? skin : cloth, 0, 1.04, 0, chest * 0.86, 0.19, 0.116);
  put(body, round, long ? cloth : trousers, 0, 0.93, 0, 0.168, 0.115, 0.126);
  if (kind === "shirt" || kind === "school") {
    put(body, cube, kind === "school" ? cloth : trim, 0, 1.2, -0.127, 0.018, 0.34, 0.012);
    for (const s of [-1, 1]) put(body, cube, cloth, s * 0.045, 1.415, -0.085, 0.08, 0.03, 0.06, 0.4, 0, s * 0.5);
    if (kind === "school") put(body, cube, trim, 0, 1.27, -0.134, 0.036, 0.24, 0.012);
    else put(body, pipe, 0x2b211c, 0, 0.962, 0, 0.169, 0.034, 0.124);
  }
  if (kind === "saree") {
    put(body, WIDE, cloth, 0, 0.515, 0, 0.275, 0.93, 0.225);
    put(body, SLIM, trim, 0, 0.085, 0, 0.279, 0.075, 0.229);
    for (let k = -2; k <= 2; k++) put(body, cube, fold, k * 0.026, 0.5, -0.172, 0.009, 0.86, 0.012, -0.1);
    // Its end goes over the left shoulder and falls down the back.
    put(body, round, cloth, 0.005, 1.2, -0.045, 0.125, 0.3, 0.1, 0, 0, 0.6);
    put(body, ball, trim, 0.05, 1.165, -0.05, 0.095, 0.29, 0.09, 0, 0, 0.6);
    put(body, ball, trim, 0.09, 1.2, -0.03, 0.1, 0.2, 0.103, 0, 0, 0.6);
    put(body, cube, cloth, -0.12, 1.02, 0.14, 0.16, 0.82, 0.024, -0.06);
    put(body, cube, trim, -0.12, 0.62, 0.166, 0.165, 0.06, 0.026, -0.06);
  } else if (kind === "suit") {
    put(body, SLIM, cloth, 0, 0.79, 0, 0.235, 0.76, 0.215);
    put(body, SLIM, trim, 0, 0.435, 0, 0.238, 0.05, 0.218);
    // Scarf: across the throat, both ends behind.
    put(body, ball, trim, 0, 1.37, -0.075, 0.13, 0.055, 0.075);
    for (const s of [-1, 1]) put(body, cube, trim, s * 0.13, 1.08, 0.135, 0.1, 0.66, 0.018, -0.07);
  } else if (kind === "kurta" || kind === "elder") {
    put(body, SLIM, cloth, 0, 0.83, 0, 0.228, 0.78, 0.212);
    put(body, cube, trim, 0, 1.24, -0.13, 0.022, 0.3, 0.012);
    if (kind === "elder") put(body, cube, [0xc2264e, 0x2f6a8a, 0x8a5a2a][i % 3], -0.14, 1.17, -0.02, 0.08, 0.56, 0.31, 0, 0, 0.06);
  } else if (kind === "kurti") {
    put(body, SLIM, cloth, 0, 0.88, 0, 0.215, 0.56, 0.165);
    put(body, cube, trim, 0, 1.22, -0.122, 0.05, 0.22, 0.012);
  } else if (kind === "school") {
    if (girl) put(body, WIDE, trim, 0, 0.74, 0, 0.27, 0.42, 0.22);
  } else if (kind === "tee") put(body, cube, trim, 0, 1.22, -0.126, 0.2, 0.05, 0.02);
  if (kind === "school" || i === 4 || (kind === "tee" && i % 2)) {
    const bag = kind === "school" ? [0xc2413a, 0x2f6fb0, 0x3f8a55][i % 3] : 0x2d3236;
    put(body, round, bag, 0, 1.16, 0.19, 0.155, 0.225, 0.105);
    put(body, cube, 0x1c1f22, 0, 1.08, 0.283, 0.2, 0.14, 0.03);
    for (const s of [-1, 1]) put(body, cube, bag, s * 0.115, 1.24, -0.106, 0.035, 0.3, 0.025, 0.1);
  }
  if (woman && kind !== "school" && i % 3) {
    put(body, ball, 0x6a3a22, 0.235, 0.86, 0.02, 0.05, 0.12, 0.13);
    put(body, cube, 0x6a3a22, 0.17, 1.16, 0.0, 0.016, 0.52, 0.2, 0, 0, -0.24);
  }

  for (const s of [0, 1]) {
    const side = s ? 1 : -1, arm = arms[s], leg = legs[s], sleeve = long ? trim : cloth, full = ["kurta", "elder"].includes(kind) || (kind === "shirt" && i % 3 === 0);
    // Arms hang from the shoulder.
    put(arm, ball, sleeve, -side * 0.012, -0.012, 0, 0.066, 0.068, 0.07);
    put(arm, pipe, sleeve, side * 0.008, -0.12, 0, 0.056, 0.2, 0.06);
    put(arm, pipe, full ? sleeve : skin, side * 0.012, -0.32, -0.012, full ? 0.047 : 0.038, 0.26, full ? 0.05 : 0.04, 0.09);
    put(arm, ball, skin, side * 0.012, -0.49, -0.035, 0.035, 0.062, 0.042);
    if (woman && kind !== "school") for (const y of [-0.4, -0.42]) put(arm, pipe, 0xe0ae3c, side * 0.012, y, -0.025, 0.046, 0.011, 0.048);
    if (kind === "elder" && s) {
      put(arm, pipe, 0x5a3a22, side * 0.03, -0.86, -0.09, 0.014, 0.92, 0.014);
      put(arm, ball, 0x5a3a22, side * 0.03, -0.42, -0.09, 0.022, 0.03, 0.05);
    }
    // Legs hang from the hip.
    const shorts = kind === "school";
    if (!long) {
      const loose = kind === "elder" ? 0.105 : kind === "kurta" || kind === "suit" ? 0.086 : 0.076;
      put(leg, pipe, trousers, 0, shorts ? -0.14 : -0.21, 0, loose, shorts ? 0.32 : 0.44, loose * 1.06);
      put(leg, pipe, shorts ? skin : trousers, 0, shorts ? -0.42 : -0.6, 0, shorts ? 0.05 : loose * 0.78, shorts ? 0.3 : 0.38, shorts ? 0.055 : loose * 0.86);
      if (shorts) put(leg, pipe, 0xf4f3ee, 0, -0.68, 0, 0.049, 0.22, 0.052);
    } else put(leg, pipe, skin, 0, -0.7, 0, 0.042, 0.24, 0.045);
    if (woman || kind === "elder") put(leg, ball, skin, 0, -0.835, -0.05, 0.046, 0.034, 0.095);
    put(leg, cube, shoe, 0, -0.872, -0.045, 0.098, 0.03, 0.25);
    if (!woman && kind !== "elder") put(leg, ball, shoe, 0, -0.835, -0.05, 0.056, 0.05, 0.125);
  }

  const lids = [];
  for (const s of [-1, 1]) put(lids, ball, skin, s * 0.045, 0.013, 0.114, 0.027, 0.02, 0.019);
  const made = {
    voiceRole: woman ? "female" : "male",
    head: fuse(head), lids: fuse(lids), body: fuse(body), arms: arms.map(fuse), legs: legs.map(fuse),
    size: (kind === "school" ? 0.72 + 0.03 * (i % 4) : woman ? 0.93 : 0.99) + 0.012 * (i % 5) - (kind === "elder" ? 0.04 : 0), stride: long ? 0.42 : kind === "elder" ? 0.55 : kind === "kurta" || kind === "suit" ? 0.72 : 1,
    // Someone who carries a stick needs that hand.
    stick: kind === "elder", shoulder: chest + 0.012,
  };
  cache.set(i, made);
  return made;
}

// A person as a group, with the parts that move.
export function person(i, live) {
  const { head, lids, body, arms, legs, size, stride, stick, shoulder, voiceRole } = figure(i), g = new T.Group(), man = new T.Group(), mesh = (geometry, x, y) => {
    const part = new T.Mesh(geometry, dyed);
    part.position.set(x, y, 0);
    part.castShadow = live;
    man.add(part);
    return part;
  };
  g.userData.voiceRole = voiceRole;
  man.scale.setScalar(size);
  g.add(man);
  mesh(body, 0, 0);
  const face = mesh(head, 0, 1.6), blink = new T.Mesh(lids, dyed);
  face.add(blink);
  return {
    g, man, stick, stride, head: face, blink,
    limbs: [-1, 1].map((side, s) => [mesh(legs[s], side * 0.088, 0.9), mesh(arms[s], side * shoulder, 1.36), side]),
  };
}

// Somebody on a saddle or bench at z, with hands on the grips or in the lap.
function sit(list, i, z, shirt, trousers, skin, head, grips) {
  const pick = (from, k) => from[(i * k + (i >> 2)) % from.length], scarf = pick(SILKS, 3);
  put(list, round, shirt, 0, 1.17, z, 0.195, 0.29, 0.14, -0.1);
  put(list, round, trousers, 0, 0.93, z + 0.03, 0.175, 0.12, 0.16);
  put(list, pipe, skin, 0, 1.45, z - 0.02, 0.05, 0.14, 0.05);
  for (const s of [-1, 1]) {
    const shoulder = [s * 0.185, 1.36, z], elbow = grips ? [s * 0.27, 1.14, z - 0.18] : [s * 0.25, 1.1, z - 0.06], hand = grips ? [s * 0.27, 1.07, -0.56] : [s * 0.14, 1, z - 0.3];
    put(list, ball, shirt, s * 0.175, 1.355, z, 0.068, 0.07, 0.07);
    limb(list, shirt, 0.056, shoulder, elbow);
    limb(list, i % 4 === 2 ? shirt : skin, 0.041, elbow, hand);
    put(list, ball, skin, ...hand, 0.04, 0.036, 0.045);
    limb(list, trousers, 0.083, [s * 0.11, 0.91, z], [s * 0.2, 0.74, z - 0.36]);
    limb(list, trousers, 0.06, [s * 0.2, 0.74, z - 0.36], [s * 0.2, 0.36, z - 0.24]);
    put(list, ball, 0x2b2523, s * 0.2, 0.33, z - 0.29, 0.055, 0.045, 0.12);
  }
  const y = 1.63, f = z - 0.03;
  put(list, round, skin, 0, y, f, 0.12, 0.16, 0.13);
  if (head === "helmet") {
    const shell = pick([0x1d1f22, 0xe9e7e0, 0xb3261e, 0x23508f, 0x2b2d30], 7);
    put(list, round, shell, 0, y + 0.045, f + 0.02, 0.158, 0.168, 0.172);
    put(list, ball, 0x0f1316, 0, y + 0.005, f - 0.075, 0.122, 0.07, 0.09);
    put(list, ball, shell, 0, y - 0.085, f - 0.075, 0.105, 0.045, 0.075);
  } else if (head === "scarf") {
    // Wrapped against dust and sun, with dark glasses.
    put(list, round, scarf[0], 0, y + 0.005, f + 0.004, 0.138, 0.178, 0.147);
    put(list, ball, scarf[1], 0, y - 0.13, f, 0.12, 0.06, 0.125);
    put(list, ball, skin, 0, y + 0.02, f - 0.075, 0.095, 0.042, 0.075);
    for (const s of [-1, 1]) put(list, ball, 0x14171a, s * 0.045, y + 0.02, f - 0.135, 0.038, 0.026, 0.02);
    put(list, cube, scarf[0], 0.05, 1.32, z + 0.15, 0.13, 0.34, 0.02, 0.25);
  } else {
    put(list, round, pick(HAIRS, 3), 0, y + 0.07, f + 0.022, 0.132, 0.115, 0.135);
    for (const s of [-1, 1]) {
      put(list, ball, 0xf4ece0, s * 0.045, y + 0.012, f - 0.112, 0.024, 0.015, 0.014);
      put(list, ball, 0x1c1411, s * 0.045, y + 0.012, f - 0.121, 0.012, 0.013, 0.008);
    }
    put(list, ball, skin, 0, y - 0.022, f - 0.13, 0.018, 0.03, 0.022);
  }
}
// Someone on a two-wheeler, at times with a passenger, as one mesh.
const riders = new Map();
export function rider(i, live) {
  if (!riders.has(i)) {
    const list = [], pick = (from, k) => from[(i * k + (i >> 2)) % from.length], woman = i % 3 === 1, scarf = pick(SILKS, 3);
    sit(list, i, 0.04, woman ? scarf[1] : pick(SHIRTS, 7), woman ? 0x34507a : pick(TROUSERS, 3), pick(SKINS, 5), woman ? "scarf" : i % 5 < 3 ? "helmet" : "hair", true);
    if (i % 4 === 0) {
      // Behind, sideways in a saree.
      const [silk, edge] = pick(SILKS, 5), skin = pick(SKINS, 7), z = 0.5;
      put(list, round, edge, 0, 1.2, z, 0.16, 0.26, 0.15);
      put(list, round, silk, 0.01, 1.2, z + 0.02, 0.135, 0.29, 0.155, 0, 0, 0.5);
      put(list, round, silk, -0.06, 0.95, z, 0.24, 0.13, 0.2);
      limb(list, silk, 0.135, [-0.14, 0.93, z], [-0.38, 0.78, z]);
      limb(list, silk, 0.15, [-0.37, 0.82, z], [-0.41, 0.36, z]);
      for (const s of [-1, 1]) {
        put(list, ball, 0x7a4a2c, -0.45, 0.31, z + s * 0.07, 0.11, 0.035, 0.045);
        limb(list, skin, 0.036, [s * 0.15, 1.32, z], [s * 0.18, 1.06, z - 0.16]);
      }
      put(list, round, skin, 0, 1.6, z, 0.115, 0.155, 0.125);
      put(list, round, pick(HAIRS, 3), 0, 1.665, z + 0.022, 0.127, 0.115, 0.13);
      put(list, ball, pick(HAIRS, 3), 0, 1.57, z + 0.15, 0.07, 0.065, 0.055);
    } else if (i % 4 === 3) sit(list, i, 0.48, pick(SHIRTS, 5), pick(TROUSERS, 5), pick(SKINS, 3), i % 8 === 3 ? "helmet" : "hair", false);
    else if (i % 5 === 1) {
      put(list, ball, [0x2d3236, 0x8a2a2a, 0x27466e][i % 3], 0, 1.18, 0.23, 0.15, 0.22, 0.1);
      put(list, cube, 0x1c1f22, 0, 1.1, 0.32, 0.19, 0.13, 0.03);
    }
    riders.set(i, fuse(list));
  }
  const mesh = new T.Mesh(riders.get(i), dyed);
  mesh.castShadow = live;
  return mesh;
}

// Someone dancing with raised arms, as one shape for a crowd of copies.
export function dancer(i) {
  const { head, body, arms, legs, size, shoulder } = figure(i), parts = [[body, 0, 0, 0], [head, 0, 1.6, 0, 0, Math.PI]], data = { position: [], normal: [], color: [] }, bend = new T.Matrix3();
  [-1, 1].forEach((side, s) => parts.push([legs[s], side * 0.1, 0.9, 0, side * 0.12, 0, side * 0.08], [arms[s], side * shoulder, 1.36, 0, 2.75, 0, side * -0.32]));
  for (const [g, x, y, z, rx = 0, ry = 0, rz = 0] of parts) {
    m.compose(new T.Vector3(x, y, z).multiplyScalar(size), turn.setFromEuler(tilt.set(rx, ry, rz)), new T.Vector3(size, size, size));
    bend.getNormalMatrix(m);
    const { position: p, normal: q, color: c } = g.attributes;
    for (let k = 0; k < p.count; k++) {
      data.position.push(...v.fromBufferAttribute(p, k).applyMatrix4(m));
      data.normal.push(...n.fromBufferAttribute(q, k).applyMatrix3(bend).normalize());
      data.color.push(c.getX(k), c.getY(k), c.getZ(k));
    }
  }
  const g = new T.BufferGeometry();
  for (const [name, values] of Object.entries(data)) g.setAttribute(name, new T.Float32BufferAttribute(values, 3));
  return g;
}

// Driver of an auto-rickshaw in khaki, with nobody to three people behind.
const cabs = new Map();
export function cab(i, live) {
  if (!cabs.has(i)) {
    const all = [], seat = (x, z, k, ...looks) => {
      const list = [];
      sit(list, k, z, ...looks);
      for (const part of list) {
        part[1].elements[12] = part[1].elements[12] * 0.92 + x;
        // Down on the bench, with the feet on the floor.
        part[1].elements[13] = Math.max(0.42, part[1].elements[13] - 0.3);
      }
      all.push(...list);
    };
    seat(0, -0.16, i, 0xb39a62, 0x9a8450, SKINS[(i * 5 + 1) % 6], "hair", true);
    [-0.3, 0.3, 0].slice(0, [2, 1, 0, 2, 3][i % 5]).forEach((x, k) => {
      const j = i * 3 + k, veiled = (j + k) % 3 === 1;
      seat(x, 0.78 - (k === 2 ? 0.12 : 0), j, veiled ? SILKS[j % 8][0] : SHIRTS[j % 8], veiled ? SILKS[j % 8][1] : TROUSERS[j % 4], SKINS[j % 6], veiled ? "scarf" : "hair", false);
    });
    cabs.set(i, fuse(all));
  }
  const mesh = new T.Mesh(cabs.get(i), dyed);
  mesh.castShadow = live;
  return mesh;
}
