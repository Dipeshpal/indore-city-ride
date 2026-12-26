import * as T from "./node_modules/three/build/three.module.js";
import { glow } from "./daylight.js";
import { contains } from "./fixes.js";

// Indore building kit. stream_tiles.py gives each building an outline, storeys,
// a style, a roof class, street-facing edges and names. This turns one into
// walls, windows, balconies, shopfronts and rooftop clutter. Everything is
// hashed from the position, so a building looks the same on every visit.
// Facades are plausible for the area, not records of the real building.
export const STYLES = ["colony", "old", "market", "industrial", "basti", "tower", "worship", "civic", "temple"];
const STOREY = 3.2;
const WALLS = {
  colony: [0xf3e2c8, 0xffdfa7, 0xf8bda0, 0xb7d6ce, 0xf4efe6, 0xf9cd90, 0xe9c9c4, 0xcfd8e2, 0xe4aa78, 0xf1ead2],
  old: [0xe4aa78, 0xf9cd90, 0xe98b65, 0x9fc4bd, 0xf3e2c8, 0xd9a35e, 0xc9d4b5, 0xe7b7a0],
  market: [0xf4f1ea, 0xd9dcdd, 0xe8dcc6, 0xc9b9a3, 0x9aa3a8, 0xf0cfa0, 0xb9544a, 0xe5e8ea],
  industrial: [0xb4b8b6, 0xa3b1ba, 0xc7c2b2, 0x9fae9f],
  basti: [0xf2e2d4, 0x7fb6bd, 0x8fb7d8, 0xe9c36f, 0xd9d0c0, 0xd88f7f, 0xa9cf9f],
  tower: [0xf4efe6, 0xefe0c4, 0xe6d3bd, 0xdfe3e4, 0xf1d9b8],
  worship: [0xf4efe6, 0xeef0e6],
  civic: [0xe8dcc0, 0xf0d9b0, 0xe6c9a8, 0xe4e4dc],
  temple: [0xf4efe6, 0xf3c98a, 0xf2e3c4, 0xe9a54d],
};
const ROOFS = [0xb5aea0, 0xdedacd, 0x6f97b8, 0xa56a4e, 0x77736b],
  SHUTTERS = [0x8b9197, 0x6f8a9a, 0x5d7f6a, 0x9a8f80, 0x7a5a48],
  BOARDS = [0xc62a2a, 0x1f4fa0, 0xf2c230, 0x1f7a5a, 0xe86a1c, 0x7d382b, 0xf4f1ea],
  DOORS = [0x6b3f2a, 0x4e5f58, 0x8a5a36, 0x3f5068];

export const hash = (x, z, n = 0) => {
  const s = Math.sin(x * 12.9898 + z * 78.233 + n * 37.719) * 43758.5453;
  return s - Math.floor(s);
};

// Tile data in decimetre steps to buildings in world metres.
export function decode(data, ox, oz) {
  const buildings = (data.b || []).map(([outline, storeys, style, roof, fronts]) => {
    let [x, z] = outline;
    const points = [[ox + x / 10, oz + z / 10]];
    for (let k = 2; k < outline.length; k += 2) {
      x += outline[k];
      z += outline[k + 1];
      points.push([ox + x / 10, oz + z / 10]);
    }
    points.push(points[0]);
    return { points, storeys, style: STYLES[style], roof, fronts, names: new Map() };
  });
  for (const [i, edge, name] of data.s || []) hang(buildings[i], edge, name);
  return buildings;
}
export function hang(building, edge, name) {
  building.names.set(edge, [...(building.names.get(edge) || []), name]);
}

// Apply a reviewed correction on top of the mapped estimate.
export function amend(building, fix) {
  if (!fix) return building;
  const out = { ...building, storeys: fix.storeys || building.storeys, style: fix.style || building.style, color: fix.color };
  if (fix.name || (fix.style && !out.fronts && ["market", "old"].includes(fix.style))) {
    let best = -1, edge = 0;
    for (let i = 1; i < out.points.length; i++) {
      const [x, z] = out.points[i - 1], [u, v] = out.points[i],
        score = Math.hypot(u - x, v - z) + (out.fronts & (1 << (i - 1)) ? 1000 : 0);
      if (score > best && i <= 30) (best = score), (edge = i - 1);
    }
    out.fronts |= 1 << edge;
    if (fix.name) out.names = new Map([...building.names, [edge, [fix.name]]]);
  }
  return out;
}

