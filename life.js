import * as T from "./node_modules/three/build/three.module.js";

// Small ambient life: dust drifting in the sunlight around the camera, and
// pigeon flocks that peck on the plazas, scatter from a passing rider and
// settle again. Everything is instanced, so each layer is one draw call.
export function life(scene, roosts) {
  // Dust motes in a box that travels with the camera.
  const motes = 420, box = 18, dust = new Float32Array(motes * 3);
  for (let i = 0; i < motes; i++) {
    dust[i * 3] = (Math.random() - 0.5) * box;
    dust[i * 3 + 1] = Math.random() * 6;
    dust[i * 3 + 2] = (Math.random() - 0.5) * box;
  }
  const dustGeometry = new T.BufferGeometry();
  dustGeometry.setAttribute("position", new T.BufferAttribute(dust, 3));
  const mote = new T.PointsMaterial({
    color: 0xffe2b0, size: 0.018, transparent: true, opacity: 0.35,
    depthWrite: false, blending: T.AdditiveBlending,
  });
  // Round and soft, and gone before one can fill the view.
  mote.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace("#include <fog_vertex>", "#include <fog_vertex>\ngl_PointSize *= smoothstep(0.7, 2.2, -mvPosition.z);");
    s.fragmentShader = s.fragmentShader.replace("#include <map_particle_fragment>", "#include <map_particle_fragment>\ndiffuseColor.a *= smoothstep(0.5, 0.1, length(gl_PointCoord - 0.5));");
  };
  const sparkle = new T.Points(dustGeometry, mote);
  sparkle.frustumCulled = false;
  scene.add(sparkle);

  // Pigeons: one instanced body mesh and one for both wings.
  const birds = [];
  for (const [x, z, count] of roosts)
    for (let i = 0; i < count; i++) {
      const a = Math.random() * 6.28, r = Math.sqrt(Math.random()) * 7;
      const hx = x + Math.cos(a) * r, hz = z + Math.sin(a) * r;
      birds.push({ hx, hz, x: hx, y: 0, z: hz, vx: 0, vy: 0, vz: 0, yaw: Math.random() * 6.28,
        state: 0, timer: Math.random() * 3, flap: Math.random() * 6 });
    }
  const bodyGeometry = new T.SphereGeometry(1, 8, 6);
  bodyGeometry.scale(0.085, 0.08, 0.16);
  const headGeometry = new T.SphereGeometry(0.045, 6, 5);
  headGeometry.translate(0, 0.07, -0.14);
  const body = new T.InstancedMesh(mergeTwo(bodyGeometry, headGeometry),
    new T.MeshStandardMaterial({ color: 0x8a8d96, roughness: 0.8 }), birds.length);
  const wingGeometry = new T.BoxGeometry(0.22, 0.012, 0.13);
  wingGeometry.translate(0.11, 0, 0);
  const pairs = new T.InstancedMesh(wingGeometry,
    new T.MeshStandardMaterial({ color: 0x70737c, roughness: 0.85 }), birds.length * 2);
  for (const m of [body, pairs]) {
    m.frustumCulled = false;
    m.castShadow = true;
    scene.add(m);
  }
  const o = new T.Object3D(), w = new T.Object3D();

  const update = (cx, cy, cz, rx, rz, speed, time, dt, dark = 0) => {
    // Without sunlight there is no dust to see.
    sparkle.material.opacity = 0.35 * (1 - dark);
    // Wrap the dust box around the camera and let it drift.
    for (let i = 0; i < motes; i++) {
      const k = i * 3;
      dust[k] += Math.sin(time * 0.3 + i) * 0.04 * dt;
      dust[k + 1] += (Math.cos(time * 0.25 + i * 1.7) * 0.03 - 0.01) * dt;
      if (dust[k + 1] < 0) dust[k + 1] += 6;
      for (const [a, c] of [[k, cx], [k + 2, cz]]) {
        const d = dust[a] - c;
        if (d > box / 2) dust[a] -= box;
        if (d < -box / 2) dust[a] += box;
      }
    }
    dustGeometry.attributes.position.needsUpdate = true;
    sparkle.position.set(0, cy - 1.5, 0);

    let wings = 0;
    birds.forEach((b, i) => {
      const near = Math.hypot(b.x - rx, b.z - rz);
      if (b.state === 0 && near < 5 + speed * 0.4 && (speed > 0.8 || near < 1.6)) {
        // Take off away from the rider.
        wings++;
        const away = Math.atan2(b.x - rx, b.z - rz) + (Math.random() - 0.5);
        Object.assign(b, { state: 1, timer: 5 + Math.random() * 4, vx: Math.sin(away) * 4, vz: Math.cos(away) * 4, vy: 3 });
      }
      if (b.state === 1) {
        // Climb and circle, then glide back to the roost.
        b.timer -= dt;
        const homing = b.timer < 2.5 ? 1 : 0;
        b.vx += ((b.hx - b.x) * 0.3 * homing - b.vz * 0.4 * (1 - homing)) * dt;
        b.vz += ((b.hz - b.z) * 0.3 * homing + b.vx * 0.4 * (1 - homing)) * dt;
        b.vy += ((homing ? -0.8 : 0.6) - b.vy * 0.5) * dt * 2;
        b.x += b.vx * dt;
        b.y = Math.max(0, b.y + b.vy * dt);
        b.z += b.vz * dt;
        b.yaw = Math.atan2(b.vx, b.vz) + Math.PI;
        b.flap += dt * (homing ? 9 : 22);
        if (b.timer <= 0 && b.y < 0.3) Object.assign(b, { state: 0, y: 0, timer: 2 });
      } else {
        // Hop between pecks around the roost.
        b.timer -= dt;
        if (b.timer < 0) {
          b.timer = 1 + Math.random() * 3;
          b.yaw += (Math.random() - 0.5) * 2;
          b.x += -Math.sin(b.yaw) * 0.25;
          b.z += -Math.cos(b.yaw) * 0.25;
        }
      }
      const peck = b.state === 0 ? Math.max(0, Math.sin(time * 5 + i)) * 0.35 : 0;
      o.position.set(b.x, b.y + 0.09, b.z);
      o.rotation.set(peck, b.yaw, 0);
      o.updateMatrix();
      body.setMatrixAt(i, o.matrix);
      const beat = b.state === 1 ? Math.sin(b.flap) * 0.9 : -1.3;
      for (const s of [-1, 1]) {
        w.position.set(b.x, b.y + 0.12, b.z);
        w.rotation.set(0, b.yaw, 0);
        w.updateMatrix();
        w.matrix.multiply(new T.Matrix4().makeScale(s, 1, 1)).multiply(new T.Matrix4().makeRotationZ(beat));
        pairs.setMatrixAt(i * 2 + (s > 0 ? 1 : 0), w.matrix);
      }
    });
    body.instanceMatrix.needsUpdate = true;
    pairs.instanceMatrix.needsUpdate = true;
    return wings;
  };
  update.dust = sparkle;
  return update;
}

function mergeTwo(a, b) {
  const x = a.toNonIndexed(), y = b.toNonIndexed(), g = new T.BufferGeometry();
  for (const key of ["position", "normal"]) {
    const p = new Float32Array(x.attributes[key].array.length + y.attributes[key].array.length);
    p.set(x.attributes[key].array);
    p.set(y.attributes[key].array, x.attributes[key].array.length);
    g.setAttribute(key, new T.BufferAttribute(p, 3));
  }
  return g;
}
