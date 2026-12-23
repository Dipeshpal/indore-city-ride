// Storefronts modelled from dated public photos on Google Maps place pages.
// Each entry names the mapped footprint edge it dresses (world metres, from
// city.json / expansion.json), a point on the street side, and the storeys
// read from the photo. Positions of individual boards along a frontage are
// approximate; see RAJWADA-DATA.md for sources and uncertainty.
export const STOREFRONTS = [
  // Ganesh Cap Mart, Rajwada corner of MG Marg. Photo Dec 2022: grey ACP
  // cladding over four storeys, maroon awning, red GCM mark at the corner.
  { name: "gcm", from: [119.31, -106.37], to: [133.74, -82.99], street: [118, -92], storeys: 4 },
  // Hira Lassi on MG Marg. Photo Mar 2024: brown fascia with white lettering,
  // red menu strip, open seating, white-railed first-floor terrace.
  { name: "heera", from: [463.57, -201.08], to: [480.0, -200.9], street: [472, -213], storeys: 2 },
  // Kothari Market on MG Marg. Photo Mar 2022: two-storey shop row with
  // awnings, set-back first floor behind a white railing, brand boards.
  { name: "kothari", from: [699.3, -217.0], to: [734.6, -211.6], street: [718, -222], storeys: 2 },
  // Monica Galaxy corner. Photo Nov 2018: black fascia with yellow lettering
  // and a lit white menu band over a glass ice-cream parlour.
  { name: "monica", from: [1909.3, -313.1], to: [1911.5, -304.1], street: [1925, -309], storeys: 3 },
  { name: "monicaSide", from: [1909.3, -313.1], to: [1915.9, -314.1], street: [1912, -325], storeys: 3 },
];

// Storeys for footprints whose height was read from a photo, matched by the
// edge endpoints so the generic random height can be replaced.
export function verifiedStoreys(points) {
  const has = ([x, z]) => points.some(([u, v]) => Math.abs(u - x) < 0.05 && Math.abs(v - z) < 0.05);
  const hit = STOREFRONTS.find((s) => has(s.from) && has(s.to));
  return hit ? hit.storeys : 0;
}

export function storefronts({ block, sign, place }) {
  for (const s of STOREFRONTS) {
    const [a, b] = [s.from, s.to];
    // Orient the local frame so +v (the sign normal) faces the street.
    let angle = Math.atan2(b[1] - a[1], b[0] - a[0]);
    const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2,
      flip = (s.street[0] - mx) * -Math.sin(angle) + (s.street[1] - mz) * Math.cos(angle) < 0;
    if (flip) angle += Math.PI;
    // `start` is the local u of the `from` corner.
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), start = flip ? L / 2 : -L / 2;
    const at = (u, v) => [mx + u * Math.cos(angle) - v * Math.sin(angle), mz + u * Math.sin(angle) + v * Math.cos(angle)];
    const board = (text, u, y, w, h, c, ink) => {
      const [x, z] = at(u, 0.62);
      sign(text, x, y, z, angle, w, h, c, ink);
    };
    place(mx, mz, angle, () => DRAW[s.name](block, L, start));
    BOARDS[s.name]?.(board, L, start);
  }
}

