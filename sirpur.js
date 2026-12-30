import { WATER_Y } from "./water.js";
import * as T from "./node_modules/three/build/three.module.js";
import { devotee } from "./khajrana.js";
import { sculptor } from "./monuments.js";
import { cladding, tools } from "./vijaynagar.js";

// Sirpur Lake on Dhar Road, two sheets of water with a lane along the bank
// between them, and a wetland known for its birds. Shores and lane are mapped
// and match an aerial photo. The gate, the lookout and the places of the birds
// are invented, see RAJWADA-DATA.md.
const WOOD = 0x7a5a3a, CREAM = 0xe9e0c8, GREEN = 0x2f6b3a, STONE = 0x9a9284, REED = [0x7f8f45, 0x94994f, 0x6b7d3a, 0xa89a5a], SNAG = 0x6e6255,
  BANK = [[-3728, 1501], [-3749, 1519], [-3770, 1550], [-3796, 1595], [-3829, 1648], [-3849, 1683], [-3887, 1741], [-3901, 1764]],
  // Dead trees in shallow water, where cormorants dry their wings.
  SNAGS = [[-3752, 1590, 5.2], [-3745, 1611, 4.2], [-3772, 1634, 5.6], [-3838, 1604, 4.8], [-3852, 1628, 5.4], [-3718, 1566, 4.4]],
  // Rafts of ducks and coots: middle, spread and number.
  RAFTS = [[-3728, 1606, 16, 16], [-3700, 1570, 13, 12], [-3752, 1664, 15, 14], [-3868, 1612, 15, 14], [-3886, 1664, 13, 12]],
  WADERS = [[-3772, 1597], [-3768, 1590], [-3777, 1612], [-3789, 1629], [-3764, 1580], [-3758, 1571], [-3819, 1601], [-3822, 1612], [-3828, 1622], [-3817, 1590], [-3803, 1652], [-3746, 1557]];

// Walk along the bank in even steps: point, direction, distance.
function* along(step, from = 0) {
  let left = from, gone = 0;
  for (let i = 1; i < BANK.length; i++) {
    const [x, z] = BANK[i - 1], [u, w] = BANK[i], l = Math.hypot(u - x, w - z);
    for (; left < l; left += step) yield [x + ((u - x) * left) / l, z + ((w - z) * left) / l, (u - x) / l, (w - z) / l, gone + left];
    left -= l;
    gone += l;
  }
}

