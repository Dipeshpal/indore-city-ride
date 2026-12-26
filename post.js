import * as T from "./node_modules/three/build/three.module.js";
import {
  EffectComposer, RenderPass, EffectPass, Effect, BlendFunction,
  BloomEffect, SMAAEffect, SMAAPreset, ToneMappingEffect, ToneMappingMode,
  VignetteEffect,
} from "./node_modules/postprocessing/build/index.js";
import { N8AOPostPass } from "./node_modules/n8ao/dist/N8AO.js";

// Pick a tier once. ?q=low|med|high overrides; software GL (CI SwiftShader)
// starts low and phones medium so the ride stays responsive.
export function quality(gl) {
  const asked = new URLSearchParams(location.search).get("q");
  if (["low", "med", "high"].includes(asked)) return asked;
  const ctx = gl.getContext(),
    info = ctx.getExtension("WEBGL_debug_renderer_info"),
    name = info ? ctx.getParameter(info.UNMASKED_RENDERER_WEBGL) : "";
  if (/swiftshader|llvmpipe|software/i.test(name)) return "low";
  if (matchMedia("(any-pointer:coarse)").matches || innerWidth < 760) return "med";
  return "high";
}

// Warm highlights, cool shadows and a gentle S-curve, after tone mapping.
class Grade extends Effect {
  constructor() {
    super("Grade", `
      void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
        vec3 c = inputColor.rgb;
        float l = dot(c, vec3(.2126, .7152, .0722));
        c = mix(c, c * vec3(.93, 1.0, 1.06), (1. - smoothstep(.0, .45, l)) * .55);
        c = mix(c, c * vec3(1.06, 1.0, .9), smoothstep(.45, 1., l) * .6);
        c = mix(c, c * c * (3. - 2. * c), .22);
        c = mix(vec3(l), c, 1.08);
        outputColor = vec4(clamp(c, 0., 1.), inputColor.a);
      }`);
  }
}

// One NaN or infinite pixel is enough for bloom to black out a whole frame.
// Every built-in material ends here, so keep its colour finite.
T.ShaderChunk.opaque_fragment += `
gl_FragColor.r = gl_FragColor.r > 0.0 ? min(gl_FragColor.r, 100.0) : 0.0;
gl_FragColor.g = gl_FragColor.g > 0.0 ? min(gl_FragColor.g, 100.0) : 0.0;
gl_FragColor.b = gl_FragColor.b > 0.0 ? min(gl_FragColor.b, 100.0) : 0.0;
`;

export function pipeline(gl, scene, cam, tier) {
  gl.setPixelRatio(tier === "high" ? Math.min(devicePixelRatio, 1.5) : 1);
  if (tier === "low") {
    gl.toneMapping = T.ACESFilmicToneMapping;
    return { render: () => gl.render(scene, cam), resize() {} };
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
  composer.addPass(new EffectPass(cam,
    new BloomEffect({ intensity: 0.55, luminanceThreshold: 0.92, luminanceSmoothing: 0.25, mipmapBlur: true }),
    new ToneMappingEffect({ mode: ToneMappingMode.ACES_FILMIC }),
    new Grade(),
    // No animated film grain: it changed every frame and read as flicker.
    new VignetteEffect({ offset: 0.32, darkness: 0.52 }),
  ));
  composer.addPass(new EffectPass(cam, new SMAAEffect({ preset: SMAAPreset.HIGH })));
  return {
    target: composer.inputBuffer,
    render: (dt) => composer.render(dt),
    resize: (w, h) => composer.setSize(w, h),
  };
}
