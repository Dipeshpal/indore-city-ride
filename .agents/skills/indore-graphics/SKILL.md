---
name: indore-graphics
description: Change Indore City Ride lighting, materials, post-processing, shadows, actors or scenery toward the selected cinematic-realism look while keeping mobile frame time. Use for rendering, art direction, texture or performance work.
---

# Cinematic graphics

Target: panel 2 of [the concept sheet](../../references/rajwada-four-styles.png),
using real Rajwada geometry. Compare against [game screenshots](../../../docs/views/).

## Pipeline map

- post.js picks a tier once: `?q=low|med|high`; software GL (CI SwiftShader) is
  always low and coarse pointers start at med. Low renders directly with ACES.
  Med/high use pmndrs postprocessing: RenderPass, half-res N8AO, then one
  EffectPass (bloom, ACES tone mapping, Grade, vignette, grain), then SMAA.
- mirror.js, shafts.js and particles.js add reflections, light shafts and small
  particles; HANDOFF.md says which quality level gets what.
- atmosphere.js replaces the three fog chunks: exp2 haze thinned by height and
  tinted toward the sun. The sun direction is baked into the shader once.
- ride.js loads assets/sky.hdr and clamps the sun disc. daylight.js filters the
  sky of the hour into scene.environment. ride.js keeps the directional sun at `sunOffset`, which should
  match the HDRI sun azimuth (south-east).
- Every new runtime module, vendor file or asset folder must be added to build.cjs.
  Bare imports used by vendors resolve through the index.html import map.

## Budgets and checks

- Full-resolution N8AO cost about 9x the frame time on an Intel Arc iGPU; keep it
  half-res with depth-aware upsampling.
- Measure frame time on the same spots before and after (home, market, regal,
  chase view) at 1280x720 and on a coarse-pointer viewport.
- Keep GPU texture memory in mind: a 2K RGBA map with mips is about 21 MB.
- Credit every new asset in CREDITS.md and credits/index.html with author and licence.
- Run npm run build, python audit.py, python verify.py and
  python speed.py http://127.0.0.1:5186/ before pushing.
