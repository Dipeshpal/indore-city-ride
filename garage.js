import { cycle, shadow, shading } from "./street.js";
import { autoRickshaw, twoWheeler } from "./vehicles.js";
import { cab, rider } from "./people.js";
import * as T from "./node_modules/three/build/three.module.js";

// Only the player's lights change. Traffic shares its own lamp materials.
function rearLights(scene) {
  const group = new T.Group();
  group.name = "Player rear lights";
  scene.add(group);
  const geometry = new T.BoxGeometry(1,1,1);
  function lens(color) {
    const mesh = new T.Mesh(geometry,new T.MeshBasicMaterial({color}));
    group.add(mesh);
    return mesh;
  }
  const brakes = [lens(0xff1808),lens(0xff1808)], signals = [lens(0xffa711),lens(0xffa711)];
  let last, phase = 0, direction = 0;
  return (kind,x,y,z,yaw,v,dt,show,seated,lean,braking,steer) => {
    group.visible = show && seated;
    if (!group.visible) return;
    if (kind !== last) {
      const auto = kind === "auto", cycle = kind === "bicycle";
      for (const [i,side] of [-1,1].entries()) {
        brakes[i].position.set(auto ? side*.5 : 0,auto ? .62 : cycle ? .77 : .8,auto ? 1.34 : cycle ? .82 : .88);
        brakes[i].scale.set(auto ? .095 : cycle ? .085 : .13,auto ? .13 : .06,.025);
        signals[i].position.set(side*(auto ? .5 : .135),auto ? .78 : .8,auto ? 1.34 : .86);
        signals[i].scale.set(.075,.055,.035);
      }
      brakes[1].visible = auto;
      last = kind;
      direction = 0;
    }
    group.position.set(x,y,z);
    group.rotation.set(0,-yaw,-lean,"YXZ");
    for (const light of brakes) light.material.color.setRGB(braking ? 5 : .62,braking ? .055 : .008,.002);
    const turn = kind !== "bicycle" && Math.abs(v)>1 && Math.abs(steer)>.38 ? Math.sign(steer) : 0;
    phase = turn === direction ? (phase+dt) % .68 : 0;
    direction = turn;
    signals[0].visible = turn<0 && phase<.34;
    signals[1].visible = turn>0 && phase<.34;
  };
}

// What the player rides: the bicycle, a scooter, a motorbike or an
// auto-rickshaw. The last three are the vehicles of the traffic, built when they
// are first chosen. Speeds and handling are set for play, not measured.
const KEY = "ride-vehicle";
// top: km/h with boost. pull: strength of the engine against the cyclist's.
// turn, arc: limits of the steering at low and at high speed. half, nose: half
// the width, and where the front is tested, in metres. eye: height and distance
// of the camera behind, and height of the driver's eyes. tip: how far it falls
// over in a crash. lean: angle in a fast bend.
export const RIDES = {
  bicycle: { word: "bike", top: 100, pull: 1, turn: 1.96, arc: 10, half: 0.34, nose: 0.56, eye: [1.32, 3.65, 1.7], tip: 1, lean: 0.2 },
  scooter: { word: "scooter", top: 110, pull: 0.85, turn: 1.9, arc: 10, half: 0.36, nose: 0.7, eye: [1.36, 3.8, 1.62], tip: 1, lean: 0.24, look: 2, clip: "scooter", rev: 1.05, horn: "beep" },
  motorbike: { word: "bike", top: 120, pull: 1.2, turn: 1.8, arc: 10.5, half: 0.36, nose: 0.7, eye: [1.36, 3.9, 1.62], tip: 1, lean: 0.3, look: 5, clip: "motorbike", rev: 1, horn: "horn" },
  auto: { word: "auto", top: 80, pull: 0.55, turn: 1.6, arc: 8.5, half: 0.6, nose: 0.84, eye: [1.75, 4.9, 1.42], tip: 0.1, lean: -0.035, clip: "scooter", rev: 0.8, horn: "beep" },
};
// People in the auto by number of passengers; all of them have the same driver.
const CABS = [2, 26, 8, 14];

export function garage(scene, { select, changed }) {
  const built = { bicycle: cycle(scene) }, lights = rearLights(scene);
  let name = new URLSearchParams(location.search).get("ride"), load = 0;
  if (!RIDES[name])
    try { name = localStorage.getItem(KEY); } catch {}
  if (!RIDES[name]) name = "bicycle";
  function build(kind) {
    const { look } = RIDES[kind], auto = kind === "auto", people = auto ? CABS.map((i) => cab(i, shading.live)) : [rider(look, shading.live)],
      g = auto ? autoRickshaw(3, shading.live) : twoWheeler(look, shading.live);
    g.add(...people);
    if (auto) shadow(g, 0.85, 1.47);
    else shadow(g, 0.32, 0.94);
    g.rotation.order = "YXZ";
    scene.add(g);
    return (x, y, z, yaw, v, dt, show, seated = true, lean = 0) => {
      g.visible = show;
      people.forEach((mesh, i) => (mesh.visible = seated && i === (auto ? load : 0)));
      g.position.set(x, y + 0.2 * Math.max(0, Math.abs(lean) - 0.4), z);
      g.rotation.set(0, -yaw, -lean);
    };
  }
  function choose(next) {
    if (!RIDES[next] || next === name) return;
    // The one left behind goes out of sight.
    built[name]?.(0, 0, 0, 0, 0, 0, false);
    name = select.value = next;
    try { localStorage.setItem(KEY, name); } catch {}
    changed(name);
  }
  select.value = name;
  select.addEventListener("change", () => (choose(select.value), select.blur()));
  return {
    get now() { return RIDES[name]; },
    get name() { return name; },
    choose,
    next() {
      const all = Object.keys(RIDES);
      choose(all[(all.indexOf(name) + 1) % all.length]);
    },
    // Passengers on the bench of the auto.
    set load(n) { load = n; },
    draw(x,y,z,yaw,v,dt,show,seated=true,lean=0,pedal=false,braking=false,steer=0) {
      (built[name] ||= build(name))(x,y,z,yaw,v,dt,show,seated,lean,pedal);
      lights(name,x,y,z,yaw,v,dt,show,seated && Math.abs(lean)<.6,lean,braking,steer);
    },
  };
}
