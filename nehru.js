import { sculptor } from "./monuments.js";
import { tools } from "./vijaynagar.js";

// Jawaharlal Nehru Stadium: open white terraces round three sides and a
// pavilion under a ribbed concrete roof to the south. Outlines are mapped; roofs
// and terraces follow an aerial photo, the porch a visitor's panorama of 2017
// and the painted wall Street View of November 2025. Heights are estimates.
const CREAM = 0xe9e3d3, STEP = [0xe8e4da, 0xd6d1c5], CONCRETE = 0xa9a598, RIB = 0xc2beb0, SLAB = 0x7f7d74, OLIVE = 0x8d9a3c, DARK = 0x2f3335, YELLOW = 0xe6b32e, BLUE = 0x3f86c4, ORANGE = 0xe88a2c, GREEN = 0x3f9a55, WHITE = 0xf2efe6,
  // Field side and outer side of the terraces, from the south-west round to the south-east.
  IN = [[2622.3, 1031], [2621, 1000], [2620, 973], [2618.5, 925], [2632, 903], [2662.6, 884.3], [2690, 878.4], [2702, 878.3], [2736, 885.4], [2765, 900], [2779, 917.6], [2779.6, 970], [2780.4, 1023]],
  OUT = [[2609.4, 1037], [2608, 1004], [2607, 976], [2604.6, 923], [2622.4, 894], [2658.4, 872.4], [2689.4, 867], [2702.4, 866.8], [2739.8, 872.4], [2775.8, 890.7], [2793.6, 916.3], [2794, 972], [2794.5, 1028.6]],
  GAP = 6, ROWS = 11, LOW = 1.3, RISE = 0.5,
  mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

function terraces(k, signs) {
  const { quad, solid, light } = k, { front } = tools(k, signs), up = ([x, z], y) => [x, y, z], top = LOW + ROWS * RISE;
  for (let j = 0; j + 1 < IN.length; j++) {
    // The way in from the north.
    if (j === GAP) continue;
    const a = IN[j], b = IN[j + 1], c = OUT[j + 1], d = OUT[j], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 8));
    const spot = (s, t) => mix(mix(a, b, s), mix(d, c, s), t);
    for (let i = 0; i < n; i++) {
      const s0 = i / n, s1 = (i + 1) / n, aisle = s0 + 1.1 / (n * 8);
      quad(up(spot(s0, 0), 0), up(spot(s1, 0), 0), up(spot(s1, 0), LOW + 0.9), up(spot(s0, 0), LOW + 0.9), i % 2 ? CREAM : 0xdcd5c3);
      for (let q = 0; q < ROWS; q++) {
        const t0 = 0.05 + (q * 0.95) / ROWS, t1 = 0.05 + ((q + 1) * 0.95) / ROWS, y = LOW + q * RISE;
        quad(up(spot(s0, t0), y), up(spot(s1, t0), y), up(spot(s1, t0), y + RISE), up(spot(s0, t0), y + RISE), STEP[1]);
        quad(up(spot(s0, t0), y + RISE), up(spot(s1, t0), y + RISE), up(spot(s1, t1), y + RISE), up(spot(s0, t1), y + RISE), STEP[0]);
        // Stairs between the blocks.
        const m = (t0 + t1) / 2;
        quad(up(spot(s0, t0), y + RISE + 0.02), up(spot(aisle, t0), y + RISE + 0.02), up(spot(aisle, m), y + RISE + 0.02), up(spot(s0, m), y + RISE + 0.02), YELLOW);
      }
      if (i === 0 && j % 3 === 1) light(...up(spot(0.5, 0.95), top + 5));
    }
    // Outer wall, painted in the colours of the flag, with bays and gates.
    const f = front(c, d);
    f.panel(0, f.L, 0, 1.7, 0.02, GREEN);
    f.panel(0, f.L, 1.7, 3.2, 0.02, WHITE);
    f.panel(0, f.L, 3.2, 4.5, 0.02, ORANGE);
    f.panel(0, f.L, 4.5, top + 1, 0.02, CREAM);
    f.box(-0.1, f.L + 0.1, top + 1, 0.2, -0.5, 0.75, 0xcfc8b6);
    quad(f.at(0, top, -0.45), f.at(f.L, top, -0.45), f.at(f.L, top + 1, -0.45), f.at(0, top + 1, -0.45), CREAM);
    const bays = Math.max(1, Math.round(f.L / 5));
    for (let i = 0; i <= bays; i++) f.box((i * f.L) / bays - 0.2, (i * f.L) / bays + 0.2, 0, top + 1, 0, 0.35, 0xd8d0bd);
    if (f.L > 20) {
      const m = f.L / 2, w = 3.2;
      f.box(m - w, m - w + 0.7, 0, 5.4, 0, 1, YELLOW);
      f.box(m + w - 0.7, m + w, 0, 5.4, 0, 1, YELLOW);
      f.box(m - w, m + w, 4.6, 1, 0, 1, YELLOW);
      f.box(m - w - 0.1, m + w + 0.1, 5.6, 0.5, 0, 1.15, BLUE);
      f.panel(m - w + 0.7, m + w - 0.7, 0, 4.6, 0.1, DARK);
      for (let y = 0.3; y < 4.6; y += 0.3) f.box(m - w + 0.7, m + w - 0.7, y, 0.05, 0.1, 0.05, 0x474c4f);
      f.board(`GATE ${j + 1}`, m, 5.1, 2.6, 0.7, 0x24406b, 1.05);
      f.board("इन्दौर रहेगा नं. 1", m > 14 ? m - 9 : 4, 3.85, 7, 0.9, 0xd87a22, 0.42);
    }
  }
  // Ends of the terraces.
  for (const j of [0, GAP, GAP + 1, IN.length - 1]) quad(up(IN[j], 0), up(OUT[j], 0), up(OUT[j], top + 1), up(IN[j], LOW + 0.9), CREAM);
}