const glass = 0x26323a, lit = 0xe9e2cf;
const DRAW = {
  gcm(block, L, corner) {
    const top = 12.8;
    // The lane beside this face is narrow: keep street-level parts within
    // 0.1 m of the wall so the carriageway stays clear.
    block(0, 0.04, L, 0.08, 0, 3.4, glass);
    for (let u = -L / 2 + 2; u < L / 2; u += 3.2) block(u, 0.05, 0.3, 0.1, 0, 3.4, 0x8a8c8e);
    block(0, 0.4, L, 0.8, 3.2, 0.14, 0x7a2a26);
    block(0, 0.25, L, 0.5, 3.6, top - 3.6, 0x9a9c9e);
    for (let u = -L / 2 + 1.2; u < L / 2; u += 1.2) block(u, 0.52, 0.04, 0.04, 3.6, top - 3.6, 0x7e8082);
    for (let y = 6.6; y < top; y += 3.2) block(0, 0.52, L, 0.04, y, 0.05, 0x7e8082);
    // Rounded corner returning towards MG Marg.
    block(corner, 0.25, 1.4, 0.5, 3.6, top - 3.6, 0x9a9c9e);
  },
  heera(block, L) {
    block(0, 0.1, L, 0.2, 0, 3, 0x3a2e26);
    for (let u = -L / 2; u <= L / 2 + 0.01; u += L / 4) block(u, 0.25, 0.45, 0.5, 0, 3, 0xd9d2c3);
    block(0, 0.3, L, 0.6, 3, 1.2, 0x6b4a2e);
    block(0, 0.15, L, 0.3, 4.2, 2.6, 0xe6dccb);
    block(0, 1, L, 2, 4.2, 0.18, 0xd8d0c2);
    block(0, 1.95, L, 0.06, 5.3, 0.06, 0xf4f4f2);
    for (let u = -L / 2 + 0.2; u < L / 2; u += 0.5) block(u, 1.95, 0.05, 0.05, 4.38, 0.95, 0xf4f4f2);
    block(0, 0.15, L, 0.3, 6.6, 0.5, 0xe6dccb);
  },
  kothari(block, L) {
    const bays = 10, bay = L / bays, awnings = [0x1f7a5a, 0x2f6fb0, 0x1f7a5a, 0xc44a2a];
    for (let k = 0; k < bays; k++) {
      const u = -L / 2 + (k + 0.5) * bay;
      block(u, 0.1, bay - 0.3, 0.2, 0, 2.9, k % 3 ? 0x4a3a30 : 0x9a9c9a);
      block(-L / 2 + k * bay, 0.25, 0.3, 0.5, 0, 3.3, 0xcfc6b4);
      block(u, 0.95, bay - 0.4, 1.3, 2.75, 0.08, awnings[k % 4]);
    }
    block(0, 0.3, L, 0.6, 3.3, 0.9, 0xd8cfbc);
    // First floor set back behind a terrace with a white railing.
    block(0, -1.2, L, 0.3, 4.2, 2.2, 0xcfc6b4);
    block(0, 0.55, L, 0.06, 5.15, 0.06, 0xf2f2ee);
    for (let u = -L / 2 + 0.2; u < L / 2; u += 0.45) block(u, 0.55, 0.05, 0.05, 4.2, 0.95, 0xf2f2ee);
  },
  monica(block, L) {
    block(0, 0.1, L, 0.2, 0, 3.2, lit);
    block(0, 0.4, L, 0.8, 3.2, 0.6, 0x1a1a1a);
    block(0, 0.3, L, 0.6, 3.8, 1.8, 0x161616);
    block(0, 0.15, L, 0.3, 5.6, 3.6, 0x3a3634);
  },
  monicaSide(block, L) {
    DRAW.monica(block, L);
  },
};

const BOARDS = {
  gcm(board, L, corner) {
    const dir = corner > 0 ? -1 : 1;
    board("गणेश कैप मार्ट", corner + dir * 9, 4.3, 10, 1.3, 0x4a4c4e, 0xf2d38a);
    board("GCM", corner + dir * 1.8, 4.3, 2.6, 1.3, 0xf4f1ea, 0xc8282e);
  },
  heera(board) {
    board("हीरा लस्सी", -1.5, 3.6, 6.5, 1.1, 0x6b4a2e, 0xffffff);
    board("लस्सी · छाछ · फ्रूट ज्यूस · फालूदा · शेक", 0, 2.75, 11, 0.45, 0xf4efe6, 0xb01e24);
  },
  kothari(board, L) {
    board("KOTHARI MARKET", 0, 3.75, 9, 0.8, 0x7d382b);
    board("JOCKEY", -L / 2 + 4, 3.75, 3.2, 0.7, 0x5a5a58, 0xffffff);
    board("VIP", L / 2 - 6, 3.75, 2.2, 0.7, 0xc62a2a, 0xffffff);
    board("AMERICAN TOURISTER", L / 2 - 2.6, 3.75, 4, 0.7, 0xb52a2a, 0xffffff);
    board("JAIN & SONS", L / 2 - 10, 3.75, 3.4, 0.6, 0x1f4fa0, 0xffffff);
  },
  monica(board, L) {
    board("MONICA GALAXY", 0, 4.7, L - 0.6, 1.3, 0x161616, 0xffd23a);
    board("SOFTY · SHAKE · COLD COFFEE · SUNDAE", 0, 3.5, L - 0.6, 0.45, 0x1a1a1a, 0xffffff);
  },
  monicaSide(board, L) {
    board("SOFTY · SHAKE · COLD COFFEE · SUNDAE", 0, 3.5, L - 0.6, 0.45, 0x1a1a1a, 0xffffff);
  },
};
