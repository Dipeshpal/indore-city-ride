# Shared project memory

Read [architecture and milestones](../PROJECT-CONTEXT.md) and
[open work](../HANDOFF.md) first. Record reusable observations here with
the affected module and how the issue was confirmed. Update obsolete facts in place.

## Rendering

- The selected art direction is panel 2 of [the concept sheet](../references/rajwada-four-styles.png).
  Use [game screenshots](../../docs/views/) to assess the actual result.
- In street.js, eye meshes already use their physical dimensions as scale.
  Apply blink factors to the original height. A scale of 1 created tall pale rods.
- In vegetation.js, test canopy radius against polygon interiors and edges.
  Preserve random draws even when rejecting a tree to keep later scenery stable.

- N8AO at full resolution took a 1280x720 frame from 7 ms to 64 ms on an Intel Arc
  130V; half-res with depth-aware upsampling returned it to 7 ms (23 Dec 2026).
- postprocessing 6.39 declares three < 0.188 as its peer; .npmrc sets
  legacy-peer-deps so npm ci works in CI and on Vercel. It runs fine on r188.

## Navigation

- On compact screens open the ride menu before using the destination selector.
  Test holding Boost while steering, releasing touches and reopening the map.
- Roadside shop pins can be inside a building. Snap the rider to a clear street
  without moving the pin. A successful drop does not prove an entrance location.
- Rebuild expansion.json when base building order changes. The removal list
  uses indices from city.json before sorting. See [coverage notes](../../RAJWADA-DATA.md).
- At bridge approaches, check the road audit and visually inspect both parapets.
  Parallel lanes once caused valid wall sections to be removed.

## Landmarks and scenes

- Flat paving that casts shadows speckles itself in low sun. cladding() keeps geometry
  below 0.13 m in a mesh of its own that casts none (26 Dec 2026).
- Exponential fog hides everything past about 400 m. Aircraft in flight use a material
  without fog, and the camera's far plane is 4,500 m.
- Trains and animals take their place from the clock alone. In railway.js, PHASE was
  chosen by a sweep so that no two trains meet on single track; repeat it if a route changes.
- The bake moves lanes that maps draw inside a ramp wall. Do not move hand-built lanes:
  the houses beside them are fixed.
- A material needs its own customProgramCacheKey when onBeforeCompile wraps another one.
- Work done per frame must scale with the frame time (see stream() in ride.js). A fixed 4 ms
  made GitHub's software rendering time out in dense squares (26 Dec 2026).
- Judge a new model beside the old ones in one screenshot. Several older models only looked
  poor once something better stood next to them.
- A wall shorter than 2 m gets no windows in kit.js. The set-back along MG Marg once left
  walls in 1.5 m pieces, and every house near the main route was blank (26 Dec 2026).