export function kit({ solid, quad, face, ring, paint, glass, PLASTER, BRICK, WORN }) {
  function frame(b) {
    const p = b.points.slice(0, -1);
    let twice = 0;
    for (let i = 0; i < p.length; i++) {
      const [x, z] = p[i], [u, v] = p[(i + 1) % p.length];
      twice += x * v - u * z;
    }
    const cx = p.reduce((a, q) => a + q[0], 0) / p.length,
      cz = p.reduce((a, q) => a + q[1], 0) / p.length,
      side = twice > 0 ? 1 : -1,
      style = WALLS[b.style] ? b.style : "colony",
      at = (n) => hash(...(b.seed || [cx, cz]), n),
      wall = b.color ? new T.Color(b.color).getHex() : WALLS[style][Math.floor(at(1) * WALLS[style].length)];
    const h = style === "industrial" ? 4.6 + 1.9 * Math.min(b.storeys, 5)
      : style === "worship" || style === "temple" ? Math.max(4.2, b.storeys * STOREY)
      : b.storeys * STOREY;
    const edges = p.map(([x, z], i) => {
      const [u, v] = p[(i + 1) % p.length], l = Math.hypot(u - x, v - z) || 1e-6;
      return { i, x, z, u, v, l, nx: (side * (v - z)) / l, nz: (-side * (u - x)) / l, front: i < 30 && !!(b.fronts & (1 << i)) };
    });
    return { p, cx, cz, at, wall, h, edges, style, area: Math.abs(twice) / 2 };
  }
  // A box on edge `e` from t0 to t1 along it, standing `out` off the wall.
  function slab(e, t0, t1, out, depth, y, height, color) {
    const a = [e.x + (e.u - e.x) * t0, e.z + (e.v - e.z) * t0], b = [e.x + (e.u - e.x) * t1, e.z + (e.v - e.z) * t1],
      f = out + depth;
    solid([
      [a[0] + e.nx * out, a[1] + e.nz * out], [b[0] + e.nx * out, b[1] + e.nz * out],
      [b[0] + e.nx * f, b[1] + e.nz * f], [a[0] + e.nx * f, a[1] + e.nz * f],
    ], height, color, y);
  }
  // A flat panel on an edge, for railings and doors.
  function panel(e, t0, t1, out, y, height, color) {
    const at = (t, h) => [e.x + (e.u - e.x) * t + e.nx * out, h, e.z + (e.v - e.z) * t + e.nz * out];
    quad(at(t0, y), at(t1, y), at(t1, y + height), at(t0, y + height), color);
  }
  function box(cx, cz, w, d, dx, dz, y, height, color) {
    const at = (a, b) => [cx + (dx * a * w - dz * b * d) / 2, cz + (dz * a * w + dx * b * d) / 2];
    solid([at(-1, -1), at(1, -1), at(1, 1), at(-1, 1)], height, color, y);
  }

  // Walls, roof and windows: all that is needed from far away.
  function shell(b) {
    const { p, h, wall, edges, style, at } = frame(b), rough = at(2);
    paint(style === "industrial" ? WORN : style === "basti" && rough < 0.4 ? BRICK
      : rough < (style === "old" ? 0.45 : 0.12) && style !== "tower" && style !== "market" ? WORN : PLASTER);
    const top = p.map(([x, z]) => [x, h, z]);
    for (const e of edges) quad([e.x, 0, e.z], [e.u, 0, e.v], [e.u, h, e.v], [e.x, h, e.z], wall);
    paint(PLASTER);
    for (const [i, j, k] of T.ShapeUtils.triangulateShape(p.map((v) => new T.Vector2(...v)), []))
      face(top[k], top[j], top[i], ROOFS[b.roof] ?? ROOFS[0]);
    if (style === "worship" || style === "temple") return;
    for (const e of edges) {
      if (e.l < 2) continue;
      const pitch = style === "industrial" ? 7 : style === "basti" ? 3.8 : b.far ? 5 : 3.3,
        count = Math.min(24, Math.max(1, Math.round(e.l / pitch))),
        half = Math.min(style === "basti" ? 0.5 : 0.82, e.l / count / 3.2);
      for (let j = 0; j < count; j++) {
        const t = (j + 0.5) / count, X = e.x + (e.u - e.x) * t, Z = e.z + (e.v - e.z) * t,
          dx = (half * (e.u - e.x)) / e.l, dz = (half * (e.v - e.z)) / e.l;
        for (let y = style === "industrial" ? h - 1.9 : e.front ? 4.4 : 1.2; y < Math.min(h - 1, 110); y += STOREY) {
          glass.pane(X + e.nx * 0.05, y, Z + e.nz * 0.05, dx, dz);
          if (!b.framed) continue;
          // Plaster surround beside the ride route.
          const s0 = t - (half + 0.13) / e.l, s1 = t + (half + 0.13) / e.l;
          panel(e, s0, s1, 0.045, y - 0.12, 0.12, 0xe6d8c2);
          panel(e, s0, s1, 0.045, y + 1.35, 0.13, 0xe6d8c2);
          panel(e, s0, s0 + 0.1 / e.l, 0.045, y, 1.35, 0xe7ceb7);
          panel(e, s1 - 0.1 / e.l, s1, 0.045, y, 1.35, 0xe7ceb7);
        }
      }
    }
  }

  function shop(b, e, signs) {
    const bays = Math.max(1, Math.round(e.l / 4)), names = b.names.get(e.i) || [], modern = b.style === "market" || b.style === "tower";
    for (let k = 0; k < bays; k++) {
      const t0 = k / bays, t1 = (k + 1) / bays, r = hash(e.x + k, e.z, 5), pier = Math.min(0.12, 0.3 / e.l),
        // Spread the known names over the bays. Boards without one stay blank.
        slot = names.length ? Math.floor((k * Math.min(names.length, bays)) / bays) : -1,
        first = slot >= 0 && (k === 0 || Math.floor(((k - 1) * Math.min(names.length, bays)) / bays) !== slot),
        board = BOARDS[Math.floor(hash(e.x, e.z + (slot >= 0 ? slot * 3.1 : k), 6) * BOARDS.length)];
      if (modern && r < 0.6) {
        const m = (t0 + t1) / 2, half = ((t1 - t0) / 2 - pier) * 0.96;
        slab(e, t0 + pier, t1 - pier, 0, 0.05, 0, 2.7, 0x3a4246);
        glass.pane(e.x + (e.u - e.x) * m + e.nx * 0.08, 0.25, e.z + (e.v - e.z) * m + e.nz * 0.08, (e.u - e.x) * half, (e.v - e.z) * half, 2.35);
      } else {
        slab(e, t0 + pier, t1 - pier, 0, 0.05, 0, 2.7, SHUTTERS[Math.floor(r * 97) % SHUTTERS.length]);
      }
      slab(e, t0, t0 + pier, 0, 0.13, 0, 2.9, 0xd8cfbc);
      slab(e, t0 + pier, t1 - pier, 0.05, 0.08, 2.95, 0.75, board);
      if (first) {
        let end = k + 1;
        while (end < bays && Math.floor((end * Math.min(names.length, bays)) / bays) === slot) end++;
        const width = Math.min(((end - k) / bays) * e.l - 0.6, 5.2), m = (k / bays + end / bays) / 2;
        signs.add(names[slot], e.x + (e.u - e.x) * m + e.nx * 0.15, 3.325, e.z + (e.v - e.z) * m + e.nz * 0.15, e.nx, e.nz, width, 0.7, board);
      }
    }
    slab(e, 0, 1, 0, 1.1, 2.75, 0.1, 0xcfc6b4);
    // Printed awnings over some of the older shops.
    if (!modern && hash(e.x, e.z, 8) < 0.5)
      slab(e, 0.06, 0.94, 1.1, 0.7, 2.6, 0.06, [0x2f6fb0, 0xc9552f, 0x3b8a63, 0xd9b23a][Math.floor(hash(e.x, e.z, 9) * 4)]);
  }

  function balconies(b, e, wall, at) {
    const old = b.style === "old", tower = b.style === "tower",
      stacks = tower ? Math.max(1, Math.floor(e.l / 7)) : 1,
      width = old ? e.l * 0.86 : Math.min(e.l * 0.6, 4.2),
      depth = old ? 0.75 : 1.05,
      rail = old ? 0x6d4630 : tower || b.style === "market" ? 0x7f98a3 : at(11) < 0.5 ? 0xf4efe6 : wall;
    for (let s = 0; s < stacks; s++) {
      const m = (s + 0.5) / stacks, t0 = m - width / e.l / 2, t1 = m + width / e.l / 2;
      for (let f = 1; f < Math.min(b.storeys, 34); f++) {
        const y = f * STOREY - 0.1;
        slab(e, t0, t1, 0, depth, y, 0.12, 0xd9cfc0);
        panel(e, t0, t1, depth, y + 0.12, 0.9, rail);
        for (const t of [t0, t1]) {
          const X = e.x + (e.u - e.x) * t, Z = e.z + (e.v - e.z) * t;
          quad([X, y + 0.12, Z], [X + e.nx * depth, y + 0.12, Z + e.nz * depth], [X + e.nx * depth, y + 1.02, Z + e.nz * depth], [X, y + 1.02, Z], rail);
        }
        if (old) for (const t of [t0, (t0 + t1) / 2, t1]) slab(e, t - 0.05 / e.l, t + 0.05 / e.l, depth - 0.1, 0.1, y + 0.1, 2.5, 0x5a3826);
      }
      if (old) slab(e, t0, t1, 0, depth + 0.2, b.storeys * STOREY - 0.62, 0.08, 0x7a4a34);
    }
  }

  // Everything close-up: sunshades, balconies, shops and rooftop clutter.
  function detail(b, signs) {
    const { p, cx, cz, h, wall, edges, style, at, area } = frame(b);
    const long = edges.reduce((a, e) => (e.l > a.l ? e : a)), main = edges.find((e) => e.front) || long;
    paint(PLASTER);
    for (const e of edges) {
      if (e.l < 3) continue;
      if (style === "colony" || style === "old" || style === "civic" || style === "market")
        for (let y = e.front ? 4.4 : 1.2; y < Math.min(h - 1, 32); y += STOREY) slab(e, 0, 1, 0, 0.48, y + 1.62, 0.07, 0xd9cfc0);
      if (style === "basti") slab(e, 0, 1, 0, 0.5, h - 0.02, 0.06, ROOFS[at(3) < 0.5 ? 3 : 2]);
      else if (style !== "industrial") slab(e, 0, 1, -0.16, 0.16, h, 0.85, wall);
      if (e.front && h > 3) shop(b, e, signs);
      else if (b.names.has(e.i) && signs) {
        const w = Math.min(6, e.l * 0.8), color = style === "temple" ? 0xc4541c : 0x1f4f7a;
        slab(e, 0.5 - w / e.l / 2, 0.5 + w / e.l / 2, 0, 0.1, 2.85, 0.85, color);
        signs.add(b.names.get(e.i)[0], (e.x + e.u) / 2 + e.nx * 0.13, 3.275, (e.z + e.v) / 2 + e.nz * 0.13, e.nx, e.nz, w * 0.96, 0.75, color);
      }
      if (!b.plain && b.storeys > 1 && e.l > 4 && (e.front || e === long || hash(e.x, e.z, 4) < 0.3) &&
        (style === "colony" || style === "old" || style === "tower" || (style === "market" && at(10) < 0.4)))
        balconies(b, e, wall, at);
      if (style === "tower" && h > 14) for (const t of [0.02, 0.98]) slab(e, t - 0.25 / e.l, t + 0.25 / e.l, 0, 0.2, 2.9, h - 2.9, 0xb98f6a);
    }
    if (!main.front && main.l > 3 && !b.plain) {
      // The way in: a rolling gate for sheds, a door and steps for the rest.
      const w = (style === "industrial" ? Math.min(4.5, main.l * 0.5) : 1.1) / main.l, t = style === "industrial" ? 0.5 : 0.18 + 0.3 * at(12);
      if (style === "industrial") panel(main, t - w / 2, t + w / 2, 0.06, 0, 4, SHUTTERS[Math.floor(at(13) * 5)]);
      else {
        panel(main, t - w / 2, t + w / 2, 0.06, 0.15, 2.15, DOORS[Math.floor(at(13) * 4)]);
        slab(main, t - w, t + w, 0, 0.7, 0, 0.15, 0xc7bca8);
        if (style === "colony") slab(main, Math.max(0, t - 1.4 * w), Math.min(1, t + 1.4 * w), 0, 1.3, 2.6, 0.12, 0xe3d9c8);
      }
    }
    const dx = (long.u - long.x) / long.l, dz = (long.v - long.z) / long.l;
    if (!contains(p, cx, cz)) return;
    if (style === "temple") {
      // A curved shikhara with its kalash and flag.
      const r = Math.min(3.4, Math.sqrt(area) * 0.3), tall = r * 2.6, color = at(5) < 0.5 ? 0xf1dfbf : 0xe08b3c;
      ring(cx, cz, h, r, [[0, 1], [tall * 0.25, 0.94], [tall * 0.5, 0.78], [tall * 0.75, 0.54], [tall * 0.95, 0.28], [tall, 0.3], [tall * 1.06, 0]], color, 8);
      ring(cx, cz, h + tall * 1.04, 0.24, [[0, 1], [0.3, 1.3], [0.6, 0.4], [1, 0]], 0xe6a541, 6);
      const y = h + tall + 0.9;
      block2(cx, cz, y - 1, 2.6);
      face([cx, y + 1.5, cz], [cx, y + 0.6, cz], [cx + 1.5, y + 1.05, cz + 0.2], 0xe2571e);
      return;
    }
    if (style === "industrial" || style === "worship" || area < 40) return;
    if (style !== "basti" && b.storeys > 1) {
      // Stair head over the roof door.
      const w = Math.min(style === "tower" ? 5 : 2.8, Math.sqrt(area) * 0.4), tall = style === "tower" ? 3.4 : 2.3;
      if (contains(p, cx + dx * w * 0.6, cz + dz * w * 0.6) && contains(p, cx - dx * w * 0.6, cz - dz * w * 0.6))
        box(cx, cz, w, w * 0.85, dx, dz, h, tall, wall);
    }
    if (at(6) > 0.35) {
      // Plastic water tanks, a fixture of Indore rooftops.
      const reach = Math.min(3.2, Math.sqrt(area) * 0.32), X = cx - dz * reach, Z = cz + dx * reach;
      if (contains(p, X, Z)) ring(X, Z, h, 0.62, [[0, 1], [1.05, 1], [1.18, 0.75], [1.25, 0]], at(7) < 0.7 ? 0x1c1c1c : 0xe9e9e4, 8);
    }
    if (style === "colony" && at(8) < 0.16) {
      const X = cx + dz * 2.6, Z = cz - dx * 2.6;
      if (contains(p, X, Z))
        for (const s of [-1, 1]) {
          const px = X + dx * s * 1.1, pz = Z + dz * s * 1.1;
          quad([px - 1, h + 0.5, pz + 0.8], [px + 1, h + 0.5, pz + 0.8], [px + 1, h + 1.3, pz - 0.8], [px - 1, h + 1.3, pz - 0.8], 0x1d2a45);
        }
    }
  }
  function block2(x, z, y, height) {
    box(x, z, 0.07, 0.07, 1, 0, y, height, 0x6a5a4a);
  }

  // Street poles with sagging wires along one side of the wider lanes.
  // Each carries a street lamp, reported through `lamp`.
  function poles(roads, inside, clear, lamp) {
    paint(PLASTER);
    for (const { x, z, a, d, l, width, dual } of roads) {
      if (width < 5 || l < 12) continue;
      // On the footpath side of a divided road, not in its median.
      const side = dual ? -1 : 1, nx = (-d / l) * side, nz = (a / l) * side, off = width / 2 + 0.8;
      let last;
      for (let t = 6; t < l - 3; t += 31) {
        const X = x + (a * t) / l + nx * off, Z = z + (d * t) / l + nz * off;
        if (!inside(X, Z) || !clear(X, Z)) {
          last = null;
          continue;
        }
        box(X, Z, 0.16, 0.16, a / l, d / l, 0, 7.4, 0x8f8b82);
        box(X, Z, 0.08, 1.3, a / l, d / l, 6.7, 0.08, 0x55524c);
        box(X - nx * 0.6, Z - nz * 0.6, 1.2, 0.06, nx, nz, 6.25, 0.06, 0x55524c);
        lamp(X - nx * 1.2, 6.25, Z - nz * 1.2);
        if (last)
          for (const s of [-0.55, 0.55])
            for (let k = 0; k < 4; k++) {
              const at = (q) => [last[0] + (X - last[0]) * q + nx * s, 6.8 - 2.6 * q * (1 - q), last[1] + (Z - last[1]) * q + nz * s],
                m = at(k / 4), n = at((k + 1) / 4);
              quad(m, n, [n[0], n[1] + 0.035, n[2]], [m[0], m[1] + 0.035, m[2]], 0x22201e);
            }
        last = [X, Z];
      }
    }
  }
  // Edges where two-wheelers stand: shopfronts, or the long side of a home.
  function parking(b) {
    const { edges, style } = frame(b);
    if (edges.some((e) => e.front)) return edges.filter((e) => e.front);
    return edges.length && (style === "colony" || style === "old" || style === "basti") ? [edges.reduce((a, e) => (e.l > a.l ? e : a))] : [];
  }
  return { shell, detail, poles, parking };
}