// Roof slab with a grid of ribs on top and beams below.
function roof(k, a, b, c, d, y, along, across) {
  const { quad, solid } = k, spot = (s, t) => mix(mix(a, b, s), mix(d, c, s), t);
  solid([a, b, c, d], 0.35, SLAB, y);
  quad(...[a, b, c, d].map(([x, z]) => [x, y - 0.02, z]), 0xcac5b6);
  for (let i = 0; i <= along; i++) { const s = Math.min(1 - 0.018, i / along); solid([spot(s, 0), spot(s + 0.018, 0), spot(s + 0.018, 1), spot(s, 1)], 0.42, RIB, y + 0.32); }
  for (let i = 0; i <= across; i++) { const t = Math.min(0.96, i / across); solid([spot(0, t), spot(1, t), spot(1, t + 0.04), spot(0, t + 0.04)], 0.42, RIB, y + 0.32); }
}

function pavilion(k, signs) {
  const { quad, solid, light } = k, { front } = tools(k, signs), up = ([x, z], y) => [x, y, z];
  const post = ([x, z], y, h, r = 0.28, c = CREAM) => solid([[x - r, z - r], [x + r, z - r], [x + r, z + r], [x - r, z + r]], h, c, y);
  // Curved wings: seats under the roof, rooms and an open deck behind.
  for (const [inner, outer, back] of [
    [[[2641, 1055], [2656, 1063], [2675, 1070], [2697.3, 1073]], [[2633, 1070.5], [2651, 1081], [2673, 1087], [2697.3, 1089]], [[2634, 1089], [2648, 1097], [2671.4, 1106.5], [2697.3, 1110]]],
    [[[2724.7, 1073], [2741, 1068], [2757, 1060]], [[2724.7, 1089], [2747, 1084], [2764, 1076]], [[2724.7, 1107], [2746, 1102.5], [2768, 1093]]],
  ]) for (let j = 0; j + 1 < inner.length; j++) {
    const a = inner[j], b = inner[j + 1], c = outer[j + 1], d = outer[j], e = back[j], g = back[j + 1], foot = (p, q) => mix(p, q, -0.33), a0 = foot(a, d), b0 = foot(b, c);
    roof(k, a, b, c, d, 11.2, 8, 5);
    const edge = front(b, a);
    edge.box(0, edge.L, 10.9, 0.9, 0, 0.25, RIB);
    for (let q = 0; q < 12; q++) {
      const s = (t) => [mix(a0, d, t), mix(b0, c, t)], [p0, p1] = s(q / 13), [q0, q1] = s((q + 1) / 13), y = 1 + q * 0.52;
      quad(up(p0, y), up(p1, y), up(p1, y + 0.52), up(p0, y + 0.52), CONCRETE);
      quad(up(p0, y + 0.52), up(p1, y + 0.52), up(q1, y + 0.52), up(q0, y + 0.52), 0xbab5a6);
      // Rows of seats in blocks of colour.
      const m0 = mix(p0, q0, 0.6), m1 = mix(p1, q1, 0.6);
      for (let u = 0; u < 5; u++) quad(up(mix(m0, m1, u / 5 + 0.02), y + 0.54), up(mix(m0, m1, u / 5 + 0.17), y + 0.54), up(mix(m0, m1, u / 5 + 0.17), y + 0.95), up(mix(m0, m1, u / 5 + 0.02), y + 0.95), [BLUE, YELLOW, WHITE][(u + (q >> 2)) % 3]);
    }
    quad(up(a0, 0), up(b0, 0), up(b0, 1.9), up(a0, 1.9), CREAM);
    for (const [p, q] of [[a0, d], [b0, c]]) quad(up(p, 0), up(q, 0), up(q, 7.2), up(p, 1), CREAM);
    // Back wall of the stand above the deck.
    const wall = front(d, c);
    wall.panel(0, wall.L, 4.4, 11.2, 0, CREAM);
    wall.windows(0.8, wall.L - 0.8, 5.4, 10, 3.2, 3, 0.95, 1.5);
    wall.box(0, wall.L, 8, 0.25, 0, 0.5, OLIVE);
    for (const t of [0.04, 0.5]) { post(mix(mix(a, d, 0.12), mix(b, c, 0.12), t), 2.4, 8.8); }
    // One storey of rooms with the deck on top.
    solid([d, c, g, e], 4.2, CREAM);
    const f = front(e, g), bays = Math.round(f.L / 4.4);
    f.box(-0.1, f.L + 0.1, 4, 0.5, -0.1, 0.7, OLIVE);
    f.box(0, f.L, 4.5, 0.75, -0.2, 0.2, CREAM);
    for (let i = 0; i < bays; i++) {
      const u = (i + 0.5) * (f.L / bays);
      f.panel(u - 1.5, u + 1.5, 0.1, 3, 0.05, i % 3 === 1 ? 0x5c6a72 : DARK);
      if (i % 3 === 1) for (let y = 0.4; y < 3; y += 0.28) f.box(u - 1.5, u + 1.5, y, 0.05, 0.05, 0.04, 0x7a888f);
      f.box(u - 1.7, u + 1.7, 3, 0.14, 0, 0.9, WHITE);
      f.box(u + f.L / bays / 2 - 0.2, u + f.L / bays / 2 + 0.2, 0, 4, 0, 0.45, WHITE);
    }
    light(...f.at(f.L / 2, 3.4, 1.6));
  }
  // The block at the east end.
  const end = [[2757, 1060], [2769.5, 1053.5], [2783, 1074.5], [2769, 1083.5]];
  roof(k, ...end, 10.4, 8, 8);
  solid([end[3], end[2], mix(end[2], end[1], 0.45), mix(end[3], end[0], 0.45)], 10.4, CREAM);
  const side = front(end[3], end[2]);
  side.windows(1, side.L - 1, 1.2, 9.6, 3, 3.1, 0.9, 1.6);
  for (const y of [3.4, 6.7]) side.box(0, side.L, y, 0.3, 0, 0.6, OLIVE);
  for (const p of [end[0], end[1]]) post(mix(p, end[2], 0.05), 0, 10.4, 0.35);

  // Central block: balconies to the field, rooms behind, the tallest roof.
  const x0 = 2697.5, x1 = 2724.5, box = (a, b, c, d) => [[a, c], [b, c], [b, d], [a, d]];
  roof(k, [x0, 1071], [x1, 1071], [x1, 1112], [x0, 1112], 13.2, 10, 14);
  solid(box(x0 + 0.6, x1 - 0.6, 1083, 1111), 13.2, CREAM);
  const field = front([x1 - 0.6, 1083], [x0 + 0.6, 1083]), street = front([x0 + 0.6, 1111], [x1 - 0.6, 1111]);
  for (const y of [0.6, 4.4, 8.4]) {
    field.sheet(0.6, field.L - 0.6, y + 0.2, y + 3.2, 0.06, 0x35505c);
    solid(box(x0 + 0.6, x1 - 0.6, 1073 + y * 0.35, 1083), 0.3, CONCRETE, y - 0.2);
    const rail = front([x1 - 0.6, 1073 + y * 0.35], [x0 + 0.6, 1073 + y * 0.35]);
    rail.box(0, rail.L, y + 0.1, 0.8, -0.15, 0.15, y > 4 ? OLIVE : CREAM);
  }
  for (let i = 0; i <= 4; i++) post([x0 + 0.9 + (i * (x1 - x0 - 1.8)) / 4, 1072.4], 0, 13.2, 0.3, WHITE);
  field.board("JAWAHARLAL NEHRU STADIUM", field.L / 2, 12.5, 18, 1, 0x24406b, 0.3);
  for (const y of [0, 4.4, 8.8]) {
    street.windows(0.8, 7.4, y + 1.1, y + 1.2, 2.2, 3, 0.85, 1.8);
    street.windows(field.L - 7.4, field.L - 0.8, y + 1.1, y + 1.2, 2.2, 3, 0.85, 1.8);
    street.box(0, street.L, y + 3.9, 0.45, 0, 0.8, OLIVE);
  }
  street.sheet(8.4, field.L - 8.4, 0.2, 12.4, 0.1, 0x3b5660);
  for (let u = 8.4; u < field.L - 8.2; u += 1.8) street.box(u, u + 0.12, 0.2, 12.2, 0.1, 0.12, WHITE);

  // Porch on pairs of piers, with ramps up to the first floor on both sides.
  const slab = (p, y, h, c) => solid(p, h, c, y);
  slab(box(2703.6, 2718.4, 1111, 1131), 5.8, 0.25, CREAM);
  for (const [a, b] of [[2703.6, 2704], [2718, 2718.4]]) slab(box(a, b, 1111, 1130.6), 5.6, 1.1, OLIVE);
  slab(box(2703.55, 2718.45, 1130.6, 1131.05), 5.6, 1.1, OLIVE);
  for (const x of [2705, 2706.4, 2715.6, 2717]) for (const z of [1118, 1129.4]) post([x, z], 0, 5.8, 0.26, WHITE);
  const porch = front([2703.6, 1131], [2718.4, 1131]);
  porch.board("जवाहरलाल नेहरू स्टेडियम", porch.L / 2, 6.15, 10, 0.9, 0x5f6b24, 0.08);
  light(2711, 5.4, 1121);
  // The eastern one is shorter, because the lane passes its foot.
  for (const [a, b, foot] of [[2699.4, 2703, 1131], [2719, 2722.6, 1123.5]]) {
    const y = (z) => (4.2 * (foot - z)) / (foot - 1111);
    for (const [w0, w1, lift, c] of [[a, b, 0, CONCRETE], [a, a + 0.25, 0.9, OLIVE], [b - 0.25, b, 0.9, OLIVE]]) {
      quad([w0, y(1111) + lift, 1111], [w1, y(1111) + lift, 1111], [w1, lift, foot], [w0, lift, foot], c);
      if (lift) for (const w of [w0, w1]) quad([w, y(1111) - 0.3, 1111], [w, y(1111) + lift, 1111], [w, lift, foot], [w, 0, foot], c);
    }
  }
  // Round bed with striped kerb in front.
  k.ring(2694, 1119, 0, 3.4, [[0, 1], [0.5, 1], [0.5, 0.92], [0.35, 0.92], [0.35, 0]], WHITE, 24);
  for (let i = 0; i < 24; i += 2) { const p = (t) => [2694 + 3.43 * Math.cos((t * Math.PI) / 12), 1119 + 3.43 * Math.sin((t * Math.PI) / 12)]; quad(up(p(i), 0), up(p(i + 1), 0), up(p(i + 1), 0.5), up(p(i), 0.5), OLIVE); }
  for (let i = 0; i < 9; i++) k.ring(2694 + 2.2 * Math.cos(i * 0.7), 1119 + 2.2 * Math.sin(i * 0.7), 0.35, 0.5, [[0, 0.7], [0.35, 1], [0.7, 0.6], [0.85, 0]], i % 2 ? 0x4d7a35 : 0x5d8a3c, 8);
}

