import * as T from "./node_modules/three/build/three.module.js";
import { pack } from "./buffers.js";

// Landmarks around Vijay Nagar, modelled on their mapped outlines. Fronts,
// colours and board positions were read from street photos of October 2025;
// heights combine those photos with measured heights. RAJWADA-DATA.md lists the
// viewpoints and what is uncertain. `at` is a point inside the outline that
// identifies the building in a tile.

// Smooth untextured surfaces: glass, metal panels and clean concrete, which
// the weathered plaster layers cannot show. `collide` gets every triangle.
export function cladding(scene, finish, collide, dress) {
  const material = new T.MeshStandardMaterial({ vertexColors: true, side: T.DoubleSide, ...finish }),
    pos = [], color = [], tint = new T.Color();
  dress?.(material);
  function face(a, b, c, hex) {
    tint.set(hex);
    for (const p of [a, b, c]) pos.push(...p), color.push(tint.r, tint.g, tint.b);
  }
  function quad(a, b, c, d, hex) {
    face(a, b, c, hex);
    face(a, c, d, hex);
  }
  return {
    quad,
    face,
    // A turned shape about an upright axis: [height, share of radius] steps.
    ring(x, z, y, radius, profile, hex, n = 16) {
      const p = (i, [h, r]) => [x + radius * r * Math.cos((i * 2 * Math.PI) / n), y + h, z + radius * r * Math.sin((i * 2 * Math.PI) / n)];
      for (let k = 1; k < profile.length; k++)
        for (let i = 0; i < n; i++) quad(p(i, profile[k - 1]), p(i + 1, profile[k - 1]), p(i + 1, profile[k]), p(i, profile[k]), hex);
    },
    // An upright prism: outline, height, colour, foot.
    solid(p, h, hex, y = 0) {
      p.forEach(([x, z], i) => {
        const [u, v] = p[(i + 1) % p.length];
        quad([x, y, z], [u, y, v], [u, y + h, v], [x, y + h, z], hex);
      });
      for (const [i, j, k] of T.ShapeUtils.triangulateShape(p.map((v) => new T.Vector2(...v)), []))
        face([p[k][0], y + h, p[k][1]], [p[j][0], y + h, p[j][1]], [p[i][0], y + h, p[i][1]], hex);
    },
    flush() {
      if (!pos.length) return;
      collide?.(pos);
      // Paving is kept apart from what stands on it.
      const parts = [[[], []], [[], []]];
      for (let i = 0; i < pos.length; i += 9) {
        const [p, c] = parts[Math.max(pos[i + 1], pos[i + 4], pos[i + 7]) < 0.13 ? 1 : 0];
        for (let j = i; j < i + 9; j++) p.push(pos[j]), c.push(color[j]);
      }
      parts.forEach(([p, c], paving) => {
        if (!p.length) return;
        const g = new T.BufferGeometry();
        g.setAttribute("position", new T.Float32BufferAttribute(p, 3));
        g.setAttribute("color", new T.Float32BufferAttribute(c, 3));
        g.computeVertexNormals();
        const mesh = new T.Mesh(pack(g), material);
        mesh.userData.paving = !!paving;
        scene.add(mesh);
      });
      pos.length = color.length = 0;
    },
  };
}

const TAN = 0xcfbc9e, GREY = 0x8d9296, WHITE = 0xeeeee8, BLUE = 0x35566e, DEEP = 0x274354, DARK = 0x2a2e31, YELLOW = 0xe3b02c, RED = 0xc22f35;

