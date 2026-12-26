import * as T from "./node_modules/three/build/three.module.js";
import { pack } from "./buffers.js";
import { hash } from "./kit.js";
import { cladding } from "./vijaynagar.js";

// Roadsides generated along every main road: kerbs, paved footpaths, medians
// with railings, and two-wheelers parked at shops. Kerb colours, railings and
// parking follow street photos of October 2025. Widths and positions come from
// rules, not surveys, and nothing is placed where a wall or lane is mapped.
const FOOT = 0.16, MEDIAN = 0.22, KERB = 0.16, RAIL = 1.05,
  YELLOW = 0xe0a318, BLACK = 0x26241f, STEEL = 0x9ca2a4, CONCRETE = 0xb5afa3,
  // Carriageways narrower than this get no kerb or footpath.
  MAIN = 6,
  // Openings in a median for turning: one every EVERY metres, GAP wide.
  EVERY = 220, GAP = 9,
  BODIES = [0x9e3026, 0xf0e9cc, 0x2b4960, 0x5b5f63, 0x1d1d1f, 0x1d1d1f, 0x7a1f2b, 0xc9ced1];

export function roadsides(scene, { quad, ring, paint, layers, nearest, wall, indexWalls, roadsAt, planted, limit, shrubs }) {
  const stone = cladding(scene, { roughness: 0.82 }),
    paving = sheet(scene, new T.MeshStandardMaterial({ map: pavers(), roughness: 0.9, side: T.DoubleSide })),
    bars = sheet(scene, new T.MeshStandardMaterial({
      map: balusters(), alphaTest: 0.4, roughness: 0.45, metalness: 0.5, side: T.DoubleSide,
    })),
    models = [bike(false), bike(true)],
    metal = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.25 });

  // Raised paving in 5 m cells, so a rider or walker can stand on it.
  const raised = new Map(), owned = new Map(),
    cell = (x, z) => Math.floor(x / 5) * 65536 + Math.floor(z / 5);
  function raise(tag, corners, height) {
    for (const id of new Set(corners.map(([x, z]) => cell(x, z)))) {
      if (!raised.has(id)) raised.set(id, []);
      const piece = { corners, height };
      raised.get(id).push(piece);
      if (!owned.has(tag)) owned.set(tag, []);
      owned.get(tag).push([id, piece]);
    }
  }
  function lift(X, Z) {
    for (const { corners, height } of raised.get(cell(X, Z)) || []) {
      let side = 0, inside = true;
      for (let i = 0; inside && i < 4; i++) {
        const [a, b] = corners[i], [c, d] = corners[(i + 1) % 4], turn = Math.sign((c - a) * (Z - b) - (d - b) * (X - a));
        if (turn && side && turn !== side) inside = false;
        side ||= turn;
      }
      if (inside) return height;
    }
    return 0;
  }
  function forget(tag) {
    for (const [id, piece] of owned.get(tag) || []) {
      const list = raised.get(id);
      list.splice(list.indexOf(piece), 1);
      if (!list.length) raised.delete(id);
    }
    owned.delete(tag);
  }

  // Gap from a point on a carriageway's edge to the opposite carriageway.
  function facing(x, z, nx, nz) {
    let best = Infinity;
    for (const s of roadsAt(x, z)) {
      if (!s.dual || Math.abs(s.a * nx + s.d * nz) > 0.42 * s.l) continue;
      const u = x - s.x, w = z - s.z, t = (u * s.a + w * s.d) / (s.l * s.l);
      // Only traffic the other way: the median lies to the right of both.
      if (t < -0.02 || t > 1.02 || s.a * nz - s.d * nx > 0) continue;
      const across = (t * s.a - u) * nx + (t * s.d - w) * nz;
      if (across > 0) best = Math.min(best, across - s.width / 2);
    }
    return best;
  }

  // Kerbs, footpaths and medians of the road pieces inside one block.
  function lay(roads, inside, tag, near) {
    const railings = [];
    for (const { path, width, dual } of roads) {
      if (width < MAIN) continue;
      const marks = [0];
      for (let k = 1; k < path.length; k++) marks.push(marks[k - 1] + Math.hypot(path[k][0] - path[k - 1][0], path[k][1] - path[k - 1][1]));
      const total = marks.at(-1), last = Math.floor(total);
      let leg = 1;
      const at = (s) => {
        s = Math.max(0, Math.min(total, s));
        while (leg > 1 && marks[leg - 1] > s) leg--;
        while (leg < path.length - 1 && marks[leg] < s) leg++;
        const [x, z] = path[leg - 1], [u, v] = path[leg], t = (s - marks[leg - 1]) / (marks[leg] - marks[leg - 1] || 1);
        return [x + (u - x) * t, z + (v - z) * t];
      };
      // What stands beside the road at a distance along it, one metre apart.
      function section(s, side) {
        if (s < 0 || s > last) return null;
        const [x, z] = at(s), [a, b] = at(s - 1.5), [c, d] = at(s + 1.5), l = Math.hypot(c - a, d - b) || 1,
          tx = (c - a) / l, tz = (d - b) / l, nx = -tz * side, nz = tx * side, off = width / 2 + 0.03,
          X = x + nx * off, Z = z + nz * off, out = (w) => [X + nx * w, Z + nz * w];
        if (nearest(X, Z).best < -0.12) return null;
        if (dual && side > 0) {
          const gap = facing(X, Z, nx, nz);
          if (gap < 0.5) return null;
          if (gap < 9) {
            const [mx, mz] = out(gap / 2);
            if (nearest(mx, mz).best < gap / 2 - 0.5 || planted(mx, mz)) return null;
            return { out, far: gap / 2, gap, open: opening(tx, tz, mx, mz), kind: "median",
              // One of the two sides draws what stands on the centre line.
              first: tx * 0.38 + tz * 0.92 > 0 };
          }
        }
        // Beyond a wide divider the railing follows this side's own kerb.
        const kind = dual && side > 0 ? "divider" : "foot";
        for (const w of width >= 9 ? [2, 1.5, 1] : [1.5, 1]) {
          const [fx, fz] = out(w), [mx, mz] = out(w / 2);
          if (nearest(fx, fz).best > w - 0.35 && !wall(fx, fz, 0.25) && !wall(mx, mz, 0.25)) return { out, far: w, kind, open: kind === "divider" && opening(tx, tz, X, Z) };
        }
        return null;
      }
      const opening = (tx, tz, X, Z) => {
        const along = Math.abs(tx) > Math.abs(tz) ? X : Z;
        return along - Math.floor(along / EVERY) * EVERY < GAP;
      };
      const alike = (a, b) => a && b && a.kind === b.kind && a.open === b.open;
      for (let k = 1; k < path.length; k++) {
        if (!near(path[k - 1], path[k])) continue;
        for (const side of [-1, 1]) {
          const first = Math.ceil(marks[k - 1]), end = Math.min(last, Math.ceil(marks[k]));
          let a, b;
          for (let s = first; s < end; s++) {
            if (!inside(...at(s + 0.5))) {
              b = undefined;
              continue;
            }
            a = b === undefined ? section(s, side) : b;
            b = section(s + 1, side);
            if (alike(a, b)) piece(a, b, s, !alike(section(s - 1, side), a), !alike(b, section(s + 2, side)));
          }
        }
      }
    }
    for (const [p, q, y, s] of railings) railing(p, q, y, s);

    function piece(a, b, s, starts, ends) {
      const lid = (w0, w1, y) => [a.out(w0), b.out(w0), b.out(w1 ?? b.far), a.out(w1 ?? a.far)].map(([x, z]) => [x, y, z]);
      if (a.open) {
        paint(layers.ASPHALT);
        quad(...lid(-0.05, undefined, 0.028), 0xa1a0a1);
        return;
      }
      const median = a.kind === "median", y = median ? MEDIAN : FOOT, color = s % 2 ? BLACK : YELLOW,
        top = lid(0, KERB, y);
      stone.quad(...lid(0, 0, 0).slice(0, 2), top[1], top[0], color);
      stone.quad(...top, color);
      raise(tag, [a.out(0), b.out(0), b.out(b.far), a.out(a.far)], y);
      const fill = lid(KERB, undefined, y - 0.01);
      if (!median) {
        paving.quad(fill, [[s, 0], [s + 1, 0], [s + 1, b.far], [s, a.far]]);
        stone.quad(fill[3], fill[2], [fill[2][0], 0, fill[2][2]], [fill[3][0], 0, fill[3][2]], CONCRETE);
      } else if (a.gap < 2) stone.quad(...fill, CONCRETE);
      else {
        paint(layers.PLASTER);
        quad(...fill, 0x7f8455);
      }
      for (const [on, end] of [[starts, a], [ends, b]])
        if (on) {
          const [p, q] = [end.out(0), end.out(end.far)];
          stone.quad([p[0], 0, p[1]], [q[0], 0, q[1]], [q[0], y, q[1]], [p[0], y, p[1]], median ? color : CONCRETE);
        }
      if (a.kind === "foot") return;
      // One railing in a narrow median, one along each kerb of a wide one.
      const single = median && a.gap < 3, w = (e) => (single ? e.far : 0.45), p = a.out(w(a)), q = b.out(w(b));
      if ((!single || a.first) && [p, q].every(([x, z]) => nearest(x, z).best > 0.28 && !wall(x, z, 0.3))) railings.push([p, q, y, s]);
      if (median && !single && a.first && s % 2 === 0) {
        const [x, z] = a.out(a.far), r = 0.45 + 0.4 * hash(x, z, 21);
        if (hash(x, z, 20) < 0.8 && !wall(x, z, 0.9)) {
          bushes.push([x, y, z, r, r * 1.75]);
        }
      }
    }
  }
  function railing(p, q, y, s) {
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = (-(q[1] - p[1]) / l) * 0.025, nz = ((q[0] - p[0]) / l) * 0.025,
      up = (v, h) => [v[0], h, v[1]];
    bars.quad([up(p, y), up(q, y), up(q, y + RAIL), up(p, y + RAIL)], [[s, 0], [s + 1, 0], [s + 1, 1], [s, 1]]);
    for (const h of [y + 0.12, y + RAIL - 0.05]) {
      stone.quad(up(p, h), up(q, h), up(q, h + 0.05), up(p, h + 0.05), STEEL);
      stone.quad([p[0] - nx, h + 0.05, p[1] - nz], [q[0] - nx, h + 0.05, q[1] - nz],
        [q[0] + nx, h + 0.05, q[1] + nz], [p[0] + nx, h + 0.05, p[1] + nz], STEEL);
    }
    if (s % 2 === 0) stone.solid([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [p[0] + i * 0.03, p[1] + j * 0.03]), RAIL + 0.06, STEEL, y);
  }

  // Two-wheelers standing in front of shops, nose to the wall where there is
  // room and along it where there is not.
  function park(edges, inside, tag) {
    const spots = [];
    for (const { x, z, u, v, l, nx, nz, front } of edges) {
      if (l < 2.4) continue;
      const tx = (u - x) / l, tz = (v - z) / l;
      let next = 0.7;
      while (next < l - 0.6) {
        const s = next, group = Math.floor(s / 4.2);
        next += 0.78;
        // Homes have one at the door, shops a row with gaps to walk through.
        if (front ? hash(x + group * 3.7, z, 31) > 0.62 : group || s > 1 || hash(x, z, 32) > 0.3) continue;
        for (const [away, square] of [[1.5, true], [0.95, false]]) {
          const X = x + tx * s + nx * away, Z = z + tz * s + nz * away, { best, road } = nearest(X, Z),
            // Walkers use the first metre beside a main road.
            keep = (square ? 0.95 : 0.4) + (road?.width >= MAIN ? 0.95 : 0.15);
          if (!inside(X, Z) || best < keep) continue;
          const swing = (hash(X, Z, 33) - 0.5) * 0.3, [fx, fz] = square ? [-nx, -nz] : [tx, tz],
            dx = fx * Math.cos(swing) - fz * Math.sin(swing), dz = fx * Math.sin(swing) + fz * Math.cos(swing);
          if ([-0.8, 0, 0.8].some((d) => wall(X + dx * d, Z + dz * d, 0.3) || nearest(X + dx * d, Z + dz * d).best < 0.3)) continue;
          if (spots.some((o) => Math.hypot(o.X - X, o.Z - Z) < 0.7)) continue;
          spots.push({ X, Z, dx, dz });
          if (!square) next += 1.3;
          break;
        }
      }
    }
    // Thin a crowded bazaar evenly instead of leaving its far end empty.
    const share = Math.min(1, limit / spots.length),
      kept = spots.filter((_, i) => Math.floor((i + 1) * share) > Math.floor(i * share)),
      kinds = [[], []], solid = [];
    for (const spot of kept) kinds[hash(spot.X, spot.Z, 34) < 0.55 ? 0 : 1].push(spot);
    const matrix = new T.Matrix4(), turn = new T.Quaternion(), up = new T.Vector3(0, 1, 0), lean = new T.Quaternion(),
      size = new T.Vector3(1, 1, 1), ahead = new T.Vector3(0, 0, 1), tint = new T.Color();
    kinds.forEach((list, kind) => {
      if (!list.length) return;
      const mesh = new T.InstancedMesh(models[kind], metal, list.length);
      list.forEach(({ X, Z, dx, dz }, i) => {
        turn.setFromAxisAngle(up, Math.atan2(-dx, -dz)).multiply(lean.setFromAxisAngle(ahead, 0.13));
        mesh.setMatrixAt(i, matrix.compose(new T.Vector3(X, lift(X, Z), Z), turn, size));
        mesh.setColorAt(i, tint.set(BODIES[Math.floor(hash(X, Z, 35) * BODIES.length)]));
        solid.push(X - dx * 0.75, 0, Z - dz * 0.75, X + dx * 0.75, 0, Z + dz * 0.75, X, 1, Z);
      });
      scene.add(mesh);
    });
    indexWalls(solid, tag);
  }
  const bushes = [];
  function flush(tag) {
    if (bushes.length) {
      scene.add(shrubs(bushes));
      indexWalls(bushes.flatMap(([x, , z, r]) => [x - r * 0.7, 0, z, x + r * 0.7, 0, z, x, 1, z]), tag);
      bushes.length = 0;
    }
    stone.flush();
    paving.flush();
    bars.flush((list) => indexWalls(list, tag));
  }
  return { lay, park, flush, lift, raise, forget };
}

