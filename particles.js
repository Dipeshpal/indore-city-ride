import * as T from "./node_modules/three/build/three.module.js";

// One pool of particles for everything small that flies: dust and spray from
// the wheels, exhaust and falling leaves. The graphics card moves them, so a
// particle costs work only in the moment it is born. All are one draw call.
const KINDS = {
  // Life in seconds, size at birth and growth in metres, fall, drag, colour, strength, tumbling.
  dust: { life: 1.4, size: 0.24, grow: 1.05, fall: -0.12, drag: 1.7, color: 0xcdbfa8, alpha: 0.5 },
  spray: { life: 0.55, size: 0.05, grow: 0.09, fall: 7.5, drag: 0.5, color: 0xdfe8ee, alpha: 0.5 },
  smoke: { life: 1.7, size: 0.1, grow: 0.62, fall: -0.42, drag: 1.5, color: 0x77736e, alpha: 0.2 },
  leaf: { life: 7, size: 0.1, grow: 0, fall: 0.14, drag: 0.15, color: 0x8b8a35, alpha: 1, leaf: 1 },
};
export function particles(scene, count, calm) {
  const g = new T.BufferGeometry(), layout = { position: 3, speed: 3, born: 4, look: 4, move: 3 }, data = {}, tint = new T.Color();
  for (const key in layout) {
    data[key] = new Float32Array(count * layout[key]);
    g.setAttribute(key, new T.BufferAttribute(data[key], layout[key]).setUsage(T.DynamicDrawUsage));
  }
  data.born.fill(-1e6);
  const uniforms = { clock: { value: 0 }, scale: { value: 400 }, light: { value: new T.Color(1, 1, 1) } },
    cloud = new T.Points(g, new T.ShaderMaterial({
      uniforms, transparent: true, depthWrite: false, fog: false,
      vertexShader: `attribute vec3 speed, move; attribute vec4 born, look;
        uniform float clock, scale; varying vec4 vLook; varying vec2 vTurn;
        void main() {
          float age = clock - born.x, t = age / max(born.y, 0.01);
          vLook = vec4(0.0);
          vTurn = vec2(0.0);
          gl_Position = vec4(0.0, 0.0, 2.0, 1.0);
          gl_PointSize = 1.0;
          if (t < 0.0 || t >= 1.0) return;
          // Drag slows the first push, then gravity or warm air takes over.
          vec3 p = position + speed * (1.0 - exp(-move.y * age)) / move.y - vec3(0.0, 0.5 * move.x * age * age, 0.0);
          p.xz += move.z * vec2(sin(age * 2.1 + born.x * 7.0), cos(age * 1.7 + born.x * 5.0)) * 0.45;
          vec4 view = viewMatrix * vec4(p, 1.0);
          float size = born.z + born.w * sqrt(t);
          gl_Position = projectionMatrix * view;
          gl_PointSize = min(240.0, size * scale / max(0.1, -view.z));
          float fade = move.z > 0.0 ? smoothstep(0.0, 0.06, t) * smoothstep(1.0, 0.9, t) : (1.0 - t) * smoothstep(0.0, 0.08, t);
          // Nothing may fill the view of the rider.
          vLook = vec4(look.rgb, look.a * fade * smoothstep(0.5, 1.6, -view.z));
          vTurn = vec2(move.z, age * 3.0 + born.x * 11.0);
        }`,
      fragmentShader: `uniform vec3 light; varying vec4 vLook; varying vec2 vTurn;
        void main() {
          vec2 p = gl_PointCoord - 0.5;
          float a;
          if (vTurn.x > 0.0) {
            float c = cos(vTurn.y), s = sin(vTurn.y);
            p = mat2(c, -s, s, c) * p * vec2(1.0, 1.4 + 1.8 * abs(sin(vTurn.y * 0.7)));
            a = step(length(p * vec2(1.0, 2.0)), 0.46);
          } else a = smoothstep(0.5, 0.0, length(p));
          if (a * vLook.a < 0.004) discard;
          gl_FragColor = vec4(vLook.rgb * light, a * vLook.a);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    }));
  cloud.frustumCulled = false;
  cloud.renderOrder = 4;
  scene.add(cloud);
  let next = 0, fresh = false, now = 0;
  const jitter = (n) => (Math.random() - 0.5) * n;
  return {
    cloud,
    // How many are in the air.
    alive() {
      let n = 0;
      for (let i = 0; i < count; i++) if (now - data.born[i * 4] < data.born[i * 4 + 1]) n++;
      return n;
    },
    emit(kind, x, y, z, vx = 0, vy = 0, vz = 0, spread = 0.5, strength = 1) {
      if (calm.matches) return;
      const k = KINDS[kind], i = next, shade = 0.85 + Math.random() * 0.3;
      next = (next + 1) % count;
      tint.setHex(k.color).multiplyScalar(shade);
      data.position.set([x + jitter(0.12), y, z + jitter(0.12)], i * 3);
      data.speed.set([vx + jitter(spread), vy + jitter(spread * 0.6), vz + jitter(spread)], i * 3);
      data.born.set([now, k.life * (0.75 + Math.random() * 0.5), k.size, k.grow], i * 4);
      data.look.set([tint.r, tint.g, tint.b, k.alpha * strength], i * 4);
      data.move.set([k.fall, k.drag, k.leaf || 0], i * 3);
      fresh = true;
    },
    // `light` is how bright and in which colour the air is lit.
    update(clock, height, fov, light) {
      now = clock;
      uniforms.clock.value = clock;
      uniforms.scale.value = height / (2 * Math.tan((fov * Math.PI) / 360));
      uniforms.light.value.copy(light);
      if (!fresh) return;
      fresh = false;
      for (const key in layout) g.attributes[key].needsUpdate = true;
    },
  };
}