export function tools({ solid, quad, glass, curtain }, signs) {
  // A front from a to b as seen from the street, left to right. u runs along
  // it in metres, y is up and `out` is towards the viewer.
  function front(a, b) {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ex = (b[0] - a[0]) / L, ez = (b[1] - a[1]) / L, nx = -ez, nz = ex,
      p = (u, y, out) => [a[0] + ex * u + nx * out, y, a[1] + ez * u + nz * out],
      flat = (u, out) => [a[0] + ex * u + nx * out, a[1] + ez * u + nz * out];
    return {
      L,
      flat,
      at: p,
      panel: (u0, u1, y0, y1, out, c) => quad(p(u0, y0, out), p(u1, y0, out), p(u1, y1, out), p(u0, y1, out), c),
      sheet: (u0, u1, y0, y1, out, c) => curtain(p(u0, y0, out), p(u1, y0, out), p(u1, y1, out), p(u0, y1, out), c),
      box: (u0, u1, y, h, out, depth, c) => solid([flat(u0, out), flat(u1, out), flat(u1, out + depth), flat(u0, out + depth)], h, c, y),
      // Wall above an arched opening, from its spring line up to `top`, with
      // `cusps` scallops and an optional moulding round the opening.
      arch(u0, u1, spring, crown, top, out, depth, c, cusps = 0, trim) {
        const n = Math.max(14, cusps * 6), y = (t) => spring + (crown - spring) * Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2)) - (cusps && t > 0 && t < 1 ? 0.09 * (u1 - u0) * Math.abs(Math.cos(t * Math.PI * cusps)) * (cusps > 3 ? 0.7 : 1) : 0),
          at = (t, o, up = 0) => p(u0 + (u1 - u0) * t, Math.max(spring, y(t)) + up, o);
        for (let i = 0; i < n; i++) {
          const s = i / n, t = (i + 1) / n, a = u0 + (u1 - u0) * s, b = u0 + (u1 - u0) * t;
          for (const o of [out, out - depth]) quad(at(s, o), at(t, o), p(b, top, o), p(a, top, o), c);
          quad(at(s, out - depth), at(t, out - depth), at(t, out), at(s, out), c);
          if (trim) quad(at(s, out + 0.03), at(t, out + 0.03), at(t, out + 0.03, 0.14), at(s, out + 0.03, 0.14), trim);
        }
      },
      windows(u0, u1, y0, y1, pitch, storey, half = 0.8, high = 1.4) {
        const n = Math.max(1, Math.round((u1 - u0) / pitch));
        for (let i = 0; i < n; i++)
          for (let y = y0; y < y1; y += storey) {
            const [x, , z] = p(u0 + ((i + 0.5) * (u1 - u0)) / n, 0, 0.06);
            glass.pane(x, y, z, ex * half, ez * half, high);
          }
      },
      board(text, u, y, w, h, c, out = 0.4) {
        solid([flat(u - w / 2, out - 0.35), flat(u + w / 2, out - 0.35), flat(u + w / 2, out), flat(u - w / 2, out)], h, c, y - h / 2);
        const [x, , z] = p(u, 0, out + 0.03);
        signs.add(text, x, y, z, nx, nz, w, h, c);
      },
    };
  }
  return { front, solid };
}

// Tan cladding over dark shop glass, the black screen and the cinema boards.
function c21(k, signs) {
  const { front, solid } = tools(k, signs), H = 22.5;
  solid([[4093.5, -2890], [3989, -2919.7], [3971.2, -2852.6], [4016.5, -2844.9], [4019.5, -2849.2], [4058.5, -2841.8], [4061.9, -2848.7], [4077.7, -2843.3]], H, TAN);
  const f = front([3989, -2919.7], [3971.2, -2852.6]);
  f.sheet(0.5, f.L - 0.5, 0.2, 6.4, 0.12, DARK);
  f.box(0, f.L, 6.4, 0.7, 0, 1.6, GREY);
  for (let u = 4; u < f.L - 3; u += 8) f.box(u, u + 0.7, 0, 6.4, 0, 0.5, 0x55585a);
  for (let u = 7; u < f.L; u += 7) f.panel(u, u + 0.09, 7.2, H, 0.03, 0xa89879);
  for (const y of [11, 15, 19]) f.panel(0, f.L, y, y + 0.08, 0.03, 0xa89879);
  // Blue arched canopy at the left entrance.
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 8, b = ((i + 1) * Math.PI) / 8, u = (t) => 11 - 4.5 * Math.cos(t), y = (t) => 5.6 * Math.sin(t);
    k.quad([...f.flat(u(a), 0.4)].toSpliced(1, 0, y(a)), [...f.flat(u(b), 0.4)].toSpliced(1, 0, y(b)), [...f.flat(u(b), 4.4)].toSpliced(1, 0, y(b)), [...f.flat(u(a), 4.4)].toSpliced(1, 0, y(a)), i % 2 ? 0x3f8fd0 : 0x2f74b8);
  }
  f.panel(2, 15, 7.6, 14.5, 0.1, 0x4a5056);
  f.board("TRENDS", 8.5, 12, 9, 1.8, 0x4a5056);
  f.board("max", 5, 17, 5, 1.8, 0x1f4fa0);
  f.sheet(20, 34, 8.6, 19.6, 0.25, 0x15181a);
  f.box(19.6, 34.4, 19.6, 0.4, 0, 0.5, DARK);
  f.board("lifestyle", 43, 10.6, 12, 2.2, GREY);
  f.board("DMart", 46, 19.4, 7, 2, 0xf4f1ea);
  f.board("INOX", 60, 20, 8, 2, 0xf4f1ea);
  f.panel(54, 67, 8.6, 16.4, 0.1, 0x9db52f);
  f.board("C21 MALL", 60.5, 12.6, 10, 2.4, 0x9db52f);
  // The south side faces MR 9.
  const s = front([3971.2, -2852.6], [4016.5, -2844.9]);
  s.sheet(0.5, s.L - 0.5, 0.2, 5.6, 0.12, DARK);
  s.board("C21 MALL", s.L / 2, 17, 14, 2.6, 0x7d2f2f);
}

