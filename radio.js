// Live Indian radio from the free Radio Browser directory (no key needed).
// Nothing is requested until the player turns the radio on; the stream then
// plays straight from the station.
const HOSTS = ["de1.api.radio-browser.info", "de2.api.radio-browser.info", "fi1.api.radio-browser.info"], KEY = "ride-station";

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
  player.volume = 0.55;
  let stations, on = false, tries = 0, timer;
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
    on = false;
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
    player.play().catch((e) => e.name === "NotAllowedError" && stop());
    try { localStorage.setItem(KEY, station.stationuuid); } catch {}
  }
  function step() {
    select.value = (Number(select.value) + 1) % stations.length;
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
  async function toggle() {
    if (on) return stop();
    on = true;
    tries = 0;
    show();
    try {
      if (!stations) {
        note("Finding stations…");
        await load();
      }
      if (!on) return;
      show();
      tune();
    } catch {
      stop();
      note("Radio needs an internet connection. Try again later");
    }
  }
  button.onclick = toggle;
  next.onclick = () => ((tries = 0), step());
  select.addEventListener("change", () => ((tries = 0), tune()));
  document.addEventListener("visibilitychange", () => {
    if (!on || !stations) return;
    if (document.hidden) player.pause();
    else tune();
  });
  show();
  return { toggle, next: () => on && stations && next.onclick() };
}
