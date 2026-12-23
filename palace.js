// Rajwada gate passage and inner courtyard, in the palace's local frame:
// the facade faces +x at x = 15 and the gateway is centred on z = 0.
// Each range follows the courtyard Street View panorama (May 2015, pano
// SGNTg_9ZRToAAAQfDS0PhQ): grey stone cusped arcades on the gate side, a
// cream plastered range to the south, the banded-arch darbar hall to the
// west and a lower white range to the north. Measurements are estimates;
// see RAJWADA.md.
export const COURT = { x0: -31, x1: -3, half: 14, passage: 2.9 };

export function courtyard({ block, face, ring, vertices, paint, layers, ledge }) {
  const { STONE, PLASTER } = layers;
  const greyStone = 0x9c978d, darkStone = 0x77726a, trimStone = 0xb8b2a5, cream = 0xfff6dc,
    white = 0xfffcf4, rose = 0xc8a898, red = 0xa86a58, timber = 0x8a5434, dark = 0x17110e,
    paving = 0xa67c68, terracotta = 0xb4603e, leaf = 0x3f7a36;
  const quad = (a, b, c, d, col) => (face(a, b, c, col), face(a, c, d, col));

  // Fill between an arch and its lintel. `amp` scallops the intrados into
  // cusps (0 gives a plain round arch); `band` alternates voussoir colours.
  function spandrel(z, y, w, h, top, c, amp = 0.09, band = 0) {
    const r = w / 2, n = 24;
    const at = (i) => {
      const a = (i / n) * Math.PI,
        lobe = 1 - amp * Math.abs(Math.sin(a * 3.5));
      return [0.02, y + h - r + r * lobe * Math.sin(a), z + r * lobe * Math.cos(a)];
    };
    for (let i = 0; i < n; i++) {
      const p = at(i), q = at(i + 1),
        col = band && Math.floor(i / 3) % 2 ? band : c;
      quad(p, q, [0.02, top, q[2]], [0.02, top, p[2]], col);
    }
  }
  function column(z, y, h, c) {
    ring(-0.3, z, y, 0.26, [[0, 1.3], [0.25, 1.3], [0.3, 1], [h - 0.4, 0.9], [h - 0.3, 1.4], [h, 1.5], [h, 0]], c, 10);
  }
  function balustrade(length, y, c) {
    block(0.05, 0, 0.16, length, y + 0.9, 0.1, c);
    block(0.05, 0, 0.2, length, y, 0.12, c);
    for (let z = -length / 2 + 0.15; z < length / 2; z += 0.3) block(0.05, z, 0.09, 0.09, y + 0.12, 0.78, c);
  }

  // Arcade storeys shared by the gate and darbar ranges: open bays with a
  // dark recess behind, piers or columns between and a chhajja above.
  function arcade(length, bays, y, h, c, opts) {
    const bay = length / bays, { gap = 0, amp, band, columns, rail } = opts;
    for (const [a, b] of gap && y === 0 ? [[-length / 2, -gap], [gap, length / 2]] : [[-length / 2, length / 2]])
      block(-2.6, (a + b) / 2, 0.2, b - a, y, h, dark);
    for (let k = 0; k <= bays; k++) {
      const z = -length / 2 + k * bay;
      if (gap && Math.abs(z) < gap + 0.3) continue;
      if (columns) column(z, y, h * 0.62, c);
      else block(-0.25, z, 0.6, 0.6, y, h * 0.62, c);
    }
    for (let k = 0; k < bays; k++) {
      const z = -length / 2 + (k + 0.5) * bay;
      if (gap && Math.abs(z) < gap) {
        if (y === 0) block(-0.2, z, 0.5, gap * 2, 3.7, h - 3.7, c);
        continue;
      }
      spandrel(z, y, bay - 0.25, h * 0.88, y + h, c, amp, band);
      if (rail) balustrade(bay - 0.3, y, c);
    }
    // Ceiling of the arcade and the sunshade at its top.
    block(-1.3, 0, 2.6, length, y + h - 0.12, 0.12, c);
    paint(PLASTER);
    block(0.35, 0, 0.9, length, y + h - 0.1, 0.12, timber);
    paint(STONE);
  }

  // One range in canonical form: front plane at x = 0 facing +x, running
  // along z, building mass behind. `gap` leaves a passage through the middle.
  function range(cx, cz, angle, length, bays, style, gap = 0) {
    const start = vertices.length, bay = length / bays;
    if (style === "gate") {
      // Grey dressed stone, three tiers of cusped arcades (east side).
      paint(STONE);
      for (const [a, b] of gap ? [[-length / 2, -gap], [gap, length / 2]] : [[-length / 2, length / 2]])
        block(-5, (a + b) / 2, 4.6, b - a, 0, 12.6, greyStone);
      block(-1.4, 0, 2.8, length, 12.6, 0.4, greyStone);
      for (const [i, y] of [0, 4.2, 8.4].entries())
        arcade(length, bays, y, 4.2, i ? greyStone : darkStone, { gap: i ? 0 : gap, amp: 0.12, band: trimStone, rail: i > 0 });
      block(-1.3, 0, 2.6, length, 12.6, 0.1, greyStone);
    } else if (style === "darbar") {
      // Darbar hall (west): round arches with red and grey banded
      // voussoirs on columns, raised on a stepped plinth; balcony above.
      paint(STONE);
      block(-5.2, 0, 4.4, length, 0, 10.8, rose);
      block(-1.3, 0, 2.6, length, 0, 0.9, darkStone);
      for (let s = 0; s < 3; s++) block(0.6 - s * 0.45, 0, 0.45, length - 2, 0, 0.3 * (s + 1), darkStone);
      arcade(length, bays, 0.9, 4.6, rose, { amp: 0, band: red, columns: true });
      arcade(length, bays, 5.5, 4.4, rose, { amp: 0, band: red, columns: true, rail: true });
      block(-1.4, 0, 2.8, length, 9.9, 0.9, rose);
      block(0.2, 0, 0.5, length, 10.4, 0.18, red);
      paint(PLASTER);
      // Two white projecting jharokhas on the upper floor.
      for (const z of [-length / 4, length / 4]) {
        block(0.55, z, 1.1, 2.2, 5.6, 0.25, white);
        for (const s of [-1, 1]) block(0.95, z + s * 0.95, 0.12, 0.12, 5.85, 2.1, white);
        block(1.0, z, 0.1, 1.9, 5.85, 0.75, white);
        block(0.95, z, 0.1, 1.9, 6.6, 0.12, white);
        block(0.55, z, 1.3, 2.5, 7.95, 0.22, white);
        ring(0.55, z, 8.17, 0.7, [[0, 1], [0.35, 0.7], [0.55, 0.15], [0.6, 0]], white, 10);
      }
      // Benches and potted plants along the plinth.
      paint(STONE);
      for (let z = -length / 2 + 2.6; z < length / 2 - 1; z += 4.6) {
        block(2.1, z, 0.5, 1.8, 0.35, 0.09, 0xe2ddd2);
        for (const s of [-0.7, 0.7]) block(2.1, z + s, 0.4, 0.12, 0, 0.35, 0xe2ddd2);
      }
      for (let z = -length / 2 + 1.2; z < length / 2; z += 1.5) {
        ring(1.15, z, 0, 0.2, [[0, 0.75], [0.3, 1], [0.32, 0]], terracotta, 7);
        ring(1.15, z, 0.3, 0.26, [[0, 1], [0.35, 0.4], [0.45, 0]], leaf, 6);
      }
    } else if (style === "plaster") {
      // Cream lime-plastered range (south): two storeys of round-headed
      // openings, a plain string course and flat parapet.
      paint(PLASTER);
      block(-2.6, 0, 5.2, length, 0, 8.6, cream);
      block(0.12, 0, 0.3, length, 0, 0.45, 0xd8cba8);
      ledge(0.1, 0, length, 4.35, cream);
      block(0.05, 0, 0.2, length, 8.6, 0.7, cream);
      for (let k = 0; k <= bays; k++) block(0.12, -length / 2 + k * bay, 0.24, 0.5, 0.45, 8.15, 0xf1e6c8);
      for (let k = 0; k < bays; k++) {
        const z = -length / 2 + (k + 0.5) * bay;
        for (const [y, w, h] of [[0.45, 1.35, 2.6], [5.1, 1.15, 2]]) {
          block(0.03, z, 0.06, w + 0.3, y - 0.08, 0.08, 0xd8cba8);
          spandrel(z, y, w, h, y + h, dark, 0);
          quad([0.04, y, z - w / 2], [0.04, y, z + w / 2], [0.04, y + h - w / 2, z + w / 2], [0.04, y + h - w / 2, z - w / 2], dark);
        }
      }
    } else {
      // North range: lower white-plastered wall with small punched windows.
      paint(PLASTER);
      block(-2.6, 0, 5.2, length, 0, 9.4, white);
      block(0.05, 0, 0.2, length, 9.4, 0.4, white);
      for (let k = 0; k < bays; k++) {
        const z = -length / 2 + (k + 0.5) * bay;
        for (const [y, h] of [[1.2, 1.4], [4.6, 1.1], [7.4, 0.8]])
          if ((k + y) % 3 > 0.5) {
            block(0.04, z, 0.08, 0.95, y - 0.12, h + 0.24, 0xe9e2d0);
            block(0.06, z, 0.08, 0.7, y, h, dark);
          }
      }
    }
    const c = Math.cos(angle), s = Math.sin(angle);
    for (let i = start; i < vertices.length; i += 3) {
      const u = vertices[i], v = vertices[i + 2];
      vertices[i] = cx + u * c - v * s;
      vertices[i + 2] = cz + u * s + v * c;
    }
  }

  const { x0, x1, half, passage } = COURT, mid = (x0 + x1) / 2, span = x1 - x0;
  paint(STONE);
  block(mid, 0, span, half * 2, 0, 0.06, paving);
  for (let x = x0 + 1.6; x < x1; x += 1.6) block(x, 0, 0.04, half * 2, 0.06, 0.004, 0x8c6656);
  for (let z = -half + 2.4; z < half; z += 2.4) block(mid, z, span, 0.04, 0.06, 0.004, 0x8c6656);
  // Passage floor and timber ceiling through the gate block.
  block(6.3, 0, 18.6, passage * 2, 0, 0.06, paving);
  paint(PLASTER);
  block(6.3, 0, 18.6, passage * 2, 5.6, 0.3, timber);
  for (let x = -2.5; x < 15; x += 1.6) block(x, 0, 0.22, passage * 2, 5.4, 0.2, dark);
  range(x0, 0, 0, half * 2, 7, "darbar");
  // The side ranges run on under the corners so no sky shows between wings.
  range(mid, -half, Math.PI / 2, span + 14, 10, "north");
  range(mid, half, -Math.PI / 2, span + 14, 10, "plaster");
  range(x1, 0, Math.PI, half * 2, 7, "gate", passage);
  // Raised stone platform with a potted tulsi in front of the south range.
  paint(STONE);
  block(mid + 2, half - 4.2, 1.8, 1.2, 0, 0.55, 0xb88a72);
  ring(mid + 2, half - 4.2, 0.55, 0.22, [[0, 0.75], [0.3, 1], [0.32, 0]], terracotta, 7);
  ring(mid + 2, half - 4.2, 0.85, 0.24, [[0, 1], [0.4, 0.3], [0.5, 0]], leaf, 6);
}

// True where the passage or courtyard floor is, in world coordinates.
export function insidePalace(X, Z, gateZ) {
  const z = Z - gateZ, { x0, x1, half, passage } = COURT;
  return (X > -3.2 && X < 15.7 && Math.abs(z) < passage - 0.3) ||
    (X > x0 + 3.4 && X < x1 && Math.abs(z) < half - 2.4);
}