// One outline holds Malhar Mega Mall to the south and the Orbit block.
function malhar(k, signs) {
  const { front, solid } = tools(k, signs), H = 21;
  solid([[4016.1, -2985.2], [4004.3, -2941.3], [4100.8, -2915.6], [4120.2, -2987.9], [4058.8, -3004.3]], H, TAN);
  const f = front([4016.1, -2985.2], [4004.3, -2941.3]), side = front([4004.3, -2941.3], [4100.8, -2915.6]);
  for (const e of [f, side]) {
    e.sheet(0.4, e.L - 0.4, 0.2, 7.4, 0.12, DARK);
    e.box(0, e.L, 7.4, 0.6, 0, 1.3, 0x6c5f50);
    for (let u = 5; u < e.L; u += 6) e.panel(u, u + 0.09, 8, H, 0.03, 0xa89879);
    for (const y of [12, 16]) e.panel(0, e.L, y, y + 0.08, 0.03, 0xa89879);
  }
  f.panel(33, f.L, 0.3, 7.4, 0.2, RED);
  f.board("RAJHANS CINEMAS", 34, 17.5, 15, 2.4, DARK);
  f.board("MALHAR MEGA MALL", 14, 9.8, 18, 1.6, 0x7d382b);
  side.board("MALHAR MEGA MALL", 24, 17, 22, 2.2, 0x7d382b);
  // Lift tower at the street corner.
  const c = [f.flat(30, -9), f.flat(40, -9), f.flat(40, -1), f.flat(30, -1)];
  solid(c, 5.5, GREY, H);

  // Orbit: blue glass between grey-blue bays, with yellow hooks on the roof.
  const h = 16.5;
  solid([[4031.1, -3079], [4006.6, -2987.7], [4016.1, -2985.2], [4058.8, -3004.3], [4077, -3072], [4051.5, -3078.8], [4050.2, -3073.9]], h, 0x8493a3);
  const o = front([4031.1, -3079], [4006.6, -2987.7]);
  o.sheet(0.4, o.L - 0.4, 0.2, 3.9, 0.12, DARK);
  o.box(0, o.L, 3.9, 0.5, 0, 1.2, 0xc9c3b6);
  for (const [u0, u1] of [[8, 22], [27, 38], [57, 68], [73, 87]]) {
    o.sheet(u0, u1, 4.8, h - 0.6, 0.3, BLUE);
    for (let y = 7.6; y < h - 1; y += 3) o.box(u0, u1, y, 0.35, 0.3, 0.25, 0xb8c2c9);
  }
  for (const [u0, u1] of [[0, 8], [22, 27], [68, 73], [87, o.L]]) o.windows(u0 + 0.4, u1 - 0.4, 5.4, h - 1, 3.4, 3, 0.9);
  // Recessed centre inside a yellow frame.
  o.sheet(40, 55, 4.8, h, 0.15, DEEP);
  o.box(38.6, 40, 4.4, h - 3.4, 0, 1.5, YELLOW);
  o.box(55, 56.4, 4.4, h - 3.4, 0, 1.5, YELLOW);
  o.box(38.6, 56.4, h + 1, 1.2, 0, 1.5, YELLOW);
  o.board("ORBIT MALL", 47.5, 13.6, 12, 1.8, 0x1f3f66);
  for (const [u, way] of [[15, 1], [32, -1], [63, 1], [80, -1]]) {
    o.box(u - 0.8, u + 0.8, h, 5.4, -1.4, 1.6, YELLOW);
    o.box(Math.min(u, u + way * 4.4), Math.max(u, u + way * 4.4), h + 4.2, 1.2, -1.4, 1.6, YELLOW);
    o.box(u + way * 4.4 - 0.6, u + way * 4.4 + 0.6, h + 2.4, 3, -1.4, 1.6, YELLOW);
  }
  // Glazed walkway across to C21.
  const w = front([4049, -2904.5], [4055, -2927.5]);
  w.box(0, w.L, 9, 0.5, -2, 4, 0x6d7478);
  w.box(0, w.L, 12.4, 0.35, -2, 4, 0x6d7478);
  for (const out of [-2, 2]) w.sheet(0, w.L, 9.5, 12.4, out, 0x7fa0b0);
}

