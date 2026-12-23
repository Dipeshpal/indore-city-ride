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
