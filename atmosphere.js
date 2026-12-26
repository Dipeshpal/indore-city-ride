import * as T from "./node_modules/three/build/three.module.js";

// Shadows that are sharp where they start and blur with distance, as under a
// real sun. The map only answers "is this lit?", so four depths are asked in
// turn to learn how far away the thing is that takes the light. `depth` is the
// reach of the shadow camera in metres. Call before any material is built.
export function softShadows(depth) {
  const gap = (metres) => (metres / depth).toFixed(6), chunk = T.ShaderChunk.shadowmap_pars_fragment,
    start = chunk.indexOf("float getShadow( sampler2DShadow shadowMap"), body = chunk.indexOf("float shadow = 1.0;", start), from = chunk.indexOf("shadow = (", body + 20), to = chunk.indexOf(") * 0.2;", from) + 8;
  if (start < 0 || body < 0 || from < 0 || to < from) return void console.warn("Soft shadows: three.js has changed");
  T.ShaderChunk.shadowmap_pars_fragment = chunk.slice(0, body) + `
      // How the depth of this surface changes across the map, so that a wide
      // blur does not make a slope shade itself.
      vec3 alongX = dFdx(shadowCoord.xyz), alongY = dFdy(shadowCoord.xyz);
      float area = alongX.x * alongY.y - alongX.y * alongY.x;
      vec2 slope = abs(area) > 1e-14 ? vec2(alongY.y * alongX.z - alongX.y * alongY.z, alongX.x * alongY.z - alongY.x * alongX.z) / area : vec2(0.0);
      slope = clamp(slope, -1.6, 1.6);
      ` + chunk.slice(body, from) + `
      vec4 taken = vec4(0.0);
      for (int i = 0; i < 4; i++) {
        vec2 wide = vogelDiskSample(i, 4, phi) * texelSize * 11.0;
        vec3 at = shadowCoord.xyz + vec3(wide, dot(wide, slope));
        taken += vec4(1.0) - vec4(textureLod(shadowMap, at, 0.0), textureLod(shadowMap, at - vec3(0.0, 0.0, ${gap(1.2)}), 0.0), textureLod(shadowMap, at - vec3(0.0, 0.0, ${gap(5)}), 0.0), textureLod(shadowMap, at - vec3(0.0, 0.0, ${gap(14)}), 0.0));
      }
      if (taken.x > 0.0) {
        float away = dot(taken.yzw, vec3(1.2, 3.8, 11.0)) / taken.x, blur = clamp(1.0 + away * 0.62, 1.0, 11.0);
        shadow = 0.0;
        for (int i = 0; i < 9; i++) {
          vec2 near = vogelDiskSample(i, 9, phi) * texelSize * blur;
          shadow += textureLod(shadowMap, shadowCoord.xyz + vec3(near, dot(near, slope)), 0.0);
        }
        shadow /= 9.0;
      }` + chunk.slice(to);
}

// Height fog that thins with altitude and glows toward the sun. Patches the
// shared fog chunks once, so every lit, basic and line material picks it up.
// Returns a function that moves the glow as the day passes.
export function haze() {
  // Plain objects: three.js clones vectors and colours for every material, but
  // shares these, so one change reaches them all.
  const hazeSun = { value: { x: 0, y: 1, z: 0 } }, hazeGlow = { value: { x: 1, y: 1, z: 1 } };
  for (const { uniforms } of Object.values(T.ShaderLib))
    if (uniforms.fogColor) Object.assign(uniforms, { hazeSun, hazeGlow });
  T.ShaderChunk.fog_pars_vertex = `#ifdef USE_FOG
  varying float vFogDepth;
  varying vec3 vFogWorld;
#endif`;
  T.ShaderChunk.fog_vertex = `#ifdef USE_FOG
  vFogDepth = - mvPosition.z;
  vec4 fogWorld = vec4(transformed, 1.0);
  #ifdef USE_INSTANCING
    fogWorld = instanceMatrix * fogWorld;
  #endif
  vFogWorld = (modelMatrix * fogWorld).xyz;
#endif`;
  T.ShaderChunk.fog_pars_fragment = `#ifdef USE_FOG
  uniform vec3 fogColor;
  uniform vec3 hazeSun;
  uniform vec3 hazeGlow;
  varying float vFogDepth;
  varying vec3 vFogWorld;
  #ifdef FOG_EXP2
    uniform float fogDensity;
  #else
    uniform float fogNear;
    uniform float fogFar;
  #endif
#endif`;
  T.ShaderChunk.fog_fragment = `#ifdef USE_FOG
  #ifdef FOG_EXP2
    float fogAmount = 1.0 - exp(- fogDensity * fogDensity * vFogDepth * vFogDepth);
    fogAmount *= mix(1.0, 0.35, smoothstep(2.0, 70.0, vFogWorld.y));
  #else
    float fogAmount = smoothstep(fogNear, fogFar, vFogDepth);
  #endif
  vec3 fogView = normalize(vFogWorld - cameraPosition);
  float fogSun = pow(max(dot(fogView, hazeSun), 0.0), 6.0);
  vec3 fogTint = mix(fogColor, hazeGlow, fogSun * 0.75);
  gl_FragColor.rgb = mix(gl_FragColor.rgb, fogTint, fogAmount);
#endif`;
  return (sun, glow) => {
    Object.assign(hazeSun.value, { x: sun.x, y: sun.y, z: sun.z });
    Object.assign(hazeGlow.value, { x: glow.r, y: glow.g, z: glow.b });
  };
}
