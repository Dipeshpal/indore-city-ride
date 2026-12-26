import * as T from "./node_modules/three/build/three.module.js";
import { sculptor } from "./monuments.js";
import { cladding } from "./vijaynagar.js";

// Three of Indore's festivals, picked in the menu. On Makar Sankranti kites fly
// from the roofs, and now and then one is cut loose. On Rangpanchami the Gair, a
// procession with coloured powder blown high over the crowd, fills Rajwada
// Square. On Diwali strings of lights hang between street lamps, clay lamps
// burn below them and fireworks go up after dark. The trucks, dancers and
// drum pattern are invented.
const KEY = "ride-festival", COLORS = [0xe8308c, 0xf5b81e, 0x35b34a, 0xf26a1b, 0x3a7be0, 0x9a3fd0],
  TRUCKS = [[55, -26.5, 1.35], [29.5, -20, 0.1], [84, -27, -0.4]], BEAT = 0.17,
  // Strokes of the dhol over sixteen steps: 2 is the deep side, 1 the sharp.
  DHOL = [2, 0, 1, 1, 2, 0, 1, 0, 2, 1, 0, 1, 2, 0, 1, 1];

const hex = (c) => new T.Color(c);

export function festival({ scene, select, tier, lamps, clear, sound, note }) {
  const asked = new URLSearchParams(location.search).get("festival");
  let choice = asked, gair, diwali, kites, struck = -1, bodies = [];
  if (!["none", "gair", "diwali", "sankranti"].includes(choice))
    try { choice = localStorage.getItem(KEY); } catch {}
  select.value = ["gair", "diwali", "sankranti"].includes(choice) ? choice : "none";
  let here = [0, 0, 0];
  select.addEventListener("change", () => {
    try { localStorage.setItem(KEY, select.value); } catch {}
    if (select.value === "gair" && Math.hypot(here[0] - 45, here[1] + 30) > 250) note("The Gair is at Rajwada. Choose it under Go to…", 5000);
    if (select.value === "diwali" && here[2] < 0.3) note("Happy Diwali! Choose Night to see the lights and fireworks", 5000);
  });

  function points(count, attributes, uniforms, vertex, fragment, blending = T.NormalBlending) {
    const g = new T.BufferGeometry();
    for (const [name, [list, size]] of Object.entries(attributes)) g.setAttribute(name, new T.BufferAttribute(list, size));
    const p = new T.Points(g, new T.ShaderMaterial({ uniforms, transparent: true, depthWrite: false, fog: false, blending, vertexShader: vertex, fragmentShader: fragment }));
    p.frustumCulled = false;
    p.renderOrder = 6;
    scene.add(p);
    return p;
  }

  function startGair() {
    const kit = cladding(scene, { roughness: 0.7 }), before = scene.children.length, spots = [], random = (n) => (Math.random() - 0.5) * n;
    for (const [x, z, a] of TRUCKS) {
      if (!clear(x, z, 2.6)) continue;
      const { oval, rod } = sculptor(kit.face, 12)(x, 0, z, a, 1), c = Math.cos(a), s = Math.sin(a), at = (u, v) => [x + c * u + s * v, z - s * u + c * v],
        block = (u0, u1, v0, v1, y, h, color) => kit.solid([at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)], h, hex(color).getHex(), y);
      // Flat truck: cab, bed with bunting, tank of powder and a blower.
      block(-1.1, 1.1, 1.5, 3.1, 0.55, 1.9, 0xd8a02c);
      block(-1, 1, 3.1, 3.16, 1.35, 0.8, 0x2a3238);
      block(-1.15, 1.15, -3.1, 1.4, 0.75, 0.3, 0x8a3a2a);
      for (const u of [-1.12, 1.02]) block(u, u + 0.1, -3.1, 1.4, 1.05, 0.5, 0xe0503a);
      for (const v of [-2.2, 2.2]) for (const u of [-0.95, 0.95]) { rod(0x1c1c1e, 0.45, [u - 0.13, 0.45, v], [u + 0.13, 0.45, v]); rod(0x9a9a9a, 0.2, [u - 0.15, 0.45, v], [u + 0.15, 0.45, v]); }
      for (let i = 0; i < 12; i++) oval(COLORS[i % 6], -1.15 + (i % 2) * 2.3, 1.3, -2.9 + Math.floor(i / 2) * 0.82, 0.1, 0.16, 0.2);
      rod(0xb9bec2, 0.62, [0, 1.75, 0.9], [0, 1.75, -0.9]);
      rod(0x6a7076, 0.32, [0, 1.3, -1.9], [0, 3.3, -2.3]);
      rod(0x3a3f44, 0.42, [0, 3.2, -2.28], [0, 3.6, -2.36]);
      const [tx, tz] = at(0, -2.36);
      spots.push([tx, 3.6, tz]);
      for (const v of [-2, 0, 2]) bodies.push({ id: 9000 + bodies.length, x: at(0, v)[0], z: at(0, v)[1], dx: 0, dz: 1, width: 2.3, length: 2.3, speed: 0, kind: "car", parked: true });
    }
    // Colour on the ground, thick in the middle and grainy towards the edge.
    const stains = 150, stain = new T.InstancedMesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new T.ShaderMaterial({
      uniforms: { dark: { value: 0 } }, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4,
      vertexShader: `varying vec2 vAt; varying vec2 vSpot; varying vec3 vTint;
      void main() {
        vec4 p = instanceMatrix * vec4(position, 1.0);
        vAt = uv - 0.5; vSpot = p.xz; vTint = instanceColor;
        gl_Position = projectionMatrix * viewMatrix * p;
      }`,
      fragmentShader: `uniform float dark; varying vec2 vAt; varying vec2 vSpot; varying vec3 vTint;
      float grain(vec2 p) { return fract(sin(dot(floor(p), vec2(12.99, 78.23))) * 43758.5); }
      void main() {
        float rough = grain(vSpot * 38.0) * 0.5 + grain(vSpot * 11.0) * 0.3 + grain(vSpot * 3.1) * 0.2;
        gl_FragColor = vec4(vTint * mix(0.62, 0.12, dark), 0.8 * smoothstep(0.5, 0.05, length(vAt) + (rough - 0.5) * 0.3));
      }`,
    }), stains), lay = new T.Matrix4();
    for (let i = 0; i < stains; i++) {
      const [x, , z] = spots[i % spots.length], r = 1.4 + Math.random() * 5;
      stain.setMatrixAt(i, lay.makeScale(r, 1, r * (0.6 + Math.random() * 0.5)).setPosition(x + random(38), 0.07, z + random(30)));
      stain.setColorAt(i, hex(COLORS[i % 6]));
    }
    stain.frustumCulled = false;
    scene.add(stain);
    kit.flush();
    // Dancers: a body with raised arms, tinted by the powder on it.
    const group = new T.Group(), figure = cladding(group, { roughness: 0.85 }), { oval, rod } = sculptor(figure.face, 8)(0, 0, 0, 0, 1);
    for (const s of [-1, 1]) {
      rod(0xb4b0c4, 0.085, [0.1 * s, 0.04, 0], [0.1 * s, 0.85, 0]);
      rod(0xffffff, 0.06, [0.2 * s, 1.36, 0], [0.38 * s, 1.62, 0.06]);
      rod(0xb07a5a, 0.05, [0.38 * s, 1.62, 0.06], [0.3 * s, 1.98, 0.1]);
    }
    oval(0xffffff, 0, 1.12, 0, 0.21, 0.34, 0.14);
    oval(0xb07a5a, 0, 1.6, 0, 0.11, 0.14, 0.12);
    oval(0x40343a, 0, 1.67, -0.02, 0.12, 0.1, 0.125);
    figure.flush();
    const mesh = group.children[0], people = [];
    for (let i = 0; i < 400 && people.length < { low: 36, med: 60, high: 90 }[tier]; i++) {
      const [x, , z] = spots[i % spots.length], a = Math.random() * 6.28, r = 3.6 + Math.random() * 8, X = x + Math.cos(a) * r, Z = z + Math.sin(a) * r;
      if (clear(X, Z, 0.5) && !people.some((p) => Math.hypot(p.x - X, p.z - Z) < 0.8) && bodies.every((b) => b.kind !== "car" || Math.hypot(b.x - X, b.z - Z) > 2)) people.push({ x: X, z: Z, a: Math.atan2(x - X, z - Z), i });
    }
    const crowd = new T.InstancedMesh(mesh.geometry, mesh.material, people.length);
    people.forEach((p, i) => crowd.setColorAt(i, hex(COLORS[i % 6]).lerp(hex(0xffffff), 0.05 + 0.35 * Math.random())));
    crowd.castShadow = true;
    crowd.frustumCulled = false;
    scene.add(crowd);
    for (const p of people) bodies.push({ id: 9000 + bodies.length, x: p.x, z: p.z, dx: 0, dz: 1, width: 0.5, length: 0.5, speed: 0, kind: "person", walk: true });
    // Powder: plumes from the blowers and handfuls thrown in the crowd.
    const plume = { low: 320, med: 700, high: 1300 }[tier], n = plume * spots.length + 6 * people.length, position = new Float32Array(n * 3), push = new Float32Array(n * 4), seed = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) {
      const j = i - plume * spots.length, thrown = j >= 0, p = thrown ? people[j % people.length] : null, [x, y, z] = thrown ? [p.x, 1.9, p.z] : spots[i % spots.length];
      position.set([x, y, z], i * 3);
      push.set(thrown ? [random(2.6), 3 + Math.random() * 2, random(2.6), 0.5] : [random(5), 13 + Math.random() * 8, random(5), 1], i * 4);
      seed.set([thrown ? (p.i * 0.37 + random(0.05)) % 1 : Math.random(), thrown ? j % people.length : (i % spots.length) + 40], i * 2);
    }
    const powder = points(n, { position: [position, 3], push: [push, 4], seed: [seed, 2] }, { clock: { value: 0 }, dark: { value: 0 }, tint: { value: COLORS.map(hex) } },
      `attribute vec4 push; attribute vec2 seed; uniform float clock, dark; uniform vec3 tint[6]; varying vec4 vColor;
      void main() {
        float life = push.w > 0.7 ? 6.5 : 3.4, turn = clock / life + seed.x, age = fract(turn), t = age * life;
        // Fast out of the pipe, then it hangs in the air and drifts away.
        vec3 p = position + push.xyz * (1.0 - exp(-t * 0.95)) / 0.95;
        p += vec3(sin(turn * 9.0 + seed.y) * 0.5 + 0.55, -0.32 * t, 0.25) * t * push.w;
        int k = int(mod(seed.y + floor((clock - t) / 4.0), 6.0));
        vColor = vec4(tint[k] * mix(1.05, 0.5, dark), (push.w > 0.7 ? 0.6 : 0.6) * smoothstep(0.0, 0.04, age) * pow(1.0 - age, 1.4));
        vec4 view = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * view;
        gl_PointSize = min(230.0, (0.4 + t * 0.8 * push.w) * 620.0 / max(1.0, -view.z)) * smoothstep(0.6, 2.4, -view.z);
      }`,
      `varying vec4 vColor;
      void main() {
        gl_FragColor = vec4(vColor.rgb, vColor.a * smoothstep(0.5, 0.0, length(gl_PointCoord - 0.5)));
      }`);
    const parts = scene.children.slice(before), matrix = new T.Matrix4(), q = new T.Quaternion(), up = new T.Vector3(0, 1, 0), one = new T.Vector3(1, 1, 1), place = new T.Vector3();
    return {
      parts, spots,
      run(clock, dark) {
        powder.material.uniforms.clock.value = clock;
        powder.material.uniforms.dark.value = stain.material.uniforms.dark.value = dark;
        people.forEach((p, i) => {
          const beat = (clock / (BEAT * 4)) * Math.PI + (i % 5) * 0.12;
          matrix.compose(place.set(p.x + 0.12 * Math.sin(beat * 0.5 + i), 0.05 + 0.13 * Math.abs(Math.sin(beat)), p.z), q.setFromAxisAngle(up, p.a + 0.5 * Math.sin(beat * 0.5 + i)), one);
          crowd.setMatrixAt(i, matrix);
        });
        crowd.instanceMatrix.needsUpdate = true;
      },
    };
  }

  function startDiwali() {
    // Lights on strings and flames on the ground share one buffer.
    const MAX = { low: 1500, med: 3200, high: 6000 }[tier], position = new Float32Array(MAX * 3), color = new Float32Array(MAX * 3), kind = new Float32Array(MAX * 2),
      bulbs = points(MAX, { position: [position, 3], tint: [color, 3], kind: [kind, 2] }, { clock: { value: 0 }, dark: { value: 0 } },
        `attribute vec3 tint; attribute vec2 kind; uniform float clock, dark; varying vec4 vColor;
        void main() {
          float flame = kind.x, glow = flame > 0.5 ? 0.85 + 0.15 * sin(clock * 11.0 + kind.y * 5.0) * sin(clock * 7.3 + kind.y) : 0.35 + 0.65 * smoothstep(-0.2, 0.4, sin(clock * 2.1 + kind.y));
          vColor = vec4(tint * mix(0.75, 2.6, dark) * mix(1.0, glow, dark), mix(0.85, 1.0, dark));
          vec4 view = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * view;
          gl_PointSize = clamp((flame > 0.5 ? 0.13 : 0.11) * 620.0 / max(0.6, -view.z), 1.6, 40.0) * smoothstep(190.0, 120.0, -view.z);
        }`,
        `varying vec4 vColor;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          if (d > 0.5) discard;
          gl_FragColor = vec4(vColor.rgb, vColor.a * smoothstep(0.5, 0.18, d));
        }`),
      BULBS = [0xffc46a, 0xff5a4a, 0x5ae07a, 0x5a9bff, 0xff7ad0].map(hex), FLAME = hex(0xffa63a);
    let from = null, known = -1, used = 0;
    function hang(x, z) {
      const near = lamps(x, z, 170), done = new Set();
      used = 0;
      const put = (X, Y, Z, c, flame, phase) => {
        if (used >= MAX) return;
        position.set([X, Y, Z], used * 3);
        color.set([c.r, c.g, c.b], used * 3);
        kind.set([flame, phase], used * 2);
        used++;
      };
      near.forEach((a, i) => {
        // Rows of clay lamps round the foot of the pole.
        if (a.head) for (let k = 0; k < 9; k++) put(a.x + Math.cos(k * 0.698) * 0.75, 0.2, a.z + Math.sin(k * 0.698) * 0.75, FLAME, 1, i * 3 + k);
        near.map((b, j) => [Math.hypot(a.x - b.x, a.z - b.z), b, j]).filter(([d, , j]) => j !== i && d > 9 && d < 44).sort((p, q) => p[0] - q[0]).slice(0, 2).forEach(([d, b, j]) => {
          const name = Math.min(i, j) + "/" + Math.max(i, j);
          if (done.has(name)) return;
          done.add(name);
          const n = Math.round(d / 0.55), c = BULBS[(i + j) % 5];
          for (let k = 1; k < n; k++) {
            const t = k / n, sag = Math.min(1.5, d * 0.05) * 4 * t * (1 - t);
            put(a.x + (b.x - a.x) * t, a.y - 0.25 + (b.y - a.y) * t - sag, a.z + (b.z - a.z) * t, (i + j) % 3 ? c : BULBS[k % 5], 0, k * 0.9);
          }
        });
      });
      // Two rows along the forecourt of the palace.
      if (Math.hypot(x - 22, z + 46) < 170) for (let k = 0; k < 60; k++) for (const row of [0, 1]) if (Math.abs(k - 29.5) > 4.5 && clear(23.4 + row, -61 + k * 0.5, 0.1)) put(23.4 + row, 0.16, -61 + k * 0.5, FLAME, 1, k + row * 7);
      bulbs.geometry.setDrawRange(0, used);
      for (const a of ["position", "tint", "kind"]) bulbs.geometry.attributes[a].needsUpdate = true;
      from = [x, z];
      known = near.length;
    }
    // Fireworks: a few shells in the air, each a ball of sparks.
    const SHELLS = tier === "low" ? 4 : 7, SPARKS = { low: 110, med: 170, high: 260 }[tier], n = SHELLS * SPARKS, dir = new Float32Array(n * 3), seed = new Float32Array(n * 2), shells = Array.from({ length: SHELLS }, (_, i) => ({ at: new T.Vector4(0, -500, 0, 99), tint: new T.Vector4(1, 1, 1, 0), wait: 1 + i * 1.1 }));
    for (let i = 0; i < n; i++) {
      const y = 1 - (2 * ((i % SPARKS) + 0.5)) / SPARKS, a = i * 2.39996, r = Math.sqrt(1 - y * y), size = 0.82 + Math.random() * 0.24;
      dir.set([Math.cos(a) * r * size, y * size, Math.sin(a) * r * size], i * 3);
      seed.set([Math.floor(i / SPARKS), Math.random()], i * 2);
    }
    const sparks = points(n, { position: [dir, 3], seed: [seed, 2] }, { shell: { value: shells.map((s) => s.at) }, tint: { value: shells.map((s) => s.tint) } },
      `attribute vec2 seed; uniform vec4 shell[${SHELLS}], tint[${SHELLS}]; varying vec4 vColor;
      void main() {
        vec4 s = shell[int(seed.x)], c = tint[int(seed.x)];
        float t = s.w, fade; vec3 p;
        if (t < 0.0) {
          // Still climbing, with a short tail.
          float up = clamp(1.0 + t / 1.5 - seed.y * 0.12, 0.0, 1.0);
          p = vec3(s.x, s.y * (1.0 - (1.0 - up) * (1.0 - up)), s.z);
          fade = seed.y < 0.25 ? 0.7 * (1.0 - seed.y * 3.0) : 0.0;
          vColor = vec4(vec3(1.6, 1.15, 0.6), fade);
        } else {
          p = s.xyz + position * (24.0 + 10.0 * c.w) * (1.0 - exp(-t * 2.3)) - vec3(0.0, 2.6 * t * t, 0.0);
          fade = smoothstep(2.9, 0.9, t + seed.y * 0.5) * (t > 1.2 ? 0.55 + 0.45 * sin(t * 40.0 + seed.y * 90.0) : 1.0);
          vColor = vec4(mix(vec3(1.0, 0.95, 0.85), c.rgb, smoothstep(0.0, 0.25, t)) * 3.2, fade);
        }
        vec4 view = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * view;
        gl_PointSize = clamp(900.0 / max(1.0, -view.z), 1.7, 7.0) * step(0.01, fade);
      }`,
      `varying vec4 vColor;
      void main() {
        gl_FragColor = vec4(vColor.rgb, vColor.a * smoothstep(0.5, 0.15, length(gl_PointCoord - 0.5)));
      }`, T.AdditiveBlending);
    // Rangoli before the palace gate: rings of petals in coloured powder.
    const kit = cladding(scene, { roughness: 1 }), before = scene.children.length, [gx, gz] = [21.5, -46.4];
    [[2.6, 24, 0xe8308c], [2.15, 16, 0xf5b81e], [1.7, 16, 0x2f9a4a], [1.25, 12, 0xf4f0e6], [0.85, 8, 0xf26a1b], [0.45, 8, 0x7a3fc0]].forEach(([r, n, c], y) => {
      for (let i = 0; i < n * 4; i++) {
        const p = (k) => { const a = (k * Math.PI) / (n * 2), q = r * (0.86 + 0.14 * Math.abs(Math.sin((a * n) / 2))); return [gx + Math.cos(a) * q, 0.12 + y * 0.0015, gz + Math.sin(a) * q]; };
        kit.face([gx, 0.12 + y * 0.0015, gz], p(i + 1), p(i), c);
      }
    });
    kit.flush();
    return {
      parts: [bulbs, sparks, ...scene.children.slice(before)],
      run(clock, dark, x, z, yaw, dt) {
        bulbs.material.uniforms.clock.value = clock % 3600;
        bulbs.material.uniforms.dark.value = dark;
        if (!from || Math.hypot(x - from[0], z - from[1]) > 24 || (clock % 2 < dt && lamps(x, z, 170).length !== known)) hang(x, z);
        sparks.visible = dark > 0.35;
        if (!sparks.visible) return;
        for (const s of shells) {
          s.at.w += dt;
          if (s.at.w >= 0 && s.at.w - dt < 0) sound({ kind: "firework", id: 0, x: s.at.x, z: s.at.z, after: Math.hypot(s.at.x - x, s.at.z - z) / 343 });
          if (s.at.w < 3.2 + s.wait) continue;
          // The next one goes up somewhere ahead.
          const a = yaw + (Math.random() - 0.5) * 2, far = 130 + Math.random() * 190, c = hex([0xff5030, 0xffc040, 0x50ff70, 0x60a0ff, 0xff60c0, 0xfff0d0][Math.floor(Math.random() * 6)]);
          s.at.set(x + Math.sin(a) * far, 52 + Math.random() * 46, z - Math.cos(a) * far, -1.5);
          s.tint.set(c.r, c.g, c.b, Math.random());
          s.wait = 0.3 + Math.random() * 3;
        }
      },
    };
  }

  function startKites() {
    const many = { low: 60, med: 110, high: 170 }[tier], FIELD = 330, shape = new T.BufferGeometry(), point = [], shade = [], put = (color, ...p) => { for (const [x, y, z] of p) point.push(x, y, z), shade.push(color, color, color); };
    // Bowed diamond in two tones with a small tail, about a metre across.
    put(1, [0, 0.62, 0], [-0.55, 0.05, 0.1], [0, 0, 0]);
    put(0.62, [0, 0.62, 0], [0, 0, 0], [0.55, 0.05, 0.1]);
    put(0.62, [-0.55, 0.05, 0.1], [0, -0.55, 0], [0, 0, 0]);
    put(1, [0, 0, 0], [0, -0.55, 0], [0.55, 0.05, 0.1]);
    put(1, [0, -0.5, 0], [-0.17, -0.78, 0.03], [0.17, -0.78, 0.03]);
    shape.setAttribute("position", new T.Float32BufferAttribute(point, 3));
    shape.setAttribute("color", new T.Float32BufferAttribute(shade, 3));
    const paper = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide, fog: false }), mesh = new T.InstancedMesh(shape, paper, many), threads = new Float32Array(many * 6), g = new T.BufferGeometry(),
      thread = new T.LineSegments(g, new T.LineBasicMaterial({ color: 0xf4f1ea, transparent: true, opacity: 0.3 })), seeds = Array.from({ length: many }, () => Array.from({ length: 5 }, Math.random));
    g.setAttribute("position", new T.BufferAttribute(threads, 3));
    seeds.forEach((s, i) => mesh.setColorAt(i, hex([0xf0302a, 0xffc21a, 0x2fae4e, 0x2f7be0, 0xf0689a, 0xff7a1a, 0xffffff, 0x8a3fc0][i % 8])));
    mesh.frustumCulled = thread.frustumCulled = false;
    scene.add(mesh, thread);
    const matrix = new T.Matrix4(), turn = new T.Quaternion(), tilt = new T.Euler(0, 0, 0, "YXZ"), place = new T.Vector3(), size = new T.Vector3(), wrap = (home, near) => near + ((((home * FIELD - near) % FIELD) + FIELD * 1.5) % FIELD) - FIELD / 2;
    return {
      parts: [mesh, thread],
      run(clock, dark, x, z) {
        paper.color.setScalar(1.05 - 0.85 * dark);
        seeds.forEach(([a, b, c, d, e], i) => {
          // Each keeps to its own roof. The field repeats around the rider.
          const X = wrap(a, x), Z = wrap(b, z), t = clock * (0.35 + 0.35 * c) + e * 40, dive = Math.sin(t * 2.3 + d * 9), high = 22 + 48 * c + 5 * Math.sin(t * 0.9) + 2.5 * dive,
            // Once in a while a string is cut: the kite tumbles down the wind.
            spell = (clock * 0.02 + d * 7) % 1, cut = i % 4 === 0 && spell > 0.8 ? (spell - 0.8) * 50 : 0, fall = cut * 5.5;
          place.set(X + 9 * Math.sin(t) + cut * 4, Math.max(3, high - fall), Z + 6 * Math.sin(t * 1.7 + d * 5) + cut * 2.2);
          tilt.set(-0.55 + 0.2 * dive + (cut ? Math.sin(cut * 2.4) * 1.2 : 0), 2.1 + 0.4 * Math.sin(t * 0.5), 0.55 * Math.sin(t * 1.4 + d) + (cut ? cut * 0.9 : 0));
          mesh.setMatrixAt(i, matrix.compose(place, turn.setFromEuler(tilt), size.setScalar(2 + 1.1 * e)));
          threads.set(cut ? [0, -9, 0, 0, -9, 0] : [place.x, place.y, place.z, X - 24 - 10 * d, 7 + 6 * e, Z - 14 + 10 * a], i * 6);
        });
        mesh.instanceMatrix.needsUpdate = g.attributes.position.needsUpdate = true;
      },
    };
  }

  return {
    get name() { return select.value; },
    // Trucks and dancers to steer round.
    get bodies() { return select.value === "gair" ? bodies : []; },
    run(x, z, yaw, clock, dt, dark) {
      here = [x, z, dark];
      const square = select.value === "gair" && Math.hypot(x - 45, z + 30) < 420, lit = select.value === "diwali", windy = select.value === "sankranti";
      if (windy && !kites) kites = startKites();
      if (kites) for (const p of kites.parts) p.visible = windy;
      if (windy) kites.run(clock, dark, x, z);
      if (square && !gair) gair = startGair();
      if (lit && !diwali) diwali = startDiwali();
      if (gair) for (const p of gair.parts) p.visible = square;
      if (diwali) for (const p of diwali.parts) p.visible = lit;
      if (lit) diwali.run(clock, dark, x, z, yaw, dt);
      if (!square) return;
      gair.run(clock, dark);
      const step = Math.floor(clock / BEAT);
      if (step === struck) return;
      struck = step;
      const [X, , Z] = gair.spots[0];
      if (DHOL[step % 16] && Math.hypot(X - x, Z - z) < 170) sound({ kind: "dhol", id: 0, deep: DHOL[step % 16] === 2, x: X, z: Z });
    },
  };
}
