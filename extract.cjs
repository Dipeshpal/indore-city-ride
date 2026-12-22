const a = [
  ...new Map(
    ["raw", "east", "pal"]
      .flatMap((f) => require("./" + f + ".json").elements)
      .map((e) => [e.type + e.id, e]),
  ).values(),
];
const n = new Map(
  a
    .filter((e) => e.type === "node")
    .map((e) => [
      e.id,
      [
        Math.round((e.lon - 75.855) * 1027000) / 10,
        Math.round((22.718 - e.lat) * 1110000) / 10,
      ],
    ]),
);
const b = [],
  r = [],
  water = [];
for (const e of a) {
  if (e.type !== "way" || !e.tags) continue;
  const t = e.tags,
    p = e.nodes.map((i) => n.get(i));
  if (t.building) b.push([p, +t["building:levels"] || 0]);
  if (t.highway && !/steps|construction|platform/.test(t.highway))
    r.push([
      p,
      t.name || "",
      {
        primary: 11,
        secondary: 9,
        tertiary: 7,
        footway: 2,
        path: 2,
        service: 4,
      }[t.highway] || 5,
    ]);
  if (t.waterway === "river" && t.name === "Kanh River") water.push(p);
}
const graph = new Map();
for (const [points, name, width] of r) {
  if (width < 4) continue;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1],
      b = points[i];
    for (const [u, v] of [
      [a, b],
      [b, a],
    ]) {
      if (!graph.has(String(u))) graph.set(String(u), []);
      graph
        .get(String(u))
        .push([v, Math.hypot(u[0] - v[0], u[1] - v[1]) * (width >= 9 ? 1 : 3)]);
    }
  }
}
function connect(a, b) {
  const queue = [[0, a]],
    best = new Map([[String(a), 0]]),
    prev = new Map();
  while (queue.length) {
    queue.sort((a, b) => b[0] - a[0]);
    const [cost, u] = queue.pop();
    if (String(u) === String(b)) {
      const path = [u];
      while (prev.has(String(path[0]))) path.unshift(prev.get(String(path[0])));
      return path;
    }
    if (cost > best.get(String(u))) continue;
    for (const [v, weight] of graph.get(String(u)) || []) {
      if (cost + weight >= (best.get(String(v)) ?? Infinity)) continue;
      best.set(String(v), cost + weight);
      prev.set(String(v), u);
      queue.push([cost + weight, v]);
    }
  }
  throw Error("Disconnected " + a + " to " + b);
}
const stops = [
  [270.7, -102.2],
  [370.1, -205],
  [1169.2, -187.7],
  [1622, -232.3],
  [1652.6, -241.4],
  [2802.6, -535.4],
  [2814.2, -539.3],
  [3254.4, -650],
];
const east = [stops[0]];
for (const stop of stops.slice(1))
  east.push(...connect(east.at(-1), stop).slice(1));
console.log(east.length, east.slice(0, 20));
require("fs").writeFileSync("city.json", JSON.stringify({ b, r, water, east }));