// Dusty playing field: cricket square, practice nets, a cinder edge, and
// children at their games.
function field({ quad, solid, face, ring, clear, light }) {
  const flat = (x0, x1, z0, z1, y, c) => quad([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1], c);
  const shore = (t) => { const p = [...IN, [2768, 1044], [2741, 1057], [2712, 1062], [2690, 1062], [2660, 1052], [2636, 1040]], i = Math.floor(t) % p.length; return p[i]; }, n = IN.length + 6, mid = [2700, 965];
  for (let i = 0; i < n; i++) {
    const a = shore(i), b = shore(i + 1), p = (q, t) => { const [x, z] = mix(q, mid, t); return [x, 0.03, z]; };
    quad(p(a, 0.01), p(b, 0.01), p(b, 0.09), p(a, 0.09), 0x8a6a4a);
    for (const [t0, t1, c] of [[0.09, 0.28, 0x787048], [0.28, 0.52, 0x6e6d42], [0.52, 0.76, 0x76724a], [0.76, 1, 0x6b6c40]]) quad(p(a, t0), p(b, t0), p(b, t1), p(a, t1), c);
  }
  flat(2690, 2714, 940, 988, 0.035, 0x5f6c38);
  for (let i = -2; i <= 2; i++) flat(2702 + i * 3.4 - 1.3, 2702 + i * 3.4 + 1.3, 954, 974, 0.045, i ? 0x7d7a4a : 0xa8916a);
  for (const z of [955.2, 972.8]) {
    flat(2700.6, 2703.4, z - 0.04, z + 0.04, 0.06, 0xffffff);
    for (const w of [-0.11, 0, 0.11]) solid([[2702 + w - 0.02, z - 0.02], [2702 + w + 0.02, z - 0.02], [2702 + w + 0.02, z + 0.02], [2702 + w - 0.02, z + 0.02]], 0.71, 0xe8d9a8);
  }
  // Practice pitches with nets on poles.
  for (let i = 0; i < 4; i++) {
    const x = 2706 + i * 4;
    flat(x, x + 3, 882, 898, 0.045, 0x4a7040);
    for (const z of [883, 890, 897]) ring(x - 0.5, z, 0, 0.05, [[0, 1], [3.2, 1]], 0x39525c, 6);
    for (let y = 0.4; y < 3.3; y += 0.4) solid([[x - 0.52, 883], [x - 0.48, 883], [x - 0.48, 897], [x - 0.52, 897]], 0.025, 0x4a6a58, y);
  }
  // Football goals.
  for (const [x, s] of [[2634, 1], [2768, -1]]) {
    for (const z of [946.3, 953.7]) ring(x, z, 0, 0.07, [[0, 1], [2.44, 1]], 0xf4f4f0, 8);
    solid([[x - 0.07, 946.3], [x + 0.07, 946.3], [x + 0.07, 953.7], [x - 0.07, 953.7]], 0.14, 0xf4f4f0, 2.4);
    for (let q = 0; q < 9; q++) { const z = 946.3 + q * 0.925; quad([x, 2.44, z], [x, 2.44, z + 0.03], [x - s * 1.8, 0, z + 0.03], [x - s * 1.8, 0, z], 0xe8e8e2); }
  }
  // Lattice masts for the lights.
  for (const [x, z] of [[2629, 940], [2771, 1034], [2772, 926], [2640, 1034]]) {
    if (!clear(x, z, 0.8)) continue;
    for (const [a, b] of [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]]) ring(x + a, z + b, 0, 0.06, [[0, 1], [22, 0.8]], 0x8d979c, 5);
    for (let y = 0; y < 22; y += 1.6) for (const s of [-0.5, 0.5]) {
      quad([x - 0.5, y, z + s], [x - 0.42, y, z + s], [x + 0.5, y + 1.6, z + s], [x + 0.42, y + 1.6, z + s], 0x8d979c);
      quad([x + s, y, z - 0.5], [x + s, y, z - 0.42], [x + s, y + 1.6, z + 0.5], [x + s, y + 1.6, z + 0.42], 0x8d979c);
    }
    const l = Math.hypot(mid[0] - x, mid[1] - z), dx = (mid[0] - x) / l, dz = (mid[1] - z) / l;
    for (let i = 0; i < 8; i++) { const w = ((i % 4) - 1.5) * 0.9, y = 21 + Math.floor(i / 4), p = (s, h) => [x + dx * 0.7 - dz * (w + s), y + h, z + dz * 0.7 + dx * (w + s)]; quad(p(-0.35, 0), p(0.35, 0), p(0.35, 0.75), p(-0.35, 0.75), 0xfdfbf0); }
    light(x + dx * 2, 21, z + dz * 2, true, 1);
  }
  // Players: cricket in the middle, football in the west, others in the nets.
  for (const [x, z, a, kit, bat] of [[2702.6, 955.6, 0, 0x2f6fc0, 1], [2701.2, 974.6, 3.1, 0xf4f2ea, 0], [2702.9, 972.4, 3.1, 0x2f6fc0, 1], [2712, 950, -1, 0xf4f2ea, 0], [2690, 962, 1.6, 0xf0c23a, 0], [2718, 976, -2, 0xf4f2ea, 0], [2686, 984, 2.4, 0xe05a3a, 0], [2650, 948, 1.5, 0xe05a3a, 0], [2656, 954, -1.2, 0x2f8f5a, 0], [2645, 957, 2, 0xe05a3a, 0], [2662, 944, -2, 0x2f8f5a, 0], [2707.5, 884.5, 0, 0xf4f2ea, 1], [2715.5, 896, 3.1, 0xf0c23a, 0]]) {
    const { oval, rod } = sculptor(face, 9)(x, 0.04, z, a, 0.94), skin = 0x8f5f3f;
    for (const s of [-1, 1]) {
      rod(bat ? kit : 0x39424c, 0.085, [0.17 * s, 0.05, 0.1 * s], [0.14 * s, 0.48, 0.12]);
      rod(bat ? kit : 0x39424c, 0.095, [0.14 * s, 0.48, 0.12], [0.1 * s, 0.9, -0.02]);
      oval(0xf2f2ee, 0.17 * s, 0.05, 0.1 * s + 0.05, 0.07, 0.06, 0.14);
      rod(kit, 0.055, [0.22 * s, 1.34, 0], [0.28 * s, 1.06, 0.18]);
      rod(skin, 0.04, [0.28 * s, 1.06, 0.18], [bat ? 0.08 * s : 0.3 * s, 0.94, 0.36]);
    }
    oval(kit, 0, 1.14, 0, 0.22, 0.35, 0.15);
    oval(skin, 0, 1.6, 0.03, 0.105, 0.135, 0.115);
    oval(0x17120f, 0, 1.67, -0.02, 0.115, 0.1, 0.12);
    if (bat) rod(0xd8b57a, 0.05, [0, 0.95, 0.4], [0.12, 0.12, 0.5]);
  }
  ring(2653, 950.5, 0.04, 0.11, [[0, 0.3], [0.05, 0.85], [0.11, 1], [0.17, 0.85], [0.22, 0]], 0xf6f6f2, 10);
}

export const MODELS = [
  { at: [2614, 950], draw: terraces },
  { at: [2700, 1090], draw: pavilion },
];
export const SCENES = [{ at: [2702, 965], draw: field, bare: [[[2630, 1050], [2690, 1068], [2757, 1056], [2790, 1050], [2786, 1086], [2770, 1097], [2726, 1111], [2726, 1134], [2696, 1134], [2632, 1092]]] }];