// Real names on one shared texture per tile, so a bazaar costs one draw call.
export function signboards(scene, limit) {
  const W = 320, H = 64, COLUMNS = 4, list = [];
  return {
    add(text, x, y, z, nx, nz, w, h, color) {
      if (list.length < limit && w > 0.8) list.push({ text, x, y, z, nx, nz, w, h, color });
    },
    flush() {
      if (!list.length) return;
      const rows = Math.ceil(list.length / COLUMNS), canvas = document.createElement("canvas");
      canvas.width = W * COLUMNS;
      canvas.height = H * rows;
      const ctx = canvas.getContext("2d"), pos = [], uv = [];
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "bold 36px 'Nirmala UI', 'Noto Sans Devanagari', Arial, sans-serif";
      list.forEach(({ text, x, y, z, nx, nz, w, h, color }, i) => {
        const left = (i % COLUMNS) * W, top = Math.floor(i / COLUMNS) * H,
          light = (color >> 16) * 0.3 + ((color >> 8) & 255) * 0.59 + (color & 255) * 0.11 > 150;
        ctx.fillStyle = "#" + color.toString(16).padStart(6, "0");
        ctx.fillRect(left, top, W, H);
        ctx.fillStyle = light ? "#7a1717" : "#fff6da";
        // Undo the stretch of a board that is wider or narrower than its cell.
        const squash = (w / h) / (W / H);
        ctx.save();
        ctx.translate(left + W / 2, top + H / 2 + 2);
        ctx.scale(1 / squash, 1);
        ctx.fillText(text, 0, 0, W * squash - 16);
        ctx.restore();
        const u0 = left / canvas.width, u1 = (left + W) / canvas.width, v1 = 1 - top / canvas.height, v0 = 1 - (top + H) / canvas.height;
        for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) {
          pos.push(x + (nz * a * w) / 2, y + (b * h) / 2, z - (nx * a * w) / 2);
          uv.push(a < 0 ? u0 : u1, b < 0 ? v0 : v1);
        }
      });
      const map = new T.CanvasTexture(canvas), g = new T.BufferGeometry();
      map.colorSpace = T.SRGBColorSpace;
      map.anisotropy = 4;
      g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
      g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
      g.computeVertexNormals();
      const mesh = new T.Mesh(g, glow(new T.MeshStandardMaterial({ map, roughness: 0.7, emissive: 0xffffff, emissiveMap: map }), 0, 0.6));
      mesh.userData.board = true;
      scene.add(mesh);
      list.length = 0;
    },
  };
}

