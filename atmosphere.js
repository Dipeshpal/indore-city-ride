import * as T from "./node_modules/three/build/three.module.js";

// Height fog that thins with altitude and glows toward the sun. Patches the
// shared fog chunks once, so every lit, basic and line material picks it up.
export function haze(sunDirection, sunColor) {
  const v = (a) => `vec3(${a.map((n) => n.toFixed(4)).join(",")})`;
  const sunDir = sunDirection.clone().normalize().toArray(),
    glow = new T.Color(sunColor).toArray();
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
  float fogSun = pow(max(dot(fogView, ${v(sunDir)}), 0.0), 6.0);
  vec3 fogTint = mix(fogColor, ${v(glow)}, fogSun * 0.75);
  gl_FragColor.rgb = mix(gl_FragColor.rgb, fogTint, fogAmount);
#endif`;
}
