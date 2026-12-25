// Building corrections. The open data gives every building a position, outline
// and estimated height, but nobody has recorded what each one looks like.
// corrections.json sets the storeys, type, colour or name of single buildings.
// It changes only through a reviewed pull request; the site has no editor.
//
// A correction is keyed by a point inside the building, so it survives a new
// data bake: { x, z, storeys, style, color, name }, optional after z.
const TYPES = ["colony", "old", "market", "tower", "basti", "industrial", "temple", "worship", "civic"];

function clean(raw) {
  const x = Number(raw?.x), z = Number(raw?.z);
  if (!Number.isFinite(x) || !Number.isFinite(z)) return null;
  const fix = { x, z }, storeys = Math.round(Number(raw.storeys));
  if (storeys >= 1 && storeys <= 40) fix.storeys = storeys;
  if (TYPES.includes(raw.style)) fix.style = raw.style;
  if (/^#[0-9a-f]{6}$/i.test(raw.color)) fix.color = raw.color;
  if (typeof raw.name === "string" && raw.name.trim()) fix.name = raw.name.trim().slice(0, 34);
  return fix;
}

export function contains(points, x, z) {
  let inside = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const [a, b] = points[i], [c, d] = points[j];
    if (b > z !== d > z && x < ((c - a) * (z - b)) / (d - b) + a) inside = !inside;
  }
  return inside;
}

export async function corrections() {
  const all = (await fetch("corrections.json").then((res) => (res.ok ? res.json() : [])).catch(() => [])).map(clean).filter(Boolean);
  // Earlier versions kept personal edits in the browser. Drop them.
  try {
    localStorage.removeItem("indore-building-fixes");
  } catch {}
  const cells = new Map();
  for (const fix of all) {
    const id = Math.floor(fix.x / 50) + "_" + Math.floor(fix.z / 50);
    cells.set(id, [...(cells.get(id) || []), fix]);
  }
  return {
    // The correction for one outline, or undefined. Cheap when there are none.
    find(points) {
      if (!all.length) return;
      let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity, found;
      for (const [x, z] of points) {
        left = Math.min(left, x), right = Math.max(right, x);
        top = Math.min(top, z), bottom = Math.max(bottom, z);
      }
      for (let i = Math.floor(left / 50); i <= Math.floor(right / 50); i++)
        for (let j = Math.floor(top / 50); j <= Math.floor(bottom / 50); j++)
          for (const fix of cells.get(i + "_" + j) || [])
            if (contains(points, fix.x, fix.z)) found = fix;
      return found;
    },
  };
}