// Quads that share one repeating texture.
function sheet(scene, material) {
  const pos = [], uv = [];
  return {
    quad(p, t) {
      for (const i of [0, 1, 2, 0, 2, 3]) pos.push(...p[i]), uv.push(...t[i]);
    },
    flush(each) {
      if (!pos.length) return;
      each?.(pos);
      const g = new T.BufferGeometry();
      g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
      g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
      g.computeVertexNormals();
      scene.add(new T.Mesh(pack(g), material));
      pos.length = uv.length = 0;
    },
  };
}
function texture(size, draw) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  draw(canvas.getContext("2d"));
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.anisotropy = 8;
  return map;
}
// One square metre of interlocking concrete pavers in a basket weave.
const pavers = () => texture(256, (ctx) => {
  ctx.fillStyle = "#4d463d";
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 4; j++)
      for (let k = 0; k < 2; k++) {
        const r = hash(i + k * 5, j, 41), red = (i + j) % 4 === 0, l = (red ? 34 : 44) + r * 8;
        ctx.fillStyle = red ? `hsl(16 24% ${l}%)` : `hsl(38 9% ${l}%)`;
        if ((i + j) % 2) ctx.fillRect(i * 64 + 1.5, j * 64 + k * 32 + 1.5, 61, 29);
        else ctx.fillRect(i * 64 + k * 32 + 1.5, j * 64 + 1.5, 29, 61);
      }
});
// One metre of slanted railing bars on a clear ground.
const balusters = () => texture(256, (ctx) => {
  ctx.strokeStyle = "#a2a8aa";
  ctx.lineWidth = 9;
  for (let i = -1; i < 7; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 42.67, 240);
    ctx.lineTo(i * 42.67 + 32, 0);
    ctx.stroke();
  }
});

