// Radio Browser supplies metadata only. The audio element connects directly
// to the broadcaster; never send the stream through the game server.
const hosts = ["de1", "fi1", "de2"];
const choice = "ride-radio", key = "ride-station", cache = "ride-stations-v2";

async function directory(path) {
  for (const host of hosts) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    try {
      const response = await fetch("https://" + host + ".api.radio-browser.info/json/" + path,
        { signal: controller.signal });
      if (!response.ok) continue;
      const data = await response.json();
      if (Array.isArray(data) && !data.length) continue;
      return data;
    } catch {
      // The mirrors fail independently.
    } finally {
      clearTimeout(timer);
    }
  }
  throw new Error("Radio directory unavailable");
}

function read(k) {
  try { return localStorage.getItem(k); } catch { return null; }
}
function save(k, value) {
  try { localStorage.setItem(k, value); } catch { /* private browsing */ }
}

function playable(rows, player) {
  const seen = new Set();
  const result = [];
  for (const row of rows) {
    const name = row.name?.trim();
    if (!name || !row.stationuuid || seen.has(name.toLowerCase())) continue;
    if (Number(row.hls) || !/^(MP3|AAC\+?)$/i.test(row.codec)) continue;
    if (/AAC/i.test(row.codec) && !player.canPlayType("audio/aac")) continue;
    const url = [row.url_resolved, row.url].find(value => /^https:\/\//i.test(value));
    if (!url) continue;
    seen.add(name.toLowerCase());
    result.push({ name, stationuuid: row.stationuuid, codec: row.codec, url_resolved: url, state: row.state });
  }
  // Prefer local stations, then standard HTTPS ports and browser-friendly MP3.
  const rank = s => (/Madhya Pradesh/i.test(s.state) ? -8 : 0)
    + (/^https:\/\/[^/]+:\d+\//.test(s.url_resolved) ? 4 : 0)
    + (s.codec === "MP3" ? 0 : 1);
  return result.sort((a,b) => rank(a)-rank(b)).slice(0,40);
}

export function radio({ button, select, next, note }) {
  const player = new Audio();
  player.preload = "none";
  player.volume = 0.4;
  let stations = [], timer, generation = 0, failures = 0;
  let state = read(choice) === "off" ? "off" : "ready";
  let pending;

  function show(value) {
    state = value;
    const labels = {ready:"Radio ready", off:"Radio off", finding:"Radio loading...",
      tuning:"Radio tuning...", playing:"Radio on", blocked:"Radio: play", paused:"Radio paused", failed:"Radio: retry"};
    button.textContent = labels[state];
    button.setAttribute("aria-pressed", String(["finding","tuning","playing","paused"].includes(state)));
    select.hidden = next.hidden = !stations.length || ["ready","off","failed"].includes(state);
  }

  function cancel() {
    generation++;
    clearTimeout(timer);
    player.onplaying = player.onerror = player.onended = player.onwaiting = player.onstalled = null;
    player.pause();
    player.removeAttribute("src");
    player.load();
  }

  function tune() {
    cancel();
    const id = generation;
    const station = stations[select.selectedIndex];
    if (document.hidden) return show("paused");
    show("tuning");
    const skip = () => {
      if (id !== generation || state === "blocked") return;
      if (++failures >= Math.min(7,stations.length)) {
        cancel();
        stations = [];
        save(cache, "");
        show("failed");
        return note("Stations unavailable. Tap the radio to reconnect.");
      }
      step(1);
    };
    const watch = () => {
      clearTimeout(timer);
      timer = setTimeout(skip, 8000);
    };
    player.onwaiting = watch;
    player.onstalled = () => { if (player.readyState < 3) watch(); };
    player.onerror = () => { if (player.error) skip(); };
    player.onended = skip;
    let counted = false;
    player.onplaying = () => {
      if (id !== generation || player.paused || player.readyState < 2) return;
      clearTimeout(timer);
      failures = 0;
      show("playing");
      if (counted) return;
      counted = true;
      save(key, station.stationuuid);
      note("Now playing: " + station.name);
      directory("url/" + encodeURIComponent(station.stationuuid)).catch(() => {});
    };
    player.src = station.url_resolved;
    watch();
    player.play().catch(error => {
      if (id !== generation) return;
      if (error.name !== "NotAllowedError") return skip();
      cancel();
      show("blocked");
      note("Tap the radio to start audio");
    });
  }

  function step(by) {
    select.selectedIndex = (select.selectedIndex + by + stations.length) % stations.length;
    tune();
  }

  async function start() {
    failures = 0;
    if (stations.length) return tune();
    const id = ++generation;
    show("finding");
    let list;
    try {
      const saved = JSON.parse(read(cache));
      if (saved && Date.now()-saved.at < 6*3600000) list = playable(saved.rows, player);
    } catch { /* stale cache */ }
    if (!list?.length) {
      // Unlock this same element during the gesture, before the network await.
      // The data URI contains only a short silent PCM buffer.
      player.src = "data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQIAAACAgA==";
      player.play().catch(() => {});
      pending ??= directory("stations/search?countrycode=IN&hidebroken=true&is_https=true&order=clickcount&reverse=true&limit=150")
        .then(rows => playable(rows,player)).catch(() => []).finally(() => { pending = null; });
      list = await pending;
      if (id !== generation) return;
      if (!list.length) {
        cancel();
        show("failed");
        return note("Cannot find stations. Check your connection and retry.");
      }
      save(cache, JSON.stringify({at:Date.now(),rows:list}));
    }
    stations = list;
    select.replaceChildren(...stations.map(s => new Option(s.name.slice(0,40),s.stationuuid)));
    const saved = read(key);
    select.selectedIndex = Math.max(0,stations.findIndex(s => s.stationuuid === saved));
    tune();
  }

  function toggle() {
    if (["ready","off","failed","blocked"].includes(state)) {
      save(choice,"on");
      start();
    } else {
      save(choice,"off");
      cancel();
      show("off");
    }
  }
  function change(by = 1) {
    if (!stations.length || state === "off") return;
    failures = 0;
    step(by);
  }
  button.onclick = toggle;
  next.onclick = () => change();
  select.onchange = () => { failures = 0; tune(); };
  function firstGesture(event) {
    if (state !== "ready" || event.target === button || event.key?.toLowerCase() === "t") return;
    start();
  }
  addEventListener("pointerup", firstGesture);
  addEventListener("keydown", firstGesture);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && ["playing","tuning"].includes(state)) {
      cancel();
      show("paused");
    } else if (!document.hidden && state === "paused") tune();
  });
  show(state);
  return { toggle, next: change };
}
