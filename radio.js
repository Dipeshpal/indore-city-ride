// Live Indian radio from the free Radio Browser directory (no key needed).
// It is on from the start, unless the player has switched it off before. Browsers
// allow sound only after a tap or a key, so nothing is requested until then. The
// stream plays straight from the station.
const HOSTS = ["de1.api.radio-browser.info", "de2.api.radio-browser.info", "fi1.api.radio-browser.info"], KEY = "ride-station", CHOICE = "ride-radio";

async function ask(path) {
  for (const host of HOSTS)
    try {
      const res = await fetch(`https://${host}/json/${path}`, { signal: AbortSignal.timeout(9000) });
      if (res.ok) return await res.json();
    } catch {}
  throw new Error("Radio directory unavailable");
}
const search = (more) => ask("stations/search?countrycode=IN&hidebroken=true&is_https=true&order=clickcount&reverse=true&" + more);

export function radio({ button, select, next, note }) {
  const player = new Audio();
  player.preload = "none";
  player.volume = 0.4;
  let stations, on = true, waiting = true, tries = 0, timer;
  try { on = waiting = localStorage.getItem(CHOICE) !== "off"; } catch {}
  async function load() {
    // Stations from Madhya Pradesh first, then the most played in India.
    const [local, all] = await Promise.all([search("state=Madhya%20Pradesh&limit=15").catch(() => []), search("limit=80")]);
    const seen = new Set();
    stations = [...local, ...all].filter((s) => {
      const name = s.name.trim().toLowerCase();
      if (!name || seen.has(name) || s.hls || !/^(MP3|AAC\+?)$/.test(s.codec) || !s.url_resolved.startsWith("https:")) return false;
      return seen.add(name);
    }).slice(0, 40);
    if (!stations.length) throw new Error("No stations");
    select.replaceChildren(...stations.map((s, i) => new Option(s.name.trim().slice(0, 40), i)));
    let saved;
    try { saved = localStorage.getItem(KEY); } catch {}
    select.value = Math.max(0, stations.findIndex((s) => s.stationuuid === saved));
  }
  function show() {
    button.textContent = on ? "Radio on" : "Radio off";
    button.setAttribute("aria-pressed", String(on));
    select.hidden = next.hidden = !on || !stations;
  }
  function stop() {
    on = waiting = false;
    clearTimeout(timer);
    player.pause();
    player.removeAttribute("src");
    show();
  }
  function tune() {
    const station = stations[select.value];
    clearTimeout(timer);
    player.src = station.url_resolved;
    note("Tuning " + station.name.trim());
    timer = setTimeout(skip, 12000);
    // A failed play() also raises the error event, which moves on.
    player.play().catch((e) => {
      if (e.name !== "NotAllowedError") return;
      // Not a tap the browser counts: wait for the next one.
      clearTimeout(timer);
      waiting = true;
    });
    try { localStorage.setItem(KEY, station.stationuuid); } catch {}
  }
  function step(by = 1) {
    select.value = (Number(select.value) + by + stations.length) % stations.length;
    tune();
  }
  // A station that is off air: try the next few before giving up.
  function skip() {
    if (!on) return;
    if (++tries > 6) {
      stop();
      return note("No radio station answered. Try again later");
    }
    step();
  }
  player.addEventListener("error", () => player.getAttribute("src") && skip());
  player.addEventListener("playing", () => {
    clearTimeout(timer);
    tries = 0;
    const station = stations[select.value];
    note("Now playing: " + station.name.trim());
    // The directory asks players to count a listen.
    ask("url/" + station.stationuuid).catch(() => {});
  });
  function toggle() {
    const choice = on ? "off" : "on";
    try { localStorage.setItem(CHOICE, choice); } catch {}
    if (on) stop();
    else start();
  }
  // `quiet` is the start by itself, which says nothing if there is no network.
  async function start(quiet = false) {
    on = true;
    waiting = false;
    tries = 0;
    show();
    try {
      if (!stations) {
        if (!quiet) note("Finding stations…");
        await load();
      }
      if (!on) return;
      show();
      tune();
    } catch {
      stop();
      if (!quiet) note("Radio needs an internet connection. Try again later");
    }
  }
  button.onclick = toggle;
  next.onclick = () => ((tries = 0), step());
  for (const event of ["pointerup", "keyup"]) addEventListener(event, () => waiting && start(true));
  select.addEventListener("change", () => ((tries = 0), tune()));
  document.addEventListener("visibilitychange", () => {
    if (!on || waiting || !stations) return;
    if (document.hidden) player.pause();
    else tune();
  });
  show();
  return { toggle, next: (by = 1) => { if (on && !waiting && stations) (tries = 0), step(by); } };
}