function bank(k, signs) {
  const { quad, solid, ring, face, clear, light } = k, { front } = tools(k, signs), rnd = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5; return s - Math.floor(s); };
  // Gate where the lane leaves the last houses.
  const g = front([-3757.4, 1540.6], [-3765, 1535.5]), posts = [0.45, g.L - 0.45];
  if (posts.every((u) => clear(...g.flat(u, 0), 0.7))) {
    for (const u of posts) { g.box(u - 0.45, u + 0.45, 0, 4.4, -0.45, 0.9, CREAM); g.box(u - 0.55, u + 0.55, 4.4, 0.2, -0.55, 1.1, GREEN); }
    g.box(0, g.L, 4.4, 1.3, -0.2, 0.4, CREAM);
    g.board("सिरपुर झील", g.L / 2, 5.32, 6, 0.7, GREEN, 0.4);
    g.board("SIRPUR LAKE", g.L / 2, 4.75, 5, 0.4, GREEN, 0.4);
  }
  // Stone edge and rails, benches and information boards.
  let last = [null, null], n = 0;
  for (const [x, z, dx, dz, s] of along(3.2, 14)) {
    [-1, 1].forEach((side, q) => {
      const X = x - dz * side * 3.6, Z = z + dx * side * 3.6;
      if (!clear(X, Z, 0.25)) return (last[q] = null);
      solid([[X - 0.09, Z - 0.09], [X + 0.09, Z - 0.09], [X + 0.09, Z + 0.09], [X - 0.09, Z + 0.09]], 0.95, WOOD);
      if (last[q] && clear((X + last[q][0]) / 2, (Z + last[q][1]) / 2, 0.2)) for (const y of [0.42, 0.82]) {
        const [u, w] = last[q], nx = -(Z - w), nz = X - u, l = Math.hypot(nx, nz) || 1, a = (nx / l) * 0.03, b = (nz / l) * 0.03;
        solid([[u - a, w - b], [X - a, Z - b], [X + a, Z + b], [u + a, w + b]], 0.08, WOOD, y);
      }
      last[q] = [X, Z];
    });
    if (++n % 9 === 4) for (const side of [1, -1]) {
      const X = x - dz * side * 2.9, Z = z + dx * side * 2.9, seat = (a, b, c, d) => [[a, c], [b, c], [b, d], [a, d]].map(([p, q]) => [X + dx * p - dz * q * side, Z + dz * p + dx * q * side]);
      if (!clear(X, Z, 0.6)) continue;
      solid(seat(-0.8, 0.8, -0.18, 0.2), 0.08, STONE, 0.4);
      for (const a of [-0.7, 0.55]) solid(seat(a, a + 0.15, -0.15, 0.17), 0.4, 0x837b6d);
    }
    if (n === 7 || n === 22) {
      const X = x - dz * 4.4, Z = z + dx * 4.4, f = front([X - dx * 1.5, Z - dz * 1.5], [X + dx * 1.5, Z + dz * 1.5]);
      for (const u of [0.2, f.L - 0.2]) f.box(u - 0.05, u + 0.05, 0, 1.9, -0.05, 0.1, WOOD);
      f.board(n === 7 ? "रामसर स्थल" : "कृपया शांति रखें", f.L / 2, 1.75, 2.7, 0.5, GREEN, 0.1);
      f.board(n === 7 ? "RAMSAR WETLAND" : "QUIET, PLEASE", f.L / 2, 1.28, 2.7, 0.36, 0x24599c, 0.1);
    }
  }
  // Lookout on stilts over the western water.
  const tx = -3806.5, tz = 1596;
  if (clear(tx, tz, 2.2)) {
    const box = (a, b, c, d) => [[tx + a, tz + c], [tx + b, tz + c], [tx + b, tz + d], [tx + a, tz + d]];
    for (const a of [-1.7, 1.6]) for (const b of [-1.7, 1.6]) solid(box(a, a + 0.14, b, b + 0.14), 6.2 - WATER_Y, WOOD, WATER_Y);
    solid(box(-2, 2, -2, 2), 0.14, 0x8f6b45, 3.4);
    for (const [a, b, c, d] of [[-2, 2, -2, -1.92], [-2, 2, 1.92, 2], [-2, -1.92, -2, 2], [1.92, 2, -2, 0.6]]) for (const y of [3.95, 4.4]) solid(box(a, b, c, d), 0.08, WOOD, y);
    for (let i = 0; i < 9; i++) solid(box(2 + i * 0.32, 2.3 + i * 0.32, 0.8, 1.8), 0.08, 0x8f6b45, 3.4 - i * 0.4);
    const eave = box(-2.5, 2.5, -2.5, 2.5), top = [tx, 7.7, tz];
    for (let i = 0; i < 4; i++) face([eave[i][0], 6.2, eave[i][1]], [eave[(i + 1) % 4][0], 6.2, eave[(i + 1) % 4][1]], top, i % 2 ? 0x9a7a48 : 0xa98852);
    devotee(k, tx - 0.8, tz + 0.2, -Math.PI / 2, 4, 3.54);
    devotee(k, tx + 0.5, tz - 0.9, 2.6, 1, 3.54);
    light(tx, 5.9, tz);
  }
  // Reeds at the water's edge on both sides.
  for (const [x, z, dx, dz, s] of along(1.7, 20)) for (const side of [-1, 1]) {
    const r = rnd(s, side), far = 12.5 + r * 4.5, X = x - dz * side * far, Z = z + dx * side * far;
    if (rnd(s, side + 5) < 0.3 || (side > 0 && s < 62) || !clear(X, Z, 1.8)) continue;
    for (let q = 0; q < 7; q++) {
      const a = rnd(s + q, side) * 6.28, d = rnd(q, s) * 1.1, u = X + Math.cos(a) * d, w = Z + Math.sin(a) * d, h = 1.1 + rnd(s * 3, q) * 1.5, lean = (rnd(q, s * 2) - 0.5) * 0.7;
      face([u - 0.05, WATER_Y, w], [u + 0.05, WATER_Y, w + 0.03], [u + lean, h, w + lean * 0.4], REED[(q + n) % 4]);
      face([u, WATER_Y, w - 0.05], [u + 0.02, WATER_Y, w + 0.05], [u - lean * 0.5, h * 0.9, w + lean], REED[(q + 1) % 4]);
      if (q === 3) ring(u + lean * 0.9, w + lean * 0.36, h * 0.86, 0.045, [[0, 0.6], [0.04, 1], [0.24, 1], [0.28, 0]], 0x5a3a22, 5);
    }
  }
  // Floating leaves, thick in the eastern water as on the aerial photo.
  for (let i = 0; i < 300; i++) {
    const X = -3760 + rnd(i, 1) * 110, Z = 1560 + rnd(i, 2) * 105, r = 0.25 + rnd(i, 3) * 0.75, y = WATER_Y + 0.05 + i * 0.00008;
    // East of the bank only.
    if (X < -3779 + (1600 - Z) * -0.56 + 5 || Z < 1500 - (X + 3694) * 0.92 + 8) continue;
    for (let q = 0; q < 6; q++) {
      const p = (t) => [X + Math.cos(t * 0.97 + i) * r, y, Z + Math.sin(t * 0.97 + i) * r];
      face([X, y, Z], p(q + 1), p(q), [0x4a7a34, 0x5a8a3c, 0x3f6c30][i % 3]);
    }
    if (i % 9 === 0) ring(X, Z, y, 0.16, [[0, 0.3], [0.1, 1], [0.2, 0.8], [0.12, 0]], i % 2 ? 0xe89ac0 : 0xf4eef2, 7);
  }
  // Bare trees with cormorants on their branches.
  SNAGS.forEach(([x, z, h], i) => {
    const { rod } = sculptor(face, 8)(x, WATER_Y - 0.3, z, i * 1.3, 1);
    rod(SNAG, 0.17, [0, 0, 0], [0.12, h * 0.55, 0.05]);
    rod(SNAG, 0.11, [0.12, h * 0.55, 0.05], [-0.1, h, 0.1]);
    const perch = [[-0.1, h, 0.1]];
    for (let q = 0; q < 4; q++) {
      const a = q * 1.9 + i, y = h * (0.45 + q * 0.13), to = [Math.cos(a) * 1.5, y + 0.8, Math.sin(a) * 1.5];
      rod(SNAG, 0.055, [0.06, y, 0.05], to);
      perch.push(to);
    }
    perch.forEach(([px, py, pz], q) => {
      const c = Math.cos(i * 1.3), s = Math.sin(i * 1.3);
      if ((q + i) % 5 !== 4) cormorant(k, x + px * c + pz * s, WATER_Y + py - 0.3, z - px * s + pz * c, q * 2.1 + i, (q + i) % 2);
    });
  });
  for (const [x, z, a, i] of [[-3745.6, 1520.4, 2.2, 0], [-3774.5, 1552, -1.1, 3], [-3825, 1637, 1, 6], [-3799.6, 1604, -1.6, 5]]) if (clear(x, z, 0.35)) devotee(k, x, z, a, i);
}