// A scooter or motorbike as one light mesh, nose towards -z. White parts take
// the colour of each instance.
function bike(motor) {
  const pos = [], normal = [], color = [], tint = new T.Color(),
    PAINT = 0xffffff, DARK = 0x1c1c1c, METAL = 0x8d9294, LAMP = 0xd8d2bd;
  function add(shape, hex, x, y, z, rx = 0, rz = 0) {
    const g = shape.rotateZ(rz).rotateX(rx).translate(x, y, z).toNonIndexed();
    pos.push(...g.attributes.position.array);
    normal.push(...g.attributes.normal.array);
    tint.set(hex);
    for (let i = 0; i < g.attributes.position.count; i++) color.push(tint.r, tint.g, tint.b);
  }
  const box = (hex, x, y, z, w, h, d, rx) => add(new T.BoxGeometry(w, h, d), hex, x, y, z, rx),
    r = motor ? 0.3 : 0.23;
  for (const z of [-0.64, 0.62]) {
    add(new T.CylinderGeometry(r, r, 0.09, 12), DARK, 0, r, z, 0, Math.PI / 2);
    add(new T.CylinderGeometry(r * 0.55, r * 0.55, 0.1, 8), METAL, 0, r, z, 0, Math.PI / 2);
  }
  if (motor) {
    box(PAINT, 0, 0.84, -0.16, 0.26, 0.2, 0.46, 0.12);
    box(DARK, 0, 0.83, 0.42, 0.24, 0.09, 0.72, -0.06);
    box(PAINT, 0, 0.7, 0.5, 0.2, 0.14, 0.44, -0.12);
    box(METAL, 0, 0.42, 0, 0.24, 0.32, 0.4);
    box(METAL, 0.16, 0.3, 0.42, 0.08, 0.08, 0.75, 0.08);
    box(DARK, 0, 0.62, -0.05, 0.08, 0.1, 0.8, 0.25);
  } else {
    box(PAINT, 0, 0.62, -0.5, 0.36, 0.66, 0.07, -0.2);
    box(PAINT, 0, 0.29, -0.12, 0.32, 0.07, 0.62);
    box(PAINT, 0, 0.56, 0.42, 0.34, 0.36, 0.74, -0.08);
    box(DARK, 0, 0.8, 0.34, 0.3, 0.1, 0.72, -0.04);
    box(DARK, 0, 0.32, 0.42, 0.2, 0.2, 0.5);
  }
  box(METAL, 0, 0.62, -0.57, 0.06, 0.72, 0.06, -0.3);
  box(PAINT, 0, motor ? 0.62 : 0.48, -0.66, 0.13, 0.04, 0.4);
  box(motor ? DARK : PAINT, 0, 0.98, -0.5, 0.2, 0.16, 0.14);
  box(LAMP, 0, 0.98, -0.58, 0.14, 0.1, 0.03);
  box(DARK, 0, 1.03, -0.42, 0.64, 0.035, 0.04);
  for (const s of [-1, 1]) {
    box(METAL, s * 0.27, 1.15, -0.43, 0.02, 0.2, 0.02);
    box(DARK, s * 0.29, 1.26, -0.43, 0.13, 0.08, 0.02);
  }
  box(0xa0140c, 0, 0.72, 0.82, 0.14, 0.07, 0.04);
  box(0xf0ede2, 0, 0.52, 0.86, 0.2, 0.13, 0.02);
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new T.Float32BufferAttribute(normal, 3));
  g.setAttribute("color", new T.Float32BufferAttribute(color, 3));
  return g;
}
