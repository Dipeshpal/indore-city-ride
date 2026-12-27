import { person } from "./people.js";

// Auto-rickshaw fares: people wait beside the road, ride to a landmark and pay
// by the meter. A smooth ride earns a tip. The rates are made up. Earnings stay
// in this browser.
const KEY = "ride-fares", FIRST = 1500, START = 30, PER_KM = 16,
  // A landmark with no place to stop.
  SKIP = new Set(["Atal Bridge"]);

export function fares({ button, places, way, note, from, seat, kerb, scene }) {
  let last, job = null, purse = { earned: 0, done: 0 };
  try {
    const old = JSON.parse(localStorage.getItem(KEY));
    if (old) purse = { earned: Number(old.earned) || 0, done: Number(old.done) || 0 };
  } catch {}
  const waiting = [], who = (n) => (n > 1 ? `${n} passengers` : "1 passenger"),
    label = () => (button.textContent = job ? "Meter off" : purse.done ? `Auto fares · ₹${purse.earned}` : "Auto fares"),
    meter = () => Math.round(START + (Math.max(0, Math.min(job.gone, job.long) - FIRST) / 1000) * PER_KM),
    // Landmarks from near to far, without the one named.
    others = (least, but) => {
      const [x, z] = from(), far = ([, , X, Z]) => Math.hypot(X - x, Z - z);
      return places.filter((p) => !SKIP.has(p[0]) && p[0] !== but && far(p) > least).sort((a, b) => far(a) - far(b)).map((p) => [...p.slice(0, 4), far(p)]);
    },
    any = (list) => list[Math.floor(Math.random() * list.length)];
  function hide() {
    for (const { g } of waiting) g.visible = false;
  }
  function end(words) {
    job = null;
    seat(0);
    hide();
    way.stop();
    label();
    if (words) note(words, 5000);
  }
  // Directions to where the road passes a landmark: their length, or 0.
  async function head(name, X, Z, side) {
    const mine = job, to = (x, z, r) => way.to(name, x, z, r, from, { side, done: () => job === mine && (job.there = true) });
    if (!(await to(X, Z, 1)) || job !== mine) return 0;
    mine.stop = way.kerb;
    const long = await to(mine.stop[0], mine.stop[1], 13);
    mine.there = mine.told = false;
    return long;
  }
  async function hail() {
    const [name, , X, Z] = any(others(150).slice(0, 4)), mine = (job = { n: 1 + Math.floor(Math.random() * 3), at: name, riding: false, gone: 0, long: 0, smooth: 1 });
    label();
    note(`${who(mine.n)} waiting at ${name}`, 5000);
    const long = await head(name, X, Z, () => `Pick up ${who(mine.n)}`);
    if (job === mine && !long) end();
  }
  async function board() {
    const mine = job, rest = others(500, mine.at), reach = rest.filter((p) => p[4] < 3300), [name, , X, Z] = reach.length ? any(reach) : rest[0];
    Object.assign(mine, { riding: true, there: false, stop: null, goal: name });
    hide();
    seat(mine.n);
    const long = await head(name, X, Z, () => `Meter ₹${meter()}${mine.smooth === 1 ? " · smooth ride" : ""}`);
    if (job !== mine) return;
    if (!long) return end();
    mine.long = long;
    note(`To ${name}. A smooth ride earns a tip`, 5000);
  }
  function pay() {
    const mine = job, tip = Math.round((15 * mine.smooth * mine.long) / 5000) * 5 + (mine.smooth === 1 ? 10 : 0), fee = meter() + tip;
    purse.earned += fee;
    purse.done++;
    try { localStorage.setItem(KEY, JSON.stringify(purse)); } catch {}
    seat(0);
    mine.paid = true;
    note(`₹${fee} earned${tip ? `, ₹${tip} of it a tip` : ". No tip this time"}. ₹${purse.earned} so far`, 6000);
    setTimeout(() => job === mine && hail(), 6500);
  }
  // People beside the road, one with an arm up.
  function show(clock) {
    const [x, y, z, yaw] = job.place;
    for (let i = 0; i < job.n; i++) {
      if (!waiting[i]) scene.add((waiting[i] = person([4, 7, 11][i], true)).g);
      const { g, limbs } = waiting[i];
      g.visible = true;
      g.position.set(x + Math.cos(yaw) * 0.7 * i, y, z + Math.sin(yaw) * 0.7 * i);
      g.rotation.y = -yaw;
      if (!i) limbs[1][1].rotation.x = 2.5 + 0.25 * Math.sin(clock * 6);
    }
  }
  button.onclick = () => (job ? end("Meter off") : hail());
  label();
  return {
    get job() { return job; },
    end: (words) => job && end(words),
    // A knock spoils the ride for the passengers.
    bump(speed) {
      if (job?.riding && !job.paid && speed > 2) job.smooth = Math.max(0, job.smooth - speed / 20);
    },
    update(x, z, v, clock) {
      const step = last ? Math.hypot(x - last[0], z - last[1]) : 0;
      last = [x, z];
      if (!job || job.paid) return;
      if (step > 40) return end("Jumping on the map ends the fare");
      if (job.riding) job.gone += step;
      const far = job.stop ? Math.hypot(job.stop[0] - x, job.stop[1] - z) : Infinity;
      if (!job.riding && far < 110) {
        job.place ||= kerb(...job.stop);
        show(clock);
      }
      if (!job.there) return;
      if (far > 45) {
        // Drove past: directions back to the spot.
        const mine = job;
        mine.there = mine.told = false;
        way.to(mine.riding ? mine.goal : mine.at, mine.stop[0], mine.stop[1], 13, from, { side: () => "Go back", done: () => job === mine && (mine.there = true) });
      } else if (Math.abs(v) < 0.8) job.riding ? pay() : board();
      else if (!job.told) {
        job.told = true;
        note(job.riding ? "Stop here to let them out" : "Stop to let them in", 4000);
      }
    },
  };
}
