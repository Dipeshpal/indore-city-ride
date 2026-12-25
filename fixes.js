// Building corrections. The open data gives every building a position, outline
// and estimated height, but nobody has recorded what each one looks like. A
// rider who knows the street can set the storeys, colour, type and name.
//
// A correction is keyed by a point inside the building, so it survives a new
// data bake. Personal ones stay in this browser. The owner approves shared
// ones by adding them to corrections.json. Both use the same record:
// { x, z, storeys, style, color, name }, where every field after z is optional.
const KEY = "indore-building-fixes",
  ISSUES = "https://github.com/Dipeshpal/indore-city-ride/issues/new";
const TYPES = [
  ["colony", "House or colony"],
  ["old", "Old city"],
  ["market", "Shop or showroom"],
  ["tower", "Apartment or office block"],
  ["basti", "Small basti house"],
  ["industrial", "Factory or godown"],
  ["temple", "Mandir"],
  ["worship", "Other place of worship"],
  ["civic", "School, hospital or office"],
];
const COLOURS = [
  "#f3ead8", "#f6d9a8", "#f0b98a", "#e58f6b", "#c96a4a", "#f2c4c0",
  "#cfe0d2", "#8fc0b4", "#a9c6dd", "#5f86a8", "#b9b2a4", "#7d7a74",
];

function clean(raw) {
  const x = Number(raw?.x), z = Number(raw?.z);
  if (!Number.isFinite(x) || !Number.isFinite(z)) return null;
  const fix = { x, z }, storeys = Math.round(Number(raw.storeys));
  if (storeys >= 1 && storeys <= 40) fix.storeys = storeys;
  if (TYPES.some(([id]) => id === raw.style)) fix.style = raw.style;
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
  const shared = await fetch("corrections.json").then((res) => (res.ok ? res.json() : [])).catch(() => []);
  let own = [];
  try {
    own = JSON.parse(localStorage.getItem(KEY)) || [];
  } catch {}
  own = (Array.isArray(own) ? own : []).map(clean).filter(Boolean);
  // Personal corrections come last so they win over shared ones.
  let all = [];
  const cells = new Map(), cell = (x, z) => Math.floor(x / 50) + "_" + Math.floor(z / 50);
  function index() {
    all = [...shared.map(clean).filter(Boolean), ...own];
    cells.clear();
    for (const fix of all) {
      const id = cell(fix.x, fix.z);
      cells.set(id, [...(cells.get(id) || []), fix]);
    }
  }
  index();
  function store() {
    index();
    try {
      localStorage.setItem(KEY, JSON.stringify(own));
      return true;
    } catch {
      return false;
    }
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
    save(points, fix) {
      own = own.filter((old) => !contains(points, old.x, old.z));
      const kept = fix && clean(fix);
      if (kept && Object.keys(kept).length > 2) own.push(kept);
      return store();
    },
    owned: (points) => own.some((fix) => contains(points, fix.x, fix.z)),
  };
}

// The form. `edit(building, done)` shows it; done(fix) gets the new record,
// null to remove a personal correction, or undefined when cancelled.
export function fixForm(fixes) {
  const $ = (id) => document.getElementById(id), form = $("fix");
  for (const [id, label] of TYPES) $("fixStyle").append(new Option(label, id));
  for (const color of COLOURS) {
    const label = document.createElement("label"), input = document.createElement("input");
    Object.assign(input, { type: "radio", name: "color", value: color });
    input.setAttribute("aria-label", "Wall colour " + color);
    label.style.background = color;
    label.append(input);
    $("fixColours").append(label);
  }
  let at, finish, before;
  function read() {
    const data = new FormData(form), fix = { ...at };
    // Keep only what the rider changed, so untouched estimates can improve.
    if (Number(data.get("storeys")) !== before.storeys || before.fix?.storeys) fix.storeys = Number(data.get("storeys"));
    if (data.get("style") !== before.style || before.fix?.style) fix.style = data.get("style");
    if (data.get("color")) fix.color = data.get("color");
    if (data.get("name").trim()) fix.name = data.get("name");
    return clean(fix);
  }
  function close(result) {
    if (form.hidden) return;
    form.hidden = true;
    const done = finish;
    finish = null;
    done?.(result);
  }
  form.onsubmit = (e) => {
    e.preventDefault();
    close(read());
  };
  $("fixCancel").onclick = () => close();
  $("fixUndo").onclick = () => close(null);
  // Typing in the form must not steer the bike.
  for (const type of ["keydown", "keyup"])
    form.addEventListener(type, (e) => {
      e.stopPropagation();
      if (type === "keydown" && e.key === "Escape") close();
    });
  $("fixSend").onclick = () => {
    const fix = read(),
      lat = (22.718 - fix.z / 111000).toFixed(6), lon = (75.855 + fix.x / 102700).toFixed(6),
      body = "A building looks different in real life.\n\n" +
        `Place: https://www.google.com/maps/search/?api=1&query=${lat},${lon}\n\n` +
        "```json\n" + JSON.stringify(fix) + "\n```\n\nHow I know (visited, live nearby, my own photo):\n";
    open(ISSUES + "?" + new URLSearchParams({ title: "Building fix: " + (fix.name || lat + ", " + lon), body }), "_blank", "noopener");
  };
  return {
    get open() {
      return !form.hidden;
    },
    close,
    edit(building, done) {
      const fix = fixes.find(building.points);
      before = { storeys: building.storeys, style: building.style, fix };
      at = { x: Math.round(building.at[0] * 10) / 10, z: Math.round(building.at[1] * 10) / 10 };
      form.reset();
      $("fixStoreys").value = building.storeys;
      $("fixStyle").value = building.style;
      $("fixName").value = fix?.name || "";
      for (const input of form.querySelectorAll("[name=color]")) input.checked = input.value === fix?.color;
      $("fixUndo").hidden = !fixes.owned(building.points);
      finish = done;
      form.hidden = false;
      $("fixStoreys").focus({ preventScroll: true });
    },
  };
}
