import { rajwada } from "./rajwada.js";
import { landmarks } from "./landmarks.js";
import { plantingPlan } from "./vegetation.js";
import * as T from "./node_modules/three/build/three.module.js";
import { storefronts } from "./storefronts.js";
export function decorate({
  scene,
  block,
  vertices,
  tracks,
  rand,
  ring,
  face,
  segments,
  buildings,
}) {
  const planting = plantingPlan(buildings);
  const shades = [0x9c2734, 0x154451, 0x236852, 0x203c73, 0xd35928];
  const signs = new Map(),
    panels = [];
  function sign(text, x, y, z, a, w, h, c, ink = 0xfff2c7) {
    const key = text + c + ink;
    if (!signs.has(key)) {
      const canvas = document.createElement("canvas");
      canvas.width = 512;
      canvas.height = 96;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#" + c.toString(16).padStart(6, "0");
      ctx.fillRect(0, 0, 512, 96);
      ctx.fillStyle = "#" + ink.toString(16).padStart(6, "0");
      ctx.font = "bold 54px Nirmala UI, Arial";
      ctx.textAlign = "center";
      ctx.fillText(text, 256, 67, 485);
      const tex = new T.CanvasTexture(canvas);
      tex.colorSpace = T.SRGBColorSpace;
      signs.set(key, new T.MeshStandardMaterial({ map: tex, roughness: 0.75 }));
    }
    const panel = new T.Mesh(new T.PlaneGeometry(w, h), signs.get(key));
    panel.position.set(x, y, z);
    panel.rotation.y = -a;
    scene.add(panel);
    panels.push(panel);
  }
  function place(x, z, a, draw) {
    const start = vertices.length;
    draw();
    // Bound the complete shop in local space, including balconies and signs.
    let left = Infinity, back = Infinity, right = -Infinity, front = -Infinity;
    let height = 0;
    for (let k = start; k < vertices.length; k += 3) {
      const u = vertices[k],
        v = vertices[k + 2];
      left = Math.min(left,u);
      right = Math.max(right,u);
      back = Math.min(back,v);
      front = Math.max(front,v);
      height = Math.max(height,vertices[k+1]);
      vertices[k] = x + u * Math.cos(a) - v * Math.sin(a);
      vertices[k + 2] = z + u * Math.sin(a) + v * Math.cos(a);
    }
    if (height > 2)
      planting.reserve([[left,back],[right,back],[right,front],[left,front]].map(
        ([u,v]) => [x + u*Math.cos(a) - v*Math.sin(a), z + u*Math.sin(a) + v*Math.cos(a)]
      ));
  }

  // Reject any prop whose footprint would cover a mapped road, including junctions.
  function clear(x, z, radius) {
    for (const s of segments) {
      const u = x - s.x,
        v = z - s.z,
        limit = s.width / 2 + radius;
      if (
        Math.abs(u) > Math.abs(s.a) + limit ||
        Math.abs(v) > Math.abs(s.d) + limit
      )
        continue;
      const t = Math.max(0, Math.min(1, (s.a * u + s.d * v) / (s.l * s.l)));
      if ((u - t * s.a) ** 2 + (v - t * s.d) ** 2 < limit * limit) return false;
    }
    return true;
  }
  let index = 0;
  for (const [k, path] of tracks.entries()) {
    if (k === 1) continue;
    let next = 3;
    for (let i = 1; i < path.length; i++) {
      const [x, z] = path[i - 1],
        [u, v] = path[i],
        l = Math.hypot(u - x, v - z);
      for (; next < l; next += k === 0 ? 5.3 : k === 1 ? 6 : 9) {
        const X = x + ((u - x) * next) / l,
          Z = z + ((v - z) * next) / l;
        if (
          (X > 1140 && X < 1700) ||
          (X > 270 && X < 420) ||
          (X > -94 && X < 32)
        )
          continue;
        for (const s of [-1, 1]) {
          const a = Math.atan2(v - z, u - x) + (s < 0 ? Math.PI : 0),
            dx = Math.sin(a),
            dz = -Math.cos(a);
          const dist =
            k === 0 ? 3.16 : k === 1 ? 6.4 : s > 0 ? 8.5 : X > 1650 ? 21 : 8;
          const A = X + dx * dist,
            B = Z + dz * dist;
          if (
            k === 0 &&
            (X > -98 ||
              [-300, -148, -235, -375, -118].some((j) => Math.abs(j - X) < 5.6))
          )
            continue;

          if (k === 2 && (X > 3220 || (X > 2300 && X < 2500))) continue;
          if (k === 2 && s < 0 && X > 1640) continue;
          if (k === 0 && X < -380) continue;
          if (k === 2 && !clear(A, B, 0.55)) continue;
          const id = index++ % 10,
            c = shades[id % 5],
            w = k === 0 ? 4.96 : k === 1 ? 5.74 : 8.7;
          if (k === 2 && (index % 3 === 0 || (X > 1800 && rand() < 0.61))) {
            const radii = [2 + rand(), 2 + rand(), 2 + rand()];
            planting.queue(A, B, 1 + Math.max(...radii), () => {
              block(A, B, 0.35, 0.35, 0, 5, 0x69452f);
              for (let j = 0; j < 3; j++)
                ring(
                  A + j - 1,
                  B,
                  3 + j * 0.38,
                  radii[j],
                  [
                    [0, 0.3],
                    [1, 1],
                    [3, 0.82],
                    [4.3, 0],
                  ],
                  j === 0 ? 0x376548 : 0x588045,
                  8,
                );
            });
            continue;
          }
          if (k === 2 && !clear(A + dx * 2.2, B + dz * 2.2, 5.25)) continue;
          const h = 6 + Math.floor(rand() * 3) * 3;
          place(A, B, a, () => {
            block(
              0,
              -2.2,
              w,
              4.4,
              0,
              h,
              [0xe2b78f, 0xd8c8a6, 0xc28968, 0x95b4af][index % 4],
            );
            block(0, 0.05, w - 0.3, 0.16, 0.16, 2.63, 0x243238);
            block(0, 0.18, w, 0.52, 0, 0.19, 0x93857b);
            block(0, 0.24, w, 0.86, 2.69, 0.14, c);
            for (let j = -2; j <= 2; j++) {
              block((j * w) / 5, 0.18, 0.076, 0.14, 0.13, 2.52, 0xc2aa85);
              block(
                (j * w) / 5,
                0.17,
                w * 0.155,
                0.09,
                0.56,
                0.61,
                shades[(id + j + 5) % 5],
              );
            }
            for (let y = 4; y < h - 1; y += 3) {
              block(0, 0.13, w, 0.5, y - 0.3, 0.18, 0xffeac7);
              for (let m = -1; m <= 1; m++)
                block(m * w * 0.298, 0.05, w * 0.197, 0.14, y, 1.5, 0x35484c);
            }
          });
          if (k === 0 && Math.abs(X + 293) < 2.65 && s === 1)
            sign(
              "Daulal Shobharam Lahoti",
              A - dx * 0.24,
              3.23,
              B - dz * 0.24,
              a,
              w - 0.18,
              0.9,
              0x563421,
            );
        }
      }
      next -= l;
    }
  }

  // Street lighting, painted kerbs and signals along the main road.
  let spacing = 0;
  const east = tracks[2];
  for (let i = 1; i < east.length; i++) {
    const [x, z] = east[i - 1],
      [u, v] = east[i],
      l = Math.hypot(u - x, v - z),
      angle = Math.atan2(v - z, u - x);
    for (; spacing < l; spacing += 32) {
      const X = x + ((u - x) * spacing) / l,
        Z = z + ((v - z) * spacing) / l;
      if (X < 420 || (X > 1150 && X < 1640)) continue;
      if (!clear(X + Math.sin(angle) * 5.2, Z - Math.cos(angle) * 5.2, 0.44))
        continue;
      place(X, Z, angle, () => {
        block(0, -5.1, 0.16, 0.16, 0, 7.24, 0x474e50);
        block(0, -5.1, 0.32, 0.32, 0, 0.83, 0x333738);
        block(0, -4, 0.15, 2.4, 7.15, 0.13, 0x515558);
        block(0, -2.77, 0.55, 1.16, 7.07, 0.18, 0x464847);
        block(0, -2.77, 0.5, 1.07, 7.02, 0.055, 0xfff3bf);
        if (X > 1700 && X < 3220)
          for (let j = 0; j < 12; j++)
            block(
              (j - 6) * 0.85,
              4.77,
              0.85,
              0.38,
              0,
              0.28,
              j % 2 ? 0xffffff : 0x151515,
            );
      });
    }
    spacing -= l;
  }
  for (const [x, z] of [
    [1611, -237],
    [1679, -253],
    [2794, -539],
    [3236, -654],
  ]) {
    if (!clear(x, z, 0.38)) continue;
    block(x, z, 0.2, 0.2, 0, 5, 0x3a3938);
    block(x, z, 0.5, 1.05, 3.45, 2.54, 0x222427);
    for (let j = 0; j < 3; j++)
      block(
        x - 0.28,
        z,
        0.1,
        0.56,
        3.6 + j * 0.8,
        0.56,
        [0x43d581, 0x815424, 0x792622][j],
      );
  }
  // Indore-style overhead service wires, rendered as non-colliding line geometry.
  for (const side of [-1,1]) for (const offset of [4.8,5.18]) {
    let points=[], travelled=0;
    const flushWire=()=>{
      if(points.length>1){
        const geometry=new T.BufferGeometry().setFromPoints(points);
        scene.add(new T.Line(geometry,new T.LineBasicMaterial({color:offset===4.8?0x343532:0x4b493e,transparent:true,opacity:0.82})));
      }
      points=[];
    };
    for(let i=1;i<east.length;i++){
      const [x,z]=east[i-1],[u,v]=east[i],length=Math.hypot(u-x,v-z);
      if(!length)continue;
      const steps=Math.max(1,Math.ceil(length/12)),angle=Math.atan2(v-z,u-x);
      for(let k=0;k<=steps;k++){
        const t=k/steps,X=x+(u-x)*t,Z=z+(v-z)*t;
        if(X<440||(X>1140&&X<1660)){flushWire();continue;}
        const ox=Math.sin(angle)*side*offset,oz=-Math.cos(angle)*side*offset;
        const sag=0.16*Math.sin(Math.PI*(travelled+t*length)/32);
        points.push(new T.Vector3(X+ox,7.12+(offset-4.8)*0.36-sag,Z+oz));
      }
      travelled+=length;
    }
    flushWire();
  }
  // Novelty Market, 4 Jail Road: west frontage of the mapped footprint, from
  // the December 2026 Street View panorama rL8bgzOXLlzwb8gsb1UdZQ. Heights and
  // bay widths are estimated from the photo; see RAJWADA-DATA.md.
  {
    const front = 687.2, south = -286, north = -273, mid = (south + north) / 2, span = north - south;
    const grey = 0x8d8a83, dark = 0x2c2f33, shutter = 0x9a9c9a;
    block(front + 0.4, mid, 0.8, span, 0, 10.6, grey);
    block(front - 0.9, mid, 1.8, span, 3.3, 0.25, 0x7a776f);
    block(front - 1.75, mid, 0.12, span, 3.55, 0.85, dark);
    for (let i = 0; i < 6; i++) {
      const z = south + (i + 0.5) * span / 6;
      block(front - 0.05, z, 0.1, span / 6 - 0.35, 0.15, 2.9, shutter);
      for (let k = 0; k < 14; k++) block(front - 0.11, z, 0.02, span / 6 - 0.4, 0.3 + k * 0.2, 0.03, 0x7d807f);
      block(front - 1.7, z - span / 12 + 0.1, 0.22, 0.22, 0, 3.3, grey);
      for (const y of [4.6, 7.8]) {
        block(front - 0.02, z, 0.06, 1.5, y, 1.6, 0x24292b);
        for (let k = 0; k < 6; k++) block(front - 0.08, z - 0.6 + k * 0.24, 0.03, 0.03, y, 1.6, 0x5a5f60);
      }
    }
    sign("नॉवेल्टी मार्केट", front - 1.83, 3.98, mid + 1.6, Math.PI / 2, 5.2, 0.62, 0x262a2e);
    sign("Novelty Market", front - 1.83, 3.7, mid + 1.6, Math.PI / 2, 2.6, 0.22, 0x262a2e);
    sign("MOBILE TIME & ELECTRONICS", front - 1.83, 3.98, mid - 3.9, Math.PI / 2, 4.6, 0.55, 0x1e3f6a);
    block(front - 2.6, north - 1.2, 0.08, 0.08, 0, 2.6, 0x5a6066);
    sign("P", front - 2.65, 2.75, north - 1.2, Math.PI / 2, 0.55, 0.7, 0x1f5fb0);
    // Painted roadside shrine at the south end of the frontage.
    block(front - 0.9, south + 0.8, 1.2, 1.4, 0, 2.4, 0xd96a2b);
    block(front - 0.9, south + 0.8, 1.4, 1.6, 2.4, 0.2, 0xb0412a);
  }
  for (const [text,x,z,angle,width,color] of [
    // Ganesh Cap Mart, Hira Lassi, Kothari Market and Monica Galaxy are
    // modelled storefronts now (storefronts.js).
    ["REGAL POLICE OFFICE",1495,-256,0,10,0x22534b],
    // Google Maps place point; no mapped footprint there yet.
    ["GUJARATI GIRLS SCHOOL",1168.6,46.9,0,11,0x3d6170],
    // North edge of the mapped Kothari Market footprint, facing MG Marg.
    ["BOMBAY BOOT HOUSE",769,-173.68,Math.PI-.049,6,0x8a4a2c],
  ]) {
    sign(text,x,4.4,z,angle,width,1.05,color);
  }
  for (const [x, z, text] of [
    [1170, -194, "SHASTRI BRIDGE  ↑"],
    [1573, -233, "REGAL  •  रीगल  ↑"],
    [2142, -353, "PALASIA  ↑"],
    [3032, -606, "पलासिया  ↑"],
  ]) {
    if (!clear(x, z, 0.38)) continue;
    block(x, z, 0.16, 0.16, 0, 5.8, 0x58646a);
    block(x, z + 3, 0.16, 6, 5.72, 0.16, 0x58646a);
    sign(text, x - 0.15, 5.1, z + 3, Math.PI / 2, 5.7, 1.33, 0x176050);
  }
  for (const [x, z] of [
    [27, -35],
    [27, -59],
    [28, -64],
    [28, -30],
  ]) {
    const c = shades[index++ % 5];
    block(x, z, 1.25, 2.9, 0, 0.93, c);
    for (let i = -1; i <= 1; i++)
      ring(
        x,
        z + i * 0.82,
        0.93,
        0.42,
        [
          [0, 1],
          [0.35, 0.7],
          [0.48, 0],
        ],
        i ? 0xe29c20 : 0xb24124,
        8,
      );
    for (const s of [-1, 1])
      block(x, z + s * 1.37, 0.08, 0.08, 0.93, 1.4, 0x443122);
    for (let j = -4; j <= 4; j++)
      block(x, z + j * 0.36, 1.9, 0.36, 2.3, 0.13, j % 2 ? c : 0xffebc0);
  }
  for (const [x, z, r] of [[3257, -635, 4.2]]) {
    ring(
      x,
      z,
      0,
      r,
      [
        [0, 1],
        [0.65, 1],
        [0.7, 0],
      ],
      0x668741,
      36,
    );
    ring(
      x,
      z,
      0.7,
      3,
      [
        [0, 1],
        [0.55, 1],
        [1, 0.65],
        [3, 0.65],
        [3, 0],
      ],
      0xba916f,
    );
    for (let j = 0; j < 32; j++) {
      const a0 = (j * Math.PI) / 16;
      ring(
        x + (r - 2) * Math.cos(a0),
        z + (r - 2) * Math.sin(a0),
        0.69,
        1.25,
        [
          [0, 0.88],
          [0.8, 1],
          [1.3, 0.32],
          [1.4, 0],
        ],
        0x347248,
        8,
      );

      const a = (j * Math.PI) / 16;
      block(
        x + r * Math.sin(a),
        z + r * Math.cos(a),
        1,
        1,
        0,
        0.8,
        j % 2 ? 0x151515 : 0xffffff,
      );
    }
  }
  storefronts({ block, sign, place });
  landmarks({ block, ring, face, sign, place, rand, planting });
  rajwada({block,ring,face,sign,place});
  planting.plant();
  return (x, z) => {
    for (const p of panels)
      p.visible = Math.hypot(x - p.position.x, z - p.position.z) < 130;
  };
}
