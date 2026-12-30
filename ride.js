import { glazing } from "./cinema.js";
import {mapControls} from "./map.js";
import { sound } from "./audio.js";
import { indexWalls, forgetWalls, wall, contact, strike, velocity } from "./physics.js";
import { HDRLoader } from "./node_modules/three/examples/jsm/loaders/HDRLoader.js";
import { traffic, shading, pedestrian } from "./street.js";
import { courtyard, insidePalace } from "./palace.js";
import { life } from "./life.js";
import { decorate } from "./frontages.js";
import { verifiedStoreys } from "./storefronts.js";
import { monuments } from "./monuments.js";
import { graphicsPreference, quality, pipeline } from "./post.js";
import { haze, softShadows } from "./atmosphere.js";
import { mirror, reflective } from "./mirror.js";
import { particles } from "./particles.js";
import { finish } from "./vehicles.js";
import { STYLES, amend, decode, grove, hang, kit, signboards } from "./kit.js";
import { contains, corrections } from "./fixes.js";
import { metro } from "./metro.js";
import { MODELS as MALLS, cladding } from "./vijaynagar.js";
import * as khajrana from "./khajrana.js";
import * as citadel from "./citadel.js";
import * as lalbagh from "./lalbagh.js";
import * as annapurna from "./annapurna.js";
import * as gandhihall from "./gandhihall.js";
import * as stadium from "./stadium.js";
import * as chappan from "./chappan.js";
import * as shrines from "./shrines.js";
import * as junction from "./junction.js";
import * as airport from "./airport.js";
import * as zoo from "./zoo.js";
import * as museum from "./museum.js";
import * as park from "./park.js";
import * as hanuman from "./hanuman.js";
import * as bijasan from "./bijasan.js";
import * as sirpur from "./sirpur.js";
import * as kingedward from "./kingedward.js";
import * as nehru from "./nehru.js";
import * as busstand from "./busstand.js";
import * as mgm from "./mgm.js";
import * as holkarcollege from "./holkarcollege.js";
import * as iskcon from "./iskcon.js";
import * as police from "./officer.js";
import { railway } from "./railway.js";
import { passport, PLACES as STAMPS } from "./passport.js";
import { delivery } from "./delivery.js";
import { fares } from "./fares.js";
import { garage } from "./garage.js";
import { festival } from "./festival.js";
import { postcard } from "./postcard.js";
import { pack } from "./buffers.js";
import { weather, sky as weatherNow } from "./weather.js";
import { illuminate, shine } from "./floodlight.js";
import { bazaar } from "./sarafa.js";
import { navigator as pathfinder } from "./navigate.js";
import { flyovers } from "./flyovers.js";
import { roadsides } from "./roadsides.js";
import { install } from "./install.js";
import { daylight, sunAt, glow, lamp, forgetLamps, lampsNear } from "./daylight.js";
import { radio } from "./radio.js";
import * as T from "./node_modules/three/build/three.module.js";
import { WATER_Y } from "./water.js";
import { roadwork } from "./roadwork.js";
const [city, expansion, terrain] = await Promise.all(["city.json","expansion.json","terrain.json"].map(async file => {
  const response = await fetch(file);
  if (!response.ok) throw new Error("Cannot load " + file);
  return response.json();
}));
// Storeys, style and roof of each mapped building, sampled from open data by
// stream_tiles.py, and corrections reviewed on GitHub.
const [sampled, fixes] = await Promise.all([
  fetch("base.json").then((res) => (res.ok ? res.json() : null)).catch(() => null),
  corrections(),
]);
const {water,east}=city;
const replaced=new Set(expansion.remove);
const b=city.b.filter((_,i)=>!replaced.has(i)).concat(expansion.b);
// Add the sampled record to each building. It keeps a copy of the outline
// because the widening below moves some walls.
b.forEach((building, i) => (building[2] = {
  id: i,
  points: building[0].map((p) => [...p]),
  storeys: parseInt(sampled?.storeys[i] || 0, 36),
  style: STYLES[sampled?.styles[i] || 0],
  roof: Number(sampled?.roofs[i] || 0),
}));
// MG Marg is wider on the ground than the generic primary-road estimate.
// Landmarks built hard against the old kerb keep the narrower carriageway.
const tight=[[3198,-649],[95,-94],[217,-146],[2378,-411],[2401,-417],[2436,-427],[312,-194]];
const r=city.r.concat(expansion.r).flatMap(([p,name,width])=>{
  if(name!=="Mahatma Gandhi Marg")return [[p,name,width]];
  return p.slice(1).map((q,k)=>{
    const [ax,az]=p[k],[bx,bz]=q,dx=bx-ax,dz=bz-az,len=dx*dx+dz*dz||1;
    const close=tight.some(([x,z])=>{const t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/len));return Math.hypot(x-ax-t*dx,z-az-t*dz)<8});
    return [[p[k],q],name,close?9:10];
  });
});
// Set walls back from the widened MG Marg so its full width stays clear.
{
  const mg = r.filter(([, name]) => name === "Mahatma Gandhi Marg").flatMap(([p]) => p.slice(1).map((q, k) => [p[k], q]));
  const near = ([x, z]) => mg.some(([[ax, az], [bx, bz]]) => (x - ax) ** 2 + (z - az) ** 2 < 160000 || (x - bx) ** 2 + (z - bz) ** 2 < 160000);
  for (const building of b) {
    // Split long walls first so their middles can be set back too.
    const points = building[0];
    if (!near(points[0])) continue;
    const dense = [points[0]];
    for (let k = 1; k < points.length; k++) {
      const [x, z] = points[k - 1], [u, w] = points[k], n = Math.ceil(Math.hypot(u - x, w - z) / 1.5);
      for (let j = 1; j < n; j++) dense.push([x + ((u - x) * j) / n, z + ((w - z) * j) / n]);
      dense.push(points[k]);
    }
    building[0] = dense;
    // Only the stretches of road that come close to this building matter.
    const xs = points.map((p) => p[0]), zs = points.map((p) => p[1]), x0 = Math.min(...xs) - 16, x1 = Math.max(...xs) + 16, z0 = Math.min(...zs) - 16, z1 = Math.max(...zs) + 16,
      close = mg.filter(([[ax, az], [bx, bz]]) => Math.max(ax, bx) > x0 && Math.min(ax, bx) < x1 && Math.max(az, bz) > z0 && Math.min(az, bz) < z1);
    for (const pt of dense)
      for (const [[ax, az], [bx, bz]] of close) {
        const dx = bx - ax, dz = bz - az, len = dx * dx + dz * dz;
        if (!len) continue;
        const t = Math.max(0, Math.min(1, ((pt[0] - ax) * dx + (pt[1] - az) * dz) / len)),
          px = ax + t * dx, pz = az + t * dz, d = Math.hypot(pt[0] - px, pt[1] - pz), need = 5.4;
        if (d < need && d > 0.01 && t > 0 && t < 1) {
          pt[0] = px + ((pt[0] - px) * need) / d;
          pt[1] = pz + ((pt[1] - pz) * need) / d;
        }
      }
    // Join the pieces of a straight wall again. Windows need the whole wall.
    const keep = [dense[0]], join = (i, j) => {
      const [x, z] = dense[i], dx = dense[j][0] - x, dz = dense[j][1] - z, l = Math.hypot(dx, dz);
      let worst = 0.12, at = 0;
      for (let k = i + 1; k < j; k++) {
        const u = dense[k][0] - x, w = dense[k][1] - z, off = l > 0.01 ? Math.abs(u * dz - w * dx) / l : Math.hypot(u, w);
        if (off > worst) (worst = off), (at = k);
      }
      if (at) join(i, at), join(at, j);
      else keep.push(dense[j]);
    };
    join(0, dense.length - 1);
    if (keep.length > 3) building[0] = keep;
  }
}
// The hand-built world, plus any streamed OSM tile currently loaded.
const TILE = 400, streamed = new Map(), tileOf = (x, z) => Math.floor(x / TILE) + "_" + Math.floor(z / TILE);
const handBuilt=(x,z)=>(x>=-600 && x<=4170 && z>=-1250 && z<=435) ||
  (x-15)**2+(z+46.4)**2<=2000**2;
const inBounds=(x,z)=>handBuilt(x,z) || streamed.get(tileOf(x, z))?.ready;
const scene = new T.Scene(),
  cam = new T.PerspectiveCamera(62, 1, 0.08, 4500),
  gl = new T.WebGLRenderer({ antialias: false, powerPreference: "high-performance" });
const tier = quality(gl);
// Medium and high redraw the sun shadow every frame in a tighter box around
// the rider so people and vehicles cast real shadows. Low keeps a static map.
const liveShadows = tier !== "low",
  shadowHalf = liveShadows ? 46 : 68;
shading.live = liveShadows;
finish.rich = tier === "high";
if (finish.rich) softShadows(279);
gl.toneMappingExposure = 1.0;
document.body.append(gl.domElement);
// The browser may take the graphics card away, above all on phones in the
// background. The city is not kept twice, so start afresh.
gl.domElement.addEventListener("webglcontextrestored", () => location.reload());
const sun = new T.DirectionalLight(0xffc68a, 5.4), post = pipeline(gl, scene, cam, tier, sun);
onresize = () => {
  cam.aspect = innerWidth / innerHeight;
  cam.updateProjectionMatrix();
  gl.setSize(innerWidth, innerHeight);
  post.resize(innerWidth, innerHeight);
};
onresize();
scene.background = new T.Color(0x9fb4c8);

