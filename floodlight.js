// Night illumination of landmarks. Walls inside the boxes below glow as if lit
// by lamps at the foot of every storey, so no extra lights are needed. Rajwada
// changes colour like the show photographed there in February 2023; the other
// places have plain warm or white light, which is a guess.
const WARM = [1, 0.72, 0.36], WHITE = [1, 0.93, 0.8], PEACH = [1, 0.6, 0.3],
  // Centre x, z, half sizes, foot, storey height, strength and colour. The
  // first box that holds a point wins. No colour means the changing show.
  PLACES = [
    [4, -46.4, 15, 14.2, 0, 4.1, 1.45, null],
    [-4, -46.4, 24, 44, 0, 8.5, 0.62, WARM],
    [298, -112, 36, 48, 0, 9, 1.1, WARM],
    [1220, -248, 27, 19, 0, 6.2, 0.62, PEACH],
    [-815, 1988, 33, 72, 0, 6.3, 0.5, WHITE],
    [5452, -1472, 13, 14, 0, 6, 0.6, WHITE],
    [5473, -1466, 5, 5, 0, 6, 0.6, WARM],
    [-1731, 3087.6, 15, 11, 0, 6.5, 0.55, WHITE],
    [-1774, 3092.5, 7, 21, 0, 4, 0.6, WARM],
    [-1700, 3105, 21, 13, 0, 3.2, 0.4, WARM],
    [8325, -3192, 94, 180, 0, 12.5, 0.42, WARM],
    [1384, 132, 14, 65, 0, 5, 0.4, WHITE],
    [-1345, -286, 10, 9.5, 0, 10, 0.5, WARM],
    [-602, 202, 11, 16, 0, 5, 0.2, WARM],
    [2499, 1411, 24, 34, 0, 10.6, 0.45, WARM],
    [-1970, 1953, 18, 18, 0, 5.8, 0.5, WARM],
    [-5831, -1366, 20, 9, 0, 16, 0.5, WARM],
    [2535.5, -700, 115, 115, 0, 15, 0.42, WHITE],
    [2734, 625, 24, 21, 0, 8, 0.5, WARM],
    [1393, 462, 26, 36, 0, 7, 0.3, WHITE],
    [2874, 403, 14, 60, 0, 11, 0.4, WHITE],
    [1712, 2462, 26, 22, 0, 4.6, 0.4, WARM],
    [1602, 2531, 30, 24, 0, 4.6, 0.3, WARM],
    [7850, -4275, 34, 24, 0, 7, 0.45, WARM],
  ],
  vec = (list) => `vec4(${list.map((v) => v.toFixed(3)).join(", ")})`;

const uniforms = { uLit: { value: 0 }, uShow: { value: 0 } };
export function illuminate(material, name) {
  const before = material.onBeforeCompile;
  material.onBeforeCompile = (shader, gl) => {
    before?.call(material, shader, gl);
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", `#include <common>
        flat varying int vPlace;
        varying vec3 vSpot;
        uniform float uLit;
        const vec4 LIT_AREA[${PLACES.length}] = vec4[](${PLACES.map((p) => vec(p.slice(0, 4))).join(", ")});`)
      .replace("#include <project_vertex>", `#include <project_vertex>
        vSpot = (modelMatrix * vec4(transformed, 1.0)).xyz;
        vPlace = -1;
        if (uLit > 0.01)
          for (int i = ${PLACES.length - 1}; i >= 0; i--)
            if (abs(vSpot.x - LIT_AREA[i].x) < LIT_AREA[i].z && abs(vSpot.z - LIT_AREA[i].y) < LIT_AREA[i].w) vPlace = i;`);
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>
        flat varying int vPlace;
        varying vec3 vSpot;
        uniform float uLit, uShow;
        const vec4 LIT_TINT[${PLACES.length}] = vec4[](${PLACES.map((p) => vec([...(p[7] || [0, 0, 0]), p[6]])).join(", ")});
        const vec2 LIT_STOREY[${PLACES.length}] = vec2[](${PLACES.map((p) => `vec2(${p[4].toFixed(2)}, ${p[5].toFixed(2)})`).join(", ")});
        vec3 litHue(float h) { return clamp(abs(fract(h + vec3(0.0, 0.6667, 0.3333)) * 6.0 - 3.0) - 1.0, 0.0, 1.0); }
        // Five looks, each held for a while and blended into the next.
        vec3 litShow(float look, float floorNo, float side) {
          if (look < 0.5) return floorNo < 2.0 ? vec3(1.0, 0.07, 0.05) : floorNo < 3.0 ? vec3(1.0, 0.75, 0.8) : floorNo < 4.0 ? vec3(0.05, 1.0, 0.3) : vec3(0.08, 0.2, 1.0);
          if (look < 1.5) return floorNo < 2.0 ? vec3(0.08, 0.9, 0.22) : floorNo < 4.0 ? vec3(1.0, 0.96, 0.88) : vec3(1.0, 0.42, 0.05);
          if (look < 2.5) return litHue(side * 0.022 + floorNo * 0.09 + uShow * 0.05);
          if (look < 3.5) return mix(vec3(1.0, 0.62, 0.22), vec3(1.0, 0.86, 0.6), step(3.0, floorNo));
          return floorNo < 3.0 ? vec3(0.1, 0.95, 0.55) : floorNo < 4.0 ? vec3(0.25, 0.85, 1.0) : vec3(1.0, 0.72, 0.4);
        }`)
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
        if (vPlace >= 0 && uLit > 0.01) {
          vec2 storey = LIT_STOREY[vPlace];
          float up = (vSpot.y - storey.x) / storey.y, floorNo = floor(up), t = fract(up);
          // Bright at the foot of a storey, fading to the eaves above.
          float glow = 0.22 + 0.95 * exp(-3.2 * t) + 0.25 * exp(-9.0 * abs(t - 0.62));
          vec3 tint = LIT_TINT[vPlace].rgb;
          if (tint.r + tint.g + tint.b < 0.01) {
            float phase = uShow / 11.0, look = mod(floor(phase), 5.0);
            tint = mix(litShow(look, floorNo, vSpot.z), litShow(mod(look + 1.0, 5.0), floorNo, vSpot.z), smoothstep(0.82, 1.0, fract(phase)));
          }
          // Lamps shine on walls, not on roofs or paving.
          vec3 facing = normalize(cross(dFdx(vSpot), dFdy(vSpot)));
          float wall = smoothstep(0.75, 0.35, abs(facing.y)) * smoothstep(0.02, 0.3, vSpot.y);
          totalEmissiveRadiance += mix(diffuseColor.rgb, vec3(0.5), 0.42) * tint * glow * wall * LIT_TINT[vPlace].a * uLit;
        }`);
  };
  material.customProgramCacheKey = () => "lit-" + name;
  return material;
}
// `dark` runs from 0 by day to 1 at night.
export function shine(dark, clock) {
  uniforms.uLit.value = dark > 0.25 ? (dark - 0.25) / 0.75 : 0;
  uniforms.uShow.value = clock;
}
