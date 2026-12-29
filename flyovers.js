// The city's flyovers and railway overbridges, along their mapped lines. At
// Khajrana and Bengali Square the parapets, piers and colours follow street
// photos of December 2022 to December 2025; the others share a plain concrete
// finish. Deck height and ramp length are estimates.
const TOP = 6.6, LIP = 0.92,
  // Below this height the ramp stands on solid walls instead of piers.
  SOLID = 3.3,
  CONCRETE = 0xb9b0a0, BEIGE = 0xd8cbb0, BROWN = 0xa98663, YELLOW = 0xe0a318, BLACK = 0x26241f, STEEL = 0x8f979b,
  PAINTED = [0xd9622c, 0xe3b02c, 0x2f6fa8, 0x3b8a63];

export function flyovers(list) {
  const decks = list.map(({ name, width, path, ramps, feet, two, heights }) => {
    const points = [], marks = [0];
    for (let i = 0; i < path.length; i += 2) points.push([path[i], path[i + 1]]);
    for (let i = 1; i < points.length; i++) marks.push(marks[i - 1] + Math.hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]));
    const xs = points.map((p) => p[0]), zs = points.map((p) => p[1]);
    return {
      name, width, points, marks, ramps, feet, two, heights, total: marks.at(-1), festive: name.startsWith("Bengali"), wavy: name.startsWith("Khajrana"),
      box: [Math.min(...xs) - width, Math.max(...xs) + width, Math.min(...zs) - width, Math.max(...zs) + width],
    };
  });
  // Deck height at a distance along it: an eased ramp at both ends, from the
  // ground or from the deck that an arm leaves.
  const climb = (foot, t) => foot + ((TOP - foot) * (1 - Math.cos(Math.PI * Math.max(0, Math.min(1, t))))) / 2,
    rise = ({ feet, ramps, total }, s) => Math.min(climb(feet[0], s / ramps[0]), climb(feet[1], (total - s) / ramps[1]));
  function centre(deck, s) {
    s = Math.max(0, Math.min(deck.total, s));
    let k = 1;
    while (k < deck.points.length - 1 && deck.marks[k] < s) k++;
    const [x, z] = deck.points[k - 1], [u, v] = deck.points[k], t = (s - deck.marks[k - 1]) / (deck.marks[k] - deck.marks[k - 1]);
    return [x + (u - x) * t, z + (v - z) * t];
  }
  // World point at distance s, w to the right of the centre line and y up.
  function spot(deck, s, w, y) {
    const [x, z] = centre(deck, s), a = centre(deck, s - 3), b = centre(deck, s + 3), l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [x - ((b[1] - a[1]) / l) * w, y, z + ((b[0] - a[0]) / l) * w];
  }
  // Where a point lies on a deck: distance along, offset, height and the unit
  // vector to the right. Null beside or beyond it.
  function at(deck, X, Z) {
    const [x0, x1, z0, z1] = deck.box;
    if (X < x0 || X > x1 || Z < z0 || Z > z1) return null;
    let best = deck.width / 2, found = null;
    for (let k = 1; k < deck.points.length; k++) {
      const [x, z] = deck.points[k - 1], [u, v] = deck.points[k], l = deck.marks[k] - deck.marks[k - 1], a = (u - x) / l, d = (v - z) / l,
        t = (X - x) * a + (Z - z) * d;
      if ((k === 1 && t < 0) || (k === deck.points.length - 1 && t > l)) continue;
      const c = Math.max(0, Math.min(l, t)), far = Math.hypot(X - x - a * c, Z - z - d * c);
      if (far > best) continue;
      best = far;
      found = { s: deck.marks[k - 1] + c, off: far * Math.sign((Z - z) * a - (X - x) * d), nx: -d, nz: a };
      if (deck.heights) found.h = deck.heights[k-1] + (deck.heights[k] - deck.heights[k-1]) * c / l;
    }
    if (found && !deck.heights) found.h = rise(deck, found.s);
    return found;
  }
  // The deck at a point, at about height `level` if given, other than `not`.
  function find(X, Z, level, not) {
    for (const deck of decks) {
      const on = deck !== not && at(deck, X, Z);
      if (on && (level === undefined || Math.abs(on.h - level) < 0.45)) return { deck, ...on };
    }
    return null;
  }
  // Where an arm meets a deck there is no parapet between them.
  function open(deck, s, w) {
    const [x, , z] = spot(deck, s, w, 0), h = rise(deck, s);
    return h > 1 && find(x, z, h, deck);
  }

  function each(deck, step, inside, work) {
    for (let s = 0; s < deck.total; s += step) {
      const [x, z] = centre(deck, s + step / 2);
      if (inside(x, z)) work(s, Math.min(deck.total, s + step));
    }
  }
  // Asphalt and lane paint of the decks inside one tile.
  function surface(inside, road) {
    for (const deck of decks)
      each(deck, 6, inside, (s, e) => {
        const edge = deck.width / 2;
        function strip(w0, w1, lift, color, f = e) {
          const p = (t, w) => spot(deck, t, w, rise(deck, t) + lift);
          road(p(s, w0), p(s, w1), p(f, w1), p(f, w0), color);
        }
        strip(-edge, edge, 0.03, 0xa1a0a1);
        strip(-0.07, 0.07, 0.05, 0xffffff, Math.min(e, s + 2.4));
        for (const side of [-1, 1]) strip(side * (edge - 0.7) - 0.06, side * (edge - 0.7) + 0.06, 0.05, side < 0 ? 0xffffff : 0xf0c040);
      });
  }
  // Walls, girders, piers and lamps. `quad` and `solid` stop riders below.
  function build(inside, clear, { quad, solid, light }) {
    for (const deck of decks) {
      const edge = deck.width / 2, { festive, wavy } = deck, floor = (s) => rise(deck, s), foot = () => 0;
      function face(s, e, w, low, high, color) {
        quad(spot(deck, s, w, low(s)), spot(deck, e, w, low(e)), spot(deck, e, w, high(e)), spot(deck, s, w, high(s)), color);
      }
      each(deck, 6, inside, (s, e) => {
        const raised = Math.min(floor(s), floor(e)) >= SOLID;
        for (const side of [-1, 1]) {
          const w = side * edge, out = side * (edge + 0.28), belly = side * edge * 0.48;
          if (open(deck, (s + e) / 2, w)) continue;
          // Parapet: outer face, coping, then the inner face.
          face(s, e, out, raised ? (t) => floor(t) - 0.5 : foot, (t) => floor(t) + LIP, BEIGE);
          quad(spot(deck, s, w, floor(s) + LIP), spot(deck, s, out, floor(s) + LIP), spot(deck, e, out, floor(e) + LIP), spot(deck, e, w, floor(e) + LIP), BEIGE);
          if (!wavy) {
            const steel = festive ? 0x2b5c9c : STEEL;
            face(s, e, w, floor, (t) => floor(t) + LIP, BEIGE);
            const rail = side * (edge + 0.14);
            for (const y of [LIP + 0.2, LIP + 0.4]) face(s, e, rail, (t) => floor(t) + y, (t) => floor(t) + y + 0.07, steel);
            for (let t = s; t < e; t += 2) face(t, t + 0.1, rail, (q) => floor(q) + LIP, (q) => floor(q) + LIP + 0.47, steel);
          } else {
            for (let t = s, i = 0; t < e - 0.01; t += 1.2, i++) face(t, Math.min(e, t + 1.2), w, floor, (q) => floor(q) + LIP, i % 2 ? BLACK : YELLOW);
            // Ribbed brown wave along the outside.
            if (raised) for (let t = s; t < e - 0.01; t++)
              face(t, Math.min(e, t + 1), side * (edge + 0.31), (q) => floor(q) - 0.45, (q) => floor(q) + 0.42 + 0.3 * Math.sin((q * Math.PI) / 6), Math.round(t) % 2 ? BROWN : 0x93714f);
          }
          if (raised) quad(spot(deck, s, out, floor(s) - 0.5), spot(deck, e, out, floor(e) - 0.5), spot(deck, e, belly, floor(e) - 1.5), spot(deck, s, belly, floor(s) - 1.5), CONCRETE);
        }
        const w = edge * 0.48;
        if (raised) quad(spot(deck, s, -w, floor(s) - 1.5), spot(deck, e, -w, floor(e) - 1.5), spot(deck, e, w, floor(e) - 1.5), spot(deck, s, w, floor(s) - 1.5), 0x9b9384);
      });
      // A wall closes the ramp where the piers begin.
      for (let s = 6; s + 6 < deck.total; s += 6) {
        const before = Math.min(floor(s - 6), floor(s)) >= SOLID, after = Math.min(floor(s), floor(s + 6)) >= SOLID, [x, z] = centre(deck, s);
        if (before === after || !inside(x, z)) continue;
        const w = edge + 0.28, y = floor(s) - 0.02;
        quad(spot(deck, s, -w, 0), spot(deck, s, w, 0), spot(deck, s, w, y), spot(deck, s, -w, y), CONCRETE);
      }
      for (let s = 24, i = 0; s < deck.total; s += 26, i++) {
        // Slide a pier along the deck until it stands clear of every lane.
        const shift = [0, 3, -3, 6, -6, 9, -9].find((d) => floor(s + d) > SOLID + 0.8 && clear(...centre(deck, s + d), 1.9));
        if (shift !== undefined && inside(...centre(deck, s + shift))) pier(deck, s + shift, i, clear, quad, solid);
        const pole = spot(deck, s, edge + 0.14, floor(s) + LIP);
        if (i % 2 || !inside(pole[0], pole[2]) || open(deck, s, edge)) continue;
        const arm = spot(deck, s, edge - 1.9, pole[1] + 6.2), top = arm[1] + 0.09;
        post(solid, pole[0], pole[2], pole[1], 6.2, 0.08, STEEL);
        quad([pole[0], arm[1], pole[2]], arm, [arm[0], top, arm[2]], [pole[0], top, pole[2]], STEEL);
        light(...arm);
      }
    }
  }
  function pier(deck, s, i, clear, quad, solid) {
    const y = rise(deck, s) - 1.5, wide = deck.width * 0.36, neck = y - 1.3, chin = y - 0.55, tint = (k) => (deck.festive ? PAINTED[k % 4] : CONCRETE);
    const flat = (ds, w) => {
      const [x, , z] = spot(deck, s + ds, w, 0);
      return [x, z];
    };
    const p = (ds, w, h) => spot(deck, s + ds, w, h),
      block = (l, w, from, tall, color) => solid([flat(-l, -w), flat(l, -w), flat(l, w), flat(-l, w)], tall, color, from);
    block(0.85, 0.95, 0, neck, tint(i));
    // The head flares sideways to carry the girder.
    for (const side of [-1, 1]) {
      for (const ds of [-0.95, 0.95]) quad(p(ds, 0, neck), p(ds, side * 0.95, neck), p(ds, side * wide, chin), p(ds, 0, chin), tint(i));
      quad(p(-0.95, side * 0.95, neck), p(0.95, side * 0.95, neck), p(0.95, side * wide, chin), p(-0.95, side * wide, chin), tint(i));
    }
    block(0.95, wide, chin, 0.55, tint(i + 1));
    // Painted dots on the faces towards oncoming traffic.
    if (deck.festive)
      for (const ds of [-0.87, 0.87])
        for (let k = 0; k < 6; k++) {
          const w = (k % 2) * 0.9 - 0.62, h = 0.9 + k * 0.5;
          if (h < neck - 0.4) quad(p(ds, w, h), p(ds, w + 0.34, h), p(ds, w + 0.34, h + 0.34), p(ds, w, h + 0.34), tint(i + k + 1));
        }
    // A flower bed with striped kerbs where the lanes leave room.
    if (!clear(...centre(deck, s), 3.8)) return;
    const kerb = (a, b, color) => quad([a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], 0.6, b[1]], [a[0], 0.6, a[1]], color);
    for (let k = -4; k < 4; k++) for (const w of [-1.7, 1.7]) kerb(flat(k * 0.8, w), flat((k + 1) * 0.8, w), k % 2 ? BLACK : YELLOW);
    for (const end of [-3.2, 3.2]) kerb(flat(end, -1.7), flat(end, 1.7), YELLOW);
    quad(p(-3.2, -1.7, 0.55), p(3.2, -1.7, 0.55), p(3.2, 1.7, 0.55), p(-3.2, 1.7, 0.55), 0x5d7a3c);
  }
  return { decks, at, find, surface, build };
}

// A thin square post.
export function post(solid, x, z, y, tall, r, color) {
  solid([[x - r, z - r], [x + r, z - r], [x + r, z + r], [x - r, z + r]], tall, color, y);
}
