import * as T from "./node_modules/three/build/three.module.js";
import { box } from "./khajrana.js";
import { sculptor } from "./monuments.js";
import { tools } from "./vijaynagar.js";

// A dancing traffic officer at High Court Square, in tribute to the officers
// who made Indore's traffic police famous. The figure is invented: it copies
// nobody's face, name or recorded performance, and the steps are our own.
const AT = [2072, -333.4],
  // The way to the road from the stand on the corner.
  FACING = 0.27, TOP = 0.62, WHITE = 0xf4f3ee, NAVY = 0x1d2a44, LIME = 0xc6e02a, SKIN = 0x9c6b48, DARK = 0x16181a, BELT = 0x5a3a22;

function sculpt(draw) {
  const pos = [], color = [], tint = new T.Color();
  draw(sculptor((a, b, c, hex) => {
    tint.set(hex);
    for (const p of [a, b, c]) pos.push(...p), color.push(tint.r, tint.g, tint.b);
  }, 14)(0, 0, 0, 0, 1));
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new T.Float32BufferAttribute(color, 3));
  g.computeVertexNormals();
  return g;
}

// Poses: how far each arm lifts sideways and swings forward, how much the
// elbows bend, lean, and the direction the officer faces. Left first.
const REST = { out: [0.12, 0.12], fore: [0, 0], bend: [0.2, 0.2], lean: 0, turn: 0, hip: 0 },
  MOVES = [
    // Seconds, name, pose at a share t of the move.
    [3, "halt", (t) => ({ out: [0.2, 0.15], fore: [0, 2.95], bend: [0.2, 0.05], turn: 0, hip: 0.05 * Math.sin(t * 12) })],
    [4, "this way, please", (t) => ({ out: [1.5, 0.5], fore: [0, 0.7], bend: [0.1 + 0.9 * Math.abs(Math.sin(t * 14)), 1.5 + 0.9 * Math.sin(t * 14)], turn: -0.5, hip: 0.12 * Math.sin(t * 14) })],
    [4, "and you", (t) => ({ out: [0.5, 1.5], fore: [0.7, 0], bend: [1.5 + 0.9 * Math.sin(t * 14), 0.1 + 0.9 * Math.abs(Math.sin(t * 14))], turn: 0.5, hip: 0.12 * Math.sin(t * 14) })],
    [6, "moonwalk", (t) => ({ out: [0.25, 0.25], fore: [0.6 * Math.sin(t * 25), -0.6 * Math.sin(t * 25)], bend: [0.7, 0.7], lean: 0.16, turn: Math.PI / 2, glide: t, hip: 0 })],
    [1.6, "spin", (t) => ({ out: [0.5, 0.5], fore: [0.5, 0.5], bend: [1.6, 1.6], turn: Math.PI / 2 + t * t * (3 - 2 * t) * (Math.PI * 3.5), hip: 0 })],
    [4, "wave", (t) => ({ out: [2.5 + 0.35 * Math.sin(t * 20), 2.5 + 0.35 * Math.sin(t * 20 + 2.2)], fore: [0, 0], bend: [0.35, 0.35], turn: 0, hip: 0.16 * Math.sin(t * 20), lean: 0.03 })],
    [4, "point and step", (t) => { const s = Math.sin(t * 19) > 0; return { out: s ? [2.3, 0.6] : [0.6, 2.3], fore: [0, 0], bend: s ? [0, 1.9] : [1.9, 0], turn: s ? -0.25 : 0.25, hip: s ? 0.16 : -0.16 }; }],
  ],
  ROUND = MOVES.reduce((sum, [s]) => sum + s, 0);

