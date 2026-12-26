import * as T from "./node_modules/three/build/three.module.js";

// Planar reflections for wet streets, lakes and the river. The city is drawn a
// second time from below the surface into a small picture, which the surface
// then uses in place of the reflected sky. This runs only while something can
// show it, because it costs almost as much as the view itself.
const shared = {
  tMirror: { value: null }, uMirrorAt: { value: new T.Matrix4() }, uMirror: { value: 0 },
  uLevel: { value: 0 }, uWet: { value: 0 },
};
const DECLARE = `uniform sampler2D tMirror;
  uniform mat4 uMirrorAt;
  uniform float uMirror, uLevel, uWet;
  varying vec3 vFlat;
  float puddleHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float puddleNoise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(puddleHash(i), puddleHash(i + vec2(1.0, 0.0)), f.x), mix(puddleHash(i + vec2(0.0, 1.0)), puddleHash(i + 1.0), f.x), f.y);
  }`;

// Lets a surface show the picture. Roads also collect puddles in the rain.
export function reflective(material, { puddles = false, ripple = 0.02 } = {}) {
  const before = material.onBeforeCompile;
  material.onBeforeCompile = (shader, gl) => {
    before?.call(material, shader, gl);
    Object.assign(shader.uniforms, shared);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vFlat;")
      .replace("#include <project_vertex>", "#include <project_vertex>\nvFlat = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    let body = shader.fragmentShader.replace("#include <common>", "#include <common>\n" + DECLARE);
    if (puddles) body = body
      .replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>
        float pool = uWet > 0.01 && vFlat.y < 0.5 ? smoothstep(0.52, 0.66, puddleNoise(vFlat.xz * 0.31) * 0.68 + puddleNoise(vFlat.xz * 1.37 + 9.0) * 0.32) * uWet : 0.0;
        roughnessFactor = mix(roughnessFactor, 0.05, pool);
        diffuseColor.rgb *= 1.0 - 0.42 * pool;`)
      .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
        normal = normalize(mix(normal, nonPerturbedNormal, pool * 0.94));`);
    shader.fragmentShader = body.replace("#include <lights_fragment_maps>", `#include <lights_fragment_maps>
      #if defined(USE_ENVMAP) && defined(RE_IndirectSpecular)
        float mirrored = uMirror * (1.0 - smoothstep(0.12, 0.4, abs(vFlat.y - uLevel)));
        if (mirrored > 0.0) {
          vec4 held = uMirrorAt * vec4(vFlat, 1.0);
          vec2 spot = held.xy / held.w + inverseTransformDirection(normal, viewMatrix).xz * ${ripple.toFixed(3)};
          radiance = mix(radiance, textureLod(tMirror, spot, material.roughness * 7.0).rgb, mirrored);
        }
      #endif`);
  };
  return material;
}

export function mirror(gl, scene, scale) {
  const target = new T.WebGLRenderTarget(2, 2, { type: T.HalfFloatType, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter }),
    // Shown while the picture itself is drawn: a surface cannot read what it is drawn into.
    blank = new T.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1), eye = new T.PerspectiveCamera(), size = new T.Vector2(),
    plane = new T.Plane(), clip = new T.Vector4(), q = new T.Vector4(), flip = new T.Matrix4(), turn = new T.Matrix4().makeScale(-1, 1, 1), up = new T.Vector3(0, 1, 0), foot = new T.Vector3();
  blank.needsUpdate = true;
  shared.tMirror.value = blank;
  eye.matrixAutoUpdate = eye.matrixWorldAutoUpdate = false;
  let drawn = false;
  // `strength` 0 switches it off. `hide` are things that have no reflection.
  // With `slow` every second picture is used twice: it keeps its place in the
  // city, so that only what moves lags a little.
  return (cam, level, strength, wet, hide = [], slow = false) => {
    shared.uWet.value = wet;
    if (slow && drawn && strength > 0 && shared.uLevel.value === level) return void (drawn = false);
    drawn = false;
    shared.uMirror.value = 0;
    if (strength <= 0 || cam.position.y <= level + 0.05) return;
    gl.getDrawingBufferSize(size).multiplyScalar(scale).round();
    if (target.width !== size.x || target.height !== size.y) target.setSize(size.x, size.y);
    // Turned upside down about the surface, then flipped sideways so that
    // triangles keep their front.
    cam.updateMatrixWorld();
    flip.makeScale(1, -1, 1).setPosition(0, 2 * level, 0);
    eye.matrixWorld.multiplyMatrices(flip, cam.matrixWorld).multiply(turn);
    eye.matrixWorldInverse.copy(eye.matrixWorld).invert();
    eye.near = cam.near;
    eye.far = cam.far;
    eye.projectionMatrix.copy(cam.projectionMatrix);
    shared.uMirrorAt.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(eye.projectionMatrix).multiply(eye.matrixWorldInverse);
    // Cut away the road itself and what lies below it (Lengyel's oblique near plane).
    plane.setFromNormalAndCoplanarPoint(up, foot.set(0, level + 0.16, 0)).applyMatrix4(eye.matrixWorldInverse);
    clip.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant);
    const e = eye.projectionMatrix.elements;
    q.set((Math.sign(clip.x) + e[8]) / e[0], (Math.sign(clip.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]);
    clip.multiplyScalar(2 / clip.dot(q));
    e[2] = clip.x, e[6] = clip.y, e[10] = clip.z + 1, e[14] = clip.w;
    eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert();

    const shown = hide.filter((o) => o.visible), before = gl.getRenderTarget(), auto = gl.shadowMap.autoUpdate;
    for (const o of shown) o.visible = false;
    shared.tMirror.value = blank;
    gl.shadowMap.autoUpdate = false;
    gl.setRenderTarget(target);
    gl.clear();
    gl.render(scene, eye);
    gl.setRenderTarget(before);
    gl.shadowMap.autoUpdate = auto;
    for (const o of shown) o.visible = true;
    shared.tMirror.value = target.texture;
    shared.uLevel.value = level;
    shared.uMirror.value = strength;
    drawn = true;
  };
}
