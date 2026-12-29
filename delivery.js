import { person } from "./people.js";
import * as T from "./node_modules/three/build/three.module.js";

// Poha Express: fetch a hot breakfast from a food street and bring it to a
// landmark before it goes cold. Earnings stay in this browser.
const KEY = "ride-tiffin",
  KITCHENS = [["Chappan Dukan", 3044, -690], ["Sarafa Bazaar", -250, 4]],
  FOOD = ["poha and jalebi", "garadu", "bhutte ka kees", "khopra patties", "kachori", "sabudana khichdi"];

export function delivery({ button, places, way, note, from, scene, roadside, ground, canFinish }) {
  const customer = person(11, true), marker = new T.Mesh(new T.ConeGeometry(.23,.42,6), new T.MeshBasicMaterial({color:0xffc35d}));
  marker.rotation.x = Math.PI;
  scene.add(customer.g, marker);
  const hide = () => customer.g.visible = marker.visible = false;
  hide();
  let last, job = null, purse = { earned: 0, done: 0 };
  try {
    const old = JSON.parse(localStorage.getItem(KEY));
    if (old) purse = { earned: Number(old.earned) || 0, done: Number(old.done) || 0 };
  } catch {}
  const label = () => (button.textContent = job ? "End deliveries" : purse.done ? `Deliver food · ₹${purse.earned}` : "Deliver food");
  const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  function end(words) {
    hide();
    job = null;
    way.stop();
    label();
    if (words) note(words, 5000);
  }
  async function pickUp() {
    const [x, z] = from(), [name, X, Z] = KITCHENS.slice().sort((a, b) => Math.hypot(a[1] - x, a[2] - z) - Math.hypot(b[1] - x, b[2] - z))[0];
    job = { food: FOOD[Math.floor(Math.random() * FOOD.length)], kitchen: name, left: null };
    label();
    note(`Order in: collect ${job.food} at ${name}`, 5000);
    // Already standing at the counter?
    if (Math.hypot(X - x, Z - z) < 32) return bring();
    if (!(await way.to(name, X, Z, 26, from, { done: bring, side: () => `Collect ${job?.food}` }))) end();
  }
  async function bring() {
    if (!job) return;
    const [x, z] = from(), reach = places.filter(([name, , X, Z]) => name !== job.kitchen && Math.hypot(X - x, Z - z) > 500 && Math.hypot(X - x, Z - z) < 3300),
      [name, , X, Z, r] = reach[Math.floor(Math.random() * reach.length)], mine = job;
    const long = await way.to(name, X, Z, 6, from, { roadside, canFinish, done: paid, side: () => (job?.left > 0 ? `Hot for ${clock(job.left)}` : "Gone cold") });
    if (job !== mine) return;
    if (!long) return end();
    // Time for a steady 32 km/h and a little to spare.
    Object.assign(job, { left: 25 + long / 9, time: 25 + long / 9, long, goal: name });
    job.stop = way.goal.stop;
    note(`Bring the ${job.food} to the waving customer outside ${name}`, 5000);
  }
  function paid() {
    if (!job) return;
    job.stop = null;
    hide();
    const hot = job.left > 0, fee = Math.round((20 + job.long / 50 + (hot ? (60 * job.left) / job.time : 0)) / 5) * 5;
    purse.earned += fee;
    purse.done++;
    try { localStorage.setItem(KEY, JSON.stringify(purse)); } catch {}
    note(hot ? `Delivered hot! ₹${fee} earned, ₹${purse.earned} so far` : `Delivered, but cold. ₹${fee} earned, ₹${purse.earned} so far`, 6000);
    const mine = job;
    setTimeout(() => job === mine && pickUp(), 6500);
  }
  button.onclick = () => (job ? end("Deliveries ended") : pickUp());
  label();
  return {
    get job() { return job; },
    end: () => job && end(),
    update(dt, x, z, time = 0) {
      const leap = last && Math.hypot(x - last[0], z - last[1]) > 40;
      last = [x, z];
      if (!job) return;
      if (leap) return end("Jumping on the map ends the delivery");
      if (job.left > 0) job.left = Math.max(0, job.left - dt);
      if (job.stop) {
        const { a, b, x: roadX, z: roadZ } = job.stop;
        if (Math.hypot(a-x,b-z) > 160) return hide();
        customer.g.visible = marker.visible = true;
        customer.g.position.set(a, ground(a,b), b);
        customer.g.rotation.y = Math.atan2(a-roadX,b-roadZ);
        customer.limbs[1][1].rotation.x = 2.55 + .32 * Math.sin(time*6);
        marker.position.set(a, customer.g.position.y + 2.45 + .1*Math.sin(time*4), b);
      }
    },
  };
}
