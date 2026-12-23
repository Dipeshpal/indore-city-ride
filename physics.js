// Cross-section of vertical faces at axle height, indexed in 8 m cells.
const grid = new Map();
const key = (x, z) => Math.floor(x / 8) * 65536 + Math.floor(z / 8);
// Walls indexed under a tag (a streamed tile) can be dropped again.
const tagged = new Map();
export function forgetWalls(tag) {
  for (const [id, edge] of tagged.get(tag) || []) {
    const list = grid.get(id), i = list.indexOf(edge);
    if (i >= 0) list.splice(i, 1);
  }
  tagged.delete(tag);
}
export function indexWalls(p, tag) {
  const own = tag === undefined ? null : tagged.get(tag) || [];
  if (own) tagged.set(tag, own);
  for (let i = 0; i < p.length; i += 9) {
    const y0 = p[i + 1],
      y1 = p[i + 4],
      y2 = p[i + 7];
    if (Math.min(y0, y1, y2) > 0.52 || Math.max(y0, y1, y2) < 0.52) continue;
    const x = p[i],
      z = p[i + 2],
      u = p[i + 3],
      w = p[i + 5],
      dx = u - x,
      dz = w - z,
      len = dx * dx + dz * dz;
    if (!len || len > 100000) continue;
    const edge = { x, z, dx, dz, len };
    for (
      let a = Math.floor((Math.min(x, u) - 1) / 8);
      a <= Math.floor((Math.max(x, u) + 1) / 8);
      a++
    )
      for (
        let b = Math.floor((Math.min(z, w) - 1) / 8);
        b <= Math.floor((Math.max(z, w) + 1) / 8);
        b++
      ) {
        const id = a * 65536 + b;
        if (!grid.has(id)) grid.set(id, []);
        grid.get(id).push(edge);
        own?.push([id, edge]);
      }
  }
}
export function wall(X, Z, r = 0.34) {
  for (const { x, z, dx, dz, len } of grid.get(key(X, Z)) || []) {
    const a = X - x,
      b = Z - z,
      t = Math.max(0, Math.min(1, (a * dx + b * dz) / len));
    if ((a - t * dx) ** 2 + (b - t * dz) ** 2 < r * r) return true;
  }
  return false;
}
export function contact(X, Z, actors) {
  for (const { x, z, dx, dz, width, length } of actors) {
    const u = X - x,
      w = Z - z;
    if (
      Math.abs(u * dx + w * dz) < length + 0.34 &&
      Math.abs(u * dz - w * dx) < width + 0.34
    )
      return true;
  }
  return false;
}
export function velocity(v, pedal, brake, cap, dt) {
  const slow = brake ? 10 : pedal === 0 ? 0.48 + 0.012 * v * v : 0;
  if (slow) return Math.sign(v) * Math.max(0, Math.abs(v) - slow * dt);
  // Above the cap (boost released or a lower gear chosen) coast down to it.
  if (v > cap) return Math.max(cap, v - 3.5 * dt);
  const a = pedal > 0 ? (v < 0 ? 9 : 6.5 - 0.005 * v * v) : v > 0 ? -10 : -3;
  return Math.max(-3, Math.min(cap, v + dt * a));
}