// A spray of small leaves with a solid corner for the trunk to sample.
function foliage() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext("2d");
  for (let i = 0; i < 150; i++) {
    const a = hash(i, 1) * 6.283, r = Math.sqrt(hash(i, 2)) * 54, l = 58 + 42 * hash(i, 3);
    ctx.fillStyle = `hsl(${70 + 24 * hash(i, 4)} 22% ${l}%)`;
    ctx.beginPath();
    ctx.ellipse(64 + Math.cos(a) * r, 64 + Math.sin(a) * r, 9, 4, hash(i, 5) * 3.14, 0, 6.283);
    ctx.fill();
  }
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 116, 12, 12);
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  return map;
}

// Trees at mapped crown positions and heights. The species are a guess.
export function grove(wind) {
  const material = new T.MeshStandardMaterial({
    map: foliage(), vertexColors: true, roughness: 0.95, alphaTest: 0.4, side: T.DoubleSide,
  });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uWind = wind;
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nuniform float uWind;")
      .replace("#include <begin_vertex>", `#include <begin_vertex>
        #ifdef USE_INSTANCING
        transformed.xz += vec2(sin(uWind * 1.4 + instanceMatrix[3].x), cos(uWind * 1.1 + instanceMatrix[3].z)) * 0.02 * transformed.y * transformed.y;
        #endif`);
    // Light both faces of a leaf card like the rounded crown it belongs to.
    shader.fragmentShader = shader.fragmentShader.replace("#include <normal_fragment_begin>",
      T.ShaderChunk.normal_fragment_begin.replace("gl_FrontFacing ? 1.0 : - 1.0", "1.0"));
  };
  // Unit trees one metre tall and about one metre across, scaled per instance.
  function plant([tall, thick], blobs) {
    const pos = [], normal = [], color = [], uv = [], col = new T.Color(0x5b4634);
    const trunk = new T.CylinderGeometry(thick * 0.55, thick, tall, 5, 1, true).translate(0, tall / 2, 0).toNonIndexed();
    pos.push(...trunk.attributes.position.array);
    normal.push(...trunk.attributes.normal.array);
    for (let i = 0; i < pos.length / 3; i++) color.push(col.r, col.g, col.b), uv.push(0.04, 0.04);
    const spin = new T.Matrix4(), corner = new T.Vector3();
    for (const [n, [cx, cy, cz, r, high, size, tint]] of blobs.entries())
      for (let i = 0, count = Math.round(70 * r); i < count; i++) {
        // Even directions over a sphere, pushed in and out so the edge is ragged.
        const y = 1 - (2 * (i + 0.5)) / count, a = i * 2.39996 + n, w = Math.sqrt(1 - y * y), deep = 0.5 + 0.5 * hash(i, n, 7),
          mx = cx + Math.cos(a) * w * r * deep, my = cy + y * high * deep, mz = cz + Math.sin(a) * w * r * deep;
        spin.makeRotationFromEuler(new T.Euler(hash(i, n, 8) * 6.28, hash(i, n, 9) * 6.28, 0));
        const s = size * (0.8 + 0.5 * hash(i, n, 10)),
          shade = (0.42 + 0.62 * Math.max(0, Math.min(1, (my - 0.3) / 0.6))) * (0.85 + 0.3 * hash(i, n, 11));
        col.set(tint);
        for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) {
          corner.set(u - 0.5, v - 0.5, 0).applyMatrix4(spin).multiplyScalar(s);
          pos.push(mx + corner.x, my + corner.y * 0.8, mz + corner.z);
          const l = Math.hypot(mx, my - 0.5, mz) || 1;
          normal.push(mx / l, (my - 0.5) / l + 0.35, mz / l);
          color.push(col.r * shade, col.g * shade, col.b * shade);
          uv.push(u, v);
        }
      }
    const g = new T.BufferGeometry();
    for (const [name, list, size] of [["position", pos, 3], ["normal", normal, 3], ["color", color, 3], ["uv", uv, 2]])
      g.setAttribute(name, new T.Float32BufferAttribute(list, size));
    return g;
  }
  const kinds = [
    // Neem and similar: broad, layered crown.
    [plant([0.6, 0.03], [[0.06, 0.66, 0.04, 0.4, 0.28, 0.3, 0x6f8f4a], [-0.2, 0.76, -0.12, 0.26, 0.2, 0.26, 0x7f9f52], [0.2, 0.55, -0.18, 0.24, 0.16, 0.25, 0x5f8242]]), 0.8],
    // Peepal and gulmohar: rounder, fresher green.
    [plant([0.55, 0.04], [[0, 0.66, 0, 0.42, 0.33, 0.32, 0x86a24a], [0.2, 0.5, 0.18, 0.24, 0.18, 0.26, 0x6f913f]]), 0.95],
    // Ashoka: a narrow column, common along walls and drives.
    [plant([0.3, 0.03], [[0, 0.55, 0, 0.32, 0.45, 0.3, 0x557a40]]), 0.42],
  ];
  const bush = plant([0.3, 0.06], [[0, 0.5, 0, 0.44, 0.42, 0.34, 0x6d8f45], [0.16, 0.36, 0.12, 0.3, 0.3, 0.3, 0x5a7d3a]]);
  const matrix = new T.Matrix4(), turn = new T.Quaternion(), up = new T.Vector3(0, 1, 0), tint = new T.Color();
  // Bushes: x, foot, z, radius and height of each.
  function shrubs(list) {
    const mesh = new T.InstancedMesh(bush, material, list.length);
    list.forEach(([x, y, z, r, h], k) => {
      matrix.compose(new T.Vector3(x, y, z), turn.setFromAxisAngle(up, hash(x, z, 3) * 6.283), new T.Vector3(r * 2.1, h * 1.08, r * 2.1));
      mesh.setMatrixAt(k, matrix);
      const g = 0.8 + 0.4 * hash(x, z, 4);
      mesh.setColorAt(k, tint.setRGB(g * (0.9 + 0.25 * hash(x, z, 5)), g, g * 0.9));
    });
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.computeBoundingSphere();
    return mesh;
  }
  const trees = (flat, ox, oz) => {
    const lists = kinds.map(() => []);
    for (let k = 0; k < flat.length; k += 3) {
      const x = ox + flat[k] / 10, z = oz + flat[k + 1] / 10, r = hash(x, z, 1);
      lists[r < 0.55 ? 0 : r < 0.9 ? 1 : 2].push([x, z, flat[k + 2]]);
    }
    return lists.flatMap((list, i) => {
      if (!list.length) return [];
      const [geometry, spread] = kinds[i], mesh = new T.InstancedMesh(geometry, material, list.length);
      list.forEach(([x, z, h], k) => {
        const wide = Math.min(11, h * spread * (0.85 + 0.4 * hash(x, z, 2)));
        matrix.compose(new T.Vector3(x, 0, z), turn.setFromAxisAngle(up, hash(x, z, 3) * 6.283), new T.Vector3(wide, h, wide));
        mesh.setMatrixAt(k, matrix);
        const g = 0.82 + 0.36 * hash(x, z, 4);
        mesh.setColorAt(k, tint.setRGB(g * (0.92 + 0.2 * hash(x, z, 5)), g, g * 0.92));
      });
      mesh.computeBoundingSphere();
      return mesh;
    });
  };
  return Object.assign(trees, { shrubs });
}