// Late-afternoon sky (Poly Haven kloppenheim_06_puresky, CC0). Its sun sits
// south-east of the city like the directional light. Clamp the disc so bloom
// stays a glow. daylight.js turns the sky into the image-based light.
const skyFile = new HDRLoader().loadAsync(tier === "high" ? "assets/sky.hdr" : "assets/sky_1k.hdr");
function showSky(tex) {
  const data = tex.image.data, cap = T.DataUtils.toHalfFloat(48);
  // The middle of the brightest pixels is the photographed sun.
  let peak = 0, across = 0, down = 0, count = 0;
  for (let i = 0; i < data.length; i += 4) if (data[i] < 0x7c00) peak = Math.max(peak, data[i]);
  const { width, height } = tex.image;
  for (let i = 0; i < data.length; i += 4)
    if (data[i] >= Math.min(peak, cap) && data[i] <= 0x7c00) (across += (i / 4) % width), (down += Math.floor(i / 4 / width)), count++;
  for (let i = 0; i < data.length; i++) if (data[i] > cap && data[i] < 0x8000) data[i] = cap;
  const rise = ((down / count + 0.5) / height - 0.5) * (tex.flipY ? -180 : 180), around = ((across / count + 0.5) / width) * 360 - 180;
  tex.mapping = T.EquirectangularReflectionMapping;
  day.photograph(tex, rise, around + 90);
}
// Poly Haven CC0 PBR sets: [file, metres per repeat, tint gain, grime].
// Indices 0-2 match the ground, building and road surfaces.
const wind = { value: 0 };
// Two-wheeler bay on the Rajwada plaza, south of the gate.
const PARK_BAY = { x: 27, z: -52.5 };
const GROUND = 0, PLASTER = 1, ASPHALT = 2, BRICK = 3, STONE = 4, WORN = 5, WATER = 6;
// Ripples for the river: tileable value noise turned into a normal map.
function ripples() {
  const n = 256, c = document.createElement("canvas");
  c.width = c.height = n;
  const g = c.getContext("2d"), img = g.createImageData(n, n), h = new Float32Array(n * n);
  for (let o = 0; o < 4; o++) {
    const cells = 4 << o, grid = Array.from({ length: cells * cells }, () => Math.random());
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        const fx = (x / n) * cells, fy = (y / n) * cells, ix = Math.floor(fx), iy = Math.floor(fy);
        const s = (t) => t * t * (3 - 2 * t), u = s(fx - ix), v = s(fy - iy);
        const at = (a, b) => grid[((b % cells) * cells) + (a % cells)];
        h[y * n + x] += T.MathUtils.lerp(T.MathUtils.lerp(at(ix, iy), at(ix + 1, iy), u), T.MathUtils.lerp(at(ix, iy + 1), at(ix + 1, iy + 1), u), v) / (1 << o);
      }
  }
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const dx = h[y * n + ((x + 1) % n)] - h[y * n + ((x + n - 1) % n)], dy = h[((y + 1) % n) * n + x] - h[((y + n - 1) % n) * n + x], i = (y * n + x) * 4;
      img.data[i] = 128 - dx * 300; img.data[i + 1] = 128 - dy * 300; img.data[i + 2] = 255; img.data[i + 3] = 255;
    }
  g.putImageData(img, 0, 0);
  const tex = new T.CanvasTexture(c);
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  return tex;
}
const layers = [
  ["red_sandstone_pavement", 3, 1.75, false],
  ["grey_plaster_02", 3.2, 1.5, true],
  ["asphalt_02", 6, 1.4, false],
  ["brick_wall_02", 2.6, 1.3, true],
  ["sandstone_blocks_08", 3.4, 1.3, true],
  ["damaged_plaster", 3.2, 1.35, true],
  ["water", 7, 1, false],
].map(([name, scale, gain, grime]) => {
  if (name === "water")
    return {
      scale,
      material: reflective(new T.MeshStandardMaterial({
        color: 0x3e5847, roughness: 0.22, metalness: 0, vertexColors: false, side: T.DoubleSide,
        normalMap: ripples(), normalScale: new T.Vector2(0.5, 0.5), envMapIntensity: 0.7,
      }), { ripple: 0.07 }),
    };
  const sheet = (kind, srgb) => {
    const tex = new T.TextureLoader().load(tier === "high" ? `assets/pbr/${name}_${kind}.jpg` : `assets/pbr/1k/${name}_${kind}.webp`);
    tex.wrapS = tex.wrapT = T.RepeatWrapping;
    tex.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
    if (srgb) tex.colorSpace = T.SRGBColorSpace;
    return tex;
  };
  const material = new T.MeshStandardMaterial({
    map: sheet("diff", true),
    normalMap: sheet("nor"),
    roughnessMap: sheet("rough"),
    normalScale: new T.Vector2(0.9, 0.9),
    metalness: 0,
    side: T.DoubleSide,
    vertexColors: true,
    color: new T.Color().setScalar(gain),
  });
  // Break up tiling with a slow second lookup and darken walls near the street.
  // Leaf-green vertices sway with the wind, more towards the crown.
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uWind = wind;
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying float vGrimeY;\nuniform float uWind;")
      .replace("#include <begin_vertex>", `#include <begin_vertex>
        float leaf = smoothstep(0.015, 0.08, color.g - max(color.r, color.b)) * smoothstep(1.8, 9.0, transformed.y);
        transformed.x += sin(uWind * 1.6 + transformed.x * 0.21 + transformed.y * 0.3) * 0.11 * leaf;
        transformed.z += cos(uWind * 1.2 + transformed.z * 0.17 + transformed.y * 0.25) * 0.08 * leaf;
        vGrimeY = (modelMatrix * vec4(transformed, 1.0)).y;`);
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying float vGrimeY;")
      .replace("#include <map_fragment>", `#include <map_fragment>
        diffuseColor.rgb *= mix(0.8, 1.14, texture2D(map, vMapUv * 0.071 + 0.31).g);
        ${grime ? "diffuseColor.rgb *= mix(0.6, 1.0, smoothstep(0.05, 1.7, vGrimeY));" : ""}`);
    // Road-local metres follow the bends. Keep paint, kerbs and stone out
    // of the wheel paths, and use the existing asphalt texture for grit.
    if (name === "asphalt_02") {
      shader.vertexShader = "attribute vec2 roadBand; varying vec2 vRoad;\n" + shader.vertexShader
        .replace("#include <begin_vertex>", "#include <begin_vertex>\n vRoad = roadBand;");
      shader.fragmentShader = "varying vec2 vRoad;\n" + shader.fragmentShader
        .replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>
          if (vRoad.y > 2.5) {
            float grit = texture2D(map, vMapUv * .29 + .17).g;
            float halfLane = vRoad.y / max(2., floor(vRoad.y / 1.7 + .5));
            float lane = abs(mod(vRoad.x, 2. * halfLane) - halfLane);
            float wear = 1. - smoothstep(.08, .57, abs(lane - .73 + (grit - .4) * .32));
            float dust = 1. - smoothstep(.04, .95, vRoad.y - abs(vRoad.x) + grit * .23);
            diffuseColor.rgb *= vec3(.87,.89,.92) * (1. - wear * .25);
            diffuseColor.rgb += dust * (.035 + .12 * grit) * vec3(1.,.72,.42);
            roughnessFactor = mix(roughnessFactor, .46, .52 * wear);
          }`);
    }
  };
  if (tier !== "low" && (name === "red_sandstone_pavement" || name === "asphalt_02")) reflective(material, { puddles: true });
  return { material: illuminate(material, name), scale };
});
let streaming,
  surface = 0,
  layer = GROUND,
  stoneAuto = false;
const marks = [];
function paint(next) {
  if (next === layer) return;
  marks.push(vertices.length, next);
  layer = next;
}
const sunOffset = new T.Vector3(98, 74, 84);
const moveHaze = haze();
scene.fog = new T.FogExp2(0xd2c6b4, 0.005);
gl.shadowMap.enabled = true;
gl.shadowMap.type = T.PCFShadowMap;
// Phones redraw it every second frame, which halves its cost unseen.
gl.shadowMap.autoUpdate = tier === "high";
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, {
  left: -shadowHalf,
  right: shadowHalf,
  bottom: -shadowHalf,
  top: shadowHalf,
  near: 1,
  far: 280,
});
sun.shadow.camera.updateProjectionMatrix();
sun.shadow.bias = -0.00055;
sun.shadow.normalBias = 0.035;
scene.add(sun.target);
let lightX = Infinity,
  lightZ = Infinity;
const hemi = new T.HemisphereLight(0xcfe0ff, 0x8a6a4e, 0.22);
scene.add(sun, hemi);
const vertices = [],
  colors = [],
  segments = [];
const tints = new Map();
// Record only asphalt triangles. Other material batches need no extra buffer.
const roadBands = new Map();
function roadSurface(halfWidth) {
  if (halfWidth <= 2.5) return;
  roadBands.set(vertices.length, [halfWidth, halfWidth, -halfWidth]);
  roadBands.set(vertices.length + 9, [halfWidth, -halfWidth, -halfWidth]);
}
function face(a, b, c, color) {
  if (stoneAuto) {
    const { s: sat, l } = new T.Color(color).getHSL({});
    paint(l < 0.2 || (sat < 0.3 && l > 0.68) ? PLASTER : STONE);
  }
  vertices.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
  let col = tints.get(color);
  if (!col) tints.set(color, (col = new T.Color(color)));
  const { r, g, b: blue } = col;
  colors.push(r, g, blue, r, g, blue, r, g, blue);
}
function quad(a, b, c, d, col) {
  face(a, b, c, col);
  face(a, c, d, col);
}
function block(x, z, w, d, y, h, c) {
  const p = [
    [x - w / 2, z - d / 2],
    [x + w / 2, z - d / 2],
    [x + w / 2, z + d / 2],
    [x - w / 2, z + d / 2],
  ];
  solid(p, h, c, y);
}
function solid(p, h, c, y = 0) {
  const top = p.map(([x, z]) => [x, y + h, z]);
  for (const [i, j, k] of T.ShapeUtils.triangulateShape(
    p.map((v) => new T.Vector2(...v)),
    [],
  ))
    face(top[k], top[j], top[i], c);
  for (let i = 0; i < p.length; i++) {
    const j = (i + 1) % p.length,
      [x, z] = p[i],
      [u, v] = p[j];
    quad([x, y, z], [u, y, v], top[j], top[i], c);
  }
}
// Ground and water use the same baked shoreline, including islands.
const RIVER_HALF = 15, RIVER_DEPTH = -WATER_Y;
function horizontal(rings, y, color) {
  const [outer, ...holes] = rings.map(r => r.map(([x,z]) => new T.Vector2(x,z)));
  const triangles = T.ShapeUtils.triangulateShape(outer, holes);
  const points = [outer,...holes].flat();
  const at = i => [points[i].x, y, points[i].y];
  for (const [a,b,c] of triangles)
    face(at(c),at(b),at(a),color);
}
function basin(polygons) {
  paint(WATER);
  for (const rings of polygons) horizontal(rings, WATER_Y, 0x488b95);
  paint(STONE);
  for (const rings of polygons) for (const ring of rings) {
    for (let i = 0; i < ring.length; i++) {
      const [x,z,seam] = ring[i], [u,v] = ring[(i+1)%ring.length];
      if (seam) continue;
      // Pale coping, stone retaining face and a darker damp waterline.
      const band = (top, bottom, color) =>
        quad([x,top,z], [u,top,v], [u,bottom,v], [x,bottom,z], color);
      const scale = .18 / (Math.hypot(u-x,v-z) || 1);
      const dx = (v-z)*scale, dz = (x-u)*scale;
      quad([x-dx,.022,z-dz], [u-dx,.022,v-dz], [u+dx,.022,v+dz], [x+dx,.022,z+dz], 0xd2bfa4);
      band(.022, -.16, 0xd2bfa4);
      band(-.16, WATER_Y+.34, 0xaa947c);
      band(WATER_Y+.34, WATER_Y-.15, 0x635e4d);
    }
  }
}
for (const land of terrain.core.land) horizontal(land, 0, 0xddd2c5);
basin(terrain.core.water);
let seed = 987;
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
function flush() {
  if (!vertices.length) return;
  batch(0, vertices.length);
  roadBands.clear();
  vertices.length = colors.length = marks.length = 0;
  opening = layer;
}
// The first batch starts with ground and ends with the stone banks.
let opening = GROUND;
flush();
surface = 1;
paint(PLASTER);
const sectorStart = scene.children.length;
const glass = glazing(scene);
const builder = kit({ solid, quad, face, ring, paint, glass, PLASTER, BRICK, WORN });
const sectorOf = p => Math.floor(p[0][0]/180)*1000+Math.floor(p[0][1]/180);
let sector;
const moved = new Set(sampled?.moved);
// Places with models of their own, and the hand-built outlines they replace.
const PLACES = [khajrana, citadel, lalbagh, annapurna, gandhihall, stadium, chappan, shrines, junction, airport, zoo, police, museum, park, hanuman, bijasan, sirpur, kingedward, nehru, busstand, mgm, holkarcollege, iskcon],
  remade = PLACES.flatMap((place) => place.REPLACES || []);
for (const [points, levels, record] of b.sort((a,b)=>sectorOf(a[0])-sectorOf(b[0]))) {
  const key = sectorOf(points);
  if (key !== sector) {
    flush();
    glass.flush();
    sector = key;
  }
  house(points, levels, record);
}
// One footprint of the hand-built map. Buildings beside the ride route get
// their sunshades and rooftops now; the rest gain theirs when a rider is near.
function house(points, levels, record) {
  const p = points.slice(0, -1);
  const cx = p.reduce((a, v) => a + v[0], 0) / p.length,
    cz = p.reduce((a, v) => a + v[1], 0) / p.length;
  if (
    (cx > 95 && cx < 112 && cz < -34 && cz > -95) ||
    (cx > 37 && cx < 74 && cz < -103 && cz > -121)
  )
    return;
  if (p.length < 3) return;
  // Later scenery draws from the same sequence, so keep these two draws.
  const fallback = levels || Math.floor(1.5 + rand() * 3);
  rand();
  if (moved.has(record.id) || remade.some((at) => contains(points, ...at))) return;
  // A photo beats an OSM tag, which beats the measured height.
  const storeys = verifiedStoreys(p) || levels || record.storeys || fallback;
  record.routed = Math.hypot(cx, cz) < 510 || Math.abs(cz + Math.max(205, cx * 0.28 - 265)) < 100;
  Object.assign(record, amend({ ...record, points, storeys, fronts: 0, names: new Map() }, fixes.find(points)), {
    outline: record.points,
    seed: [cx, cz],
    plain: record.routed,
    far: !record.routed,
    framed: Math.abs(cz + Math.max(56, cx * 0.266 - 247)) < 95 && cx > -400,
  });
  builder.shell(record);
  if (record.routed) builder.detail(record);
}
glass.flush();
flush();
const districts = scene.children.slice(sectorStart);
for(const mesh of districts) mesh.geometry.computeBoundingSphere();
surface = 2;
paint(ASPHALT);
function deck(X) {
  return Math.max(0, Math.min(8, (X - 1169.2) * 0.05, (1622 - X) * 0.05));
}
// Shastri is drawn by hand below. Join each carriageway's mapped sections
// and interpolate the same vertex heights for physics, independently of land.
const spans = city.r.filter(([, name]) => name === "Shastri Flyover").map(([p]) => p);
const shastri = flyovers([1169.2, 1618.7].map(start => {
  const points = [...spans.find(p => p[0][0] === start)];
  for (let i = 1; i < spans.length; i++) {
    const [x, z] = points.at(-1);
    const next = spans.find(([[a, b]]) => a === x && b === z);
    if (!next) break;
    points.push(...next.slice(1));
  }
  return { name: "Shastri Flyover", width: 9, path: points.flat(), heights: points.map(([x]) => deck(x)) };
}));
for (const [p, name, width] of r)
  for (let i = 1; i < p.length; i++) {
    const [x, z] = p[i - 1],
      [u, v] = p[i],
      a = u - x,
      d = v - z,
      l = Math.hypot(a, d);
    if (!l) continue;
    segments.push({ x, z, a, d, l, width, name });
    function stripe(w, y, c, start, end) {
      const X = (d * w) / l,
        Z = (-a * w) / l;
      const pt = (t, s) => [
        x + (a * t) / l + s * X,
        y +
          (name === "Shastri Flyover"
            ? T.MathUtils.lerp(deck(x), deck(u), t / l)
            : 0),
        z + (d * t) / l + s * Z,
      ];
      quad(pt(start, 1), pt(end, 1), pt(end, -1), pt(start, -1), c);
    }
    if (name === "Mahatma Gandhi Marg" && width >= 9 && l > 8)
      for(let j=1;j<l-1;j+=6)
        stripe(0.2,0.045,(Math.floor(j/6)%2)?0xffffff:0x141414,j,Math.min(j+3.2,l-0.8));
    if (name === "Shastri Flyover") {
      for (const side of [-1, 1]) {
        const edge = (t, h) => [
          x + a * t + (d / l) * side * 4.46,
          T.MathUtils.lerp(deck(x), deck(u), t) + h,
          z + d * t - (a / l) * side * 4.46,
        ];
        quad(
          edge(0, -0.5),
          edge(1, -0.5),
          edge(1, 0.72),
          edge(0, 0.72),
          0x918f82,
        );
        // Concrete parapet coping and closely spaced expansion joints.
        const rail = (t, h, offset) => [
          x + a * t + (d / l) * side * offset,
          T.MathUtils.lerp(deck(x), deck(u), t) + h,
          z + d * t - (a / l) * side * offset,
        ];
        quad(rail(0, 0.73, 4.46), rail(1, 0.73, 4.46), rail(1, 0.82, 4.46), rail(0, 0.82, 4.46), 0xd0c6ad);
        if (l > 1.2) {
          for (let q = 0.4; q < l; q += 3.2) {
            const t = q / l;
            const mid = T.MathUtils.lerp(deck(x), deck(u), t);
            const X = x + a * t + (d / l) * side * 4.42;
            const Z = z + d * t - (a / l) * side * 4.42;
            const alongX = (a / l) * 0.11, alongZ = (d / l) * 0.11;
            const acrossX = (d / l) * side * 0.16, acrossZ = -(a / l) * side * 0.16;
            solid([
              [X-alongX-acrossX,Z-alongZ-acrossZ],
              [X+alongX-acrossX,Z+alongZ-acrossZ],
              [X+alongX+acrossX,Z+alongZ+acrossZ],
              [X-alongX+acrossX,Z-alongZ+acrossZ],
            ], 1.24, 0x77766e, mid - 0.5);
          }
        }
      }
    }
    roadSurface(width / 2);
    stripe(width / 2, 0.03, 0xa1a0a1, -0.8, l + 0.8);
    if (width >= 7)
      for (let j = 1; j < l - 1; j += 5) stripe(0.07, 0.05, 0xffffff, j, j + 2);
  }

const suspension = roadwork(segments, quad, face);
flush();
surface = 1;
paint(PLASTER);
stoneAuto = true;
// Lathed stone, timber and metal details
function ring(x, z, y, radius, profile, color, n = 16) {
  const point = (i, [h, r]) => [
    x + radius * r * Math.cos((i * 2 * Math.PI) / n),
    y + h,
    z + radius * r * Math.sin((i * 2 * Math.PI) / n),
  ];
  for (let k = 1; k < profile.length; k++)
    for (let i = 0; i < n; i++) {
      const a = profile[k - 1],
        b = profile[k];
      quad(point(i, a), point(i, b), point(i + 1, b), point(i + 1, a), color);
    }
}
const dark = 0x44251e,
  cream = 0xffda92,
  stone = 0xb56a44,
  gold = 0xe6a541;
function arch(x, z, y, w, h, c) {
  const pt = (a) => [
    x,
    y + h - w * 0.5 + w * 0.5 * Math.sin(a),
    z + w * 0.5 * Math.cos(a),
  ];
  quad([x, y, z - w / 2], [x, y, z + w / 2], pt(0), pt(Math.PI), c);
  for (let i = 0; i < 16; i++)
    face(
      [x, y + h - w / 2, z],
      pt((i * Math.PI) / 16),
      pt(((i + 1) * Math.PI) / 16),
      c,
    );
}

// Rajwada. Work in local coordinates about the gateway centre.
const facadeStart = vertices.length;
const basalt = 0x857e74,
  trim = 0xb4a08a,
  plaster = 0xf1dcaf,
  wood = 0x532b29,
  shutter = 0x843e32,
  shade = 0x281e1c;
function ledge(x, z, w, y, c) {
  block(x, z, 1.2, w, y, 0.24, c);
  block(x - 0.12, z, 1, w - 0.2, y - 0.17, 0.16, shade);
  for (let k = -w / 2 + 0.24; k < w / 2; k += 0.44)
    block(x, z + k, 0.74, 0.14, y - 0.42, 0.3, c);
}
function windowBay(x, z, y, w, h, open, upper) {
  const frame = upper ? 0xffe9bc : trim;
  arch(x, z, y, w, h, frame);
  arch(x + 0.02, z, y + 0.12, w - 0.26, h - 0.29, shade);
  if (!open) {
    for (const side of [-1, 1]) {
      block(
        x + 0.055,
        z + side * w * 0.21,
        0.1,
        w * 0.37,
        y + 0.14,
        h - 0.53,
        shutter,
      );
      block(
        x + 0.12,
        z + side * w * 0.21,
        0.05,
        w * 0.29,
        y + 0.28,
        h - 0.84,
        0x70372e,
      );
    }
  }
  if (!open) for (const side of [-1,1]) {
    for(let j=0;j<6;j++)
      block(x+.156,z+side*w*.21,.035,w*.28,y+.38+j*(h-.95)/6,.048,wood);
    block(x+.172,z+side*w*.08,.042,.052,y+h*.41,.11,gold);
  }
  block(x + 0.1, z, 0.42, w + 0.13, y - 0.03, 0.14, frame);
}
function gallery(x, z, y, w, n, c) {
  block(x - 0.45, z, 1, w, y, 2.5, c);
  ledge(x, z, w + 0.35, y, c);
  for (let i = 0; i < n; i++)
    arch(
      x + 0.07,
      z - w / 2 + (w * (i + 0.5)) / n,
      y + 0.26,
      w / n - 0.13,
      1.94,
      shade,
    );
  block(x + 0.15, z, 0.48, w + 0.27, y + 2.38, 0.19, c);
}
for (const side of [-1, 1]) {
  const z = side * 24;
  block(4, z, 20, 18, 0, 5.8, basalt);
  // Dark, staggered masonry courses below the limewashed wings.
  for(let row=0;row<14;row++){
    const y=.13+row*.4;
    for(let col=0;col<23;col++){
      const a=Math.max(-9,-9+col*.82-(row%2)*.41);
      const b=Math.min(9,-9+(col+1)*.82-(row%2)*.41);
      if(b-a<.04)continue;
      const tint=[0x71695f,0x84776b,0x7d7065,0x746859][(col*3+row*7+row*col)%4];
      quad([14.012,y,z+a],[14.012,y,z+b-.025],[14.012,y+.373,z+b-.025],[14.012,y+.373,z+a],tint);
    }
  }
  block(4, z, 20, 18, 5.8, 9.5, plaster);
  for (const y of [5.8, 12.4, 15.25]) block(14, z, 0.62, 18, y, 0.22, cream);
  for (let j = -2; j <= 2; j++) {
    windowBay(14.03, z + j * 3.45, 2, 1.35, 2, false, false);
    windowBay(14.03, z + j * 3.45, 7.3, 1.55, 3, false, true);
    arch(14.07, z + j * 3.45, 13, 1.25, 1.9, 0xd6bc93);
  }
}
const floors = [0, 5.9, 9.8, 13.7, 17.6, 21.5, 25.4];
for (let f = 0; f < 6; f++) {
  const y = floors[f],
    h = floors[f + 1] - y,
    upper = f >= 3,
    c = upper ? plaster : basalt,
    edge = upper ? wood : trim;
  // The ground storey leaves the gate passage open through to the chowk.
  if (f) block(6, 0, 18, 30, y, h, c);
  else for (const s of [-1, 1]) block(6, s * 9.05, 18, 12.1, y, h, c);
  if (f) ledge(15.1, 0, 31, y + h - 0.18, edge);
  else
    for (const side of [-1, 1])
      ledge(15.1, side * 9.4, 12.2, y + h - 0.18, edge);
  for (const side of [-1, 1]) {
    const z = side * 9;
    if (f) windowBay(15.04, side * 13.66, y + 0.63, 1.44, 2.35, true, upper);
    if (f > 2) windowBay(15.04, side * 4.6, y + 0.56, 1.67, 2.77, false, true);
    const profile = [
      [0, 1],
      [h - 0.42, 1],
      [h - 0.24, 1.06],
      [h, 1.06],
      [h, 0],
    ];
    ring(15, z, y, 3.62, profile, c, 32);
    if(!f) {
      for(let row=0;row<11;row++){
        const base=.18+row*.48;
        ring(15,z,base,3.627,[[0,1],[.014,1]],0x635d55,32);
        for(let k=-7;k<8;k+=2){
          const a=(k+(row%2))*Math.PI/16;
          block(15+3.626*Math.cos(a),z+3.626*Math.sin(a),.018,.018,base,.477,0x635d55);
        }
      }
    }
    ring(
      15,
      z,
      y + h - 0.43,
      3.98,
      [
        [0, 0.9],
        [0.2, 1],
        [0.44, 1],
        [0.44, 0],
      ],
      edge,
      32,
    );
    if (f)
      for (let k = -2; k <= 2; k++) {
        const a = (k * Math.PI) / 5,
          start = vertices.length;
        block(3.42, 0, 0.48, 2.36, y + 0.06, h - 0.5, c);
        windowBay(3.69, 0, y + 0.55, 1.79, 2.59, f === 2, upper);
        if (upper) {
          for (let m = -5; m <= 5; m++)
            block(3.93, m * 0.22, 0.08, 0.07, y + 0.03, 0.48, wood);
          block(3.93, 0, 0.15, 2.47, y + 0.49, 0.1, wood);
        }
        for (let i = start; i < vertices.length; i += 3) {
          const u = vertices[i],
            v = vertices[i + 2];
          vertices[i] = 15 + u * Math.cos(a) - v * Math.sin(a);
          vertices[i + 2] = z + u * Math.sin(a) + v * Math.cos(a);
        }
      }
  }
}
for (const side of [-1, 1]) {
  gallery(16, side * 4.38, 6.15, 2.14, 3, trim);
  gallery(16, side * 4.65, 10.32, 1.85, 3, trim);
  gallery(16, side * 4.63, 14.42, 2.05, 2, shutter);
}
gallery(16.4, 0, 10.1, 6.42, 7, trim);
gallery(16.3, 0, 14.32, 6, 5, shutter);
for (let f = 0; f < 3; f++) {
  const y = 17.6 + f * 3.9,
    w = f === 2 ? 5 : 6;
  block(9, 0, 15, w, y, 3.9, f === 1 ? shutter : plaster);
  ledge(16.6, 0, w + 0.52, y + 3.7, f === 2 ? cream : wood);
  for (let j = -1; j <= 1; j++)
    windowBay(16.54, j * w * 0.31, y + 0.46, w * 0.26, 2.8, false, true);
}
for (const z of [-14, -9, -5, 0, 5, 9, 14]) {
  const y = z === 0 ? 29.4 : 25.4;
  ring(
    15,
    z,
    y,
    1,
    [
      [0, 1],
      [0.6, 0.97],
      [1.13, 0.65],
      [1.4, 0],
    ],
    cream,
  );
}
block(15, 0, 0.09, 0.09, 30.5, 1.9, dark);
face([15, 32.4, 0], [15, 31.6, 0], [15, 31.9, 1.5], 0xff6611);
// Scalloped tympanum above the open gateway; the passage runs beneath it.
arch(15.1, 0, 5.9, 6.1, 3.34, trim);
arch(15.2, 0, 5.9, 5.55, 3.08, shade);
arch(15.3, 0, 5.9, 5.17, 2.82, 0x925037);
// Cusped stone moulding and stepped jambs around the twin timber leaves.
for(const side of [-1,1]){
  for(const [depth,width,color] of [[.38,.39,trim],[.47,.25,basalt],[.55,.12,trim]])
    block(15+depth,side*2.86,.13,width,0,6.06,color);
  block(15.45,side*2.91,.47,.62,0,.48,trim);
  block(15.45,side*2.91,.42,.6,5.86,.23,trim);
  for(let k=0;k<3;k++)
    block(15.61,side*1.34,.055,.63,3.24+k*.075,.035,0xe6ca8d);
  block(15.56,side*1.34,.04,.69,3.13,.43,0x344d94);
}
for(let k=0;k<108;k++){
  const point=(i,r,x)=>{
    const a=i*Math.PI/108;
    const radius=r+.14*Math.sin((i%12)*Math.PI/12);
    return [x,6.05+radius*Math.sin(a),radius*Math.cos(a)];
  };
  for(const [r,R,x,c] of [[2.57,2.72,15.57,shade],[2.72,2.89,15.6,trim],[2.89,3.07,15.47,basalt],[3.07,3.13,15.5,trim]])
    quad(point(k,r,x),point(k+1,r,x),point(k+1,R,x),point(k,R,x),c);
}
// The studded timber leaves stand open against the passage walls.
for (const s of [-1, 1])
  for (let i = 0; i < 3; i++)
    for (let j = 0; j < 7; j++) {
      const x = 14.7 - i * 0.82,
        y = 0.12 + j * 0.81;
      block(x, s * 2.78, 0.73, 0.09, y, 0.72, 0x693720);
      block(x, s * 2.71, 0.6, 0.1, y + 0.065, 0.6, 0xb06a42);
      block(x, s * 2.65, 0.092, 0.078, y + 0.314, 0.092, 0xd9a451);
    }
stoneAuto = false;
courtyard({ block, face, ring, vertices, paint, layers: { STONE, PLASTER }, ledge });
stoneAuto = true;
block(20, 0, 10, 62, 0, 0.12, 0xb69e80);
for (let i = -25; i <= 25; i++)
  if (Math.abs(i) > 2)
    ring(
      24.75,
      i,
      0.12,
      0.071,
      [
        [0, 1],
        [1, 1],
        [1.05, 0],
      ],
      0x565254,
      8,
    );
for (let i = facadeStart + 2; i < vertices.length; i += 3) vertices[i] -= 46.4;
// Outer edges of the paired carriageways share one deck across the Kanh.
// Centre, heading vector, half length and half width in local metres.
stoneAuto = false;
paint(PLASTER);
const crossings = [
  [333,-190,54,-20,18,11], // MG Marg
  [443.5,-61,12,32,19,11.7], // River Side Road
  [622,182,60,3.6,22,9.5], // Jawahar Marg
  [662,297.5,24,3.7,18,3.1],
  [390.1,-603.9,-44.9,26.4,21,5.3],
  [393.2,-1118.3,72,-.8,20,4.4],
  [683.3,-1621.6,45.2,69.8,24,5.4],
  [943.7,504.9,31.1,53.6,24,5.4],
  [1202.5,558.4,62.7,11.1,28,4.4],
  [1278.9,614.9,13,-26,22,3.4],
  [1042,304.3,-3.5,-57.3,23,3.4],
  [1212.3,570.7,-50.8,-9.6,28,4.4],
].map(([x,z,a,d,length,width])=>{
  const l=Math.hypot(a,d), dx=a/l, dz=d/l;
  const point=(t,w)=>[x+dx*t-dz*w,z+dz*t+dx*w];
  const slab=(start,end,left,right,y,h,color)=>solid([
    point(start,left),point(end,left),point(end,right),point(start,right)
  ],h,color,y);
  slab(-length,length,-width,width,0,.024,0x888889);
  // Girder deck and piers standing in the river below.
  paint(STONE);
  slab(-length,length,-width,width,-.95,.95,0x9b9384);
  for(let t=-length+5;t<length-4;t+=10)slab(t-.7,t+.7,-width+1.2,width-1.2,-RIVER_DEPTH-.4,RIVER_DEPTH-.55,0x8e8778);
  paint(PLASTER);
  for(const side of [-1,1]){
    const edge=side*width;
    // Leave openings at junctions where the approach turns into the parapet.
    const nearby=segments.filter(s=>Math.hypot(s.x-x,s.z-z)<s.l+length+width+10);
    for(let t=-length;t<length;t+=1.5){
      const end=Math.min(length,t+1.5);
      const [X,Z]=point((t+end)/2,edge);
      const intrudes=nearby.some(s=>{
        // Parallel traffic shares the deck and needs a continuous outside wall.
        if(Math.abs(s.a*dz-s.d*dx)/s.l<.22)return false;
        const a=X-s.x,b=Z-s.z;
        const f=T.MathUtils.clamp((a*s.a+b*s.d)/(s.l*s.l),0,1);
        return Math.hypot(a-f*s.a,b-f*s.d)<s.width/2+.5;
      });
      if(intrudes)continue;
      slab(t,end,edge-.15,edge+.15,.024,.79,0xaaa598);
      slab(t,end,edge-.19,edge+.19,.814,.09,0xe2dac4);
      slab(t,end,edge-.17,edge+.17,.04,.24,
        Math.round((t+length)/1.5)%2 ? 0x151515 : 0xffffff);
    }
  }
  return {x,z,dx,dz,length,width};
});
const channel=[];
// River centreline for crossing guards and bridge supports.
for (const path of water)
  for (let i = 1; i < path.length; i++) {
    const [x, z] = path[i - 1],
      [u, v] = path[i],
      len = Math.hypot(u - x, v - z);
    if (!len) continue;
    if (Math.min(x,u)>4534 || Math.max(x,u)<-2434 || Math.min(z,v)>2184 || Math.max(z,v)<-2384) continue;
    channel.push({x,z,dx:u-x,dz:v-z,len2:len*len});
  }
// Any other road over the channel gets a girder so no ribbon floats on air.
paint(STONE);
for (const { x, z, a, d, l, width } of segments) {
  if (width < 2) continue;
  const over = (t) => {
    const X = x + (a * t) / l, Z = z + (d * t) / l;
    if (crossings.some((c) => Math.abs((X - c.x) * c.dx + (Z - c.z) * c.dz) <= c.length && Math.abs((Z - c.z) * c.dx - (X - c.x) * c.dz) < c.width)) return false;
    return channel.some(({ x: cx, z: cz, dx, dz, len2 }) => {
      const p = T.MathUtils.clamp(((X - cx) * dx + (Z - cz) * dz) / len2, 0, 1);
      return (X - cx - p * dx) ** 2 + (Z - cz - p * dz) ** 2 < (RIVER_HALF + 1.5) ** 2;
    });
  };
  for (let t = 0; t < l; t += 2) {
    if (!over(t + 1)) continue;
    const e = Math.min(l, t + 2), nx = -d / l, nz = a / l, w = width / 2 + 0.3;
    const at = (s, k) => [x + (a * s) / l + nx * k, z + (d * s) / l + nz * k];
    solid([at(t, -w), at(e, -w), at(e, w), at(t, w)], 0.95, 0x9b9384, -0.96);
  }
}
paint(WATER);
stoneAuto = true;
for (const [x, z, h] of [
  [308, -138, 13],
  [311, -101, 20],
  [319, -63, 15],
]) {
  for (let i = 0; i < 7; i++)
    block(x, z, 27 - i, 27 - i, i * 0.27, 0.28, i % 2 ? 0xc48a69 : 0xe9ae81);
  for (let a = -2; a <= 2; a++)
    for (let b = -2; b <= 2; b++) {
      if (Math.max(Math.abs(a), Math.abs(b)) !== 2) continue;
      ring(
        x + 4 * a,
        z + 4 * b,
        1.89,
        0.76,
        [
          [0, 1.2],
          [0.65, 1.2],
          [1, 0.76],
          [5, 0.62],
          [5.6, 1.25],
          [6, 1.25],
        ],
        stone,
        8,
      );
    }
  block(x, z, 9, 9, 1.9, 6, 0x8b4b33);
  arch(x - 4.55, z, 1.9, 3.6, 5, dark);
  for (let i = 0; i < 4; i++)
    block(x, z, 20 - i, 20 - i, 7.88 + i * 0.42, 0.43, i % 2 ? stone : cream);
  for (const a of [-7, 7])
    for (const b of [-7, 7])
      ring(
        x + a,
        z + b,
        9.5,
        2,
        [
          [0, 1],
          [1, 1],
          [2, 0.8],
          [4, 0],
        ],
        stone,
      );
  for (let i = 0; i < 11; i++) {
    const radius = 7 * Math.pow(1 - i / 12, 1.36);
    ring(
      x,
      z,
      9.5 + (i * h) / 11,
      radius,
      [
        [0, 1],
        [h / 11, 0.93],
        [h / 11, 0],
      ],
      i % 2 ? 0xbf7243 : 0xda9358,
      12,
    );
  }
  ring(
    x,
    z,
    9.5 + h,
    1,
    [
      [0, 1],
      [0.6, 1.3],
      [1, 0.5],
      [3, 0],
    ],
    gold,
  );
}
const sarafa = r.find(([, n]) => n === "Sarafa Street")[0];
for (let i = 0; i < 52; i++) {
  const x = -353 + i * 5;
  if ([-300, -148, -235, -118].some((j) => Math.abs(j - x) < 6)) continue;
  const k = sarafa.findIndex(([u]) => u > x),
    [a, b] = sarafa[k - 1],
    [u, v] = sarafa[k];
  const mid = b + ((x - a) * (v - b)) / (u - a),
    side = i % 2 ? 1 : -1,
    z = mid + side * 3.7;
  const shade = [0xd73525, 0x158578, 0xee9913][i % 3];
  block(x, z, 4, 1.6, 0, 1, shade);
  for (const d of [-1.8, 1.8]) block(x + d, z, 0.08, 0.08, 0, 2.6, dark);
  for (let j = 0; j < 8; j++)
    block(x - 1.75 + j * 0.5, z, 0.5, 2.6, 2.6, 0.16, j % 2 ? cream : shade);
  for (let j = -2; j <= 2; j++)
    ring(
      x + j * 0.65,
      z - side * 0.48,
      1,
      0.29,
      [
        [0, 0.8],
        [0.14, 1],
        [0.33, 0],
      ],
      j % 2 ? gold : 0xd85d22,
      8,
    );
  if (i % 3 === 0)
    for (let j = -5; j <= 5; j++) {
      const y = 4.4 + Math.abs(j) * 0.14;
      block(x, mid + j * 0.6, 0.035, 0.63, y, 0.04, dark);
      face(
        [x, y, mid + j * 0.6 - 0.28],
        [x, y, mid + j * 0.6 + 0.28],
        [x, y - 0.58, mid + j * 0.6],
        j % 2 ? shade : gold,
      );
    }
}
function batch(start, end) {
  if (surface === 1) indexWalls(vertices, streaming);
  // Sort triangles into one draw group per material layer.
  const tris = (end - start) / 9,
    owner = new Uint8Array(tris);
  for (let t = 0, m = 0, current = opening; t < tris; t++) {
    while (m < marks.length && marks[m] <= start + t * 9) current = marks[m + 1], m += 2;
    owner[t] = current;
  }
  // Leave out triangles collapsed to a line or a point. They have no normal,
  // so any pixel they touch is NaN, and bloom spreads that to a black frame.
  const solidFace = (t) => {
    const k = start + t * 9, at = (i) => Math.fround(vertices[k + i]), a = at(0), b = at(1), c = at(2),
      ux = at(3) - a, uy = at(4) - b, uz = at(5) - c, wx = at(6) - a, wy = at(7) - b, wz = at(8) - c;
    return (uy * wz - uz * wy) ** 2 + (uz * wx - ux * wz) ** 2 + (ux * wy - uy * wx) ** 2 > 1e-12;
  };
  const order = [...owner.keys()].filter(solidFace).sort((a, b) => owner[a] - owner[b] || a - b),
    kept = order.length,
    pos = new Float32Array(kept * 9),
    col = new Float32Array(kept * 9);
  for (let i = 0; i < kept; i++)
    for (let k = 0, from = start + order[i] * 9, to = i * 9; k < 9; k++) {
      pos[to + k] = vertices[from + k];
      col[to + k] = colors[from + k];
    }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.BufferAttribute(pos, 3));
  g.setAttribute("color", new T.BufferAttribute(col, 3));
  if (owner.includes(ASPHALT)) {
    const bands = new Float32Array(kept * 6);
    for (let i = 0; i < kept; i++) {
      const offsets = roadBands.get(start + order[i] * 9);
      if (offsets) for (let j = 0; j < 3; j++) {
        bands[6*i + 2*j] = offsets[j];
        bands[6*i + 2*j + 1] = offsets[0];
      }
    }
    g.setAttribute("roadBand", new T.BufferAttribute(bands, 2));
  }
  g.computeVertexNormals();
  const norm = g.attributes.normal.array,
    uv = new Float32Array((pos.length / 3) * 2);
  for (let i = 0, j = 0; i < pos.length; i += 3) {
    const flat = Math.abs(norm[i + 1]) > 0.65,
      scale = layers[owner[order[Math.floor(i / 9)]]].scale;
    uv[j++] = (flat || Math.abs(norm[i + 2]) > 0.65 ? pos[i] : pos[i + 2]) / scale;
    uv[j++] = (flat ? pos[i + 2] : pos[i + 1]) / scale;
  }
  g.setAttribute("uv", new T.BufferAttribute(uv, 2));
  let first = 0;
  for (let i = 1; i <= kept; i++)
    if (i === kept || owner[order[i]] !== owner[order[first]]) {
      g.addGroup(first * 3, (i - first) * 3, owner[order[first]]);
      first = i;
    }
  const mesh = new T.Mesh(pack(g), layers.map((l) => l.material));
  scene.add(mesh);
}
flush();
scene.traverse((o) => {
  if (o.isMesh) o.castShadow = o.receiveShadow = true;
});
const tracks = [sarafa, r.find(([, n]) => n === "Rajwada Square")[0], east];
// Trees and bushes of the hand-built streets, planted once the models exist.
const greenery = { trees: [], bushes: [] };
const fronts = decorate({
  scene,
  buildings: b,
  block,
  vertices,
  tracks,
  rand,
  ring,
  face,
  segments,
  greenery,
});
function sign(text,x,y,z,angle,w,h,color){
  const canvas=document.createElement("canvas");canvas.width=512;canvas.height=96;
  const ctx=canvas.getContext("2d");ctx.fillStyle="#"+color.toString(16).padStart(6,"0");ctx.fillRect(0,0,512,96);
  ctx.fillStyle="#fff2c7";ctx.font="bold 38px Nirmala UI, Arial";ctx.textAlign="center";ctx.fillText(text,256,64,486);
  const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
  const panel=new T.Mesh(new T.PlaneGeometry(w,h),glow(new T.MeshStandardMaterial({map:texture,roughness:.7,emissive:0xffffff,emissiveMap:texture}),0,.6));
  panel.position.set(x,y,z);panel.rotation.y=-angle;scene.add(panel);
}
monuments({face,block,ring,sign});
// Marked two-wheeler bay on the plaza, south of the gate, where the bike is
// left while visiting the palace on foot.
paint(ASPHALT);
for (const dz of [-1.6, 1.6]) block(PARK_BAY.x, PARK_BAY.z + dz, 3.4, 0.12, 0.02, 0.012, 0xf2eee0);
block(PARK_BAY.x - 1.7, PARK_BAY.z, 0.12, 3.3, 0.02, 0.012, 0xf2eee0);
paint(STONE);
block(PARK_BAY.x - 2.2, PARK_BAY.z - 1.9, 0.08, 0.08, 0, 2.1, 0x3c4044);
sign("P  Two-wheeler parking", PARK_BAY.x - 2.2, 2.35, PARK_BAY.z - 1.9, -Math.PI / 2, 1.5, 0.32, 0x1f4f9a);
flush();
scene.children.at(-1).castShadow = scene.children.at(-1).receiveShadow = true;
// Pigeons in front of the palace, in the courtyard and by the Chhatris.
const ambient = life(scene, [[34, -28, 14], [36, -64, 12], [-17, -46.4, 10], [296, -100, 12]]);
const ride = garage(scene, { select: document.getElementById("vehicle"), changed: () => mounted() }),
  crowd = traffic(scene, tracks, (X, Z, deck) => (deck && overpass.at(deck, X, Z)?.h) ?? sides.lift(X, Z), r, shastri);

const $ = (id) => document.getElementById(id),
  ctx = $("map").getContext("2d"),
  keys = {};
let x,
  z,
  yaw,
  v,
  air = false,
  mode = 0,
  look = 0,
  tilt = 0,
  // On arrival at a landmark the view is raised, and sinks as the rider sets off.
  gaze = 0,
  drag = null,
  released = 0;
const canvas = gl.domElement;
// Bells of the larger temples: x, z and pitch. Visitors ring them as they come,
// more often at the hour of the evening prayer.
const BELLS = [[5461, -1466, 560], [-1752, 3091, 610], [-1968, 1958, 520], [-5822, -1366, 640], [-1352, -288, 580], [-602, 187, 700], [-38, -28, 540]];
let nextBell = 0;
function ringBells() {
  if (clock < nextBell) return;
  nextBell = clock + 1.2 + Math.random() * (day.dark > 0.2 && day.dark < 0.9 ? 4 : 9);
  const near = BELLS.find(([X, Z]) => Math.hypot(x - X, z - Z) < 75);
  if (near) crowd.events.push({ kind: "temple", id: 0, x: near[0] + Math.random() * 6 - 3, z: near[1] + Math.random() * 6 - 3, hz: near[2] * (0.92 + 0.16 * Math.random()) });
}
// With a mouse, the buttons step back while the rider is under way. They return
// when the mouse moves, a button takes the focus or the bicycle stops.
let calmFor = 0;
const recall = () => { calmFor = 0; document.body.classList.remove("quiet"); };
addEventListener("pointermove", recall);
addEventListener("focusin", recall);
let cursorTimer;
function showCursor(){
  canvas.classList.remove("cursorIdle");
  clearTimeout(cursorTimer);
  cursorTimer=setTimeout(()=>canvas.classList.add("cursorIdle"),1300);
}
for(const event of ["pointerenter","pointermove","pointerdown","pointerup"])
  canvas.addEventListener(event,showCursor);
showCursor();
let finger, travel = 0;
// A click hands the mouse to the game, as in games of the open-world kind: it
// then looks around without a button held. The left button rings the bell, the
// right one zooms and the wheel changes the radio station. Esc gives it back.
let locked = false, aim = false, relock = false, spun = 0;
const turnView = (dx, dy, k) => {
  look += dx * k;
  tilt = T.MathUtils.clamp(tilt + dy * k * 0.8, -1, 0.85);
};
function capture() {
  try { canvas.requestPointerLock()?.catch?.(() => {}); } catch {}
}
document.addEventListener("pointerlockchange", () => {
  locked = document.pointerLockElement === canvas;
  aim = false;
  document.body.classList.toggle("locked", locked);
  if (locked) note("Mouse looks around · Esc frees it", 2600);
});
canvas.oncontextmenu = (e) => e.preventDefault();
canvas.onwheel = (e) => {
  if (!locked || performance.now() - spun < 350) return;
  spun = performance.now();
  tuner.next(e.deltaY > 0 ? 1 : -1);
};
canvas.onclick = (e) => {
  if (!locked && travel < 6 && e.pointerType === "mouse") capture();
};
canvas.onpointerup = (e) => e.button === 2 && (aim = false);
canvas.onpointerdown = (e) => {
  if (locked) {
    if (e.button === 2) aim = true;
    else if (e.button === 0) $("bell").click();
    return;
  }
  canvas.setPointerCapture(e.pointerId);
  drag = e.pointerId;
  travel = 0;
  finger = [e.clientX, e.clientY];
};
canvas.onpointermove = (e) => {
  if (locked) {
    // Both buttons down count as one press, so read the right one here too.
    aim = !!(e.buttons & 2);
    turnView(e.movementX, e.movementY, aim ? 0.0013 : 0.0026);
    released = performance.now();
  } else if (e.pointerId === drag) {
    // Sideways, a finger drags the scene as in Street View and a mouse turns
    // the head. Up and down is inverted for both: down shows the sky. Browsers
    // disagree on the units of movementX, so measure from the last position.
    const [a, b] = finger;
    finger = [e.clientX, e.clientY];
    travel += Math.abs(e.clientX - a) + Math.abs(e.clientY - b);
    look += (e.pointerType === "touch" ? -1 : 1) * (e.clientX - a) * 0.005;
    tilt = T.MathUtils.clamp(tilt + (e.clientY - b) * 0.004, -1, 0.85);
  }
};
canvas.onlostpointercapture = () => {
  drag = null;
  released = performance.now();
};
canvas.ondblclick = () => locked || (look = tilt = 0);
const places = [
  [-300, 6, "Sarafa"],
  [36, -46, "Rajwada"],
  [287, -101, "Chhatris"],
  [760, -219, "MG Road"],
  [1350, -198, "Shastri Bridge · Railway Overbridge"],
  [1681, -237, "Regal Square"],
  [2105, -341, "High Court"],
  [2426, -396, "TI Mall"],
  [2810, -530, "Hukumchand"],
  [3257, -635, "Palasia"],
  [123, -108, "Ganesh Cap Mart"],
  [1905, -308, "Monica Galaxy"],
  [511, 168, "Sanjay Setu"],
  [488, -210, "Heera Lassi"],
  [806, -109, "Ranipura Main Road"],
  [704, -278, "Novelty Market"],
  [718, -219, "Kothari Market"],
  [1168, 47, "Gujarati Girls School"],
  [1521, -200, "Regal Police Office"],
];

const square = r.find(([, n]) => n === "Rajwada Square")[0];
const approach = r.find(([p]) => p[0][0] === 270.7 && p.at(-1)[0] === 96)[0];
const path = [
  ...sarafa.slice(2),
  ...square.slice(11),
  ...square.slice(1, 7),
  ...approach.slice().reverse(),
  ...east.slice(1),
];
const route = new T.CurvePath();
for (let i = 1; i < path.length; i++)
  route.add(
    new T.LineCurve(new T.Vector2(...path[i - 1]), new T.Vector2(...path[i])),
  );
const length = route.getLength();
let palacePause = 0,
  tour = false,
  distance = 0;
function stop() {
  tour = false;
  v = 0;
  $("tour").textContent = "Start tour";
}
let offer = false,
  walking = false,
  stride = 0;
// Forget any fall; filled in once the ride loop exists.
let stand = () => {};
// The flyover the rider is on. Below one, or on open ground, it is null.
let aloft = null, level = 0;
function spawn(X = 42.25, Z = -45.54, A = -1.535) {
  stop();
  if (walking) {
    walking = false;
    $("walk").textContent = "Park & walk";
    $("bike").style.display = mode ? "none" : "";
  }
  look = tilt = gaze = 0;
  aloft = null;
  level = 0;
  stand();
  x = X;
  z = Z;
  yaw = A;
}
spawn();
const starts = {
  home: [],
  gopal: [-40,-8,1.57],
  shops: [85, -71, 1.57],
  north: [61, -92, 0],
  bakshi: [124, -98, -1.07],
  garden: [36.2, -52, 1.57],
  bank: [59, -8, -2.68],
  ti: [2420, -427.5, -2.89],
  market: [-299.8, 6, 1.53],
  ghat: [270.7, -102.2, 1.59],
  bridge: [1337.7, -196.9, 1.448],
  regal: [1664, -244, 2.09],
  officer: [2069.5, -326.6, 0.35],
  palasia: [3221.8, -647.8, 1.76],
};
// Tile names, main roads and well-known places for the whole city.
const cityMap = await fetch("tiles/index.json").then((res) => (res.ok ? res.json() : null)).catch(() => null) ||
  { tiles: [], roads: [], areas: [] };
const across = document.createElement("optgroup");
across.label = "Across Indore";
cityMap.areas.forEach(([, , name], i) => across.append(new Option(name, "area-" + i)));
// Places worth facing the right way on arrival: x, z and heading.
// Places that give their name to the street sign: x, z, radius.
const KNOWN = [
  [5255, -205, 75, "Bengali Square"], [4850, -1515, 34, "Khajrana Square"], [8310, -3130, 135, "Phoenix Citadel"], [-810, 1985, 100, "Lal Bagh Palace"],
  [-1748, 3090, 42, "Annapurna Temple"], [1220, -240, 42, "Gandhi Hall"], [2535, -700, 92, "Holkar Stadium"], [3045, -690, 50, "Chappan Dukan"],
  [-1352, -288, 18, "Bada Ganpati"], [-602, 187, 14, "Kanch Mandir"], [2488, 1408, 34, "Central Museum"], [230, 4470, 200, "Regional Park"], [-1968, 1978, 48, "Ranjeet Hanuman Temple"], [-5785, -1338, 85, "Bijasan Tekri"], [-3800, 1610, 150, "Sirpur Lake"], [-5180, -1080, 150, "Indore Airport"],
  [2728, 638, 34, "King Edward Medical School"], [2700, 975, 128, "Nehru Stadium"], [1390, 462, 46, "Sarwate Bus Stand"], [2885, 403, 36, "M.G.M. Medical College"], [1708, 2468, 34, "Holkar Science College"], [1602, 2532, 34, "Holkar Science College"], [7850, -4285, 48, "ISKCON Temple"],
  [2345, 1570, 45, "Indore Zoo"], [2440, 1700, 95, "Indore Zoo"], [2600, 1880, 120, "Indore Zoo"], [2710, 2060, 130, "Indore Zoo"],
];
// Time to the next train at the junction, for the street sign.
let move = null;
function arrival() {
  const wait = trains?.due(clock) ?? Infinity;
  return wait === Infinity ? "" : wait < 5 ? " · train at platform" : ` · train in ${Math.floor(wait / 60)}:${String(Math.floor(wait % 60)).padStart(2, "0")}`;
}
const VIEWS = {
  "Khajrana Ganesh Temple": [5480, -1415, -0.5],
  "Bengali Square": [5207, -227, 1.75],
  "Phoenix Citadel": [8196, -3132, 1.57],
  "Lal Bagh Palace": [-806, 1893, 3.03],
  "Annapurna Temple": [-1789, 3087, 2.1],
  "Chappan Dukan": [3050, -619, 0],
  "Bada Ganpati": [-1364, -290, 1.6],
  "Holkar Stadium": [2592, -688, -1.77],
  "Gandhi Hall": [1210.5, -213, 0.3],
  "C21 Mall": [3950.5, -2894, 1.83],
  "Kanch Mandir": [-602, 181, 3.14],
  "Indore Junction": [1424, 132, -Math.PI/2],
  "Indore Airport": [-5212, -1141, 2.73],
  "Indore Zoo": [2333, 1543, 2.67],
  "Central Museum": [2464, 1391, 1.6],
  "Regional Park": [309, 4541, -2.2],
  "Ranjeet Hanuman Temple": [-1953.5, 2020.5, -0.24],
  "Bijasan Tekri": [-5784, -1364.6, -1.52],
  "Sirpur Lake": [-3738, 1510, -2.42],
  "King Edward Medical School": [2694, 652, 0.98],
  "Nehru Stadium": [2702, 935, 3.05],
  "Sarwate Bus Stand": [1363, 489.6, 0.5],
  "M.G.M. Medical College": [2916, 403, -1.57],
  "Holkar Science College": [1729, 2475.6, -0.85],
  "ISKCON Temple": [7870, -4249, -0.3],
};
const destinations = document.createElement("optgroup");
destinations.label = "Mapped shops";
const shopStops = [...expansion.shops].sort((a,b)=>a[2].localeCompare(b[2],"en-IN"));
shopStops.forEach(([, , name],i)=>destinations.append(new Option(name, "shop-"+i)));
$("jump").append(across, destinations);
$("jump").onchange = (e) => {
  const id=e.target.value;
  if (id.startsWith("shop-")) {
    const [X,Z]=shopStops[Number(id.slice(5))];
    drop(X,Z);
  } else if (id.startsWith("area-")) {
    const [X,Z,name]=cityMap.areas[Number(id.slice(5))],view=VIEWS[name];
    if(view)arrive(view[0],view[1]).then((ok)=>{if(ok){spawn(...view);gaze=.17;note(name)}});
    else drop(X,Z);
  } else if (id) {
    spawn(...starts[id]);
    if (id === "bridge") aloft = shastri.decks[0];
    gaze = 0.17;
  }
  e.target.value = "";
};
$("tour").onclick = () => {
  if (tour) return stop();
  jobless();
  way.stop();
  spawn(...starts.market);
  distance = 0;
  palacePause = 5;
  tour = true;
  $("tour").textContent = "Stop tour";
};
function cruiseSpeed() {
  return Math.min(60 / 3.6, Number($("gear").value) || 60 / 3.6);
}
function guide(dt) {
  const atPalace = x < 39 && z < -45 && palacePause > 0;
  if (atPalace) palacePause -= dt;
  v = atPalace ? 0 : cruiseSpeed();
  distance = Math.min(length, distance + dt * v);
  const pos = route.getPoint(distance / length);
  const target = route.getPoint(Math.min(1, (distance + 9) / length));
  x = pos.x;
  z = pos.y;
  if (atPalace && palacePause > 1.2) target.set(17, -46.4);
  if (distance > length - 25) target.set(3257, -635);
  const diff = Math.atan2(target.x - x, z - target.y) - yaw;
  yaw += Math.atan2(Math.sin(diff), Math.cos(diff)) * Math.min(1, dt * 5);
  if (distance === length) stop();
}
// Ride the planned route without the rider: keep left, ease off for bends and
// wait behind traffic. The bicycle stays on the line of the road, so it cannot
// run into a wall.
let beside = 0, waited = 0, lead = 0, before = 0;
function pilot(dt, actors) {
  const [px, pz, dx, dz] = way.ahead(0), [qx, qz] = way.ahead(7 + Math.abs(v) * 0.4), [, , bx, bz] = way.ahead(4 + Math.abs(v) * 1.3),
    bend = Math.max(-1, Math.min(1, dx * bx + dz * bz)), road = nearest(px, pz).road, room = road && !road.dual ? Math.min(2.2, road.width / 4) : 0,
    clearLeft = (r) => !wall(px + dz * r, pz - dx * r, 0.7) && !wall(qx + bz * r, qz - bx * r, 0.7);
  beside += ((aloft || !clearLeft(room) ? 0 : room) - beside) * (1 - Math.exp(-dt * 1.2));
  let pace = Math.min(cruiseSpeed(), 3.2 + 14 * Math.max(0, bend) ** 3, 2 + way.left * 0.5);
  for (const o of actors) {
    const u = o.x - x, w = o.z - z, along = u * Math.sin(yaw) - w * Math.cos(yaw), off = Math.abs(u * Math.cos(yaw) + w * Math.sin(yaw));
    if (along > 0 && along < 3 + o.length + Math.abs(v) * 1.1 && off < o.width + 0.5) pace = Math.min(pace, Math.max(0, o.speed * (o.dx * Math.sin(yaw) - o.dz * Math.cos(yaw)) - 0.3));
  }
  // Nobody waits for ever: after a while, slip past.
  waited = pace < 2.6 ? waited + dt : Math.max(0, waited - dt * 0.4);
  if (waited > 2.5) pace = Math.max(pace, 3.6);
  v += Math.max(-9 * dt, Math.min(2.6 * dt, pace - v));
  // Head for a point a little way along the lane.
  // If a tight corner holds up progress, that point moves on until it is past.
  lead = Math.max(0, Math.min(14, lead + v * dt - Math.max(0, before - way.left) * 1.5));
  before = way.left;
  const X = way.ahead(2.5 + v * 0.35 + lead), tx = X[0] + X[3] * beside - x, tz = X[1] - X[2] * beside - z, far = Math.hypot(tx, tz) || 1, step = Math.min(far, v * dt);
  const u = x + (tx / far) * step, w = z + (tz / far) * step;
  // The last metres to the door may lead off the road, round walls.
  if (!aloft && way.left < 150 && (wall(u, w, 0.25) || !rideable(u, w))) {
    v = 0;
    if (touring) return rest(way.goal.name);
    way.steer(false);
    return note(`${way.goal.name} is close by. Ride the last ${Math.max(10, Math.round(way.left / 10) * 10)} m yourself`, 4500);
  }
  x = u;
  z = w;
  const turn = Math.atan2(tx, -tz) - yaw, swing = Math.atan2(Math.sin(turn), Math.cos(turn)) * Math.min(1, dt * 4.5);
  yaw += swing;
  steering += (Math.max(-1, Math.min(1, swing / Math.max(dt, 0.001) / 1.6)) - steering) * Math.min(1, dt * 6);
}
// Auto tour: on to the nearest landmark without a stamp, look at it for a
// while, then to the next, until the rider takes over.
let touring = null;
async function tourOn() {
  const me = (touring = {}), left = STAMPS.filter(([name]) => !stampBook.has(name) && name !== me.last), from = left.length ? left : STAMPS,
    far = ([, , X, Z]) => Math.hypot(X - x, Z - z), [name, , X, Z, r] = from.filter((p) => far(p) > p[4]).sort((a, b) => far(a) - far(b))[left.length ? 0 : Math.floor(Math.random() * 6)];
  if (!(await way.to(name, X, Z, Math.min(r * 0.8, 70), () => [x, z], { done: () => rest(name) }))) return void (touring = null);
  if (touring !== me) return;
  way.steer(true);
  note(`Auto tour: on to ${name}`, 4000);
}
function rest(name) {
  const me = touring;
  way.stop();
  note(touring ? `${name}. The tour goes on in a moment` : "You have arrived: " + name, 5000);
  if (me) setTimeout(() => touring === me && tourOn(), 7500);
}
// Park the bike and explore on foot; the palace interior is walk-only.
const parked = { x: 0, z: 0, yaw: 0, deck: null },
  atRajwada = () => x > 12 && x < 50 && Math.abs(z + 46.4) < 18,
  visitor = pedestrian(4);
visitor.visible = false;
scene.add(visitor);
function note(text, time = 2200) {
  $("dropnote").textContent = text;
  clearTimeout(noteTimer);
  noteTimer = setTimeout(() => ($("dropnote").textContent = ""), time);
}
function walkable(X, Z) {
  if (upThere(X, Z)) return rideable(X, Z);
  if (!inBounds(X, Z) || !safeCrossing(X, Z) || wall(X, Z, 0.26)) return false;
  return insidePalace(X, Z, -46.4) || mandir(X, Z) || rideable(X, Z) || (!inLake(X,Z) && !wall(X, Z, 0.9));
}
function toggleWalk() {
  if (tour) return;
  if (!walking) {
    if (Math.abs(v) > 1.5) return note(`Slow down to park the ${ride.now.word}`);
    if (atRajwada()) {
      // Leave the bike in the marked bay on the paved plaza, facing out so
      // it can ride straight off, and start at the gate steps.
      Object.assign(parked, { x: PARK_BAY.x, z: PARK_BAY.z, yaw: Math.PI / 2, deck: null });
      x = 17.2;
      z = -46.4;
      yaw = -Math.PI / 2;
      note(`Parked at Rajwada. Walk in with W, press F by the ${ride.now.word} to ride`);
    } else {
      Object.assign(parked, { x, z, yaw, deck: aloft });
      const sx = x + Math.cos(yaw) * 0.9, sz = z + Math.sin(yaw) * 0.9;
      if (walkable(sx, sz)) (x = sx), (z = sz);
    }
    walking = true;
    v = 0;
  } else {
    // Anywhere on the Rajwada plaza counts as next to the bay.
    const reach = Math.hypot(PARK_BAY.x - parked.x, PARK_BAY.z - parked.z) < 1 && atRajwada() ? 30 : 6;
    if (Math.hypot(x - parked.x, z - parked.z) > reach) return note(`Walk back to your ${ride.now.word} to ride`);
    x = parked.x;
    z = parked.z;
    yaw = parked.yaw;
    walking = false;
    v = 0;
  }
  offer = false;
  $("walk").classList.remove("offer");
  $("walk").textContent = walking ? `Ride ${ride.now.word}` : "Park & walk";
  $("bike").style.display = mode || walking ? "none" : "";
}
function stroll(dt, actors) {
  const held = (a, b) => Number(keys[a] || keys[b] || false),
    pedal = stickBrake ? 0 : (cruise ? 1 : held("w", "arrowup")) - held("s", "arrowdown"),
    target = pedal * (keys.shift ? 6 : 2.8) * (pedal < 0 ? 0.6 : 1);
  const side = stickTurn || held("d", "arrowright") - held("a", "arrowleft");
  if (locked) {
    // Walk where the camera looks: the visitor turns, the view stays.
    const goes = pedal || side, turn = goes ? Math.atan2(side, pedal) + look : 0, swing = Math.atan2(Math.sin(turn), Math.cos(turn)) * (1 - Math.exp(-dt * 11));
    yaw += swing;
    look -= swing;
    v += ((goes ? (keys.shift ? 6 : 2.8) : 0) - v) * Math.min(1, dt * 7);
  } else {
    v += (target - v) * Math.min(1, dt * 6);
    yaw += side * 2.8 * dt;
  }
  const X = x + Math.sin(yaw) * v * dt,
    Z = z - Math.cos(yaw) * v * dt;
  const clear = (px, pz) => walkable(px, pz) && !contact(px, pz, actors);
  if (clear(X, Z)) (x = X), (z = Z);
  else if (clear(X, z)) x = X;
  else if (clear(x, Z)) z = Z;
  else v = 0;
}
$("walk").onclick = () => {
  if (mobile.matches) setMenu(false);
  toggleWalk();
};
$("view").onclick = () => {
  mode = (mode + 1) % 3;
  air = mode === 2;
  look = tilt = 0;
  $("view").textContent = ["Outside view", "Aerial view", "First person"][mode];
  $("bike").style.display = mode || walking ? "none" : "";
};
const mobile = matchMedia("(max-width:970px), (any-pointer:coarse)");
// Show the keyboard controls on desktop until the first key or click.
addEventListener("pointerdown", (e) => e.target.closest("#keys") || ($("keys").hidden = true));
const controls = [...document.querySelectorAll("[data-k]")];
const presses = new Map();
const stick = $("stick"), picker = $("controlPicker"), rideButton = document.querySelector('[data-k="w"]');
let stickPointer = null, stickTurn = 0, stickBrake = false, cruise = false, triedScreen = false;
function drive(on) {
  cruise = on;
  rideButton.textContent = on ? "Coast" : "Ride";
  rideButton.setAttribute("aria-pressed", String(on));
}
function centerStick() {
  stickPointer = null;
  stickTurn = 0;
  stickBrake = false;
  stick.style.removeProperty("--dx");
  stick.style.removeProperty("--dy");
  stick.classList.remove("braking");
}
const layouts = [...picker.querySelectorAll("[data-mode]")];
function chooseLayout(mode) {
  releaseControls();
  const touch = $("touch");
  touch.classList.toggle("paired", mode === "paired");
  touch.classList.toggle("analog", mode === "joystick" || mode === "right");
  touch.classList.toggle("right", mode === "right");
  for (const option of layouts) option.setAttribute("aria-pressed", String(mode === option.dataset.mode));
}
let savedMode;
try { savedMode = localStorage.getItem("ride-input"); } catch {}
chooseLayout(layouts.some(option => option.dataset.mode === savedMode) ? savedMode : "paired");
$("pickControls").onclick = $("inputMode").onclick = () => {
  setMenu(false);
  picker.showModal();
  picker.querySelector('[aria-pressed=true]').focus();
};
$("closeControls").onclick = () => picker.close();
for (const option of layouts) option.onclick = () => {
  chooseLayout(option.dataset.mode);
  try { localStorage.setItem("ride-input", option.dataset.mode); } catch {}
  picker.close();
};
function slideStick(e) {
  if (stickPointer !== e.pointerId) return;
  const r = stick.getBoundingClientRect(), radius = r.width*.32;
  const u = (e.clientX-r.left-r.width/2)/radius, w = (e.clientY-r.top-r.height/2)/radius;
  const scale = radius / Math.max(1,Math.hypot(u,w));
  stick.style.setProperty("--dx",u*scale+"px");
  stick.style.setProperty("--dy",w*scale+"px");
  stickTurn = Math.sign(u)*Math.min(1,Math.max(0,(Math.abs(u)-.12)/.88));
  stickBrake = w > .48;
  stick.classList.toggle("braking",stickBrake);
  if (stickBrake || keys[" "] || keys.s) drive(false);
  else if (w < -.32 || Math.abs(u) > .18) drive(true);
}
stick.onpointerdown = e => {
  if (stickPointer !== null || e.button !== 0) return;
  stickPointer = e.pointerId;
  stick.setPointerCapture(stickPointer);
  slideStick(e);
};
stick.onpointermove = slideStick;
stick.onlostpointercapture = e => { if (stickPointer === e.pointerId) centerStick(); };
$("touch").addEventListener("pointercancel",releaseControls);
matchMedia("(orientation:portrait)").addEventListener("change",releaseControls);
// Touch activation becomes available on release. Respect manual exit.
$("touch").addEventListener("pointerup", e => {
  if (triedScreen || !mobile.matches || e.pointerType !== "touch" || !e.target.closest("[data-k],#stick")) return;
  triedScreen = true;
  if (document.fullscreenEnabled && !document.fullscreenElement && !matchMedia("(display-mode:standalone)").matches)
    document.documentElement.requestFullscreen().catch(() => {});
});
// Start behind the rider on every device. V still cycles all three views.
$("view").click();
function releaseControls() {
  // Panels need the pointer; the game takes it again once they are closed.
  if (locked) {
    relock = document.hasFocus();
    document.exitPointerLock();
  }
  centerStick(); drive(false);
  presses.clear();
  for (const key of Object.keys(keys)) keys[key] = false;
  for (const button of controls) button.classList.remove("held");
}
function setMenu(open) {
  releaseControls();
  document.body.classList.toggle("menuOpen", open);
  $("menu").setAttribute("aria-expanded", String(open));
  if (open) $("dismiss").focus();
  else if (mobile.matches) $("menu").focus({preventScroll:true});
}
function layoutControls() {
  if (!mobile.matches) picker.close();
  setMenu(false);
  if (mobile.matches) $("settings").append($("bell"), $("location"));
  else {
    document.querySelector("header").append($("location"));
    $("touch").insertBefore($("bell"), $("openMap"));
  }
}
$("more").onclick = () => {
  const expanded = $("settings").classList.toggle("expanded");
  $("more").setAttribute("aria-expanded",String(expanded));
  $("more").textContent = expanded ? "Less" : "More";
};
layoutControls();
mobile.addEventListener("change", layoutControls);
$("menu").onclick = () => setMenu(true);
$("shade").onclick = $("dismiss").onclick = () => setMenu(false);
$("settings").addEventListener("click", e => {
  if (mobile.matches && e.target.matches("#view,#walk,#tour,#bell,#landscape,#deliver,#fares")) setMenu(false);
});
$("jump").addEventListener("change", () => { if (mobile.matches) setMenu(false); });
$("goto").onclick = () => {
  if (mobile.matches) setMenu(false);
  atlas.choose();
};
onkeydown = (e) => {
  if (picker.open) return;
  const k = e.key.toLowerCase();
  if (document.body.classList.contains("menuOpen")) {
    if (k === "escape" || k === "m") setMenu(false);
    return;
  }
  if (stampBook.open) {
    if (k === "escape" || k === "p") stampBook.show(false);
    return;
  }
  if (card.open) {
    if (k === "escape" || k === "k") card.show(false);
    return;
  }
  if (atlas.open) return;
  if (k === "h" && !e.repeat) return ($("keys").hidden = !$("keys").hidden);
  $("keys").hidden = true;
  if (k === " " || k === "s" || k === "arrowdown") drive(false);
  keys[k] = true;
  if (k === "v" && !e.repeat) $("view").click();
  if (k === "r") spawn();
  if (k === "f" && !e.repeat) toggleWalk();
  if (k === "t" && !e.repeat) tuner.toggle();
  if ((k === "n" || k === "q") && !e.repeat) tuner.next(1);
  if (k === "x" && !e.repeat) ride.next();
  if (k === "z" && !e.repeat) board.classList.toggle("wide");
  if (k === "p" && !e.repeat) stampBook.show();
  if (k === "k" && !e.repeat) card.show(true);
  if (k === "o" && !e.repeat && way.goal && !walking && !tiffin.job && !meter.job) way.steer(!way.cruising);
  if (k === "c" && !e.repeat) look = tilt = 0;
  if (k === " ") e.preventDefault();
};
onkeyup = (e) => (keys[e.key.toLowerCase()] = false);
onblur = releaseControls;
document.addEventListener("visibilitychange", releaseControls);
for (const el of controls) {
  el.oncontextmenu = e => e.preventDefault();
  el.onpointerdown = e => {
    if (e.button !== 0) return;
    if (mobile.matches) {
      if (el.dataset.k === "w") drive(!cruise);
      if (el.dataset.k === " " || el.dataset.k === "s") drive(false);
    }
    el.setPointerCapture(e.pointerId);
    presses.set(e.pointerId, el.dataset.k);
    keys[el.dataset.k] = true;
    el.classList.add("held");
  };
  el.onlostpointercapture = e => {
    presses.delete(e.pointerId);
    keys[el.dataset.k] = [...presses.values()].includes(el.dataset.k);
    el.classList.toggle("held", keys[el.dataset.k]);
  };
}
// Keep an 18 m margin around each road, wider than the rideable verge.
const roadsByCell=new Map();
const cell=n=>Math.floor(n/48);
function* cellsOf({x,z,a,d}){
  for(let i=cell(Math.min(x,x+a)-18);i<=cell(Math.max(x,x+a)+18);i++)
    for(let j=cell(Math.min(z,z+d)-18);j<=cell(Math.max(z,z+d)+18);j++)
      yield i*65536+j;
}
function indexRoad(road){
  for(const id of cellsOf(road)){
    if(!roadsByCell.has(id))roadsByCell.set(id,[]);
    roadsByCell.get(id).push(road);
  }
}
function forgetRoad(road){
  for(const id of cellsOf(road)){
    const list=roadsByCell.get(id),k=list?.indexOf(road)??-1;
    if(k>=0)list.splice(k,1);
    if(list&&!list.length)roadsByCell.delete(id);
  }
}
segments.forEach(indexRoad);
// Two carriageways of one hand-built street that run opposite ways, side by
// side. The bake marks those of the streamed streets.
for(const s of segments)
  s.dual=s.width>=7&&!!s.name&&!/square|flyover|intersection/i.test(s.name)&&segments.some(o=>{
    if(o.name!==s.name||s.a*o.a+s.d*o.d>-.9*s.l*o.l)return false;
    const u=s.x+s.a/2-o.x,w=s.z+s.d/2-o.z,t=(u*o.a+w*o.d)/(o.l*o.l),gap=Math.abs(u*o.d-w*o.a)/o.l;
    return t>=0&&t<=1&&gap>5&&gap<22;
  });
function nearest(X, Z) {
  let best = Infinity,
    road;
  for (const s of roadsByCell.get(cell(X)*65536+cell(Z)) ?? segments) {
    const u = X - s.x,
      w = Z - s.z,
      t = T.MathUtils.clamp((u * s.a + w * s.d) / (s.l * s.l), 0, 1);
    const dist = Math.hypot(u - t * s.a, w - t * s.d) - s.width / 2;
    if (dist < best) {
      best = dist;
      road = s;
    }
  }
  return { best, road };
}

function safeCrossing(X,Z) {
  for(const {x,z,dx,dz,length,width} of crossings){
    const a=X-x,b=Z-z;
    if(Math.abs(a*dx+b*dz)<=length && Math.abs(b*dx-a*dz)<width-.5)
      return true;
  }
  for(const {x,z,dx,dz,len2} of channel){
    const a=X-x,b=Z-z,t=T.MathUtils.clamp((a*dx+b*dz)/len2,0,1);
    if((a-t*dx)**2+(b-t*dz)**2<15.4**2)return false;
  }
  return true;
}
// Temple floors kept for walkers.
const mandir = (X, Z) => PLACES.some((place) => place.mandir?.(X, Z));
// The rider's place on the flyover they are on, while they are on it.
const onDeck = (X, Z) => aloft && overpass.at(aloft, X, Z);
// Another deck that joins theirs there.
const armAt = (X, Z) => aloft && level > 1 && overpass.find(X, Z, level, aloft);
const upThere = (X, Z) => onDeck(X, Z) || armAt(X, Z);
// Step on at the foot of a ramp or where two decks join, and off at its end.
function settle() {
  const on = onDeck(x, z) || overpass.find(x, z, aloft ? level : 0) || (!aloft && shastri.find(x, z, 0));
  aloft = on ? on.deck || aloft : null;
  level = on ? on.h : 0;
}
function rideable(X, Z) {
  const on = onDeck(X, Z), arm = armAt(X, Z);
  if (on || arm) return [[on, aloft], [arm, arm?.deck]].some(([o, deck]) => o && Math.abs(o.off) < deck.width / 2 - 0.55);
  return groundRideable(X, Z);
}
function groundRideable(X, Z) {
  if(!inBounds(X,Z) || !safeCrossing(X,Z))return false;
  // The Rajwada garden island.
  if (X > 46.6 && X < 79.4 && Z > -84.4 && Z < -35.6) return false;
  const { best, road } = nearest(X, Z);
  // A road crossing carries the rider, its generous verge cannot carry them over water.
  if (inLake(X, Z)) return best <= 0;
  if (best < (road.width >= 6 ? 5.25 : 2.4)) return true;
  // Open ground everywhere else: yards, paving and parks. Buildings, walls
  // and trees stop the bike by collision.
  return !insidePalace(X, Z, -46.4) && !mandir(X, Z);
}
function inLake(X, Z) {
  return !!streamed.get(tileOf(X, Z))?.lakes?.some((p) => {
    let inside = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++)
      if (p[i][1] > Z !== p[j][1] > Z && X < ((p[j][0] - p[i][0]) * (Z - p[i][1])) / (p[j][1] - p[i][1]) + p[i][0]) inside = !inside;
    return inside;
  });
}
// The rest of Indore, streamed as the rider moves. Tiles are static files baked
// from open map data by stream_tiles.py and served from this site; nothing here
// calls a map API. Tiles over the hand-built map carry its trees and shopfronts.
const available = new Set(cityMap.tiles), waiting = [],
  corners = cityMap.tiles.map((id) => id.split("_").map((n) => n * TILE)),
  span = (k, low, high) => [Math.min(low, ...corners.map((c) => c[k])), Math.max(high, ...corners.map((c) => c[k] + TILE))],
  // Limits of the map, and a frame around the places offered in "Go to".
  around = (k, low, high) => [Math.min(low, ...cityMap.areas.map((a) => a[k])) - 700, Math.max(high, ...cityMap.areas.map((a) => a[k])) + 700],
  CITY = { x: span(0, -1985, 4170), z: span(1, -2046, 1953), places: [around(0, -400, 3300), around(1, -800, 800)] },
  plantTrees = grove(wind),
  sheen = cladding(scene, { roughness: 0.16, metalness: 0.25, envMapIntensity: 1.3 }),
  smooth = cladding(scene, { roughness: 0.62 }, (list) => indexWalls(list, streaming), (material) => illuminate(material, "smooth")),
  overpass = flyovers(cityMap.flyovers || []),
  MODELS = [...MALLS, ...PLACES.flatMap((place) => place.MODELS)],
  SCENES = PLACES.flatMap((place) => place.SCENES),
  yellowLine = cityMap.metro && metro(scene, cityMap.metro, { solid: smooth.solid, quad: smooth.quad, curtain: sheen.quad }),
  trains = cityMap.railway && railway(scene, cityMap.railway, tileOf, { solid: smooth.solid, quad: smooth.quad, ring: smooth.ring, glass,
    warn: (X, Z) => crowd.events.push({ kind: "horn", strong: true, id: 7, x: X, z: Z }) }),
  planes = airport.flights(scene),
  animals = zoo.animals(scene),
  waterbirds = sirpur.sanctuary(scene),
  lakeside = park.leisure(scene, (hz, X, Z) => crowd.events.push({ kind: "flute", hz, id: 0, x: X, z: Z })),
  dancer = police.officer(scene),
  nightMarket = bazaar(scene, sarafa, signboards, lamp),
  way = pathfinder({ scene, banner: $("route"), note, height: (X, Z) => onDeck(X, Z)?.h ?? 0 }),
  // Close-up detail is drawn within this many metres of the rider.
  CLOSE = tier === "low" ? 90 : tier === "med" ? 130 : 190,
  sides = roadsides(scene, {
    quad, ring, paint, layers: { ASPHALT, PLASTER }, nearest, wall, indexWalls,
    roadsAt: (X, Z) => roadsByCell.get(cell(X) * 65536 + cell(Z)) || [],
    // The flower beds on MG Road outside Treasure Island stand in for a median.
    planted: (X, Z) => X > 2373 && X < 2442 && Math.abs(Z + 414.7 + (X - 2394.8) * 0.289) < 3,
    // Parked two-wheelers in one 100 m block.
    limit: { low: 14, med: 36, high: 70 }[tier],
    shrubs: plantTrees.shrubs,
  }),
  // Hand-built streets that get the same roadsides, outside the Rajwada plaza
  // and the flyover, which have their own.
  mapped = city.r.concat(expansion.r).filter(([, name, width]) => width >= 7 && name !== "Shastri Flyover").map(([path, name, width]) => ({
    path, width: name === "Mahatma Gandhi Marg" ? 10 : width,
    dual: segments.some((s) => s.dual && s.name === name && path.some(([X, Z]) => X === s.x && Z === s.z)),
  })),
  modelled = (X, Z) => (X > -110 && X < 120 && Z > -130 && Z < 20) || (X > 1150 && X < 1640 && Math.abs(Z + 186 + (X - 1200) * 0.105) < 23),
  originals = new Map(b.map((building) => [building[2].id, building[2]]));
// Where trees stand, by tile, for their falling leaves.
const canopy = new Map();
// One group for every 300 m of street, so that those out of view cost nothing.
{
  const groups = new Map(), trunks = [], crowns = [];
  for (const [list, kind] of [[greenery.trees, "trees"], [greenery.bushes, "bushes"]])
    for (const spot of list) {
      const [atX, atZ] = kind === "trees" ? spot : [spot[0], spot[2]];
      if (SCENES.some(({ bare }) => bare?.some((p) => contains(p, atX, atZ)))) continue;
      const key = Math.floor(spot[0] / 300);
      if (!groups.has(key)) groups.set(key, { trees: [], bushes: [] });
      groups.get(key)[kind].push(spot);
      const [X, Z, r] = kind === "trees" ? [spot[0], spot[1], 0.2] : [spot[0], spot[2], spot[3] * 0.7];
      trunks.push(X - r, 0, Z, X + r, 0, Z, X, 1, Z);
      if (kind === "trees") crowns.push(X, Z);
    }
  canopy.set("main", crowns);
  for (const { trees, bushes } of groups.values()) {
    const planted = plantTrees(trees.flatMap(([X, Z, high]) => [X * 10, Z * 10, high]), 0, 0);
    if (bushes.length) planted.push(plantTrees.shrubs(bushes));
    for (const mesh of planted) mesh.castShadow = mesh.receiveShadow = true;
    scene.add(...planted);
  }
  indexWalls(trunks);
}
// Roads grouped by width as reusable canvas paths in world units.
function drawing(paths) {
  const lines = new Map();
  for (const [points, width] of paths) {
    if (!lines.has(width)) lines.set(width, new Path2D());
    points.forEach(([X, Z], i) => lines.get(width)[i ? "lineTo" : "moveTo"](X, Z));
  }
  return [...lines];
}
const cityLines = drawing(cityMap.roads.map(([flat, width]) =>
  [Array.from({ length: flat.length / 2 }, (_, i) => [flat[i * 2], flat[i * 2 + 1]]), width]));
const railPath = drawing((cityMap.railway?.tracks || []).filter(([, main]) => main).map(([flat]) => [Array.from({ length: flat.length / 2 }, (_, i) => [flat[i * 2], flat[i * 2 + 1]]), 3]));
const metroPath = drawing(cityMap.metro ? [[Array.from({ length: cityMap.metro.path.length / 2 },
  (_, i) => [cityMap.metro.path[i * 2], cityMap.metro.path[i * 2 + 1]]), 9]] : []);
function* allRoads() {
  yield* segments;
  for (const tile of streamed.values()) if (tile.ready) yield* tile.roads;
}
// Collect the meshes a step adds to the scene.
// Paving casts no shadow: it would only speckle itself in low sun.
function added(work, cast = true) {
  const before = scene.children.length;
  work();
  const meshes = scene.children.slice(before);
  for (const mesh of meshes) {
    mesh.receiveShadow = true;
    mesh.castShadow = cast && !mesh.userData.paving;
    mesh.geometry.computeBoundingSphere();
  }
  return meshes;
}
// Emit geometry between frames without disturbing the material and collision
// tag in use elsewhere.
function emit(tag, kind, material, work) {
  return added(() => {
    const saved = [surface, stoneAuto];
    [surface, stoneAuto, streaming] = [kind, false, tag];
    paint(material);
    work();
    glass.flush();
    sheen.flush();
    smooth.flush();
    flush();
    [surface, stoneAuto] = saved;
    streaming = undefined;
  }, kind === 1);
}
const shapes = { solid: smooth.solid, quad: smooth.quad, face: smooth.face, ring: smooth.ring, glass, curtain: sheen.quad };
// Build one tile a step at a time; construct() spreads the steps over frames.
function* buildTile(id, data) {
  const tile = streamed.get(id), [ox, oz] = id.split("_").map((n) => n * TILE), x1 = ox + TILE, z1 = oz + TILE;
  const scenes = SCENES.filter(({ at }) => tileOf(...at) === id);
  const baked = terrain[id], ponds = scenes.flatMap(s => s.waters || []);
  const unpack = flat => Array.from({ length: flat.length/2 }, (_, i) =>
    [ox+flat[2*i]/10, oz+flat[2*i+1]/10]);
  if (data.w || ponds.length) tile.lakes = [...(data.w || []).map(unpack), ...ponds];
  const grass = [...(baked?.grass ?? (data.g || []).map(p => [unpack(p)])),
    ...scenes.flatMap(s => s.lawns || []).map(p => [p])];
  // The core spans parts of the outermost cells. Only fill the land beyond it.
  const pieces = [], top = Math.max(oz, -2400), end = Math.min(z1, 2200);
  if (oz < -2400) pieces.push([ox, oz, x1, Math.min(z1, -2400)]);
  if (z1 > 2200) pieces.push([ox, Math.max(oz, 2200), x1, z1]);
  if (top < end) {
    if (ox < -2450) pieces.push([ox, top, Math.min(x1, -2450), end]);
    if (x1 > 4550) pieces.push([Math.max(ox, 4550), top, x1, end]);
  }
  if (pieces.length || grass.length) tile.meshes.push(...emit(id, 0, PLASTER, () => {
    const dry = baked?.land ?? pieces.map(([a,c,e,f]) => [[[a,c],[e,c],[e,f],[a,f]], ...ponds]);
    for (const rings of dry) horizontal(rings, 0, 0xc4b69f);
    for (const rings of grass) horizontal(rings, .012, 0x6f8450);
    if (baked?.water) basin(baked.water);
    if (ponds.length) basin(ponds.map(p => [p]));
  }));
  for (const { bare } of scenes)
    if (bare && data.t) data.t = data.t.filter((_, i, all) => { const k = i - (i % 3); return !bare.some((p) => contains(p, ox + all[k] / 10, oz + all[k + 1] / 10)); });
  tile.paths = [...(data.r || []).map(([path, , width, half]) => ({ path, width, dual: !!half })),
    ...mapped.filter(({ path }) => path.some(([X, Z], k) => {
      const [u, v] = path[k + 1] || path[k];
      return Math.max(X, u) > ox && Math.min(X, u) < x1 && Math.max(Z, v) > oz && Math.min(Z, v) < z1;
    }))];
  for (const [p, name, width, half] of data.r || [])
    for (let k = 1; k < p.length; k++) {
      const [x, z] = p[k - 1], [u, v] = p[k], a = u - x, d = v - z, l = Math.hypot(a, d);
      if (l) tile.roads.push({ x, z, a, d, l, width, name, dual: !!half });
    }
  if (tile.roads.length)
    tile.meshes.push(...emit(id, 2, ASPHALT, () => {
      for (const { x, z, a, d, l, width } of tile.roads) {
        const strip = (w, y, c, start, end) => {
          const X = (d * w) / l, Z = (-a * w) / l,
            pt = (t, s) => [x + (a * t) / l + s * X, y, z + (d * t) / l + s * Z];
          quad(pt(start, 1), pt(end, 1), pt(end, -1), pt(start, -1), c);
        };
        roadSurface(width / 2);
        strip(width / 2, 0.03, 0xa1a0a1, -0.8, l + 0.8);
        if (width >= 6) for (let q = 1; q < l - 1; q += 5) strip(0.07, 0.05, 0xffffff, q, q + 2);
      }
    }));
  const decks = overpass.decks.filter(({ points }) => tileOf(...points[0]) === id);
  tile.lanes = drawing([...(data.r || []).map(([p, , width]) => [p, width]), ...decks.map(({ points, width }) => [points, width])]);
  yield;
  // Buildings in 100 m blocks, so each step is short and unseen blocks are culled.
  const blocks = new Map();
  function blockAt(X, Z) {
    const x = Math.floor(X / 100) * 100 + 50, z = Math.floor(Z / 100) * 100 + 50, k = x + "_" + z;
    if (!blocks.has(k)) blocks.set(k, { own: [], base: [], x, z });
    return blocks.get(k);
  }
  const blockOf = (building) => blockAt(...building.points[0]);
  for (const building of decode(data, ox, oz)) {
    const fix = fixes.find(building.points), done = amend(building, fix);
    if (!fix) done.model = MODELS.find(({ at }) => contains(building.points, ...at));
    blockOf(done).own.push(done);
    tile.buildings.push(done);
  }
  // Ordinary buildings of the hand-built map: their walls stand already, and
  // the bake knows which edges face a street and who trades there.
  const named = new Map();
  for (const [i, edge, name] of data.n || []) named.set(i, [...(named.get(i) || []), [edge, name]]);
  for (const [i, fronts] of data.f || []) {
    const record = originals.get(i);
    if (!record?.outline || record.routed) continue;
    const building = { ...record, points: record.outline, fronts, names: new Map() };
    for (const [edge, name] of named.get(i) || []) hang(building, edge, name);
    blockOf(building).base.push(amend(building, fixes.find(building.points)));
  }
  // Open stretches of main road have kerbs too.
  for (const { path, width } of tile.paths)
    for (let k = 1; width >= 6 && k < path.length; k++) {
      const [X, Z] = path[k - 1], [u, v] = path[k], n = Math.ceil(Math.hypot(u - X, v - Z) / 20) || 1;
      for (let j = 0; j <= n; j++) {
        const P = X + ((u - X) * j) / n, Q = Z + ((v - Z) * j) / n;
        if (tileOf(P, Q) === id) blockAt(P, Q);
      }
    }
  const light = (...spot) => lamp(id, ...spot);
  for (const block of blocks.values())
    if (block.own.length) {
      const boards = signboards(scene, 60);
      tile.meshes.push(...emit(id, 1, PLASTER, () => {
        for (const building of block.own)
          if (building.model) building.model.draw({ ...shapes, light }, boards);
          else builder.shell(building);
      }), ...added(() => boards.flush()));
      yield;
    }
  for (const { trees } of scenes) for (const [X, Z, high] of trees || []) (data.t ||= []).push((X - ox) * 10, (Z - oz) * 10, high);
  if (data.t) {
    const trees = plantTrees(data.t, ox, oz);
    for (const mesh of trees) mesh.castShadow = mesh.receiveShadow = true;
    if (trees.length) scene.add(...trees);
    tile.meshes.push(...trees);
    // Trunks stop a rider like any other post.
    const trunks = [], crowns = [];
    for (let k = 0; k < data.t.length; k += 3) {
      const X = ox + data.t[k] / 10, Z = oz + data.t[k + 1] / 10;
      trunks.push(X - 0.15, 0, Z, X + 0.15, 0, Z, X, 1, Z);
      crowns.push(X, Z);
    }
    canopy.set(id, crowns);
    indexWalls(trunks, id);
    yield;
  }
  tile.roads.forEach(indexRoad);
  const inside = (X, Z) => tileOf(X, Z) === id, free = (X, Z, r) => !wall(X, Z, r) && nearest(X, Z).best > r;
  if (overpass.decks.some(({ box: [a, b, c, d] }) => b > ox && a < x1 && d > oz && c < z1))
    tile.meshes.push(...emit(id, 2, ASPHALT, () => overpass.surface(inside, quad)),
      ...emit(id, 1, PLASTER, () => overpass.build(inside, free, { solid: smooth.solid, quad: smooth.quad, light })));
  for (const { draw } of scenes) {
    const boards = signboards(scene, 40);
    tile.meshes.push(...emit(id, 1, PLASTER, () => draw({ ...shapes, clear: free, light, raise: (corners, high) => sides.raise(id, corners, high) }, boards)),
      ...added(() => boards.flush()));
    yield;
  }
  if (trains) {
    const boards = signboards(scene, 8);
    tile.meshes.push(...emit(id, 1, PLASTER, () => trains.build(id, free, (X, Z) => overpass.find(X, Z) || shastri.find(X, Z), boards, light)), ...added(() => boards.flush()));
  }
  if (yellowLine) {
    const boards = signboards(scene, 8);
    tile.meshes.push(...emit(id, 1, PLASTER, () => yellowLine.build((X, Z) => tileOf(X, Z) === id,
      (X, Z, r) => !wall(X, Z, r) && nearest(X, Z).best > r, boards)), ...added(() => boards.flush()));
  }
  // A long road lies in several tiles. The one holding its start runs its traffic.
  crowd.join(id, [...decks.map((deck) => [deck.points, deck.name, deck.width, 1, deck]), ...(data.r || []).filter(([p, , width]) => width >= 6 && tileOf(...p[0]) === id &&
    p.slice(1).reduce((sum, q, k) => sum + Math.hypot(q[0] - p[k][0], q[1] - p[k][1]), 0) > 90)]);
  tile.blocks = [...blocks.values()];
  tile.ready = true;
}
// Balconies, shopfronts, signs and poles of one block, built as a rider nears.
function dress(id, tile, block) {
  const names = signboards(scene, tier === "high" ? 160 : 80),
    tag = id + "/" + block.x + "/" + block.z, own = tileOf(block.x, block.z) === id,
    inside = (X, Z) => Math.abs(X - block.x) <= 50 && Math.abs(Z - block.z) <= 50,
    near = ([X, Z], [u, v]) => Math.max(X, u) > block.x - 51 && Math.min(X, u) < block.x + 51 &&
      Math.max(Z, v) > block.z - 51 && Math.min(Z, v) < block.z + 51,
    clear = (X, Z) => !wall(X, Z, 0.5) && nearest(X, Z).best > 0.5;
  // Paving comes first, so that poles and shop steps stand on it.
  block.meshes = own ? emit(tag, 1, PLASTER, () => {
    sides.lay(tile.paths, (X, Z) => inside(X, Z) && !modelled(X, Z), tag, near);
    sides.flush(tag);
  }) : [];
  block.meshes.push(...emit(tag, 1, PLASTER, () => {
    builder.poles(tile.roads, inside, clear, (X, Y, Z) => lamp(tag, X, Y, Z));
    for (const building of [...block.own, ...block.base]) if (!building.model) builder.detail(building, names);
  }));
  block.meshes.push(...added(() => sides.park([...block.own, ...block.base].flatMap((b) => (b.model ? [] : builder.parking(b))), inside, tag)));
  block.meshes.push(...added(() => names.flush()));
  stale = true;
}
function discard(meshes) {
  for (const mesh of meshes) {
    scene.remove(mesh);
    // Trees share their geometry, and walls their materials, between tiles.
    if (mesh.isInstancedMesh) mesh.dispose();
    else mesh.geometry.dispose();
    if (mesh.userData.board) {
      mesh.material.map.dispose();
      mesh.material.dispose();
    }
  }
}
function undress(id, block) {
  discard(block.meshes);
  const tag = id + "/" + block.x + "/" + block.z;
  forgetWalls(tag);
  forgetLamps(tag);
  sides.forget(tag);
  block.meshes = null;
}
function dropTile(id) {
  const tile = streamed.get(id);
  if (!tile) return;
  for (const block of tile.blocks || []) if (block.meshes) undress(id, block);
  discard(tile.meshes);
  if (tile.ready) {
    tile.roads.forEach(forgetRoad);
    crowd.leave(id);
  }
  forgetWalls(id);
  forgetLamps(id);
  sides.forget(id);
  streamed.delete(id);
  canopy.delete(id);
}
// Squared distance to a tile's centre, in tiles.
function gap2(id, X, Z) {
  const [i, j] = id.split("_").map(Number);
  return (i - X / TILE + 0.5) ** 2 + (j - Z / TILE + 0.5) ** 2;
}
function request(X, Z) {
  const [ci, cj] = [Math.floor(X / TILE), Math.floor(Z / TILE)];
  for (let i = ci - 2; i <= ci + 2; i++)
    for (let j = cj - 2; j <= cj + 2; j++) {
      const id = i + "_" + j;
      if (!available.has(id) || streamed.has(id) || gap2(id, X, Z) > 3.6) continue;
      const tile = { ready: false, meshes: [], buildings: [], roads: [] };
      streamed.set(id, tile);
      fetch("tiles/" + id + ".json").then((res) => {
        if (!res.ok) throw new Error("Cannot load tile " + id);
        return res.json();
      }).then((data) => {
        if (streamed.get(id) === tile) waiting.push({ id, tile, steps: buildTile(id, data) });
      }).catch(() => streamed.get(id) === tile && streamed.delete(id));
    }
}
// Spend up to `budget` milliseconds on the nearest unfinished tile.
function construct(X, Z, budget) {
  if (!waiting.length) return false;
  const until = performance.now() + budget;
  waiting.sort((a, b) => gap2(a.id, X, Z) - gap2(b.id, X, Z));
  do {
    const { id, tile, steps } = waiting[0];
    if (streamed.get(id) !== tile || steps.next().done) waiting.shift();
  } while (waiting.length && performance.now() < until);
  stale = true;
  return true;
}
// The low tier keeps a still shadow map. Redraw it once new streets are done,
// not after every step.
let kerb = 0, trips = 0, away = false, stale = false;
function stream(X, Z, frameTime) {
  // While a far place loads, the rider still stands at the old one.
  if (away) return;
  request(X, Z);
  for (const id of [...streamed.keys()]) if (gap2(id, X, Z) > 9) dropTile(id);
  // A quarter of a frame for building, so that slow devices also keep up.
  const spare = Math.max(4, Math.min(150, frameTime * 0.25)), until = performance.now() + spare;
  if (construct(X, Z, spare)) return;
  while (dressNearest(X, Z) && performance.now() < until);
}
// Dress the nearest bare block in range, and undress those left behind.
function dressNearest(X, Z) {
  let next, best = CLOSE;
  for (const [id, tile] of streamed)
    for (const block of tile.blocks || []) {
      const far = Math.max(0, Math.hypot(X - block.x, Z - block.z) - 50);
      if (block.meshes) {
        if (far > CLOSE + 60) undress(id, block);
      } else if (far < best) (best = far), (next = [id, tile, block]);
    }
  if (next) dress(...next);
  else if (stale) {
    gl.shadowMap.needsUpdate = true;
    stale = false;
  }
  return !!next;
}
// Load the streets around a chosen place before putting the rider there.
async function arrive(X, Z) {
  const trip = ++trips, loaded = () => near.every((id) => streamed.get(id)?.ready),
    near = [...available].filter((id) => gap2(id, X, Z) < 1.2);
  away = false;
  if (handBuilt(X, Z) || loaded()) return true;
  away = true;
  note("Loading streets…", 60000);
  // Give up only when nothing has arrived for a while. A slow device draws few
  // frames, so spend as long building as the last frame took.
  for (let last = performance.now(), before = last; performance.now() - last < 20000; ) {
    request(X, Z);
    const now = performance.now();
    if (construct(X, Z, Math.max(24, Math.min(400, now - before)))) last = performance.now();
    before = performance.now();
    if (loaded()) {
      away = false;
      return true;
    }
    await new Promise((next) => setTimeout(next, 16));
    if (trip !== trips) return false;
  }
  away = false;
  note("Could not load the streets there. Try again");
  return false;
}

const board = $("map");
let noteTimer
async function drop(X,Z){
 X=T.MathUtils.clamp(X,...CITY.x)
 Z=T.MathUtils.clamp(Z,...CITY.z)
 if(!await arrive(X,Z))return
 // Keep a requested platform or track position instead of snapping to the
 // nearest road (often the bridge overhead). Refresh distant trains first.
 if(trains && (junction.onPlatform(X,Z) || trains.tracks.some(track=>track.nearest(X,Z).far<3))){
   trains.run(X,Z,clock,0)
   const bodies=[...trains.bodies,...crowd(X,Z,clock,0).filter(o=>!o.deck)]
   if([0,-.7,.7].every(d=>groundRideable(X,Z+d)&&!inLake(X,Z+d)&&!wall(X,Z+d,.56)&&!contact(X,Z+d,bodies,.56))){
     spawn(X,Z,0)
     steering=0
     return note('Bike placed here')
   }
 }
 const candidates=[]
 for(const road of allRoads()){
  const t=T.MathUtils.clamp(((X-road.x)*road.a+(Z-road.z)*road.d)/(road.l*road.l),0,1)
  const u=road.x+t*road.a,w=road.z+t*road.d
  if(!inBounds(u,w))continue
  // A back lane has to be much closer than a street to be chosen.
  candidates.push({u,w,road,dist:Math.hypot(X-u,Z-w)+(road.width<5?45:0)})
 }
 candidates.sort((a,b)=>a.dist-b.dist)
 if(!candidates.length||candidates[0].dist>1500)return note('No mapped street near there')
 const {u,w}=candidates[0]
 const bodies=[...crowd(u,w,clock,0).filter(o=>!o.deck),...(trains?.bodies || [])]
 const clear=(a,b)=>!wall(a,b,.56)&&!contact(a,b,bodies)&&groundRideable(a,b)
 for(const {u,w,road,dist} of candidates){
  const A=Math.atan2(road.a,-road.d)
  for(const step of [0,2,-2,4,-4,7,-7]){
   let U=u+step*road.a/road.l,W=w+step*road.d/road.l
   if(!step&&dist<road.width/2-.5){U=X;W=Z}
   if(!clear(U,W)||!clear(U+.66*Math.sin(A),W-.66*Math.cos(A)))continue
   spawn(U,W,A);steering=0
   clearTimeout(noteTimer)
   $('dropnote').textContent=Math.hypot(U-X,W-Z)<1?'Bike placed here':'Moved to a nearby clear street'
   noteTimer=setTimeout(()=>$('dropnote').textContent='',2200)
   return
  }
 }
}
// Radar: the streets around the rider, turned so that the way ahead is up.
// The rider stands low in it, to show more of what comes. Landmarks are gold
// and the goal of the directions waits at the rim until it comes into reach.
// Streets and houses are kept in cells of 200 m, so that only those near the
// rider are drawn. A tile adds its own once it has loaded.
const PLOT = 200, plots = new Map(), charted = new Set();
function plotAt(X, Z) {
  const id = Math.floor(X / PLOT) + "_" + Math.floor(Z / PLOT);
  if (!plots.has(id)) plots.set(id, { houses: new Path2D(), lanes: new Map() });
  return plots.get(id);
}
function chartHouse(p) {
  const { houses } = plotAt(...p[0]);
  p.forEach(([X, Z], i) => houses[i ? "lineTo" : "moveTo"](X, Z));
  houses.closePath();
}
function chartLane(X, Z, U, W, width) {
  const n = Math.ceil(Math.hypot(U - X, W - Z) / PLOT) || 1;
  for (let i = 0; i < n; i++) {
    const at = (t) => [X + ((U - X) * t) / n, Z + ((W - Z) * t) / n], { lanes } = plotAt(...at(i + 0.5));
    if (!lanes.has(width)) lanes.set(width, new Path2D());
    lanes.get(width).moveTo(...at(i));
    lanes.get(width).lineTo(...at(i + 1));
  }
}
for (const [p] of b) chartHouse(p);
for (const s of segments) chartLane(s.x, s.z, s.x + s.a, s.z + s.d, s.width);
for (const { points, width } of overpass.decks) for (let i = 1; i < points.length; i++) chartLane(...points[i - 1], ...points[i], width);
let zoomed = 1.9, charting = "";
function radar() {
  const wide = board.classList.contains("wide"), W = wide ? 760 : 480, H = W * 0.75, px = W / 2, py = H * 0.64, fat = mobile.matches ? 1.7 : 1;
  if (board.width !== W || board.height !== H) (board.width = W), (board.height = H);
  // Faster riding shows more of the way ahead.
  for (const [id, tile] of streamed) if (tile.ready && !charted.has(id)) {
    charted.add(id);
    for (const { points } of tile.buildings) chartHouse(points);
    for (const s of tile.roads) chartLane(s.x, s.z, s.x + s.a, s.z + s.d, s.width);
  }
  zoomed += ((walking ? 2.6 : 2 - Math.min(0.85, Math.abs(v) * 0.036)) - zoomed) * 0.06;
  const view = yaw + look + (keys.c && !air ? Math.PI : 0), now = [x, z, view, zoomed].map((q) => q.toFixed(2)) + [W, charted.size, !!way.line, tour];
  if (now === charting) return;
  charting = now;
  const scale = zoomed, cos = Math.cos(view), sin = Math.sin(view),
    spot = (X, Z) => [px + ((X - x) * cos + (Z - z) * sin) * scale, py + ((Z - z) * cos - (X - x) * sin) * scale];
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = "#17302d";
  ctx.fillRect(0, 0, W, H);
  ctx.setTransform(scale * cos, -scale * sin, scale * sin, scale * cos, px - (x * cos + z * sin) * scale, py - (z * cos - x * sin) * scale);
  ctx.lineJoin = ctx.lineCap = "round";
  ctx.fillStyle = "#2f7393";
  for (const tile of streamed.values()) for (const lake of tile.lakes || []) {
    ctx.beginPath();
    for (const p of lake) ctx.lineTo(...p);
    ctx.fill();
  }
  ctx.strokeStyle = "#2f7393";
  ctx.lineWidth = 30;
  for (const p of water) {
    ctx.beginPath();
    for (const q of p) ctx.lineTo(...q);
    ctx.stroke();
  }
  ctx.fillStyle = "#294a45";
  const far = Math.hypot(W, H) * 0.6 / scale, near = [], sets = [];
  for (let i = Math.floor((x - far) / PLOT); i <= Math.floor((x + far) / PLOT); i++)
    for (let j = Math.floor((z - far) / PLOT); j <= Math.floor((z + far) / PLOT); j++) if (plots.has(i + "_" + j)) near.push(plots.get(i + "_" + j));
  for (const { houses } of near) ctx.fill(houses);
  for (const { lanes } of near) sets.push(["#8ba19c", 2, lanes]);
  sets.push(["#c3cbcb", 2, railPath], ["#e3b63a", 3, metroPath]);
  if (tour) sets.push(["#ffc358", 5, tourLine]);
  if (way.line) sets.push(["#0c4a38", 11, [[11, way.line]]], ["#4ff0bc", 7, [[7, way.line]]]);
  for (const [color, thin, lines] of sets) {
    ctx.strokeStyle = color;
    for (const [width, line] of lines) {
      ctx.lineWidth = Math.max((thin * fat) / scale, width);
      ctx.stroke(line);
    }
  }
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  // Something beyond the rim is drawn on the rim, in its direction.
  const rim = (a, b, gap) => {
    const u = a - px, w = b - py, k = Math.min(1, (u > 0 ? W - gap - px : px - gap) / (Math.abs(u) || 1), (w > 0 ? H - gap - py : py - gap) / (Math.abs(w) || 1));
    return [px + u * k, py + w * k];
  };
  const dot = (a, b, size, color, edge = "#0c1f1d") => {
    ctx.beginPath();
    ctx.arc(a, b, size * fat, 0, 7);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.lineWidth = 3 * fat;
    ctx.strokeStyle = edge;
    ctx.stroke();
  };
  for (const [name, , X, Z] of STAMPS) {
    const [a, b] = spot(X, Z);
    if (a > 0 && a < W && b > 0 && b < H) dot(a, b, 8, stampBook.has(name) ? "#e9e2cf" : "#ffbd50");
  }
  if (way.goal) dot(...rim(...spot(way.goal.x, way.goal.z), 18 * fat), 11, "#4ff0bc", "#ffffff");
  const [na, nb] = rim(px + sin * -4e3, py - cos * 4e3, 17 * fat);
  dot(na, nb, 13, "#0c1f1d", "#ffffffaa");
  ctx.fillStyle = "white";
  ctx.font = `bold ${17 * fat}px system-ui`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("N", na, nb + 1);
  ctx.textBaseline = "alphabetic";
  ctx.translate(px, py);
  ctx.rotate(yaw - view);
  ctx.scale(fat, fat);
  ctx.fillStyle = "white";
  ctx.strokeStyle = "#0c1f1d";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, -19);
  ctx.lineTo(13, 14);
  ctx.lineTo(0, 7);
  ctx.lineTo(-13, 14);
  ctx.closePath();
  ctx.stroke();
  ctx.fill();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}
const tourLine = drawing([[path, 7]]);
const atlas=mapControls(board,()=>[x,z],drop,map,releaseControls,CITY);
function map() {
  if (!board.classList.contains("large")) return radar();
  charting = "";
  const big = true,
    W = board.clientWidth*2,
    H = board.clientHeight*2;
  if (board.width !== W || board.height !== H) {
    board.width = W;
    board.height = H;
  }
  ctx.clearRect(0, 0, W, H);
  const scale = big ? atlas.scale : 0.69,
    cx = big ? atlas.x : x,
    cz = big ? atlas.z : z;
  const point = ([a, b]) => [
    W / 2 + (a - cx) * scale,
    H / 2 + (b - cz) * scale,
  ];
  function stroke(points, width, color) {
    ctx.beginPath();
    for (const pt of points) ctx.lineTo(...point(pt));
    ctx.lineWidth = width;
    ctx.strokeStyle = color;
    ctx.stroke();
  }
  if(big&&scale>.65){
    ctx.fillStyle='#284540'
    for(const [p] of b){
      const [X,Z]=point(p[0])
      if(X< -100*scale||Z< -100*scale||X>W+100*scale||Z>H+100*scale)continue
      ctx.beginPath();for(const v of p)ctx.lineTo(...point(v));ctx.fill()
    }
  }
  for(const p of water)stroke(p,30*scale,"#286688")
  // Main roads of the whole city, then every lane near the rider, in world
  // units so the same paths serve any zoom.
  ctx.save();
  ctx.setTransform(scale, 0, 0, scale, W / 2 - cx * scale, H / 2 - cz * scale);
  const sets = [["#456560", 1.6, cityLines]];
  for (const tile of streamed.values()) if (tile.lanes) sets.push(["#536d69", 1, tile.lanes]);
  sets.push(["#7d8a8c", 1.6, railPath], ["#e3b63a", 2.4, metroPath]);
  if (way.line) sets.push(["#4ff0bc", 4, [[7, way.line]]]);
  for (const [color, thin, lines] of sets) {
    ctx.strokeStyle = color;
    for (const [width, line] of lines) {
      ctx.lineWidth = Math.max(thin / scale, width);
      ctx.stroke(line);
    }
  }
  ctx.restore();
  for (const [p, , width] of r) {
    if (!big && Math.abs(p[0][0] - x) > 550 && Math.abs(p.at(-1)[0] - x) > 550)
      continue;
    stroke(p, Math.max(1, width * scale), "#536d69");
  }
  stroke(path, 5, "#ffc358");
  ctx.font = "bold " + (big ? 24 : 25) + "px system-ui";
  ctx.textAlign = "center";
  const zoomNames=big&&scale>4?[[-40,-8,"Gopal Mandir Road"],[63,-60,"Rajwada garden"],[96,-61,"Raj Jewellers"],[53,-6,"ICICI Bank"],[61,-104,"Hotel Malak"]]:[]
  const labels=[];
  const shops=big && scale>1.1 ? expansion.shops : [];
  atlas.pins = [];
  for (const [i, pt] of [...places,...cityMap.areas,...zoomNames,...shops].entries()) {
    const [a, b] = point(pt);
    if (a < 0 || a > W || b < 0 || b > H) continue;
    atlas.pins.push([a - W / 2, b - H / 2, pt[0], pt[1]]);
    ctx.fillStyle = "#ffbd50";
    ctx.beginPath();
    ctx.arc(a, b, 6, 0, 7);
    ctx.fill();
    const X = Math.max(94, Math.min(W - 94, a)),
      Y = Math.max(28, Math.min(H - 6, b + (i % 2 ? -29 : 46)));
    const half=ctx.measureText(pt[2]).width/2+8;
    if(labels.some(([u,v,w])=>Math.abs(X-u)<half+w&&Math.abs(Y-v)<33))continue;
    labels.push([X,Y,half]);
    ctx.strokeStyle = "#132d2b";
    ctx.lineWidth = 7;
    ctx.strokeText(pt[2], X, Y);
    ctx.fillStyle = "white";
    ctx.fillText(pt[2], X, Y);
  }
  ctx.save();
  ctx.translate(...point([x, z]));
  if (big) {
    ctx.fillStyle = "#142d2b";
    ctx.beginPath();
    ctx.arc(0, 0, 34, 0, 7);
    ctx.fill();
    ctx.fillStyle = "white";
    ctx.font = "bold 25px system-ui";
    ctx.fillText("YOU", 0, -44);
    ctx.scale(1.5, 1.5);
  }
  ctx.rotate(yaw);
  ctx.fillStyle = "#50ffce";
  ctx.strokeStyle = "#122b28";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, -20);
  ctx.lineTo(14, 15);
  ctx.lineTo(0, 9);
  ctx.lineTo(-14, 15);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}
const audio = sound($("audio"), line => {
    if (!$("dropnote").textContent) note("“" + line + "”", 2300);
  }),
  tuner = radio({ button: $("radio"), select: $("station"), next: $("nextStation"), note }),
  // Stops of the "Go to" list that go by another name in the stamp book.
  SHORT = { Rajwada: "home", "Sarafa Bazaar": "market", "Krishnapura Chhatris": "ghat", "Treasure Island": "ti", "Regal Square": "regal", "Palasia Square": "palasia" },
  stampBook = passport({
    button: $("stamps"), panel: $("passport"), toast: $("stamped"),
    pause: () => (setMenu(false), releaseControls()),
    tour: () => (jobless(), tour && stop(), walking && toggleWalk(), tourOn()),
    ride: (name, X, Z, r) => (touring = null, jobless(), way).to(name, X, Z, r, () => [x, z]),
    go(name, X, Z) {
      if (touring) touring = null, way.stop();
      const stop = [...$("jump").options].find((o) => o.value && (o.value === SHORT[name] || o.textContent === name));
      if (!stop) return drop(X, Z);
      $("jump").value = stop.value;
      $("jump").dispatchEvent(new Event("change", { bubbles: true }));
    },
  }),
  card = postcard({
    button: $("photo"), panel: $("postcard"), pause: () => (setMenu(false), releaseControls()),
    place: () => $("street").textContent,
    // One wide frame, read in the same turn as it is drawn, before the browser
    // clears it. Then back to the size of the window.
    shot(w, h, use) {
      const dense = gl.getPixelRatio();
      cam.aspect = w / h;
      cam.updateProjectionMatrix();
      gl.setPixelRatio(1);
      gl.setSize(w, h, false);
      post.resize(w, h);
      post.render(0);
      use(gl.domElement);
      gl.setPixelRatio(dense);
      onresize();
    },
  }),
  tiffin = delivery({
    button: $("deliver"), scene, way, note, from: () => [x,z], roadside,
    places: STAMPS.map(([name, label, X, Z]) => {
      const [a,b] = name === "Nehru Stadium" ? [2698,808] : VIEWS[name] || [X,Z];
      return [name,label,a,b];
    }),
    ground: (a,b) => sides.lift(a,b), canFinish: () => !aloft,
  }),
  meter = fares({
    button: $("fares"), places: STAMPS, way, note, scene, from: () => [x, z], seat: (n) => (ride.load = n),
    // A free spot beside the road, facing it.
    kerb(X, Z, dx, dz) {
      const spots = [2, 3, 4, 5, 6, 7.5].flatMap((d) => [d, -d]).map((d) => [X + dz * d, Z - dx * d]),
        at = spots.find(([a, b]) => nearest(a, b).best > 0.3 && !wall(a, b, 0.5) && inBounds(a, b) && safeCrossing(a, b)) || spots[0];
      return [at[0], sides.lift(...at), at[1], Math.atan2(X - at[0], at[1] - Z)];
    },
  }),
  party = festival({
    scene, tier, select: $("festival"), lamps: lampsNear, note, sound: (e) => crowd.events.push(e),
    clear: (X, Z, r) => !wall(X, Z, Math.max(0.2, r)) && (r < 0 || nearest(X, Z).best > r),
  }),
  climate = weather({
    shoreline(ctx, X, Z) {
      // The rain shader needs only a small, local mask. Keep bridges dry.
      ctx.fillStyle = "white";
      function fill(rings) {
        ctx.beginPath();
        for (const ring of rings) {
          ctx.moveTo(...ring[0]);
          for (const [x,z] of ring) ctx.lineTo(x,z);
          ctx.closePath();
        }
        ctx.fill("evenodd");
      }
      for (const rings of terrain.core.water) fill(rings);
      for (const [id,tile] of streamed) {
        if (gap2(id,X,Z) > 1) continue;
        for (const lake of tile.lakes || []) fill([lake]);
      }
      ctx.strokeStyle = "black";
      for (const road of roadsByCell.get(cell(X)*65536+cell(Z)) || []) {
        ctx.beginPath();
        ctx.moveTo(road.x,road.z);
        ctx.lineTo(road.x+road.a,road.z+road.d);
        ctx.lineWidth = road.width;
        ctx.stroke();
      }
    },
    scene, tier, select: $("weather"), roads: [layers[GROUND].material, layers[ASPHALT].material], walls: [layers[PLASTER].material],
    thunder: (after) => crowd.events.push({ kind: "thunder", after, id: 0, x, z }), refresh: () => day.refresh(),
  }),
  day = daylight({
    gl, scene, sun, hemi, haze: moveHaze, offset: sunOffset, select: $("time"), gloom: climate.gloom, pool: { low: 0, med: 2, high: 4 }[tier],
    changed() {
      lightX = Infinity;
      gl.shadowMap.needsUpdate = true;
    },
  });
way.ended = () => (touring = null, jobless());
// Walk back along the route to a clear stop, with a clear path to the verge.
function roadside(path, loadedOnly = false) {
  let left = 140;
  for (let i=path.length-1;i>0 && left>0;i--) {
    const [X,Z]=path[i], [u,w]=path[i-1], l=Math.hypot(X-u,Z-w);
    if (l<.1) continue;
    const dx=(X-u)/l, dz=(Z-w)/l;
    for (let s=0;s<Math.min(l,left);s+=3) {
      const x=X-dx*s, z=Z-dz*s;
      const loaded = inBounds(x,z);
      if (loadedOnly && !loaded) continue;
      if (overpass.find(x,z) || shastri.find(x,z) || wall(x,z,.9) || !safeCrossing(x,z) || inLake(x,z)) continue;
      for (const side of [-1,1]) {
        for (let d=.5;d<=10;d+=.5) {
          const a=x+side*dz*d, b=z-side*dx*d;
          if (wall(a,b,.45) || !safeCrossing(a,b) || inLake(a,b)) break;
          if (d<2 || (loaded ? !inBounds(a,b) || nearest(a,b).best<.2 : d<4)) continue;
          path.length=i+1;
          const stop = {x,z,a,b};
          // Distant tiles have no walls or kerb widths yet. Keep the original
          // approach so a detour cannot move the customer to a different gate.
          if (!loaded) stop.refine = () => inBounds(x,z) && roadside(path.slice(), true);
          return stop;
        }
      }
    }
    left-=l;
  }
}
function jobless() {
  tiffin.end();
  meter.end();
}
// One job at a time.
$("deliver").addEventListener("click", () => meter.end(), true);
$("fares").addEventListener("click", () => (tour && stop(), (touring = null), tiffin.end()), true);
// Another vehicle under the player, with its horn and its jobs.
let hinted = false;
function mounted(quiet = false) {
  const auto = ride.name === "auto";
  meter.end();
  $("fares").hidden = !auto;
  $("bell").textContent = ride.now.horn ? "Horn" : "Bell";
  if (walking) $("walk").textContent = `Ride ${ride.now.word}`;
  if (quiet) return;
  note($("vehicle").selectedOptions[0].textContent + (auto && !hinted ? ". Press Auto fares to carry passengers" : ""), 3500);
  hinted ||= auto;
}
mounted(true);
const skyShown = skyFile.then(showSky);
// Shops and homes light the old streets; two floodlights face the palace.
for (const [X, Z] of [[25, -57], [25, -36]]) lamp("main", X, 6, Z, false, 0.25);
for (const { x: X, z: Z, a, d, l, width } of segments)
  if (width >= 4) for (let t = 9; t < l; t += 38) lamp("main", X + (a * t) / l, 5 + (shastri.find(X + (a * t) / l, Z + (d * t) / l)?.h ?? 0), Z + (d * t) / l, false);
// Where walkers may step and vehicles may swerve to make room for the rider.
crowd.open = (X, Z, width, walk, slack = 0, deck = null) => deck ? Math.abs(overpass.at(deck, X, Z)?.off ?? 99) < deck.width / 2 - width - 0.4 : !wall(X, Z, width + 0.12) && !(!walk && trains?.held(X, Z)) &&
  (walk ? inBounds(X, Z) && safeCrossing(X, Z) : nearest(X, Z).best < slack - width * 0.6);
$("landscape").onclick = async () => {
  try {
    if (document.fullscreenElement) return await document.exitFullscreen();
    await document.documentElement.requestFullscreen();
    triedScreen = true;
  } catch {
    if (!document.fullscreenElement) {
      $("dropnote").textContent = "Full screen unavailable in this browser";
      clearTimeout(noteTimer);
      noteTimer = setTimeout(() => $("dropnote").textContent = "", 2400);
    }
  }
};
install($("landscape"));
document.addEventListener("fullscreenchange", () => {
  $("landscape").textContent = document.fullscreenElement ? "Exit full screen" : "Full screen";
});
let steering = 0,
  impact = 0, soft = false, flock = 0;
// After a knock: camera shake left, and a fall as seconds left and which side.
let jolt = 0, fallen = 0, side = 1, knocked = -1;
let chaseTurn = 0, chaseSpeed = 0, brakeDive = 0;
stand = () => (drive(false), jolt = fallen = steering = chaseTurn = chaseSpeed = brakeDive = 0);
const calm = matchMedia("(prefers-reduced-motion:reduce)"), FALL = 1.9;
const bits = particles(scene, { low: 160, med: 420, high: 900 }[tier], calm), airLight = new T.Color(), reflect = mirror(gl, scene, 0.5),
  due = { wheel: 0, smoke: 0, leaf: 0 };
// Dust and spray from the wheels, exhaust of the traffic nearby, and leaves.
function scatter(everyone, height, dt) {
  const often = (key, rate) => {
      const n = Math.floor((due[key] += rate * dt));
      due[key] -= n;
      return Math.min(8, n);
    },
    fast = Math.abs(v), wet = weatherNow.wet > 0.4, sx = Math.sin(yaw), sz = -Math.cos(yaw);
  if (!walking && !fallen && fast > 2.5) {
    const loose = !aloft && nearest(x, z).best > 0, push = v * (wet ? 0.5 : 0.36);
    for (let n = often("wheel", wet ? fast * 8 : loose ? fast * 3 : Math.max(0, fast - 8) * 1.5); n--; )
      bits.emit(wet ? "spray" : "dust", x - sx * 0.62, height + 0.07, z - sz * 0.62, sx * push, wet ? 1.1 + fast * 0.09 : 0.35, sz * push, wet ? 0.9 : 0.6, loose || wet ? 1 : 0.55);
  }
  const engines = everyone.filter((o) => !o.walk && !o.parked && !o.deck && Math.hypot(o.x - x, o.z - z) < 38);
  for (let n = often("smoke", Math.min(26, engines.length * 5)); n-- > 0; ) {
    const o = engines[Math.floor(Math.random() * engines.length)];
    if (o) bits.emit("smoke", o.x - o.dx * o.length - o.dz * o.width * 0.5, 0.3, o.z - o.dz * o.length + o.dx * o.width * 0.5, -o.dx * 0.5, 0.15, -o.dz * 0.5, 0.25);
  }
  for (let n = often("leaf", 3); n-- > 0; ) {
    const crowns = canopy.get(Math.random() < 0.5 ? "main" : tileOf(x, z));
    // A few tries at random find the trees near by often enough.
    for (let k = 0; crowns?.length && k < 60; k++) {
      const i = Math.floor(Math.random() * (crowns.length / 2)) * 2, a = Math.random() * 6.28, r = Math.random() * 2.2;
      if (Math.hypot(crowns[i] - x, crowns[i + 1] - z) > 32) continue;
      bits.emit("leaf", crowns[i] + Math.cos(a) * r, 4 + Math.random() * 1.8, crowns[i + 1] + Math.sin(a) * r, 0.5, -0.35, 0.25, 0.4);
      break;
    }
  }
}
// What the air, the wet ground and the grading take from the hour and the weather.
let shoreAt = -Infinity, shore = null, frameTime = 16, moodAt = 0;
function mood(now) {
  const wet = weatherNow.wet, dark = day.dark, { smoothstep } = T.MathUtils, rain = wet * (1 - dark) * 0.9,
    golden = smoothstep(day.height, -5, 1) * (1 - smoothstep(day.height, 7, 20)) * (1 - dark) * (1 - wet);
  post.mood({ night: dark, golden, rain, day: Math.max(0, 1 - dark - golden - rain) });
  airLight.copy(hemi.color).multiplyScalar(0.12 + hemi.intensity * 0.25 * (1 - dark));
  airLight.r += sun.color.r * sun.intensity * 0.1;
  airLight.g += sun.color.g * sun.intensity * 0.1;
  airLight.b += sun.color.b * sun.intensity * 0.1;
  airLight.multiplyScalar(1 - 0.72 * dark).lerp(new T.Color().setScalar((airLight.r + airLight.g + airLight.b) / 3), 0.5);
  if (post.shafts) {
    const { look } = post.shafts;
    look.sun.copy(sun.color).multiplyScalar(sun.intensity * (1 - dark));
    look.thick = mode === 2 || dark > 0.9 ? 0 : 0.0004 + 0.0007 * (1 - smoothstep(day.height, 8, 38));
    look.lamp.set(0xffb765).multiplyScalar(dark * (0.07 + 0.05 * wet));
    post.shafts.light(mode === 2 ? [] : day.lamps, x, z);
  }
  // The water near the rider, a lake or the river, if there is any.
  if (now - shoreAt > 500) {
    shoreAt = now;
    shore = null;
    if (inLake(x, z) || [...streamed.values()].some(({ lakes }) => lakes?.some((p) => p.some(([X, Z]) => Math.hypot(X - x, Z - z) < 130)))) shore = WATER_Y;
    else if (channel.some((c) => Math.hypot(c.x - x, c.z - z) < 60)) shore = WATER_Y;
  }
  // Phones show wet roads and puddles with the sky alone.
  const street = wet > 0.05, on = tier === "high" && mode !== 2 && !(street && aloft);
  reflect(cam, street ? 0.02 : shore ?? 0, !on ? 0 : street ? Math.min(1, wet * 1.4) : shore === null ? 0 : 1, wet, [bits.cloud, ambient.dust, ...climate.falling], (frameTime += (Math.min(100, now - moodAt) - frameTime) * 0.05) > 22);
  moodAt = now;
}
// What stops the rider at X, Z: on a flyover only traffic and the parapets.
function meet(X, Z, actors, body) {
  const on = onDeck(X, Z);
  if (!on) return strike(X, Z, actors, body + 0.06, body + 0.04);
  const way = -Math.sign(on.off);
  return strike(X, Z, actors, 0, body + 0.04) || (Math.abs(on.off) > aloft.width / 2 - 1.1 && !armAt(X, Z) ? { nx: on.nx * way, nz: on.nz * way } : null);
}
// Run into something at `speed` metres a second, straight on.
function knock(hit, speed) {
  if (speed < 0.8 || clock - knocked < 0.3) return;
  knocked = clock;
  impact = speed;
  meter.bump(speed);
  soft = !!hit?.body?.walk;
  jolt = Math.min(1, speed / 9);
  if (hit?.body) crowd.struck(hit.body, -hit.nx, -hit.nz, speed);
  else if (!hit) note(mandir(x + Math.sin(yaw), z - Math.cos(yaw)) ? `Press F to park the ${ride.now.word} and walk into the temple` : inBounds(x + Math.sin(yaw) * 2, z - Math.cos(yaw) * 2) ? "Not this way: water or a walled edge" : "Edge of the map");
  navigator.vibrate?.(Math.round(30 + 110 * jolt));
  if (speed > 8 && !walking) {
    fallen = FALL;
    side = steering < 0 ? -1 : 1;
    note("Crash! Getting back up…");
  }
}
let odd = false;
let clock = 0,
  turned = "0.0",
  previousMap = -1;
// Changing materials and post-processing needs a fresh renderer. The frame
// limit can be changed mid-ride without resetting a delivery or camera.
const qualityMenu = $("quality"), saver = $("battery");
qualityMenu.value = graphicsPreference();
qualityMenu.onchange = () => {
  releaseControls();
  const choice = qualityMenu.value;
  if (!confirm("Restart the ride to apply graphics settings? Active trips will end.")) {
    qualityMenu.value = graphicsPreference();
    return;
  }
  const url = new URL(location.href);
  url.searchParams.delete("q");
  try { localStorage.setItem("ride-quality",choice); }
  catch { url.searchParams.set("q",choice); }
  location.replace(url.href);
};
let limitFrames = false, nextFrame = 0;
function batterySaver(on) {
  limitFrames = on;
  nextFrame = 0;
  saver.setAttribute("aria-pressed",String(on));
  saver.textContent = on ? "Saver · 30 FPS" : "Battery saver off";
}
try { batterySaver(localStorage.getItem("ride-saver")==="on"); } catch {}
saver.onclick = () => {
  batterySaver(!limitFrames);
  try { localStorage.setItem("ride-saver",limitFrames ? "on" : "off"); } catch {}
};
let last = performance.now();
function frame(now) {
  if (limitFrames) {
    if (now < nextFrame - 1) return requestAnimationFrame(frame);
    const period = 1000/30;
    nextFrame = (now-nextFrame >= period ? now : nextFrame) + period;
  }
  const elapsed = Math.max(0,(now-last)/1000),dt = Math.min(0.06,elapsed);
  last = now;
 if(atlas.open){if(now-previousMap>120){map();previousMap=now}requestAnimationFrame(frame);return}
  if (picker.open || stampBook.open || card.open || document.body.classList.contains("menuOpen")) {
    post.render(dt);
    requestAnimationFrame(frame);
    return;
  }
  if (relock) {
    relock = false;
    capture();
  }
  const braking = keys[" "] || stickBrake, power = cruise && !braking;
  const touchBoost = keys.shift && [...presses.values()].includes("shift");

  const held = (a, b) => Number(keys[a] || keys[b] || false);
  if (
    tour &&
    (cruise || stickPointer !== null || touchBoost ||
    [
      "a",
      "s",
      "d",
      "w",
      "arrowleft",
      "arrowright",
      "arrowup",
      "arrowdown",
    ].some((k) => keys[k]))
  )
    stop();
  clock += dt;
  settle();
  // Traffic on another level is heard but cannot be hit.
  const everyone = crowd(x, z, clock, dt, { x: Math.sin(yaw) * v, z: -Math.cos(yaw) * v, deck: aloft }),
    actors = everyone.filter((o) => (o.deck || null) === aloft);
  if (trains && !aloft) actors.push(...trains.bodies);
  actors.push(...nightMarket.bodies, ...(aloft ? [] : party.bodies));
  impact = 0;
  soft = false;
  // A moving train throws a rider clear of the track.
  const train = trains && !aloft && trains.bodies.find((o) => o.speed > 1 && contact(x, z, [o]));
  if (train) {
    const side = Math.sign((x - train.x) * train.dz - (z - train.z) * train.dx) || 1, far = train.width + 1.3 - Math.abs((x - train.x) * train.dz - (z - train.z) * train.dx);
    x += train.dz * side * far;
    z -= train.dx * side * far;
    v = 0;
    knock({ nx: train.dz * side, nz: -train.dx * side, body: train }, 10);
  }
  if (tour && braking) stop();
  if ((way.cruising || touring) && (walking || tour || fallen || cruise || stickPointer !== null || touchBoost || ["a", "s", "d", "w", " ", "arrowleft", "arrowright", "arrowup", "arrowdown"].some((k) => keys[k]))) touring = null, way.steer(false);
  // Brake for the pause between two stages of the auto tour.
  if (touring && !way.cruising && v > 0) v = Math.max(0, v - 7 * dt);
  if (tour) guide(dt);
  else if (way.cruising) pilot(dt, actors);
  else if (walking) stroll(dt, actors);
  else {
    // Near the gate, offer to park in the bay and visit the palace on foot.
    const near = atRajwada() && Math.abs(v) < 6;
    if (near !== offer) {
      offer = near;
      $("walk").classList.toggle("offer", near);
      $("walk").textContent = near ? "Park at Rajwada" : "Park & walk";
      if (near) note("Rajwada: press F or tap Park at Rajwada to walk inside");
    }
    fallen = Math.max(0, fallen - dt);
    const up = fallen ? 0 : 1, pedal = ((touchBoost || power ? 1 : held("w", "arrowup")) - held("s", "arrowdown")) * up;
    steering +=
      ((stickTurn || held("d", "arrowright") - held("a", "arrowleft")) * up - steering) *
      (1 - Math.exp(-14 * dt));
    const { top, pull, turn, arc, half, nose } = ride.now, cap = keys.shift ? top / 3.6 : cruiseSpeed();
    v = velocity(v, pedal, braking || fallen, cap, dt, pull);
    // A wide vehicle that stands in a tight spot may squeeze out of it.
    const fits = (s) => !contact(x + Math.sin(yaw) * s, z - Math.cos(yaw) * s, actors, half) && (upThere(x, z) || !wall(x + Math.sin(yaw) * s, z - Math.cos(yaw) * s, half)),
      body = [0, nose, -nose].every(fits) ? half : 0.34;
    const steps = Math.max(1, Math.ceil((Math.abs(v) * dt) / 0.14));
    for (let i = 0; i < steps; i++) {
      yaw +=
        ((steering * dt) / steps) *
        (v < -0.2 ? -1 : 1) *
        Math.min(turn, arc / Math.max(1, Math.abs(v)));
      const dx = Math.sin(yaw),
        dz = -Math.cos(yaw);
      const X = x + (dx * v * dt) / steps,
        Z = z + (dz * v * dt) / steps;
      const ahead = Math.sign(v) * nose;
      if (!v) continue;
      const blocked = (px, pz) => {
        const fx = px + dx * ahead,
          fz = pz + dz * ahead;
        return (
          (!upThere(px, pz) && (wall(fx, fz, body) || wall(px, pz, body))) ||
          contact(fx, fz, actors, body) ||
          contact(px, pz, actors, body) ||
          !rideable(px, pz) ||
          (!upThere(fx, fz) && !safeCrossing(fx, fz))
        );
      };
      if (blocked(X, Z)) {
        // How squarely the bike meets the surface decides the rest: a glancing
        // hit scrapes along it and turns the bars, a square one throws it back.
        const way = Math.sign(v), mx = dx * way, mz = dz * way,
          hit = meet(X + dx * ahead, Z + dz * ahead, actors, body) || meet(X, Z, actors, body),
          into = hit ? -(mx * hit.nx + mz * hit.nz) : 1,
          other = hit?.body?.speed || 0,
          closing = hit ? Math.max(0, Math.abs(v) * into + other * ((hit.body?.dx ?? 0) * hit.nx + (hit.body?.dz ?? 0) * hit.nz)) : Math.abs(v);
        // Already touching, but on the way out: let the bike go.
        if (into < -0.05 && (upThere(X, Z) || !wall(X, Z, 0.2)) && rideable(X, Z)) {
          x = X;
          z = Z;
          continue;
        }
        knock(hit, closing);
        if (hit && into > -0.2 && into < 0.85) {
          const tx = mx + hit.nx * into, tz = mz + hit.nz * into, go = (Math.abs(v) * dt) / steps,
            px = x + tx * go + hit.nx * 0.012, pz = z + tz * go + hit.nz * 0.012;
          yaw += Math.atan2(mx * tz - mz * tx, mx * tx + mz * tz) * Math.min(1, (dt / steps) * 6);
          v *= Math.max(0, 1 - ((1 + 6 * Math.max(0, into)) * dt) / steps);
          if (!blocked(px, pz)) {
            x = px;
            z = pz;
            continue;
          }
        }
        // In a corner, or beside water, try whichever axis is still clear.
        const slide = [[X, z, Math.abs(dx)], [x, Z, Math.abs(dz)]]
          .filter(([px, pz, share]) => share > 0.3 && !blocked(px, pz))
          .sort((a, b) => b[2] - a[2])[0];
        if (slide) {
          x = slide[0];
          z = slide[1];
          v *= Math.max(0, 1 - (5 * dt) / steps);
          continue;
        }
        v = -way * Math.min(2.6, Math.abs(v) * (soft ? 0.08 : 0.24));
        break;
      }
      x = X;
      z = Z;
    }
  }
  audio(
    { x, z, deck: aloft || null, yaw: yaw + look, speed: v, walking, braking: braking || keys.s, throttle: power || keys.w || keys.arrowup || keys.shift, motor: ride.now.clip ? ride.now : null },
    dt,
    { actors: everyone, events: crowd.events.splice(0), hit: impact, soft, wings: flock, dark: day.dark, rain: weatherNow.wet },
  );
  // The aerial camera turns with the bike, so the marker points up the screen.
  $("locator").style.display = air ? "block" : "none";
  $("locator").firstElementChild.style.transform = "rotate(" + -look + "rad)";
  stampBook.visit(x, z);
  const { road, best: off } = nearest(x, z);
  $("street").textContent =
    aloft ? aloft.name :
    shastri.find(x, z) ? "Below Shastri Bridge" :
    move ? "High Court Square · " + move :
    Math.abs(x - 1365) < 70 && z > -70 && z < 270 ? "Indore Junction" + arrival() :
    KNOWN.find(([X, Z, r]) => Math.hypot(x - X, z - Z) < r)?.[3] ??
    (x > 5438 && x < 5516 && z > -1486 && z < -1366 ? "Khajrana Ganesh Temple" :
    insidePalace(x, z, -46.4) ? (x < -3 ? "Rajwada courtyard" : "Rajwada gateway") :
    x > -69 && x < -13 && Math.abs(z+8)<4 ? "Gopal Mandir Road" :
    x > 664 && x < 690 && z > -330 && z < -246 ? "Jail Road" :
    Math.hypot(x - 270.7, z + 102.2) < 28
      ? "Krishnapura Chhatris"
      : Math.hypot(x - 1681, z + 237) < 48
        ? "Regal Square"
        : Math.hypot(x - 3257, z + 635) < 47
          ? "Palasia Square"
          : (off < 40 && road.name) || (x > 500 || !handBuilt(x, z) ? "Indore" : "Old Indore"));
  $("location").href =
    "https://www.google.com/maps/search/?api=1&query=" +
    (22.718 - z / 111000).toFixed(6) +
    "," +
    (75.855 + x / 102700).toFixed(6);
  if (Math.hypot(x - 2420, z + 427) < 53)
    $("street").textContent = "Treasure Island";
  const nearGate = Math.hypot(x - 36, z + 46);
  if (nearGate < 10 && Math.sin(yaw) < -0.3)
    $("location").href =
      "https://www.google.com/maps/@?api=1&map_action=pano&pano=tNG1zHyHyucgMsRD4I5HLw&heading=272.05&pitch=20.94&fov=75";
  $("location").textContent =
    nearGate < 10 && Math.sin(yaw) < -0.3
      ? "Street View \u2197"
      : "Google Maps \u2197";
  const views = [
    [-40,-8,1.57,"yGfpVxowfgZk56aY_gqyPA"],
    [124,-98,-1.07,"D_QdoSREg-BuyxcfoS6H4A"],
    [36, -52, 1.57, "sk-PwkSegsqD7jU0yVrKXg"],
    [90, -59, 1.57, "sLPu_btXgjn3XEMpovMiaw"],
    [90, -69, 1.57, "-RIFZfNd7xhvwHc4HAaoGQ"],
    [90, -38, 1.57, "YSjdjmH4gy1bPzqxZHg8cw"],
    [61, -98, 0, "hyVmWIyITciT5dO-FwezEw"],
    [59, -8, Math.PI, "aeb25kbFKY_tJYQWDGwi1Q"],
    [2420, -427, 2.88, "G0BO8W-_g5q9QYQWDuF2Xw"],
    [1622, -232, 2.09, "1O2eMByP4EHtCJLj9C5vTw"],
  ];
  for (const [X, Z, h, pano] of views)
    if (Math.hypot(x - X, z - Z) < 8 && Math.cos(yaw - h) > 0.45) {
      $("location").href =
        "https://www.google.com/maps/@?api=1&map_action=pano&pano=" +
        pano +
        "&heading=" +
        (h * 180) / Math.PI +
        "&pitch=6";
      $("location").textContent = "Street View ↗";
      break;
    }
  $("speed").textContent = Math.round(Math.abs(v) * 3.6);

  // A captured mouse keeps the view where it is until the bicycle rides on.
  if (drag === null && now - released > (locked ? 1500 : 1100) && (!locked || (!walking && Math.abs(v) > 2))) {
    look = Math.atan2(Math.sin(look), Math.cos(look));
    look *= Math.exp(-elapsed * 5);
    tilt *= Math.exp(-elapsed * 5);
  }
  gaze *= Math.exp((-Math.abs(v) * dt) / 14);
  // Keep the chase camera directly behind the rider, even through turns.
  const tracking = mode === 1 && !walking && !calm.matches && !fallen;
  const pace = tracking ? T.MathUtils.smoothstep(Math.abs(v), 0, 23) : 0;
  chaseSpeed = T.MathUtils.damp(chaseSpeed, pace, 4, dt);
  chaseTurn = T.MathUtils.damp(chaseTurn, tracking ? steering * Math.min(1, Math.abs(v)/6) : 0, 6, dt);
  brakeDive = T.MathUtils.damp(brakeDive, tracking && braking ? Math.min(1, Math.abs(v)/8) : 0, 9, dt);
  const heading = yaw + look + (keys.c && !air ? Math.PI : 0),
    // Ease the wheels up a kerb instead of jumping it.
    height = onDeck(x, z)?.h ?? (kerb += (sides.lift(x, z) - kerb) * (1 - Math.exp(-dt * 16))),
    chase = mode === 1;
  // Look up a little towards the spires of Khajrana temple.
  const spires = (1 - T.MathUtils.smoothstep(Math.hypot(x - 5480, z + 1452), 45, 75)) *
    Math.max(0, Math.cos(heading - Math.atan2(5447 - x, z + 1472)));
  // Aerial view follows from high behind the bike, looking down its heading.
  const angle = air
    ? -0.95
    : chase
      ? T.MathUtils.clamp((walking ? -.275 : -.18 + chaseSpeed * .045 - brakeDive * .035) + tilt + Math.max(gaze, spires * .27) * (walking ? 1 : .28), -1, .6)
      : 0.035 +
        0.255 *
          (1 - T.MathUtils.smoothstep(Math.hypot(x - 2420, z + 427), 8, 50)) *
          Math.max(0, -Math.cos(heading)) +
        0.155 *
          (1 - T.MathUtils.smoothstep(Math.hypot(x - 90, z + 60), 13, 35)) *
          Math.max(0, Math.sin(heading)) +
        0.145 *
          (1 - T.MathUtils.smoothstep(Math.hypot(x - 61, z + 98), 8, 25)) *
          Math.max(0, Math.cos(heading)) +
        0.435 *
          (1 - T.MathUtils.smoothstep(nearGate, 6, 22)) *
          Math.max(0, -Math.sin(heading)) +
        gaze * 0.6 +
        tilt;
  const [above, behind, eyes] = ride.now.eye, reach = walking ? 2.7 : behind + .9 + .32 * chaseSpeed - .25 * brakeDive;
  // Looking down, the camera rises over the rider. Looking up, it stays where
  // it is and only turns, or the view would seem to sink.
  const orbit = Math.min(angle, -0.2);
  let back = air ? 42 : chase ? reach * Math.cos(orbit) : 0;
  for (let d = 0.35; !air && d < back; d += 0.15) {
    if (!aloft && wall(x - Math.sin(heading) * d, z + Math.cos(heading) * d, 0.19)) {
      back = Math.max(0.3, d - 0.26);
      break;
    }
  }
  const bump = suspension(x,z,yaw,v,dt,!walking && !aloft && !fallen && !calm.matches);
  cam.position.set(
    x - Math.sin(heading) * back,
    height + (air ? 58 : chase ? (walking ? 1.55 : above - .13 * chaseSpeed) - reach * Math.sin(orbit) + bump*.4 : walking ? 1.62 : eyes+bump),
    z + Math.cos(heading) * back,
  );
  // Lean the view into turns, more at speed.
  let roll = air || calm.matches ? 0 : chase ? -chaseTurn * .048 : -steering * Math.min(1, Math.abs(v) / 12) * .06;
  // Down quickly, a moment on the ground, then up again.
  const down = ride.now.tip * side * T.MathUtils.smoothstep(FALL - fallen, 0, 0.35) * T.MathUtils.smoothstep(fallen, 0, 0.6);
  jolt *= Math.exp(-dt * 5);
  if (!air) {
    const shake = calm.matches ? 0 : jolt;
    cam.position.y += 0.05 * shake * Math.sin(clock * 71) - (chase ? 0.2 : 0.95) * Math.abs(down);
    roll += 0.035 * shake * Math.sin(clock * 53) - (chase ? 0 : 0.55) * down;
  }
  const bars = (steering * 5 + jolt * 9 * Math.sin(clock * 40) + down * 38).toFixed(1);
  if (bars !== turned) $("bike").style.transform = `translateX(-50%) rotate(${(turned = bars)}deg)`;
  cam.rotation.set(angle, -heading, roll, "YXZ");
  scene.fog.density = air ? 0.0016 : 0.0049;
  // Widen the lens with speed so boosts read as motion.
  const fov = ((air ? 62 : chase ? 58 : 70) + (air || calm.matches ? 0 : Math.min(9, Math.abs(v) * 0.32))) * (aim ? 0.55 : 1);
  // A near plane matched to the view keeps depth precision for road paint
  // a few centimetres above the ground; too small a value makes it flicker.
  const near = air ? 4 : chase ? 0.2 : 0.08;
  if (Math.abs(cam.fov - fov) > 0.05 || cam.near !== near) {
    cam.fov += (fov - cam.fov) * Math.min(1, dt * (aim ? 9 : 4));
    cam.near = near;
    cam.updateProjectionMatrix();
  }
  if (Math.hypot(x - lightX, z - lightZ) > 26) {
    lightX = x;
    lightZ = z;
    // Fog already hides distant blocks. Cull their windows and shadow draws too.
    for(const mesh of districts){
      const {center,radius}=mesh.geometry.boundingSphere;
      mesh.visible = Math.hypot(x-center.x,z-center.z) < 520+radius;
    }
    if (!liveShadows) {
      sun.position.set(x + sunOffset.x, sunOffset.y, z + sunOffset.z);
      sun.target.position.set(x, 0, z);
      gl.shadowMap.needsUpdate = true;
    }
  }
  if (liveShadows) {
    // Move in whole shadow texels so static edges do not crawl while riding.
    const step = (2 * shadowHalf) / sun.shadow.mapSize.x,
      sx = Math.round(x / step) * step,
      sz = Math.round(z / step) * step;
    sun.position.set(sx + sunOffset.x, sunOffset.y, sz + sunOffset.z);
    sun.target.position.set(sx, 0, sz);
  }

  if (walking) {
    ride.draw(parked.x, (parked.deck && overpass.at(parked.deck, parked.x, parked.z)?.h) ?? sides.lift(parked.x, parked.z), parked.z, parked.yaw, 0, dt, true, false);
    visitor.visible = chase || air;
    visitor.position.set(x, height, z);
    visitor.rotation.y = -yaw;
    stride += v * dt * 3.2;
    visitor.userData.walk(Math.abs(v) > 0.1 ? stride : 0, clock);
  } else {
    visitor.visible = false;
    ride.draw(x, height+bump, z, yaw, v, dt, chase || air, true, 1.25 * down + ride.now.lean * steering * Math.min(1, Math.abs(v) / 13),
      !fallen && !braking && (power || tour || way.cruising || touchBoost || keys.w || keys.arrowup || keys.s || keys.arrowdown),
      braking, steering);
  }

  fronts(x, z);
  stream(x, z, elapsed * 1000);
  yellowLine?.run(x, z, clock);
  trains?.run(x, z, clock, dt);
  shine(day.dark, clock);
  calmFor = Math.abs(v) > 1.5 && !mobile.matches ? calmFor + dt : 0;
  document.body.classList.toggle("quiet", calmFor > 2.5);
  way.update(x, z, clock, dt);
  tiffin.update(dt, x, z, clock);
  meter.update(x, z, walking ? 9 : v, clock);
  nightMarket.run(x, z, clock, day.dark);
  climate.update(cam.position, height, !aloft && (((overpass.find(x, z) || shastri.find(x, z))?.h ?? 0) > 4 || insidePalace(x, z, -46.4) || mandir(x, z)), clock, dt, day.dark);
  planes(x, z, clock);
  animals(x, z, clock);
  waterbirds(x, z, clock);
  ringBells();
  lakeside(x, z, clock, day.dark);
  party.run(x, z, yaw, clock, dt, day.dark);
  move = dancer(x, z, clock, dt);
  // The radar turns with the view, so it needs more pictures than a still map.
  if (now - previousMap > (tier === "high" ? 30 : 60)) {
    map();
    previousMap = now;
  }
  layers[WATER].material.normalMap.offset.set(clock * 0.012, clock * 0.007);
  wind.value = clock;
  day.update(x, height, z, yaw, now, !walking);
  flock = ambient(cam.position.x, cam.position.y, cam.position.z, x, z, Math.abs(v), clock, dt, day.dark);
  scatter(everyone, height, dt);
  mood(now);
  bits.update(clock, innerHeight * gl.getPixelRatio(), cam.fov, airLight);
  if (tier === "med" && (odd = !odd)) gl.shadowMap.needsUpdate = true;
  post.render(dt);
  requestAnimationFrame(frame);
}
// Shaders are built side by side behind the title, for the light of this hour.
const pause = (ms) => new Promise((done) => setTimeout(done, ms));
await Promise.race([skyShown.catch(() => {}), pause(4000)]);
day.update(x, 1.6, z, yaw, performance.now(), true);
gl.setRenderTarget(post.target || null);
const built = gl.compileAsync(scene, cam);
gl.setRenderTarget(null);
await Promise.race([built, pause(8000)]);
last = performance.now();
requestAnimationFrame((now) => {
  frame(now);
  const splash = $("splash");
  splash.classList.add("gone");
  setTimeout(() => splash.remove(), 600);
});