export function officer(scene) {
  let figure;
  const now = { out: [0, 0], fore: [0, 0], bend: [0, 0], lean: 0, turn: 0, hip: 0, slide: 0 };
  function build() {
    const material = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.62 }), part = (parent, draw, x = 0, y = 0, z = 0) => {
      const mesh = new T.Mesh(sculpt(draw), material);
      mesh.castShadow = mesh.receiveShadow = true;
      const joint = new T.Group();
      joint.position.set(x, y, z);
      joint.add(mesh);
      parent.add(joint);
      return joint;
    };
    figure = new T.Group();
    const hips = part(figure, ({ oval }) => { oval(NAVY, 0, 0, 0, 0.19, 0.14, 0.14); oval(BELT, 0, 0.09, 0, 0.185, 0.035, 0.14); oval(0xd9b84a, 0, 0.09, 0.13, 0.03, 0.028, 0.02); }, 0, 0.93),
      torso = part(hips, ({ oval, rod }) => {
        oval(WHITE, 0, 0.3, 0, 0.225, 0.3, 0.145);
        // Reflective vest, badge, lanyard and epaulettes.
        for (const s of [-1, 1]) { rod(LIME, 0.035, [0.1 * s, 0.12, 0.13], [0.12 * s, 0.5, 0.09]); rod(LIME, 0.035, [0.1 * s, 0.12, -0.13], [0.12 * s, 0.5, -0.09]); oval(NAVY, 0.19 * s, 0.53, 0, 0.055, 0.02, 0.05); }
        oval(LIME, 0, 0.2, 0, 0.218, 0.032, 0.15);
        oval(0xd9b84a, 0.1, 0.4, 0.135, 0.022, 0.026, 0.012);
        rod(DARK, 0.007, [0.05, 0.52, 0.09], [-0.04, 0.34, 0.15]);
        rod(SKIN, 0.055, [0, 0.55, 0], [0, 0.66, 0.01]);
      }, 0, 0.06),
      head = part(torso, ({ oval, rod }) => {
        oval(SKIN, 0, 0, 0, 0.105, 0.135, 0.115);
        oval(DARK, 0, -0.035, 0.105, 0.045, 0.011, 0.014);
        for (const s of [-1, 1]) { oval(DARK, 0.045 * s, 0.022, 0.1, 0.036, 0.026, 0.018); oval(SKIN, 0.108 * s, -0.005, 0, 0.022, 0.035, 0.028); }
        rod(DARK, 0.007, [-0.02, 0.025, 0.114], [0.02, 0.025, 0.114]);
        oval(SKIN, 0, -0.012, 0.118, 0.017, 0.026, 0.018);
        // White helmet with a navy band, and a whistle.
        oval(WHITE, 0, 0.095, -0.005, 0.135, 0.095, 0.145);
        oval(NAVY, 0, 0.055, -0.003, 0.137, 0.018, 0.147);
        oval(WHITE, 0, 0.05, 0.12, 0.1, 0.012, 0.07);
        oval(0xd9b84a, 0, 0.11, 0.135, 0.02, 0.024, 0.012);
        rod(0xc9ced2, 0.012, [0, -0.045, 0.115], [0, -0.05, 0.16]);
      }, 0, 0.75),
      arms = [1, -1].map((s) => {
        const shoulder = part(torso, ({ oval, rod }) => { oval(WHITE, 0, 0, 0, 0.075, 0.075, 0.075); rod(WHITE, 0.058, [0, 0, 0], [0, -0.17, 0]); rod(SKIN, 0.045, [0, -0.16, 0], [0, -0.27, 0]); }, 0.225 * s, 0.48);
        const elbow = part(shoulder, ({ oval, rod }) => { rod(SKIN, 0.042, [0, 0, 0], [0, -0.17, 0]); rod(WHITE, 0.046, [0, -0.17, 0], [0, -0.27, 0]); oval(WHITE, 0, -0.32, 0.01, 0.045, 0.065, 0.03); for (let i = -1; i <= 1; i++) rod(WHITE, 0.012, [i * 0.022, -0.35, 0.01], [i * 0.028, -0.42, 0.012]); }, 0, -0.28);
        return { shoulder, elbow, s };
      }),
      legs = [1, -1].map((s) => {
        const thigh = part(hips, ({ rod }) => rod(NAVY, 0.082, [0, 0, 0], [0, -0.43, 0]), 0.095 * s, -0.03);
        const shin = part(thigh, ({ rod, oval }) => { rod(NAVY, 0.066, [0, 0, 0], [0, -0.4, 0]); oval(DARK, 0, -0.43, 0.045, 0.06, 0.045, 0.13); }, 0, -0.43);
        return { thigh, shin };
      });
    figure.userData = { hips, torso, head, arms, legs };
    figure.position.set(AT[0], TOP, AT[1]);
    scene.add(figure);
  }
  // Returns the name of the current move while the rider is close.
  return (x, z, clock, dt) => {
    const far = Math.hypot(x - AT[0], z - AT[1]);
    if (far < 160 && !figure) build();
    if (!figure) return null;
    figure.visible = far < 160;
    if (!figure.visible) return null;
    let t = clock % ROUND, i = 0;
    while (t > MOVES[i][0]) t -= MOVES[i++][0];
    const [time, name, pose] = MOVES[i], salute = far < 9 && clock % 9 < 3.2,
      want = { ...REST, ...(salute ? { out: [0.1, 1.05], fore: [0, 0.55], bend: [0.05, 2.35], turn: Math.atan2(x - AT[0], z - AT[1]) - FACING, hip: 0 } : pose(t / time)) },
      ease = 1 - Math.exp(-dt * 11), blend = (a, b) => a + (b - a) * ease;
    for (const k of ["out", "fore", "bend"]) for (const s of [0, 1]) now[k][s] = blend(now[k][s], want[k][s]);
    now.lean = blend(now.lean, want.lean);
    now.hip = blend(now.hip, want.hip);
    // Take the short way round, except in the spin itself.
    now.turn = !salute && name === "spin" ? want.turn : now.turn + (((want.turn - now.turn + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI) * ease;
    const gliding = !salute && want.glide !== undefined, glide = gliding ? want.glide : 0;
    // Slide backwards along the stand and back again.
    now.slide = blend(now.slide, gliding ? 0.55 * Math.cos(glide * Math.PI * 2) : 0);
    const { hips, torso, head, arms, legs } = figure.userData, beat = clock * 7.4, face = now.turn;
    figure.rotation.y = face + FACING;
    figure.position.x = AT[0] + now.slide;
    figure.position.z = AT[1];
    hips.position.set(now.hip, 0.93 - 0.025 * Math.abs(Math.sin(beat / 2)) - (gliding ? 0.04 : 0), 0);
    hips.rotation.z = -now.hip * 0.9;
    torso.rotation.set(now.lean + 0.03 * Math.sin(beat), 0.08 * Math.sin(beat / 2), now.hip * 1.1);
    head.rotation.set(0.06 * Math.sin(beat), 0.25 * Math.sin(clock * 0.8), -now.hip * 0.5);
    arms.forEach(({ shoulder, elbow, s }, k) => {
      shoulder.rotation.set(-now.fore[k], 0, s * now.out[k]);
      elbow.rotation.set(-now.bend[k], 0, 0);
    });
    legs.forEach(({ thigh, shin }, k) => {
      const s = k ? -1 : 1, phase = gliding ? glide * 25 + (k ? Math.PI : 0) : beat / 2 + (k ? Math.PI : 0), up = Math.max(0, Math.sin(phase));
      // Moonwalk: one foot slides flat while the other stands on its toes.
      thigh.rotation.set(gliding ? 0.34 * Math.cos(phase) - 0.25 * up : -0.32 * up * (now.hip ? 1 : 0.5), 0, -now.hip * 0.6 + s * 0.05);
      shin.rotation.set(gliding ? 0.75 * up : 0.55 * up * (now.hip ? 1 : 0.5), 0, 0);
    });
    return far < 26 ? (salute ? "salute" : name) : null;
  };
}

// Round stand on the footpath, painted black and white, with a sunshade, and
// signals on masts at the ends of the crossing.
function stand(k, signs) {
  const { ring, solid, quad, light, clear } = k, [x, z] = AT, { front } = tools(k, signs);
  for (let i = 0; i < 20; i++) {
    const p = (t, r, y) => [x + Math.cos((t * Math.PI) / 10) * r, y, z + Math.sin((t * Math.PI) / 10) * r];
    quad(p(i, 1.08, 0), p(i + 1, 1.08, 0), p(i + 1, 1.08, TOP), p(i, 1.08, TOP), i % 2 ? DARK : WHITE);
    quad(p(i, 0, TOP), p(i + 1, 0, TOP), p(i + 1, 1.08, TOP), p(i, 1.08, TOP), 0xc9c4b8);
    quad(p(i, 0.9, TOP + 0.005), p(i + 1, 0.9, TOP + 0.005), p(i + 1, 1, TOP + 0.005), p(i, 1, TOP + 0.005), 0xe3b02c);
  }
  // Umbrella on a post at the back of the stand.
  const ux = x - 0.3, uz = z - 0.95;
  solid(box(ux - 0.035, ux + 0.035, uz - 0.035, uz + 0.035), 3.1, 0x8f979b);
  for (let i = 0; i < 12; i++) {
    const p = (t, r, y) => [x - 0.1 + Math.cos((t * Math.PI) / 6) * r, y, z - 0.3 + Math.sin((t * Math.PI) / 6) * r];
    quad(p(i, 0, 3.45), p(i, 0, 3.45), p(i + 1, 1.35, 2.98), p(i, 1.35, 2.98), i % 2 ? WHITE : 0x24498c);
    quad(p(i, 1.35, 2.98), p(i + 1, 1.35, 2.98), p(i + 1, 1.35, 2.82), p(i, 1.35, 2.82), i % 2 ? WHITE : 0x24498c);
  }
  light(x, 3.2, z);
  // Signals show red one way and green the other.
  for (const [sx, sz, a, go] of [[2068, -334.6, 0.26, false], [2057, -306.6, Math.PI + 0.24, true]]) {
    if (!clear(sx, sz, 0.4)) continue;
    solid(box(sx - 0.08, sx + 0.08, sz - 0.08, sz + 0.08), 5.2, 0x33383c);
    const c = Math.cos(a), s = Math.sin(a), q = (u, y, o) => [sx + s * o + c * u, y, sz - c * o + s * u];
    for (const y of [3.4, 5]) {
      solid([q(-0.2, 0, -0.18), q(0.2, 0, -0.18), q(0.2, 0, 0.18), q(-0.2, 0, 0.18)].map(([e, , g]) => [e, g]), 1.15, DARK, y - 0.2);
      [[0.78, 0xff3a2a, !go], [0.4, 0xf0b52a, false], [0.02, 0x2fd060, go]].forEach(([h, color, on]) => {
        for (const o of [-0.19, 0.19]) for (let i = 0; i < 10; i++) {
          const r = (t) => q(0.12 * Math.cos((t * Math.PI) / 5), y + h + 0.12 * Math.sin((t * Math.PI) / 5), o);
          quad(q(0, y + h, o), r(i), r(i + 1), q(0, y + h, o), on ? color : 0x3a3d40);
        }
      });
    }
  }
  const f = front([x + 2, z - 0.2], [x + 5, z - 1]);
  if (!clear(x + 3.5, z - 0.6, 0.5)) return;
  for (const u of [0.4, 2.6]) f.box(u - 0.04, u + 0.04, 0, 1.1, -0.2, 0.08, 0x33383c);
  f.board("यातायात पुलिस इंदौर", 1.5, 1.1, 2.6, 0.5, 0x24498c, 0.1);
}

export const SQUARE = AT;
export const MODELS = [];
export const SCENES = [{ at: AT, draw: stand }];
