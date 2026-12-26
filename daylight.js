import * as T from "./node_modules/three/build/three.module.js";

// Day and night over Indore. The sun is computed for the real date and place,
// so "Live" follows Indian time wherever the player is. Fixed times pick the
// moment of today when the sun stands at a given height.
const LAT = (22.718 * Math.PI) / 180, LON = 75.855, RAD = Math.PI / 180, KEY = "ride-time";

// Height and compass bearing of the sun in degrees (low-precision almanac).
export function sunAt(ms) {
  const d = ms / 864e5 + 2440587.5 - 2451545,
    g = (357.528 + 0.9856003 * d) * RAD,
    lon = (280.46 + 0.9856474 * d + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * RAD,
    tilt = 23.439 * RAD,
    dec = Math.asin(Math.sin(tilt) * Math.sin(lon)),
    ra = Math.atan2(Math.cos(tilt) * Math.sin(lon), Math.cos(lon)),
    hour = ((18.697374558 + 24.06570982441908 * d) % 24) * 15 * RAD + LON * RAD - ra;
  return {
    height: Math.asin(Math.sin(LAT) * Math.sin(dec) + Math.cos(LAT) * Math.cos(dec) * Math.cos(hour)) / RAD,
    bearing: Math.atan2(-Math.sin(hour), Math.tan(dec) * Math.cos(LAT) - Math.sin(LAT) * Math.cos(hour)) / RAD,
  };
}
// Today's moment, in Indore, when the sun stands `height` degrees up.
function moment(height, rising) {
  const IST = 5.5 * 36e5, midnight = Math.floor((Date.now() + IST) / 864e5) * 864e5 - IST;
  let best = midnight, miss = Infinity;
  for (let m = rising ? 0 : 750; m < (rising ? 750 : 1440); m += 3) {
    const off = Math.abs(sunAt(midnight + m * 6e4).height - height);
    if (off < miss) (miss = off), (best = midnight + m * 6e4);
  }
  return best;
}
const TIMES = {
  live: () => Date.now(),
  morning: () => moment(13, true),
  afternoon: () => moment(30, false),
  sunset: () => moment(3, false),
  night: () => moment(-40, false),
};

// The look at a few sun heights; anything between is blended.
const LOOK = [
  { at: -11, sun: 0xff7a3c, power: 0, env: 0.06, hemi: 0x7f97dc, fill: 0.75, fog: 0x151d30, sky: 0x8fa4ff, day: 0.006, night: 1, glow: 0x1c2740 },
  { at: -4, sun: 0xff7a3c, power: 0, env: 0.15, hemi: 0x93a2dc, fill: 0.5, fog: 0x4c4a62, sky: 0xb9a4d8, day: 0.13, night: 0.72, glow: 0xb0603c },
  { at: 2, sun: 0xff8a45, power: 2.1, env: 0.34, hemi: 0xb5b4dc, fill: 0.34, fog: 0xb98a72, sky: 0xffc09a, day: 0.46, night: 0.22, glow: 0xff9a50 },
  { at: 12, sun: 0xffb070, power: 4.4, env: 0.52, hemi: 0xc6d2f4, fill: 0.24, fog: 0xd8bc9a, sky: 0xffe6cc, day: 0.76, night: 0, glow: 0xffb878 },
  { at: 30, sun: 0xffc68a, power: 5.4, env: 0.6, hemi: 0xcfe0ff, fill: 0.22, fog: 0xd2c6b4, sky: 0xffffff, day: 0.85, night: 0, glow: 0xffc58a },
  { at: 65, sun: 0xffe6c6, power: 5.6, env: 0.62, hemi: 0xd6e6ff, fill: 0.24, fog: 0xcfd3d2, sky: 0xffffff, day: 0.9, night: 0, glow: 0xffe2bc },
];
function lookAt(height) {
  const h = Math.min(LOOK.at(-1).at, Math.max(LOOK[0].at, height)),
    i = Math.min(LOOK.length - 2, Math.max(0, LOOK.findLastIndex((s) => s.at <= h))),
    a = LOOK[i], b = LOOK[i + 1], t = (h - a.at) / (b.at - a.at), out = {};
  for (const key in a)
    out[key] = a[key] > 255 || b[key] > 255 ? new T.Color(a[key]).lerp(new T.Color(b[key]), t) : a[key] + (b[key] - a[key]) * t;
  return out;
}
const toward = (height, bearing) => new T.Vector3(
  Math.sin(bearing * RAD) * Math.cos(height * RAD), Math.sin(height * RAD), -Math.cos(bearing * RAD) * Math.cos(height * RAD));

// Lit windows, signboards and lamps: a material with its glow by day and night.
const glowing = new Map();
let dark = 0;
const shine = (material, [day, night]) => (material.emissiveIntensity = day + (night - day) * dark);
export function glow(material, day, night) {
  glowing.set(material, [day, night]);
  shine(material, [day, night]);
  material.addEventListener("dispose", () => glowing.delete(material));
  return material;
}

// Street lamps by tag, so that a streamed block can take its own away again.
const lamps = new Map();
let moved = true;
export function lamp(tag, x, y, z, head = true, pull = 1) {
  if (!lamps.has(tag)) lamps.set(tag, []);
  lamps.get(tag).push({ x, y, z, head, pull });
  moved = true;
}
export function forgetLamps(tag) {
  if (lamps.delete(tag)) moved = true;
}

export const lampsNear = (x, z, r) => [...lamps.values()].flat().filter((l) => l.y > 2.6 && Math.hypot(l.x - x, l.z - z) < r);

export function daylight({ gl, scene, sun, hemi, haze, offset, pool, select, changed, gloom = () => 0 }) {
  const asked = new URLSearchParams(location.search).get("time");
  let choice = asked, sky, baked, last = -Infinity;
  if (!TIMES[choice])
    try { choice = localStorage.getItem(KEY); } catch {}
  if (!TIMES[choice]) choice = "live";
  select.value = choice;
  select.addEventListener("change", () => {
    choice = select.value;
    last = -Infinity;
    try { localStorage.setItem(KEY, choice); } catch {}
  });

  // The photographed sky, turned and stretched so its sun meets the real one,
  // fading into a drawn night sky with stars and a moon.
  const moon = toward(46, 150),
    material = new T.ShaderMaterial({
      side: T.BackSide, depthWrite: false, depthTest: false, fog: false,
      uniforms: {
        map: { value: null }, tint: { value: new T.Color() }, day: { value: 1 }, night: { value: 0 },
        turn: { value: 0 }, real: { value: 0.5 }, shot: { value: 0.5 }, moon: { value: moon }, horizon: { value: new T.Color() },
      },
      vertexShader: `varying vec3 vWay;
        void main() {
          vWay = position;
          gl_Position = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0);
          gl_Position.z = gl_Position.w * 0.9999;
        }`,
      fragmentShader: `uniform sampler2D map; uniform vec3 tint, moon, horizon; uniform float day, night, turn, real, shot;
        varying vec3 vWay;
        float hash(vec3 p) { return fract(sin(dot(p, vec3(12.99, 78.23, 37.72))) * 43758.55); }
        void main() {
          vec3 way = normalize(vWay);
          float up = asin(clamp(way.y, -1.0, 1.0)), top = 1.5707963;
          float lift = up <= 0.0 ? up : up < real ? up * shot / real : shot + (up - real) * (top - shot) / (top - real);
          float across = atan(way.z, way.x) + turn;
          vec3 color = min(textureLod(map, vec2(fract(across / 6.2831853 + 0.5), lift / 3.1415927 + 0.5), 0.0).rgb, vec3(48.0)) * tint * day;
          float high = clamp(way.y, 0.0, 1.0);
          vec3 dusk = mix(horizon * 0.8, vec3(0.0025, 0.0045, 0.014), pow(high, 0.42));
          vec3 cell = floor(way * 190.0);
          float star = step(0.9982, hash(cell)) * smoothstep(0.5, 0.1, length(fract(way * 190.0) - 0.5));
          dusk += star * smoothstep(0.03, 0.3, way.y) * (0.35 + 0.9 * hash(cell + 3.0));
          float near = dot(way, moon);
          dusk += vec3(0.95, 0.97, 1.0) * smoothstep(0.99972, 0.99982, near) * 1.7;
          dusk += vec3(0.10, 0.13, 0.2) * pow(max(near, 0.0), 260.0);
          gl_FragColor = vec4(color + dusk * night, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    });
  function photograph(texture, height, bearing) {
    baked = { height, bearing };
    material.uniforms.map.value = texture;
    material.uniforms.shot.value = height * RAD;
    sky = new T.Mesh(new T.SphereGeometry(1, 32, 16), material);
    sky.frustumCulled = false;
    sky.renderOrder = -10;
    scene.add(sky);
    last = -Infinity;
  }

  // The sky as it is now lights the city, with warm ground below the horizon.
  // Filtering it takes a moment, so it is renewed only after a visible change.
  const dome = new T.Scene(), seen = {},
    soil = new T.Mesh(new T.SphereGeometry(1, 24, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), new T.MeshBasicMaterial({ side: T.BackSide, depthTest: false, depthWrite: false, fog: false, toneMapped: false }));
  let light = null;
  function relight(height, grey, look) {
    if (!sky || (light && Math.abs(height - seen.height) < 1.5 && Math.abs(grey - seen.grey) < 0.2 && (grey === seen.grey || (grey > 0 && grey < 1)))) return;
    Object.assign(seen, { height, grey });
    soil.material.color.set(0x8a6f56).multiplyScalar(0.55 * look.day).add(new T.Color(0xffb060).multiplyScalar(0.012 * look.night));
    const air = new T.Mesh(sky.geometry, material), pmrem = new T.PMREMGenerator(gl), old = light;
    air.frustumCulled = soil.frustumCulled = false;
    air.renderOrder = -10;
    dome.add(air, soil);
    light = pmrem.fromScene(dome, 0, 0.1, 10);
    pmrem.dispose();
    dome.clear();
    scene.environment = light.texture;
    old?.dispose();
  }

  // Lamp heads and the pools of light below them are instanced. A few real
  // lights move to the lamps nearest the rider.
  const heads = new T.InstancedMesh(new T.BoxGeometry(0.62, 0.09, 0.3),
      glow(new T.MeshStandardMaterial({ color: 0xe8e0c8, emissive: 0xffd9a0, roughness: 0.5 }), 0, 7), 900),
    puddle = new T.MeshBasicMaterial({ map: spot(), color: 0xffb765, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }),
    puddles = new T.InstancedMesh(new T.PlaneGeometry(17, 17).rotateX(-Math.PI / 2), puddle, 900),
    lights = Array.from({ length: pool }, () => new T.PointLight(0xffc17a, 0, 24, 1.5)),
    beam = new T.SpotLight(0xffeccb, 0, 46, 0.46, 0.75, 0.4), place = new T.Matrix4();
  for (const mesh of [heads, puddles]) {
    mesh.count = 0;
    mesh.frustumCulled = false;
    scene.add(mesh);
  }
  for (const light of [...lights, beam]) {
    light.visible = false;
    scene.add(light);
  }
  scene.add(beam.target);
  let sorted = -Infinity, near = [], high = 30;
  function arrange(x, z, now) {
    if (now - sorted < 400 && !moved) return;
    sorted = now;
    near = [...lamps.values()].flat().map((l) => ({ ...l, far: Math.hypot(l.x - x, l.z - z) })).filter((l) => l.far < 420).sort((a, b) => a.far * a.pull - b.far * b.pull);
    if (moved || dark > 0) {
      let n = 0, m = 0;
      for (const l of near.slice(0, 900)) {
        if (l.head) heads.setMatrixAt(n++, place.makeTranslation(l.x, l.y, l.z));
        puddles.setMatrixAt(m++, place.makeTranslation(l.x, 0.07, l.z));
      }
      heads.count = n;
      puddles.count = m;
      heads.instanceMatrix.needsUpdate = puddles.instanceMatrix.needsUpdate = true;
    }
    moved = false;
    lights.forEach((light, i) => {
      const l = near[i];
      light.intensity = l ? 46 * dark : 0;
      if (l) light.position.set(l.x, l.y - 0.5, l.z);
    });
  }

  function apply(now) {
    last = now;
    const time = TIMES[choice](), { height, bearing } = sunAt(time), look = lookAt(height), day = height > -1.5, grey = gloom();
    if (grey) {
      // Rain clouds: little sun, even light, and a haze as bright as the day.
      const bright = 0.05 + 0.95 * T.MathUtils.smoothstep(height, -8, 12), cloud = new T.Color(0x8b959b).multiplyScalar(bright);
      look.power *= 1 - 0.88 * grey;
      look.fill += 0.85 * grey * bright;
      look.env *= 1 + 0.25 * grey;
      look.day *= 1 - 0.35 * grey;
      look.fog = new T.Color(look.fog).lerp(cloud, 0.85 * grey);
      look.sky = new T.Color(look.sky).lerp(new T.Color(0x93a0a8), 0.85 * grey);
      look.glow = new T.Color(look.glow).lerp(cloud, 0.9 * grey);
    }
    dark = look.night;
    // The moon takes over once the sun has set.
    offset.copy(day ? toward(Math.max(height, 16), bearing) : moon).multiplyScalar(150);
    // Grazing light needs more slack, or the road shades itself in stripes.
    const graze = Math.max(1, 75 / offset.y) ** 1.5;
    sun.shadow.bias = -0.00055 * graze;
    sun.shadow.normalBias = 0.035 * graze;
    sun.color.set(day ? look.sun : 0x9db4ff);
    sun.intensity = day ? look.power : 0.5 * T.MathUtils.smoothstep(-height, 3, 9);
    hemi.color.copy(look.hemi);
    hemi.intensity = look.fill;
    scene.fog.color.copy(look.fog);
    // Seen only until the sky has loaded.
    scene.background.copy(look.fog);
    haze(day ? toward(Math.max(height, 2), bearing) : moon, look.glow);
    const u = material.uniforms;
    u.tint.value.copy(look.sky);
    u.day.value = look.day;
    u.night.value = look.night;
    u.horizon.value.copy(look.fog);
    u.real.value = Math.max(height, 3) * RAD;
    high = height;
    // three.js angles run the other way round from compass bearings.
    if (baked) u.turn.value = (baked.bearing - bearing) * RAD;
    relight(height, grey, look);
    // The picture of the sky already has the strength of the hour.
    scene.environmentIntensity = Math.min(1.5, look.env / look.day);
    for (const [m, range] of glowing) shine(m, range);
    for (const light of [...lights, beam]) light.visible = dark > 0.15;
    puddles.visible = dark > 0.05;
    puddle.opacity = 0.3 * dark;
    select.options[0].textContent = "Live: " + new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", hour: "numeric", minute: "2-digit" }).format(Date.now());
    changed();
  }
  return {
    photograph,
    get dark() { return dark; },
    get height() { return high; },
    // Street lamps, the nearest first.
    get lamps() { return near; },
    refresh: () => (last = -Infinity),
    // Called every frame with the rider and the way the bike points.
    update(x, y, z, yaw, now, riding) {
      if (now - last > 30000) apply(now);
      arrange(x, z, now);
      if (!beam.visible) return;
      beam.intensity = riding ? 19 * dark : 0;
      beam.position.set(x + Math.sin(yaw) * 0.7, y + 1, z - Math.cos(yaw) * 0.7);
      beam.target.position.set(x + Math.sin(yaw) * 12, y - 0.2, z - Math.cos(yaw) * 12);
    },
  };
}
// A soft round pool of light.
function spot() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d"), fade = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [t, a] of [[0, 0.9], [0.3, 0.5], [0.65, 0.14], [1, 0]]) fade.addColorStop(t, `rgba(255,255,255,${a})`);
  g.fillStyle = "#000";
  g.fillRect(0, 0, 128, 128);
  g.fillStyle = fade;
  g.fillRect(0, 0, 128, 128);
  return new T.CanvasTexture(c);
}