// A 155 m front: white hotel wing, waving blue glass, then white ribs.
function mangal(k, signs) {
  const { front, solid } = tools(k, signs), h = 22;
  solid([[4268.1, -3906.7], [4227.8, -3756.8], [4263.4, -3748], [4303.1, -3896.8]], h, WHITE);
  const f = front([4268.1, -3906.7], [4227.8, -3756.8]);
  const wing = (u0, u1, y, tall) => solid([f.flat(u0, -26), f.flat(u1, -26), f.flat(u1, -0.02), f.flat(u0, -0.02)], tall, WHITE, y);
  wing(0, 42, h, 7);
  wing(112, f.L, h, 8);
  f.sheet(0.5, f.L - 0.5, 0.2, 4, 0.12, DARK);
  f.box(0, f.L, 4, 0.3, 0, 1.6, 0xd8d8d2);
  f.box(0, f.L, 4.3, 1.9, 0, 0.5, RED);
  f.windows(1, 41, 7.4, h + 5.5, 3.6, 3.3, 1.1, 1.7);
  // Curtain wall under a roofline that rises and falls.
  const roof = (u) => h + 2.4 + 1.9 * Math.sin(((u - 42) / 70) * Math.PI * 3);
  for (let u = 42; u < 112; u += 3.5) {
    const a = f.flat(u, 0.3), b = f.flat(u + 3.5, 0.3);
    k.curtain([a[0], 6.8, a[1]], [b[0], 6.8, b[1]], [b[0], roof(u + 3.5), b[1]], [a[0], roof(u), a[1]], (u / 3.5) % 2 ? BLUE : 0x3d627c);
    const c = f.flat(u, -3), d = f.flat(u + 3.5, -3);
    k.quad([a[0], roof(u), a[1]], [b[0], roof(u + 3.5), b[1]], [d[0], roof(u + 3.5), d[1]], [c[0], roof(u), c[1]], WHITE);
    k.quad([c[0], h, c[1]], [d[0], h, d[1]], [d[0], roof(u + 3.5), d[1]], [c[0], roof(u), c[1]], WHITE);
  }
  for (const y of [10, 13.4, 16.8, 20.2]) f.box(42, 112, y, 0.3, 0.3, 0.2, 0xdfe5e8);
  for (let u = 114; u < f.L - 4; u += 8.4) {
    f.sheet(u, u + 6.4, 7.4, h + 6.4, 0.15, BLUE);
    f.box(u + 6.4, u + 8.4, 6.4, h + 1.6, 0, 1, WHITE);
    for (let y = 10.4; y < h + 6; y += 3.3) f.box(u, u + 6.4, y, 0.7, 0.15, 0.3, WHITE);
  }
  f.board("MANGAL CITY HOTEL", 21, h + 5.6, 20, 1.8, 0x7d2f2f);
  f.board("MANGAL CITY", 133, h + 9.6, 24, 2.6, YELLOW, 0);
  [["McDonald's", 118, RED], ["MANGAL CITY MALL", 77, RED], ["Domino's", 98, 0x1f4fa0], ["Prestige Xclusive", 55, RED]].forEach(([t, u, c]) => f.board(t, u, 5.25, t.length > 12 ? 14 : 9, 1.7, c, 0.75));
}

