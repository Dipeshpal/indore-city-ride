import * as T from "./node_modules/three/build/three.module.js";
import { Pass, Effect } from "./node_modules/postprocessing/build/index.js";

// Light in the air. For every pixel the way from the eye is walked in steps,
// and the sun's shadow map tells which steps are lit: that draws shafts between
// buildings and trees. Street lamps get a soft ball of light, worked out in one go.
const STEPS = 16, REACH = 62, LAMPS = 10;
export class ShaftPass extends Pass {
  constructor(cam, sun) {
    super("Shafts");
    this.needsDepthTexture = true;
    this.needsSwap = false;
    this.cam = cam;
    this.sun = sun;
    this.air = new T.WebGLRenderTarget(2, 2, { type: T.HalfFloatType, depthBuffer: false });
    this.look = { sun: new T.Color(0), lamp: new T.Color(0), thick: 0 };
    this.fullscreenMaterial = new T.ShaderMaterial({
      depthTest: false, depthWrite: false, toneMapped: false,
      uniforms: {
        depth: { value: null }, shadow: { value: null }, shadowAt: { value: new T.Matrix4() }, back: { value: new T.Matrix4() },
        eye: { value: new T.Vector3() }, toSun: { value: new T.Vector3() }, sunLight: { value: this.look.sun }, lampLight: { value: this.look.lamp },
        thick: { value: 0 }, lamps: { value: Array.from({ length: LAMPS }, () => new T.Vector4()) },
      },
      vertexShader: "varying vec2 vUv; void main() { vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 1.0, 1.0); }",
      fragmentShader: `uniform highp sampler2D depth;
        uniform sampler2DShadow shadow;
        uniform mat4 shadowAt, back;
        uniform vec3 eye, toSun, sunLight, lampLight;
        uniform float thick;
        uniform vec4 lamps[${LAMPS}];
        varying vec2 vUv;
        void main() {
          vec4 far = back * vec4(vec3(vUv, texture2D(depth, vUv).r) * 2.0 - 1.0, 1.0);
          vec3 way = far.xyz / far.w - eye;
          float deep = length(way);
          way /= deep;
          vec3 light = vec3(0.0);
          if (thick > 0.0) {
            // A 4 by 4 pattern of starting points; the blur below evens it out exactly.
            ivec2 cell = ivec2(gl_FragCoord.xy) & 3;
            int k = cell.x ^ cell.y;
            float start = (float(((k & 1) << 3) | ((cell.y & 1) << 2) | (k & 2) | (cell.y >> 1)) + 0.5) / 16.0;
            float reach = min(deep, ${REACH.toFixed(1)}), stride = reach / ${STEPS.toFixed(1)}, sum = 0.0;
            for (int i = 0; i < ${STEPS}; i++) {
              float t = (float(i) + start) * stride;
              vec3 p = eye + way * t;
              vec4 s = shadowAt * vec4(p, 1.0);
              bool held = all(greaterThan(s.xyz, vec3(0.0))) && all(lessThan(s.xyz, vec3(1.0)));
              sum += (held ? textureLod(shadow, vec3(s.xy, s.z - 0.001), 0.0) : 0.6) * exp(-0.012 * t - 0.03 * max(p.y, 0.0));
            }
            // Air scatters light mostly onward, so shafts are brightest towards the sun.
            float c = dot(way, toSun), g = 0.72, phase = 0.16 + (1.0 - g * g) / pow(1.0 + g * g - 2.0 * g * c, 1.5) * 0.24;
            light += sunLight * sum * stride * thick * phase;
          }
          for (int i = 0; i < ${LAMPS}; i++) {
            if (lamps[i].w <= 0.0) continue;
            vec3 to = lamps[i].xyz - eye;
            float along = dot(to, way), miss = sqrt(max(dot(to, to) - along * along, 0.0) + 0.05);
            light += lampLight * lamps[i].w * (atan((deep - along) / miss) + atan(along / miss)) / (miss * (1.0 + miss * 0.45));
          }
          gl_FragColor = vec4(min(light, vec3(20.0)), 1.0);
        }`,
    });
  }
  setDepthTexture(texture) {
    this.fullscreenMaterial.uniforms.depth.value = texture;
  }
  setSize(w, h) {
    this.air.setSize(Math.max(1, Math.round(w / 2)), Math.max(1, Math.round(h / 2)));
  }
  // Lamps near the rider, faded in with distance so that none pops up.
  light(lamps, x, z) {
    this.fullscreenMaterial.uniforms.lamps.value.forEach((v, i) => {
      const l = lamps[i];
      if (l) v.set(l.x, l.y, l.z, T.MathUtils.smoothstep(75 - Math.hypot(l.x - x, l.z - z), 0, 30));
      else v.w = 0;
    });
  }
  render(gl) {
    const u = this.fullscreenMaterial.uniforms, { sun, cam } = this, map = sun.shadow.map;
    u.thick.value = map ? this.look.thick : 0;
    if (map) u.shadow.value = map.depthTexture;
    u.shadowAt.value.copy(sun.shadow.matrix);
    u.back.value.copy(cam.matrixWorld).multiply(cam.projectionMatrixInverse);
    u.eye.value.setFromMatrixPosition(cam.matrixWorld);
    u.toSun.value.subVectors(sun.position, sun.target.position).normalize();
    gl.setRenderTarget(this.air);
    gl.render(this.scene, this.camera);
  }
}

// Lays the half-size light over the picture. Four soft lookups cover the
// pattern of starting points.
export class Air extends Effect {
  constructor(air) {
    super("Air", `uniform sampler2D air; uniform vec2 gap;
      void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
        vec3 a = texture2D(air, uv + gap).rgb + texture2D(air, uv - gap).rgb
          + texture2D(air, uv + vec2(gap.x, -gap.y)).rgb + texture2D(air, uv + vec2(-gap.x, gap.y)).rgb;
        outputColor = vec4(inputColor.rgb + a * 0.25, inputColor.a);
      }`, { uniforms: new Map([["air", new T.Uniform(air.texture)], ["gap", new T.Uniform(new T.Vector2())]]) });
  }
  setSize(w, h) {
    this.uniforms.get("gap").value.set(2 / w, 2 / h);
  }
}
