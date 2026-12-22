// Coordinates in metres east and south. Each named frontage is individually placed.
export function landmarks({ block, ring, face, sign, place, rand }) {
  const red = 0x9c4431,
    sand = 0xeacda0,
    iron = 0x323235,
    gold = 0xc79835,
    glass = 0x354855;
  const colors = [0x346c93, 0xb63d56, 0xe8ae3b, 0x438548, 0x865c97];
  function palm(x, z, h) {
    ring(
      x,
      z,
      0,
      0.33,
      [
        [0, 1.35],
        [h, 0.7],
        [h + 0.3, 0],
      ],
      0x746458,
      10,
    );
    for (let i = 0; i < 3; i++)
      ring(
        x,
        z,
        i * 0.45,
        0.36,
        [
          [0, 1.12],
          [0.45, 1.11],
        ],
        i === 1 ? 0xfcf4d7 : red,
        10,
      );
    for (let j = 0; j < 16; j++) {
      const a = j * 2.4,
        dx = Math.cos(a),
        dz = Math.sin(a),
        rise = rand() * 2;
      const point = (t, w) => [
        x + dx * t * 3.5 + w * dz,
        h + rise * t + 5 * t * (1 - t) - t * t - Math.abs(w) * 0.68,
        z + dz * t * 3.5 - w * dx,
      ];
      for (let k = 0; k < 13; k++) {
        const t = k / 13;
        for (const s of [-1, 1])
          face(
            point(t, 0),
            point(t + 0.09, 0),
            point(t + 0.19, s * (0.16 + 0.44 * Math.sin(t * 3))),
            j % 2 ? 0x326139 : 0x517839,
          );
      }
    }
  }
  function lamp(x, z) {
    ring(
      x,
      z,
      0,
      0.24,
      [
        [0, 1.5],
        [1.5, 1.15],
        [1.7, 0.43],
        [3.55, 0.35],
        [3.7, 1.32],
      ],
      gold,
      10,
    );
    ring(
      x,
      z,
      3.7,
      0.28,
      [
        [0, 1],
        [0.43, 1.38],
        [0.58, 0],
      ],
      0xefe1bc,
      10,
    );
    ring(
      x,
      z,
      4.12,
      0.45,
      [
        [0, 1],
        [0.22, 0.2],
        [0.42, 0],
      ],
      iron,
      10,
    );
  }
  // Rajwada garden
  block(63, -60, 32, 48, 0, 0.31, 0x6b913e);
  block(63, -56, 32, 3.5, 0.31, 0.04, 0xd49d68);
  block(63, -60, 3.4, 48, 0.31, 0.04, 0xd49d68);
  for (const [x, z, w, a] of [
    [63, -84, 32, 0],
    [63, -36, 32, 0],
    [47, -60, 48, Math.PI / 2],
    [79, -60, 48, Math.PI / 2],
  ]) {
    place(x, z, a, () => {
      block(0, 0, w, 0.54, 0, 0.63, red);
      block(0, 0, w, 0.63, 0.6, 0.09, gold);
      block(0, 0, w, 0.5, 1.21, 0.16, red);
      block(0, 0, w, 0.56, 1.37, 0.06, gold);
      for (let i = 0; i < w * 2; i++) {
        const u = i / 2 - w / 2 + 0.25;
        ring(
          u,
          0,
          0.67,
          0.12,
          [
            [0, 1],
            [0.17, 0.72],
            [0.25, 0.84],
            [0.42, 0.52],
            [0.58, 1],
          ],
          colors[i % 5],
          6,
        );
        block(u, 0, 0.18, 0.55, 0.26, 0.18, i % 2 ? sand : gold);
      }
    });
    for (let u = -w / 2 + 4; u < w / 2; u += 9)
      lamp(x + Math.cos(a) * u, z + Math.sin(a) * u);
  }
  for (const x of [48, 58, 69, 78])
    for (const z of [-83, -72, -63, -48, -38]) {
      palm(x, z, 7 + rand() * 4);
      for (let i = -2; i <= 2; i++)
        ring(
          x + i,
          z + 1.6,
          0.31,
          0.68,
          [
            [0, 0.8],
            [0.6, 1],
            [1.05, 0.42],
            [1.15, 0],
          ],
          i % 2 ? 0x3b6831 : 0x759739,
          8,
        );
    }
  for (let i = 0; i < 1550; i++) {
    const x = 47 + rand() * 32,
      z = -84 + rand() * 48;
    if (Math.abs(x - 63) < 2 || Math.abs(z + 56) < 2) continue;
    face(
      [x, 0.31, z],
      [x + 0.12, 0.31, z + 0.04],
      [x + 0.09, 0.42 + rand() * 0.24, z],
      i % 2 ? 0x9bbe51 : 0x476b2e,
    );
  }
  block(54, -56, 3.6, 3.6, 0.34, 0.54, sand);
  ring(
    54,
    -56,
    0.88,
    1.4,
    [
      [0, 1],
      [0.4, 0.78],
      [2, 0.69],
      [2.2, 0.93],
      [2.36, 0],
    ],
    0xe9dfcc,
  );
  ring(
    54,
    -56,
    3.22,
    0.55,
    [
      [0, 1],
      [1.46, 0.58],
      [1.61, 0.75],
      [1.92, 0.46],
      [2.25, 0.42],
      [2.49, 0],
    ],
    0x66482c,
  );
  // Blocks are aligned to the street. Local +Z points towards the rider.
  function shop(x, z, a, w, floors, color, label, board, kind) {
    place(x, z, a, () => {
      block(0, -2.4, w, 4.8, 0, 3.8 + floors * 3.1, color);
      block(0, 0.02, w - 0.35, 0.14, 0, 3, kind === 1 ? 0xa39585 : iron);
      for (let i = 0; i < 3; i++)
        block(
          0,
          0.2 + i * 0.15,
          w - 0.48,
          0.9 - i * 0.12,
          0,
          0.4 - i * 0.11,
          0x998c7a,
        );
      if (kind === 1)
        for (let j = 1; j < 23; j++)
          block(0, 0.12, w - 0.4, 0.08, j * 0.12, 0.025, 0x786754);
      if (kind === 2 || kind === 3) {
        for (let j = 0; j < 14; j++) {
          const u = ((j - 6.5) * w) / 15;
          block(u, 0.58, w / 15, 1.45, 2.68, 0.1, j % 2 ? board : sand);
          if (kind === 2)
            for (let k = 0; k < 6; k++)
              block(
                u,
                0.45,
                0.12,
                0.14,
                2.47 - k * 0.176,
                0.17,
                k % 3 ? 0xffcc42 : 0xba3636,
              );
          else
            block(u, 0.35, 0.3, 0.18, 1.1 + rand() * 0.4, 0.89, colors[j % 5]);
        }
        block(0, 0.51, w - 0.35, 0.8, 0, 0.96, 0x855e45);
      }
      for (let i = 0; i < floors; i++) {
        const y = 3.68 + i * 3.1;
        block(
          0,
          0.06,
          w * 0.81,
          0.13,
          y + 0.23,
          2.4,
          kind === 1 ? glass : 0x483b36,
        );
        for (let n = -1; n <= 1; n++)
          block(n * w * 0.42, 0.24, 0.21, 0.57, y, 3.1, color);
        block(0, 0.36, w, 0.83, y, 0.17, color);
        if (kind !== 1) {
          block(0, 0.7, w, 0.07, y + 1, 0.08, iron);
          for (let j = 0; j < 14; j++)
            block(((j - 6.5) * w) / 14, 0.7, 0.038, 0.05, y, 0.96, iron);
          if (i % 2 === 0)
            block(w * 0.26, 0.37, 0.84, 0.52, y + 0.22, 0.64, 0xd5cbad);
        }
      }
      block(0, 0.18, w + 0.12, 0.7, 3.61 + 3.1 * floors, 0.22, sand);
    });
    if (label)
      sign(
        label,
        x - Math.sin(a) * 0.48,
        3.2,
        z + Math.cos(a) * 0.48,
        a,
        w - 0.08,
        0.89,
        board,
      );
  }
  for (const [z, w, h, c, title, b, k] of [
    [-92, 5, 3, 0xd8bd99, "", red, 2],
    [-86.5, 6, 3, 0xb7a48a, "", red, 3],
    [-80.5, 6, 3, 0xe4b893, "", red, 2],
    [-74.6, 5.8, 3, 0xaaa8a0, "पवित्र पूजन सामग्री", 0x412b26, 2],
    [-69.5, 4.4, 4, 0xe1c5b7, "AASRA", 0x62504a, 1],
    [-65.1, 4.4, 4, 0xc88e6c, "", 0x7f3633, 1],
    [-60.65, 4.5, 4, 0xe1d2bd, "राज ज्वेलर्स", 0x35558a, 1],
    [-56, 4.8, 4, 0xc9917d, "", 0x904826, 2],
    [-51.2, 4.8, 4, 0xc1a48d, "", 0xba8525, 2],
    [-46.4, 4.8, 3, 0x818bac, "भोजन थाली", 0xa84122, 2],
    [-41.6, 4.8, 3, 0xd79b78, "", red, 1],
    [-36.9, 4.6, 3, 0xf2e4c9, "", red, 2],
  ])
    shop(z < -65 ? 95.8 : 96.8, z, Math.PI / 2, w, h, c, title, b, k);
  for (const [x, w, h, c, name, b, k] of [
    [43, 9.8, 4, 0xc27c60, "", red, 1],
    [51.4, 6.8, 3, 0xe4c1a6, "काश्मीर कोल्ड ड्रिंक्स", 0xb96920, 2],
    [57.6, 5.6, 4, 0xe6dac2, "", iron, 3],
    [62.2, 3.6, 4, 0xb69874, "होटल मालक", red, 1],
    [67.3, 6.3, 4, 0xbf836a, "THE TIMES OF INDIA", 0x713c2e, 1],
  ])
    shop(x, -104, 0, w, h, c, name, b, k);
  // ICICI Rajwada branch on the west of Prince Yashwant Road
  place(52.1, 6, -Math.PI / 2, () => {
    block(0, -3, 21, 6, 0, 9.6, 0xd3b99a);
    for (let j = -3; j <= 3; j++) {
      block(j * 3, 0.23, 0.54, 0.84, 0, 4.3, 0xd1b696);
      block(j * 3, 0.06, 1.73, 0.2, 5.4, 2.6, glass);
      block(j * 3, 0.18, 0.09, 0.1, 5.4, 2.6, sand);
    }
    block(0, 0.37, 21, 1, 4.1, 0.36, sand);
    block(0, 0.37, 21, 1, 9.5, 0.36, sand);
  });
  sign(
    "ICICI Bank   •   Rajwada",
    53.02,
    4.06,
    6,
    -Math.PI / 2,
    16,
    1.36,
    0xbc411e,
  );
  shop(83, -17.2, Math.PI, 20, 2, 0x9d493b, "", red, 1);

  // Palace return and the verandas facing the western exit of the square.
  ring(
    11,
    -14.9,
    0,
    3.35,
    [
      [0, 1],
      [5.65, 1],
      [5.88, 1.08],
      [6, 1.08],
      [6, 0],
    ],
    0x867768,
    8,
  );
  ring(
    11,
    -14.9,
    6,
    3.4,
    [
      [0, 1],
      [9.2, 1],
      [9.45, 1.1],
      [10, 1.1],
      [10, 0],
    ],
    0xf1dfb2,
    8,
  );
  for (let j = 0; j < 8; j++)
    place(11, -14.9, ((j + 0.5) * Math.PI) / 4, () => {
      block(0, 3.17, 1.15, 0.12, 8, 2.3, 0x483131);
      block(0, 3.26, 1.52, 0.28, 7.91, 0.16, sand);
      for (let k = -3; k <= 3; k++)
        block(k * 0.145, 3.26, 0.038, 0.04, 8, 2.3, iron);
    });
  place(37, -6.1, Math.PI - 0.32, () => {
    block(0, -2.3, 10, 4.6, 0, 11, 0xb18564);
    for (let floor = 0; floor < 3; floor++) {
      const y = floor * 3.45;
      block(0, 0.08, 9.5, 0.18, y + 0.25, 2.87, 0x392e27);
      block(0, 0.45, 10, 0.95, y + 3.12, 0.28, 0x68402d);
      for (let k = -2; k <= 2; k++)
        block(k * 2.25, 0.68, 0.19, 0.2, y, 3.2, 0x815236);
      if (floor) {
        block(0, 0.82, 10, 0.12, y + 1.12, 0.1, 0xd6aa74);
        for (let j = -21; j <= 21; j++)
          block(j * 0.227, 0.81, 0.068, 0.1, y, 0.99, 0xc49163);
      }
    }
  });
  sign("USHA", 36.65, 2.54, -7.18, Math.PI - 0.32, 6.4, 0.82, 0xb12e21);
  sign("orient", 36.65, 3.74, -7.18, Math.PI - 0.32, 6.4, 1, 0xcf552c);
  sign("Indo Thai", 67.3, 8.2, -103.1, 0, 6.1, 1.24, 0x2a5884);
  // Treasure Island facade facing MG Road
  const angle = Math.PI - 0.26;
  place(2412, -397, angle, () => {
    block(0, -18, 57, 36, 0, 28, 0x7091a8);
    block(4, 0.5, 34, 1, 0, 19, 0x334b57);
    for (let i = -27; i <= 27; i++)
      block(i, 0.07, 0.072, 0.17, 0, 28, 0xa0b8c6);
    for (let i = 0; i < 14; i++)
      block(0, 0.08, 57, 0.2, i * 2, 0.065, 0x567181);
    for (const x of [-13, 21]) block(x, 1, 1.1, 1.4, 0, 19, 0xe7decb);
    block(4, 1, 35, 1.4, 19, 1, 0xe7decb);
    block(0, 2, 45, 5.6, 5, 0.43, 0xc3bbad);
    for (let i = -4; i <= 4; i++) block(i * 5, 2, 0.48, 0.48, 0, 5, 0xdad4c4);
  });
  for (const [u, y, w, h, text, c] of [
    [4, 23, 20, 3.5, "TREASURE ISLAND", 0x345673],
    [5, 16, 13, 2.6, "pantaloons", 0x18616a],
    [-6, 16, 8, 2.6, "MARKS & SPENCER", iron],
    [5, 12, 10, 3, "PVR  •  4DX", iron],
    [5, 8, 13, 2.4, "METRO Wholesale", 0x15468a],
    [-6, 12, 8, 2.4, "max", 0x343783],
  ]) {
    sign(
      text,
      2412 + u * Math.cos(angle) - 1.8 * Math.sin(angle),
      y,
      -397 + u * Math.sin(angle) + 1.8 * Math.cos(angle),
      angle,
      w,
      h,
      c,
    );
  }
  palm(2397, -399, 10);
  palm(2420, -405, 11);

  // Pedestrian overbridge and planted divider outside Treasure Island.
  place(2399, -416, -0.282, () => {
    block(0, 0, 3.7, 34, 6.3, 0.45, 0x767671);
    block(0, 0, 4, 34, 9.5, 0.2, 0x505455);
    for (const side of [-1, 1]) {
      for (let j = -16; j <= 16; j += 2)
        block(side * 1.74, j, 0.12, 0.12, 6.7, 2.9, 0x3f474d);
      block(side * 1.74, 0, 0.18, 34, 7.7, 0.14, 0xb6afa1);
      block(side * 1.74, 0, 0.18, 34, 8.9, 0.14, 0x484844);
    }
    for (const z of [-16.6, 16.6]) block(0, z, 1.4, 0.85, 0, 6.4, 0x908a82);
    for (let j = 0; j < 32; j++) {
      const x = 1.85 + j * 0.34,
        y = 6.28 - j * 0.196;
      block(x, 16, 0.35, 2.55, y, 0.21, 0x8c8780);
      for (const z of [14.74, 17.25])
        block(x, z, 0.35, 0.09, y, 1.14, 0x506068);
    }
  });
  for (let i = 0; i < 60; i++) {
    const x = 2375 + i * 1.1,
      z = -420.2 - (x - 2394.8) * 0.289 + 5.51;
    if (Math.abs(x - 2395) < 6 || Math.abs(x - 2430) < 6) continue;
    block(x, z, 1.1, 0.66, 0, 0.36, i % 2 ? iron : gold);
    ring(
      x,
      z,
      0.36,
      0.47,
      [
        [0, 0.58],
        [0.56, 1],
        [0.8, 0.45],
        [0.9, 0],
      ],
      i % 2 ? 0x4c7134 : 0x628544,
      7,
    );
    for (let j = 0; j < 4; j++)
      block(
        x + rand() * 0.63 - 0.32,
        z + rand() * 0.48 - 0.24,
        0.09,
        0.08,
        1.1 + rand() * 0.12,
        0.1,
        0xdb4034,
      );
  }
  // North-south railway tracks below Lal Bahadur Shastri Railway Overbridge.
  // Coordinates follow the mapped crossing near x=1399; the flyover deck stays above.
  block(1399, -205, 13.6, 340, 0, 0.08, 0x5d574f);
  for (const track of [-3.2, 3.2]) {
    for (let z = -374; z <= -34; z += 2.55)
      block(1399 + track, z, 2.75, 0.22, 0.08, 0.13, 0x564338);
    for (const rail of [-0.72, 0.72])
      block(1399 + track + rail, -204, 0.12, 340, 0.2, 0.16, 0x999b98);
  }
  for (const side of [-1, 1]) {
    const x=1399+side*3.2+0.72;
    for (let z=-374;z<-34;z+=5.5) {
      const y=5.24-0.18*Math.sin(Math.PI*(z+374)/340);
      face([x-0.02,y,z],[x+0.02,y,z],[x+0.02,y,z+5.5],0x484842);
      face([x-0.02,y,z],[x+0.02,y,z+5.5],[x-0.02,y,z+5.5],0x484842);
    }
  }
  // Regal traffic island
  ring(
    1681,
    -237,
    0,
    4.2,
    [
      [0, 1],
      [0.36, 1],
      [0.37, 0],
    ],
    0xd2b696,
    64,
  );
  for (let i = 0; i < 80; i++) {
    const a = (i * Math.PI) / 40,
      x = 1681 + 4.2 * Math.cos(a),
      z = -237 + 4.2 * Math.sin(a);
    block(x, z, 0.32, 0.32, 0, 1.04, colors[i % 5]);
    place(x, z, a + Math.PI / 2, () => block(0, 0, 1.51, 0.2, 0.95, 0.15, red));
    if (i % 10 === 0) lamp(x, z);
  }
  block(1681, -237, 4, 4, 0.36, 2.6, red);
  ring(
    1681,
    -237,
    2.96,
    1.1,
    [
      [0, 1],
      [2, 0.48],
      [2.8, 0.61],
      [3.2, 0],
    ],
    0x534536,
  );
  block(1638, -217, 0.25, 0.25, 0, 19, iron);
  ring(
    1638,
    -217,
    18.8,
    1.4,
    [
      [0, 1],
      [0.5, 0.9],
      [0.7, 0],
    ],
    iron,
  );
}
