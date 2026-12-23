// Rajwada gate passage and inner courtyard, in the palace's local frame:
// the facade faces +x at x = 15 and the gateway is centred on z = 0.
// Proportions follow public interior views of the chowk: two-storey ranges
// with cusped-arch verandahs below, timber jharokhas above and the Ganesh
// hall on the far side. Measurements are estimates; see RAJWADA.md.
export const COURT = { x0: -31, x1: -3, half: 14, passage: 2.9 };

export function courtyard({ block, arch, face, ring, vertices, paint, layers, windowBay, ledge }) {
  const { STONE, PLASTER } = layers;
  const lime = 0xf0dcb2, sand = 0xcdb592, timber = 0x5a3020, dark = 0x2a1d18,
    saffron = 0xd8742c, floor = 0xb8a88f;
  const quad = (a, b, c, d, col) => (face(a, b, c, col), face(a, c, d, col));

  // Scalloped spandrel filling the space between a cusped arch and its lintel.
  function cusped(z, y, w, h, top, c) {
    const r = w / 2, n = 24;
    const at = (i) => {
      const a = (i / n) * Math.PI,
        lobe = 1 - 0.09 * Math.abs(Math.sin(a * 3.5));
      return [0.02, y + h - r + r * lobe * Math.sin(a), z + r * lobe * Math.cos(a)];
    };
    for (let i = 0; i < n; i++) {
      const p = at(i), q = at(i + 1);
      quad(p, q, [0.02, top, q[2]], [0.02, top, p[2]], c);
    }
  }

  // One range in canonical form: front plane at x = 0 facing +x, running
  // along z, building mass behind. `gap` leaves a passage through the middle.
  function range(cx, cz, angle, length, bays, gap = 0, shrine = false) {
    const start = vertices.length, bay = length / bays;
    paint(PLASTER);
    for (const [a, b] of gap ? [[-length / 2, -gap], [gap, length / 2]] : [[-length / 2, length / 2]])
      block(-4.6, (a + b) / 2, 5, b - a, 0, 9.6, lime);
    block(-1.05, 0, 2.1, length, 4.05, 0.3, timber);
    block(-1.25, 0, 1.6, length, 4.35, 5.25, lime);
    for (let k = 1; k < bays; k++) {
      const z = -length / 2 + k * bay;
      if (gap && Math.abs(z) < gap + 0.3) continue;
      paint(STONE);
      block(-0.25, z, 0.5, 0.5, 0, 0.35, sand);
      block(-0.25, z, 0.38, 0.38, 0.35, 2.55, sand);
      block(-0.25, z, 0.56, 0.56, 2.9, 0.22, sand);
    }
    paint(PLASTER);
    for (let k = 0; k < bays; k++) {
      const z = -length / 2 + (k + 0.5) * bay;
      if (gap && Math.abs(z) < gap) {
        block(-0.2, z, 0.5, gap * 2, 3.7, 0.35, sand);
        continue;
      }
      cusped(z, 0, bay - 0.4, 3.0, 4.05, lime);
      block(0, z, 0.08, bay - 0.4, 3.95, 0.1, sand);
      windowBay(-0.43, z, 5.0, Math.min(1.5, bay * 0.45), 2.5, false, true);
    }
    ledge(0.1, 0, length, 4.35, timber);
    ledge(-0.2, 0, length, 9.45, sand);
    block(-1.25, 0, 1.7, length, 9.6, 0.55, lime);
    for (let z = -length / 2 + 0.4; z < length / 2; z += 0.9)
      block(-0.55, z, 0.3, 0.42, 10.15, 0.42, sand);
    if (shrine) {
      // Ganesh hall: a deeper saffron niche with a brass bell.
      block(-0.9, 0, 0.3, 3.4, 0, 3.6, dark);
      arch(-0.7, 0, 0.35, 2.4, 3.0, saffron);
      block(-0.55, 0, 0.7, 1.1, 0.35, 0.5, 0x9c3a20);
      ring(-0.4, 0, 0.85, 0.42, [[0, 0.9], [0.7, 1], [1.1, 0.55], [1.35, 0]], saffron, 12);
      ring(0.35, 0, 3.05, 0.13, [[0, 0.3], [0.22, 1], [0.3, 0]], 0xc99a48, 10);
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
  block(mid, 0, span, half * 2, 0, 0.06, floor);
  for (let x = x0 + 2; x < x1; x += 2)
    block(x, 0, 0.05, half * 2, 0.06, 0.004, 0x9d8f78);
  // Passage floor and timber ceiling through the gate block.
  block(6.3, 0, 18.6, passage * 2, 0, 0.06, floor);
  paint(PLASTER);
  block(6.3, 0, 18.6, passage * 2, 5.6, 0.3, timber);
  for (let x = -2.5; x < 15; x += 1.6) block(x, 0, 0.22, passage * 2, 5.4, 0.2, dark);
  range(x0, 0, 0, half * 2, 7, 0, true);
  // The side ranges run on under the corners so no sky shows between wings.
  range(mid, -half, Math.PI / 2, span + 14, 9);
  range(mid, half, -Math.PI / 2, span + 14, 9);
  range(x1, 0, Math.PI, half * 2, 7, passage);
  // Tulsi basin at the centre of the chowk.
  paint(STONE);
  ring(mid, 0, 0.06, 1.3, [[0, 1], [0.45, 1], [0.5, 0.86], [0.55, 0]], sand, 8);
  ring(mid, 0, 0.6, 0.38, [[0, 1], [0.7, 0.9], [0.8, 1.2], [0.85, 0]], 0xc4673a, 8);
  ring(mid, 0, 1.45, 0.25, [[0, 1], [0.35, 0]], 0x2f7a3a, 6);
}

// True where the passage or courtyard floor is, in world coordinates.
export function insidePalace(X, Z, gateZ) {
  const z = Z - gateZ, { x0, x1, half, passage } = COURT;
  return (X > -3.2 && X < 15.7 && Math.abs(z) < passage - 0.3) ||
    (X > x0 + 2.4 && X < x1 && Math.abs(z) < half - 2.4);
}
