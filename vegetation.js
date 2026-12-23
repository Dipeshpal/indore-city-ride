// Test a whole crown against each footprint, including concave courtyards.
export function overlapsFootprint(points, x, z, radius) {
  let inside = false;
  let [a, b] = points[points.length - 1];
  for (const [u, v] of points) {
    const dx = u - a, dz = v - b;
    const length2 = dx * dx + dz * dz;
    if (length2) {
      const t = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / length2));
      if ((x - a - t * dx) ** 2 + (z - b - t * dz) ** 2 <= radius * radius)
        return true;
      if ((b > z) !== (v > z) && x < a + dx * (z - b) / dz) inside = !inside;
    }
    a = u;
    b = v;
  }
  return inside;
}

export function plantingPlan(buildings) {
  const cells = new Map(), trees = [];
  const cell = n => Math.floor(n / 24);
  function eachCell(left, top, right, bottom, visit) {
    for (let i = cell(left); i <= cell(right); i++)
      for (let j = cell(top); j <= cell(bottom); j++)
        if (visit(i + "," + j)) return true;
    return false;
  }
  function reserve(points) {
    let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity;
    for (const [x,z] of points) {
      left = Math.min(left,x);
      top = Math.min(top,z);
      right = Math.max(right,x);
      bottom = Math.max(bottom,z);
    }
    eachCell(left, top, right, bottom, key => {
      if (!cells.has(key)) cells.set(key, []);
      cells.get(key).push(points);
    });
  }
  for (const [points] of buildings) reserve(points);
  return {
    reserve,
    // Sample dimensions before queuing so rejected trees never change later scenery.
    queue(x, z, radius, draw) {
      trees.push({x, z, radius, draw});
    },
    plant() {
      for (const {x, z, radius, draw} of trees) {
        const blocked = eachCell(x-radius, z-radius, x+radius, z+radius,
          key => cells.get(key)?.some(p => overlapsFootprint(p,x,z,radius)));
        if (!blocked) draw();
      }
    },
  };
}
