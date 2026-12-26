import * as T from "./node_modules/three/build/three.module.js";
import { devotee } from "./khajrana.js";
import { cladding, tools } from "./vijaynagar.js";

// Sarafa by night: the jewellers shut and food stalls fill the street. They are
// set up after dark and gone by morning. Dishes follow Commons photos of 2015
// and February 2025; boards name dishes, not vendors.
const STEEL = 0xc9ced2, DARK = 0x24282b, WOOD = 0x8a5a34, RED = 0xb8322a, WHITE = 0xf6f3ea, BLUE = 0x24599c, ORANGE = 0xf08a1a, GREEN = 0x3f8a3f,
  DISHES = [["गराडू", RED], ["जलेबा", ORANGE], ["मालपुआ रबड़ी", BLUE], ["दही बड़ा", GREEN], ["भुट्टे का कीस", RED], ["कुल्फी फालूदा", 0x9c3a6a], ["खोपरा पैटिस", ORANGE], ["साबूदाना खिचड़ी", BLUE], ["पनीर टिक्का", RED], ["मावा बाटी", 0x7a3f24], ["पानी पुरी", GREEN], ["शिकंजी", ORANGE]],
  // Side lanes that stay open.
  GAPS = [-300, -235, -148, -118];

export function bazaar(scene, street, signboards, lamp) {
  const at = (x) => {
    const k = Math.max(1, street.findIndex(([u]) => u > x)), [a, b] = street[k - 1], [u, v] = street[k];
    return b + ((x - a) * (v - b)) / (u - a);
  };
  let parts, bodies = [], steam, shown = false;
  function build() {
    const before = scene.children.length, kit = cladding(scene, { roughness: 0.6 }, null, (m) => {
        // Stalls are bright with their own tube lights.
        m.onBeforeCompile = (s) => (s.fragmentShader = s.fragmentShader.replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * 0.26;"));
        m.customProgramCacheKey = () => "bazaar";
      }), bright = cladding(scene, { roughness: 1 }, null, (m) => {
        m.onBeforeCompile = (s) => (s.fragmentShader = s.fragmentShader.replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * 3.2;"));
        m.customProgramCacheKey = () => "bazaar-lamps";
      }), signs = signboards(scene, 40), puffs = [], k = { ...kit, curtain: kit.quad }, { front, solid } = tools(k, signs), { ring, quad } = kit;
    let n = 0;
    for (let x = -350; x < -92; x += 6.4, n++) for (const side of [1, -1]) {
      const X = x + (side > 0 ? 0 : 3.1), Z = at(X), i = n * 2 + (side > 0 ? 0 : 1);
      if (GAPS.some((g) => Math.abs(g - X) < 5.4)) continue;
      // Left to right as a customer in the street sees the counter.
      const g = side > 0 ? front([X + 2.2, Z + 3], [X - 2.2, Z + 3]) : front([X - 2.2, Z - 3], [X + 2.2, Z - 3]), [name, color] = DISHES[i % DISHES.length];
      g.box(0, 4.4, 0, 0.86, 0.1, 0.85, [WOOD, RED, STEEL, BLUE][i % 4]);
      g.box(-0.05, 4.45, 0.86, 0.05, 0.05, 0.98, STEEL);
      g.panel(0.1, 4.3, 0.16, 0.74, 0.97, i % 2 ? 0xe8c84a : 0xd9d4c8);
      for (const u of [0.05, 4.35]) g.box(u - 0.03, u + 0.03, 0.9, 1.75, 0.1, 0.06, STEEL);
      g.box(-0.1, 4.5, 2.62, 0.05, -0.1, 1.25, i % 2 ? 0x2f4f8a : 0xb8402c);
      g.board(name, 2.2, 2.36, 3.6, 0.46, color, 1.06);
      const tube = (u0, u1, y, out) => bright.quad(g.at(u0, y, out), g.at(u1, y, out), g.at(u1, y + 0.05, out + 0.05), g.at(u0, y + 0.05, out + 0.05), 0xf2f7ff);
      tube(0.4, 4, 2.56, 0.9);
      const pan = (u, r, c, wide = 1) => {
        const [px, , pz] = g.at(u, 0, 0.55);
        ring(px, pz, 0.92, r, [[0, 0.62], [0.09, 0.92], [0.15, 1], [0.16, 1.05], [0.12, 0.96]], DARK, 16);
        ring(px, pz, 1.02, r * 0.93, [[0, 1], [0.012, 0.5], [0.014, 0]], c, 16);
        if (wide) puffs.push(px, 1.1, pz);
        return [px, pz];
      }, balls = ([px, pz], r, c, count, size, y = 1.05) => {
        for (let q = 0; q < count; q++) { const a = q * 2.4, d = r * Math.sqrt(q / count); ring(px + Math.cos(a) * d, pz + Math.sin(a) * d, y, size, [[0, 0.7], [size * 0.7, 1], [size * 1.4, 0.6], [size * 1.7, 0]], c, 6); }
      };
      const kind = i % DISHES.length;
      if (kind === 0 || kind === 6 || kind === 9) {
        // Fried in a wide kadhai, piled up on a tray.
        const c = [0xc9792a, 0xd9a04a, 0x6a3218][kind === 0 ? 0 : kind === 6 ? 1 : 2];
        balls(pan(1.2, 0.6, kind === 9 ? 0x4a2010 : 0xb8862a), 0.46, c, 20, 0.06);
        const [px, , pz] = g.at(3, 0, 0.55);
        ring(px, pz, 0.91, 0.55, [[0, 0.9], [0.06, 1], [0.03, 0.9], [0.03, 0]], STEEL, 14);
        for (let q = 0; q < 3; q++) balls([px, pz], 0.42 - q * 0.13, c, 12 - q * 4, 0.075, 0.95 + q * 0.1);
      } else if (kind === 1) {
        // Jaleba: rings as wide as a plate.
        const p = pan(1.3, 0.68, 0xd98a2a);
        for (const r of [0.14, 0.26, 0.38]) ring(...p, 1.05, r, [[0, 1.16], [0.05, 1.16], [0.07, 1], [0.05, 0.86], [0, 0.86]], 0xf0901a, 18);
        for (let q = 0; q < 5; q++) { const [px, , pz] = g.at(3.05, 0, 0.55); for (const r of [0.13, 0.25, 0.36]) ring(px, pz, 0.93 + q * 0.075, r, [[0, 1.16], [0.045, 1.16], [0.065, 1], [0, 0.86]], q % 2 ? 0xe57f12 : 0xf59a22, 16); }
      } else if (kind === 2 || kind === 7) {
        pan(1.15, 0.72, kind === 2 ? 0xf2e2a8 : 0xf0e6cc);
        const p = pan(3.05, 0.6, kind === 2 ? 0xd9a83a : 0xe9d9a0, 0);
        balls(p, 0.44, kind === 2 ? 0xc98a2a : 0xf4ecd8, 14, 0.055);
      } else if (kind === 4) {
        pan(1.4, 0.8, 0xe8c23a);
        for (let q = 0; q < 5; q++) { const [px, , pz] = g.at(3 + (q % 3) * 0.35, 0, 0.4 + Math.floor(q / 3) * 0.3); ring(px, pz, 0.92, 0.07, [[0, 0.6], [0.1, 1], [0.28, 0.8], [0.4, 0]], 0xf0d24a, 6); }
      } else if (kind === 8) {
        // Skewers over coals.
        g.box(0.5, 3.6, 0.91, 0.16, 0.35, 0.45, DARK);
        bright.quad(g.at(0.55, 1.075, 0.4), g.at(3.55, 1.075, 0.4), g.at(3.55, 1.075, 0.75), g.at(0.55, 1.075, 0.75), 0x8a1c06);
        for (let q = 0; q < 9; q++) { const u = 0.75 + q * 0.33; for (let w = 0; w < 4; w++) { const [px, , pz] = g.at(u, 0, 0.36 + w * 0.12); ring(px, pz, 1.1, 0.055, [[0, 0.8], [0.05, 1], [0.1, 0.7], [0.1, 0]], w % 2 ? 0xc9502a : 0xe8b04a, 6); } }
        puffs.push(...g.at(1.6, 1.2, 0.55), ...g.at(2.8, 1.2, 0.55));
      } else {
        // Bowls, clay pots and glasses in rows.
        const c = { 3: 0xf6f2e4, 5: 0xb0603a, 10: 0xd9b26a, 11: 0xf4e6a0 }[kind];
        for (let q = 0; q < 12; q++) { const [px, , pz] = g.at(0.5 + (q % 6) * 0.66, 0, 0.36 + Math.floor(q / 6) * 0.38); ring(px, pz, 0.91, 0.19, [[0, 0.55], [0.12, 0.95], [0.17, 1], [0.15, 0.85], [0.15, 0]], q % 3 ? c : STEEL, 10); }
        const [px, , pz] = g.at(3.9, 0, 0.5);
        ring(px, pz, 0.91, 0.3, [[0, 0.8], [0.25, 1], [0.5, 0.75], [0.58, 0.5], [0.64, 0.62]], 0xa5542c, 12);
      }
      // The cook behind and customers in front.
      const face = side > 0 ? Math.PI : 0;
      const [cx, , cz] = g.at(2.2, 0, -0.25);
      devotee(k, cx, cz, face, i * 2, 0.05);
      if (i % 2 === 0) {
        const [px, , pz] = g.at(1 + (i % 5) * 0.5, 0, 1.42);
        devotee(k, px, pz, face + Math.PI, i + 1);
      }
      bodies.push({ id: "stall" + i, x: X, z: Z + side * 2.5, dx: 1, dz: 0, width: 0.46, length: 2.2, speed: 0, kind: "stall" });
    }
    // Strings of bulbs from side to side.
    for (let x = -352; x < -95; x += 5) for (const dir of [1, -1]) {
      const a = [x, 4.7, at(x) - 3 * dir], b = [x + 5, 4.7, at(x + 5) + 3 * dir];
      for (let q = 0; q < 10; q++) {
        const p = (t) => [a[0] + (b[0] - a[0]) * t, 4.7 - 1.3 * 4 * t * (1 - t) * 0.6, a[2] + (b[2] - a[2]) * t], s = p(q / 10), e = p((q + 1) / 10);
        quad(s, e, [e[0], e[1] + 0.012, e[2]], [s[0], s[1] + 0.012, s[2]], DARK);
        bright.ring(s[0], s[2], s[1] - 0.09, 0.035, [[0, 0], [0.03, 1], [0.07, 0.7], [0.09, 0]], [0xffd27a, 0xffb84a, 0xfff0c0][q % 3], 5);
      }
    }
    kit.flush();
    bright.flush();
    signs.flush();
    // Steam over the pans.
    const g = new T.BufferGeometry(), pos = new Float32Array(puffs.length * 5), seed = new Float32Array((puffs.length / 3) * 5);
    for (let i = 0; i < puffs.length / 3; i++) for (let q = 0; q < 5; q++) pos.set(puffs.slice(i * 3, i * 3 + 3), (i * 5 + q) * 3), (seed[i * 5 + q] = q / 5 + ((i * 0.37) % 1));
    g.setAttribute("position", new T.BufferAttribute(pos, 3));
    g.setAttribute("seed", new T.BufferAttribute(seed, 1));
    steam = new T.Points(g, new T.ShaderMaterial({
      uniforms: { clock: { value: 0 } }, transparent: true, depthWrite: false,
      vertexShader: `attribute float seed; uniform float clock; varying float vAge;
        void main() {
          vAge = fract(clock * 0.28 + seed);
          vec3 p = position + vec3(sin(seed * 40.0 + clock) * 0.12 * vAge, vAge * 1.5, cos(seed * 31.0 + clock * 0.8) * 0.12 * vAge);
          vec4 view = modelViewMatrix * vec4(p, 1.0);
          gl_Position = projectionMatrix * view;
          gl_PointSize = min(150.0, (0.28 + vAge * 0.6) * 620.0 / max(0.6, -view.z));
        }`,
      fragmentShader: `varying float vAge;
        void main() {
          float soft = smoothstep(0.5, 0.05, length(gl_PointCoord - 0.5));
          gl_FragColor = vec4(vec3(0.62, 0.55, 0.46), soft * 0.13 * (1.0 - vAge) * smoothstep(0.0, 0.15, vAge));
        }`,
    }));
    steam.frustumCulled = false;
    scene.add(steam);
    parts = scene.children.slice(before);
    for (const m of parts) if (m !== steam) m.castShadow = m.receiveShadow = true;
    for (let x = -345; x < -95; x += 11) lamp("main", x, 3, at(x), false, 0.55);
  }
  return {
    // Stalls near the rider, to steer round.
    bodies: [],
    run(x, z, clock, dark) {
      const near = x > -560 && x < 110 && Math.abs(z) < 230, open = near && dark > 0.35;
      if (open && !parts) build();
      if (parts && open !== shown) {
        for (const m of parts) m.visible = open;
        shown = open;
      }
      this.bodies = open ? bodies.filter((b) => Math.abs(b.x - x) < 9) : [];
      if (open) steam.material.uniforms.clock.value = clock;
    },
  };
}
