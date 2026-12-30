import * as T from "./node_modules/three/build/three.module.js";
import {
  EffectComposer, RenderPass, EffectPass, Effect, BlendFunction,
  BloomEffect, SMAAEffect, SMAAPreset, ToneMappingEffect, ToneMappingMode,
  VignetteEffect,
} from "./node_modules/postprocessing/build/index.js";
import { ShaftPass, Air } from "./shafts.js";
import { N8AOPostPass } from "./node_modules/n8ao/dist/N8AO.js";

// Pick a tier once. ?q=low|med|high overrides; software GL (CI SwiftShader)
// starts low and phones medium so the ride stays responsive.
export function graphicsPreference() {
  let asked = new URLSearchParams(location.search).get("q");
  try { asked ??= localStorage.getItem("ride-quality"); } catch {}
  return ["low", "med", "high", "ultra"].includes(asked) ? asked : "auto";
}
export function quality(gl) {
  const asked = graphicsPreference();
  if (asked !== "auto") return asked === "ultra" ? "high" : asked;
  const ctx = gl.getContext(),
    info = ctx.getExtension("WEBGL_debug_renderer_info"),
    name = info ? ctx.getParameter(info.UNMASKED_RENDERER_WEBGL) : "";
  if (/swiftshader|llvmpipe|software/i.test(name)) return "low";
  if (matchMedia("(any-pointer:coarse)").matches || innerWidth < 760) return "med";
  return "high";
}

// Colour of the shadows and of the lights, contrast, and strength of colour, for
// each mood of the city. `day` is the look the game has always had.
const MOODS = {
  day: { low: [0.93, 1, 1.06], high: [1.06, 1, 0.9], curve: 0.22, rich: 1.08 },
  golden: { low: [0.88, 0.98, 1.14], high: [1.07, 1, 0.88], curve: 0.24, rich: 1.08 },
  night: { low: [0.84, 0.96, 1.2], high: [1.1, 1, 0.86], curve: 0.26, rich: 1.1 },
  rain: { low: [0.9, 1, 1.09], high: [0.98, 1, 1.03], curve: 0.16, rich: 0.9 },
};
// Toned shadows and highlights and a gentle S-curve, after tone mapping.
class Grade extends Effect {
  constructor() {
    super("Grade", `
      uniform vec3 low, high; uniform float curve, rich;
      void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
        vec3 c = inputColor.rgb;
        float l = dot(c, vec3(.2126, .7152, .0722));
        c = mix(c, c * low, (1. - smoothstep(.0, .45, l)) * .55);
        c = mix(c, c * high, smoothstep(.45, 1., l) * .6);
        c = mix(c, c * c * (3. - 2. * c), curve);
        c = mix(vec3(l), c, rich);
        outputColor = vec4(clamp(c, 0., 1.), inputColor.a);
      }`, { uniforms: new Map([["low", new T.Uniform(new T.Vector3())], ["high", new T.Uniform(new T.Vector3())], ["curve", new T.Uniform(0)], ["rich", new T.Uniform(1)]]) });
    this.mood({ day: 1 });
  }
  // Shares of the moods, which add up to 1.
  mood(shares) {
    const sum = (key, i) => Object.entries(shares).reduce((s, [name, share]) => s + share * (i === undefined ? MOODS[name][key] : MOODS[name][key][i]), 0);
    for (const key of ["low", "high"]) this.uniforms.get(key).value.set(sum(key, 0), sum(key, 1), sum(key, 2));
    for (const key of ["curve", "rich"]) this.uniforms.get(key).value = sum(key);
  }
}

// One NaN or infinite pixel is enough for bloom to black out a whole frame.
// Every built-in material ends here, so keep its colour finite.
T.ShaderChunk.opaque_fragment += `
gl_FragColor.r = gl_FragColor.r > 0.0 ? min(gl_FragColor.r, 100.0) : 0.0;
gl_FragColor.g = gl_FragColor.g > 0.0 ? min(gl_FragColor.g, 100.0) : 0.0;
gl_FragColor.b = gl_FragColor.b > 0.0 ? min(gl_FragColor.b, 100.0) : 0.0;
`;

export function pipeline(gl, scene, cam, tier, sun) {
  gl.setPixelRatio(graphicsPreference() === "ultra" ? Math.min(2, Math.max(1.25,devicePixelRatio)) :
    tier === "high" ? Math.min(devicePixelRatio, 1.5) : 1);
  if (tier === "low") {
    gl.toneMapping = T.ACESFilmicToneMapping;
    return { render: () => gl.render(scene, cam), resize() {}, mood() {} };
  }
  gl.toneMapping = T.NoToneMapping;
  const composer = new EffectComposer(gl, { frameBufferType: T.HalfFloatType });
  composer.addPass(new RenderPass(scene, cam));
  const ao = new N8AOPostPass(scene, cam, innerWidth, innerHeight);
  Object.assign(ao.configuration, {
    aoRadius: 2.2,
    distanceFalloff: 1.2,
    intensity: 2.4,
    halfRes: true,
    depthAwareUpsampling: true,
    gammaCorrection: false,
    color: new T.Color(0x1a0f08),
  });
  ao.setQualityMode(tier === "high" ? "Medium" : "Low");
  composer.addPass(ao);
  const grade = new Grade(), shafts = tier === "high" ? new ShaftPass(cam, sun) : null;
  if (shafts) composer.addPass(shafts);
  composer.addPass(new EffectPass(cam,
    ...(shafts ? [new Air(shafts.air)] : []),
    new BloomEffect({ intensity: 0.55, luminanceThreshold: 0.92, luminanceSmoothing: 0.25, mipmapBlur: true }),
    new ToneMappingEffect({ mode: ToneMappingMode.ACES_FILMIC }),
    grade,
    // No animated film grain: it changed every frame and read as flicker.
    new VignetteEffect({ offset: 0.32, darkness: 0.52 }),
  ));
  composer.addPass(new EffectPass(cam, new SMAAEffect({ preset: SMAAPreset.HIGH })));
  return {
    shafts,
    mood: (shares) => grade.mood(shares),
    target: composer.inputBuffer,
    render: (dt) => composer.render(dt),
    resize: (w, h) => composer.setSize(w, h),
  };
}