function cormorant(k, x, y, z, angle, spread) {
  const { oval, rod } = sculptor(k.face, 8)(x, y, z, angle, 1), black = 0x17191c;
  oval(black, 0, 0.3, 0, 0.12, 0.26, 0.13);
  rod(black, 0.045, [0, 0.48, 0.04], [0, 0.72, 0.1]);
  oval(black, 0, 0.75, 0.13, 0.05, 0.05, 0.08);
  rod(0xc9a050, 0.012, [0, 0.75, 0.18], [0, 0.74, 0.32]);
  oval(0xf0ece2, 0, 0.7, 0.13, 0.035, 0.03, 0.05);
  rod(black, 0.04, [0, 0.12, -0.05], [0, -0.12, -0.2]);
  for (const s of [-1, 1]) spread ? oval(0x202326, 0.34 * s, 0.4, -0.02, 0.3, 0.13, 0.03, -0.25 * s) : oval(black, 0.11 * s, 0.3, -0.03, 0.035, 0.22, 0.11);
}

// Birds that move: rafts on the water, white egrets at the edge, skeins above.
export function sanctuary(scene) {
  let made;
  function wake() {
    const shape = (draw) => {
      const g = new T.Group(), kit = cladding(g, { roughness: 0.75 });
      draw(sculptor(kit.face, 8)(0, 0, 0, 0, 1));
      kit.flush();
      return g.children[0];
    }, many = (m, n) => {
      const mesh = new T.InstancedMesh(m.geometry, m.material, n);
      mesh.frustumCulled = false;
      mesh.castShadow = true;
      scene.add(mesh);
      return mesh;
    }, ducks = RAFTS.reduce((sum, [, , , n]) => sum + n, 0);
    made = {
      duck: many(shape(({ oval, rod }) => { oval(0x8a5f38, 0, 0.09, 0, 0.13, 0.11, 0.24); oval(0x5a3b22, 0, 0.15, -0.06, 0.11, 0.07, 0.17); rod(0xa8794a, 0.04, [0, 0.14, 0.17], [0, 0.32, 0.23]); oval(0xa8794a, 0, 0.35, 0.25, 0.055, 0.055, 0.075); oval(0x3a3f42, 0, 0.34, 0.33, 0.03, 0.018, 0.05); }), Math.ceil(ducks * 0.6)),
      coot: many(shape(({ oval, rod }) => { oval(0x23262a, 0, 0.09, 0, 0.12, 0.11, 0.2); rod(0x1a1c1f, 0.04, [0, 0.14, 0.13], [0, 0.26, 0.18]); oval(0x1a1c1f, 0, 0.28, 0.2, 0.05, 0.05, 0.065); oval(0xf6f3ea, 0, 0.29, 0.26, 0.022, 0.035, 0.045); }), Math.floor(ducks * 0.4)),
      egret: many(shape(({ oval, rod }) => { const w = 0xf7f5ee; oval(w, 0, 0.68, 0, 0.11, 0.13, 0.27); rod(w, 0.03, [0, 0.74, 0.2], [0, 1.02, 0.17]); rod(w, 0.024, [0, 1.02, 0.17], [0, 1.2, 0.29]); oval(w, 0, 1.22, 0.32, 0.035, 0.035, 0.06); rod(0xe0a62a, 0.01, [0, 1.22, 0.37], [0, 1.2, 0.52]); for (const s of [-1, 1]) rod(0x22252a, 0.012, [0.04 * s, 0.58, -0.02], [0.04 * s, 0, 0]); }), WADERS.length),
      flyer: many(shape(({ oval, rod }) => { oval(0xf2efe6, 0, 0, 0, 0.08, 0.08, 0.27); rod(0xf2efe6, 0.025, [0, 0.01, 0.22], [0, 0.03, 0.44]); rod(0x22252a, 0.012, [0, -0.02, -0.24], [0, -0.03, -0.5]); }), 26),
      wing: many(shape(({ oval }) => oval(0xf2efe6, 0.36, 0, 0.02, 0.38, 0.012, 0.13)), 52),
    };
  }
  const m = new T.Matrix4(), w = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(0, 0, 0, "YXZ"), p = new T.Vector3(), one = new T.Vector3(1, 1, 1);
  const set = (mesh, i, x, y, z, yaw, pitch = 0, size = 1) => mesh.setMatrixAt(i, m.compose(p.set(x, y, z), q.setFromEuler(e.set(pitch, yaw, 0)), one.setScalar(size)));
  return (x, z, clock) => {
    const near = Math.hypot(x + 3790, z - 1610) < 420;
    if (near && !made) wake();
    if (!made) return;
    for (const mesh of Object.values(made)) mesh.visible = near;
    if (!near) return;
    let d = 0, c = 0;
    RAFTS.forEach(([X, Z, r, n], k) => {
      for (let i = 0; i < n; i++) {
        // Each paddles round a small loop of its own.
        const a = i * 2.4, s = r * Math.sqrt((i + 0.5) / n), t = clock * (0.05 + 0.02 * (i % 4)) * (i % 2 ? 1 : -1) + i, u = X + Math.cos(a) * s + 2.4 * Math.cos(t), v = Z + Math.sin(a) * s + 2.4 * Math.sin(t),
          coot = i % 5 > 2, mesh = coot ? made.coot : made.duck;
        if ((coot ? c : d) >= mesh.count) continue;
        set(mesh, coot ? c++ : d++, u, WATER_Y + 0.02 + 0.015 * Math.sin(clock * 1.6 + i + k), v, i % 2 ? -t : Math.PI - t, 0, 1.15);
      }
    });
    made.duck.count = d;
    made.coot.count = c;
    WADERS.forEach(([X, Z], i) => {
      // Stands still, then stabs at the water.
      const beat = (clock * 0.22 + i * 0.37) % 1, stab = beat > 0.9 ? Math.sin((beat - 0.9) * 31.4) * 0.75 : 0;
      set(made.egret, i, X, WATER_Y - 0.12, Z, i * 1.7 + 0.5 * Math.sin(clock * 0.13 + i), stab, 1.1);
    });
    for (let i = 0; i < 26; i++) {
      const flock = i < 15 ? 0 : 1, j = flock ? i - 15 : i, side = j % 2 ? 1 : -1, row = Math.ceil(j / 2), a = clock * (flock ? -0.045 : 0.06) + flock * 2.6, R = flock ? 120 : 85, turn = flock ? -1 : 1,
        yaw = Math.atan2(-Math.sin(a) * turn, Math.cos(a) * turn), X = -3790 + Math.cos(a) * R, Z = 1610 + Math.sin(a) * R, back = row * 1.5, off = side * row * 1.2,
        fx = X - Math.sin(yaw) * back + Math.cos(yaw) * off, fz = Z - Math.cos(yaw) * back - Math.sin(yaw) * off, y = (flock ? 31 : 21) + 0.5 * Math.sin(clock + i);
      set(made.flyer, i, fx, y, fz, yaw, 0, 1.5);
      w.copy(m);
      for (const s of [0, 1]) made.wing.setMatrixAt(i * 2 + s, m.makeRotationZ((s ? Math.PI : 0) + (s ? -1 : 1) * (0.12 + 0.55 * Math.sin(clock * 6.5 - row * 0.5))).premultiply(w));
    }
    for (const mesh of Object.values(made)) mesh.instanceMatrix.needsUpdate = true;
  };
}

export const MODELS = [];
export const SCENES = [{ at: [-3770, 1550], draw: bank }];