// A tall slab over a podium, with a grid of square windows.
function radisson(k, signs) {
  const { front, solid } = tools(k, signs), sand = 0xc8b190, brown = 0x8a7257;
  solid([[4926.2, -3531.3], [4938.1, -3615], [4884.6, -3623.2], [4872.4, -3540.5]], 9, 0xd8c8ac);
  const c = [4905, -3578], d = [0.1408, -0.99], n = [0.99, 0.1408],
    p = (a, b) => [c[0] + d[0] * a + n[0] * b, c[1] + d[1] * a + n[1] * b],
    corners = [p(-31, -10.5), p(31, -10.5), p(31, 10.5), p(-31, 10.5)];
  solid(corners, 44, sand, 9);
  solid([p(-25, -7), p(25, -7), p(25, 7), p(-25, 7)], 4, brown, 53);
  for (const [a, b] of [[p(31, 10.5), p(-31, 10.5)], [p(-31, -10.5), p(31, -10.5)], [p(-31, 10.5), p(-31, -10.5)], [p(31, -10.5), p(31, 10.5)]]) {
    // Order the corners so the front faces away from the slab's centre.
    const e = front(a, b), [x, z] = e.flat(e.L / 2, 1), [u, w] = e.flat(e.L / 2, -1),
      f = Math.hypot(x - c[0], z - c[1]) > Math.hypot(u - c[0], w - c[1]) ? e : front(b, a);
    f.windows(1.5, f.L - 1.5, 11, 52, 4.2, 3.3, 1.15, 1.7);
    for (let y = 9; y < 53; y += 3.3) f.box(0, f.L, y, 0.3, 0, 0.25, 0xb59d7c);
    f.box(0, 1.2, 9, 44, 0, 0.4, brown);
    f.box(f.L - 1.2, f.L, 9, 44, 0, 0.4, brown);
    f.board("Radisson Blu", f.L / 2, 55.2, Math.min(17, f.L * 0.8), 2.4, 0x1d3f66, 0.2);
  }
  const lobby = front([4872.4, -3540.5], [4926.2, -3531.3]);
  for (const f of [lobby]) {
    const [x] = f.flat(f.L / 2, 1);
    if (Number.isFinite(x)) f.windows(2, f.L - 2, 1, 8, 4, 4, 1.5, 2.6);
  }
}

// Offices with ribbon glazing whose floors step in and out.
function apollo(k, signs) {
  const { front, solid } = tools(k, signs), ringPts = [[4325.1, -3566.9], [4306.3, -3572.6], [4295.6, -3537.8], [4250.2, -3551.6], [4240.9, -3521.2], [4305.1, -3501.7]],
    floors = 14, storey = 4.15;
  solid(ringPts, floors * storey, 0x9fb0b6);
  ringPts.forEach((a, i) => {
    const b = ringPts[(i + 1) % ringPts.length], area = ringPts.reduce((s, q, j) => s + q[0] * ringPts[(j + 1) % 6][1] - ringPts[(j + 1) % 6][0] * q[1], 0),
      f = area > 0 ? front(b, a) : front(a, b);
    for (let y = 0; y < floors; y++) {
      const step = [0.4, 1.7, 1.7, 0.4, 1][(y + i) % 5];
      f.sheet(0, f.L, y * storey + 0.9, (y + 1) * storey, step, y % 3 ? 0x3f626c : 0x34545e);
      f.box(-0.3, f.L + 0.3, y * storey + (y ? 0 : 3.4), 0.9, 0, step + 0.45, 0xdde3e4);
    }
    if (f.L > 34) f.board("APOLLO PREMIER", f.L / 2, floors * storey - 2, 20, 2.2, 0x20404c, 2.3);
  });
}

export const MODELS = [
  { at: [4030, -2880], draw: c21 },
  { at: [4050, -2960], draw: malhar },
  { at: [4265, -3827], draw: mangal },
  { at: [4905, -3577], draw: radisson },
  { at: [4285, -3530], draw: apollo },
];
