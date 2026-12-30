import * as T from "./node_modules/three/build/three.module.js";
import { WATER_Y } from "./water.js";

// Monsoon rain: falling drops and splashes around the camera, wet roads that
// mirror the sky, and now and then lightning. Drops keep their place in the
// world and wrap round the camera, so riding through them looks right.
const KEY = "ride-weather", BOX = [34, 17, 34];
// How wet it is, from 0 to 1. Pedestrians look at it for their umbrellas.
export const sky = { wet: 0 };

export function weather({ scene, select, roads, walls, tier, thunder, refresh, shoreline }) {
  const asked = new URLSearchParams(location.search).get("weather"), calm = matchMedia("(prefers-reduced-motion:reduce)");
  let choice = asked;
  if (choice !== "rain" && choice !== "clear")
    try { choice = localStorage.getItem(KEY); } catch {}
  select.value = choice === "rain" ? "rain" : "clear";
  select.addEventListener("change", () => { try { localStorage.setItem(KEY, select.value); } catch {} });

  const count = { low: 700, med: 1700, high: 3200 }[tier], seeds = new Float32Array(count * 6), ends = new Float32Array(count * 2);
  for (let i = 0; i < count; i++) {
    const p = [Math.random(), Math.random(), Math.random()];
    seeds.set([...p, ...p], i * 6);
    ends[i * 2 + 1] = 1;
  }
  const uniforms = { box: { value: new T.Vector3(...BOX) }, eye: { value: new T.Vector3() }, clock: { value: 0 }, shade: { value: new T.Color() }, strength: { value: 0 }, ground: { value: 0 } },
    lines = new T.BufferGeometry();
  lines.setAttribute("position", new T.BufferAttribute(seeds, 3));
  lines.setAttribute("end", new T.BufferAttribute(ends, 1));
  const wrap = `vec3 wrapped(vec3 seed, vec3 drift) {
      vec3 p = seed * box + drift;
      return eye + mod(p - eye + box * 0.5, box) - box * 0.5;
    }`,
    rain = new T.LineSegments(lines, new T.ShaderMaterial({
      uniforms, transparent: true, depthWrite: false, fog: false,
      vertexShader: `attribute float end; uniform vec3 box, eye; uniform float clock, ground; varying float vFade;
        ${wrap}
        void main() {
          float speed = 15.0 + 5.0 * fract(position.x * 37.0);
          vec3 p = wrapped(position, vec3(clock * 1.6, -clock * speed, clock * 0.7));
          p += end * vec3(-0.045, 0.52, -0.02);
          vFade = (1.0 - end * 0.75) * smoothstep(17.0, 7.0, distance(p.xz, eye.xz)) * step(ground, p.y);
          gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
        }`,
      fragmentShader: `uniform vec3 shade; uniform float strength; varying float vFade;
        void main() { gl_FragColor = vec4(shade, vFade * strength * 0.62);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    })),
    dots = new T.BufferGeometry(), splashes = Math.round(count / 5), spots = new Float32Array(splashes * 3);
  for (let i = 0; i < spots.length; i++) spots[i] = Math.random();
  // Sample the water footprint in world space, without a raycast per drop.
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext("2d"), mask = new T.CanvasTexture(canvas);
  mask.flipY = mask.generateMipmaps = false;
  mask.minFilter = mask.magFilter = T.NearestFilter;
  const center = new T.Vector2(Infinity, Infinity);
  function refreshMask(x, z) {
    if (Math.abs(x-center.x)<6 && Math.abs(z-center.y)<6) return;
    center.set(x,z);
    ctx.resetTransform();
    ctx.clearRect(0,0,128,128);
    ctx.translate(64,64);
    ctx.scale(128/48,128/48);
    ctx.translate(-x,-z);
    shoreline(ctx,x,z);
    mask.needsUpdate = true;
  }
  dots.setAttribute("position", new T.BufferAttribute(spots, 3));
  const rings = new T.Points(dots, new T.ShaderMaterial({
    uniforms: { ...uniforms, waterMask: { value: mask }, center: { value: center } },
    transparent: true, depthWrite: false, fog: false,
    vertexShader: `uniform vec3 box, eye; uniform float clock, ground; varying float vAge;
      uniform sampler2D waterMask;
      uniform vec2 center;
      ${wrap}
      void main() {
        float t = clock * 2.3 + position.y * 9.0;
        vAge = fract(t);
        // Each splash lands somewhere new.
        vec3 seed = fract(position + floor(t) * vec3(0.317, 0.0, 0.713));
        vec3 p = wrapped(vec3(seed.x, 0.0, seed.z), vec3(0.0));
        float wet = texture2D(waterMask, (p.xz-center)/48.0+0.5).r;
        p.y = (wet > 0.5 && ground < 0.5 ? ${WATER_Y.toFixed(2)} : ground) + 0.09;
        vec4 view = viewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * view;
        gl_PointSize = min(46.0, (0.05 + vAge * 0.16) * 900.0 / max(1.0, -view.z));
      }`,
    fragmentShader: `uniform vec3 shade; uniform float strength; varying float vAge;
      void main() {
        // A ring lying on the road looks flat from the saddle.
        vec2 q = (gl_PointCoord - 0.5) * vec2(2.0, 5.6);
        float d = length(q), line = smoothstep(0.22, 0.06, abs(d - 0.78));
        if (line < 0.02) discard;
        gl_FragColor = vec4(shade, line * (1.0 - vAge) * strength * 0.5);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  for (const o of [rain, rings]) {
    o.frustumCulled = false;
    o.visible = false;
    o.renderOrder = 5;
    scene.add(o);
  }
  const bolt = new T.AmbientLight(0xc9d6ff, 0);
  scene.add(bolt);
  // Dry looks of the surfaces that get wet. Only `high` mirrors the street; with
  // the open sky alone a road would turn white.
  const dry = [...roads.map((m) => [m, 0.3, 0.6, tier === "high" ? 1.25 : 0.6, 0.45]), ...walls.map((m) => [m, 0.62, 0.84, 1.2, 0.8])].map(([m, ...wet]) => ({ m, wet, rough: m.roughness, shine: m.envMapIntensity, color: m.color.clone(), bump: m.normalScale?.x ?? 1 })),
    haze = scene.fog.density;
  let shelter = 0, strike = 9, flash = 0, told = -1;
  function soak(w) {
    for (const { m, wet: [rough, dark, shine, bump], rough: r, shine: s, color, bump: b } of dry) {
      m.roughness = r + (r * rough - r) * w;
      m.envMapIntensity = s + (s * shine - s) * w;
      m.color.copy(color).multiplyScalar(1 + (dark - 1) * w);
      m.normalScale?.setScalar(b + (b * bump - b) * w);
    }
    scene.fog.density = haze * (1 + 0.55 * w);
  }
  return {
    // Drops and splashes, which have no reflection.
    falling: [rain, rings],
    // How grey the light is.
    gloom: () => sky.wet,
    // `covered` is true below a deck or a roof; `level` the ground below.
    update(cam, level, covered, clock, dt, dark) {
      const want = select.value === "rain" ? 1 : 0;
      if (sky.wet !== want) {
        sky.wet = Math.abs(want - sky.wet) < 0.01 ? want : sky.wet + Math.sign(want - sky.wet) * Math.min(dt / 3.5, 0.05);
        if (Math.abs(sky.wet - told) > 0.03 || sky.wet === want) (told = sky.wet), soak(sky.wet), refresh();
      }
      rain.visible = rings.visible = sky.wet > 0.02;
      if (!rain.visible) return void (bolt.intensity = 0);
      refreshMask(cam.x,cam.z);
      shelter += ((covered ? 0.12 : 1) - shelter) * Math.min(1, dt * 4);
      uniforms.eye.value.copy(cam);
      uniforms.clock.value = clock % 3600;
      uniforms.ground.value = level;
      uniforms.strength.value = sky.wet * shelter;
      uniforms.shade.value.setHex(0xc8d4dc).multiplyScalar(0.9 - 0.55 * dark);
      if ((strike -= dt) < 0) {
        strike = 16 + Math.random() * 30;
        flash = calm.matches ? 0 : 0.42;
        thunder(0.5 + Math.random() * 2.2);
      }
      flash = Math.max(0, flash - dt);
      // Two quick flickers.
      bolt.intensity = sky.wet * (flash > 0.32 ? 2.4 : flash > 0.2 ? 0.2 : flash > 0.1 ? 1.5 : 0);
    },
  };
}
