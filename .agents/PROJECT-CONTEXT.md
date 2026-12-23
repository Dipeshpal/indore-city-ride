# Indore City Ride project context

## Product history and user preferences

Dipesh wants an open-source bicycle exploration game for Old Indore. The inspiration was https://bikenyc.netlify.app/ and its /credits/ page. Use original models and properly licensed data. Priority route: Sarafa, Rajwada Palace and garden, Krishnapura Chhatris, MG Marg, Shastri railway overbridge, Regal Square, High Court, Treasure Island Mall and Palasia. Indore-specific details matter more than generic shop names and random chai or poha stalls. Past feedback included buildings in roads, tree overlap, changing actor colours, pale rods over pedestrians, incorrect market signs, empty lanes, water crossings and cluttered mobile controls.

The user chose cinematic realism over warm diorama, cel-shaded and painterly. A fifth neon concept was previously discussed but not selected. They want a live first draft, then visible iterative progress, frequent pushes, no repeated plan requests, and browser testing. They previously used shipyard-task-planner and shipyard-browser-control. The repository supports shared handoffs between Codex and Claude Code.

## Implementation map

- Static HTML, CSS, native modules and Three.js ^0.188.0, no UI framework. index.html owns HUD and mobile menu. ride.js loads city.json and expansion.json in parallel, builds scene, batches geometry, indexes collision, handles map painting, controls, scripted tour, camera and frame loop. build.cjs copies an explicit module and asset allowlist, rewrites Three imports and makes dist. Include new modules there. Never commit dist or node_modules.
- cinema.js generates a small atlas of window variants. ride.js uses ACES filmic tone mapping, an HDR sky, hemisphere fill, directional shadows and Phong bump maps. Buildings are grouped in 180 m cells. Visibility is updated with the shadow camera every 26 m. Tree planning lives in vegetation.js. Frontages and landmarks use local coordinate transforms, with positive local Z facing the street. Reserve footprints before planting. The collision grid reads triangles near axle height. Check ground-level props for road obstructions.
- street.js owns bicycle, people, traffic, vehicle pooling and identity. Eye blink scales are model dimensions, not normalized values. Setting eye.scale.y to 1 caused the long white rods. The current model keeps pupils and eyes together. audio.js synthesizes game sound. monuments.js contains the Ahilyabai Holkar and Regal Gandhi sculptures. rajwada.js contains original Street View-informed details. frontages.js and landmarks.js add the rest of the custom shops, trees, street furniture, lights, wiring and TI.
- physics.js handles static and dynamic contacts and acceleration. Normal default 60 km/h, optional slower settings, Shift + W up to 100, Space brake, B bell, V camera, C re-centre, R reset, M map. Mouse drag resets automatically. Touch Boost accelerates on its own. Keep steering and boost usable simultaneously. Full map supports pinch/scroll, drag, zoom, locate, fit and tap to drop. Aerial mode shows a rider marker. Water is blocked except modelled crossings, tiled plaza is rideable outside the fenced garden.

## Mapping

- Local metres x east = (longitude - 75.855) * 102700, z south = (22.718 - latitude) * 111000. Palace gate [15,-46.4]. Rideable bounds are the union of the earlier eastward corridor and a circle centred on the gate, radius 2,000 m. A building polygon does not guarantee measured height or correct façade.
- extract.cjs and clear_roads.py build the base map. expand_city.py obtains nine OSM tiles. Keep inputs outside source control as documented. expansion.remove contains 15 base indices applied before sorting. 20,284 expansion polygons including replacements, net +20,269, 1,614 extra road paths and 92 named shop records. The shop picker sorts labels, then snaps to a safe nearby road. Most heights, entrances and many commercial signs are estimated. Audit new geometry and map drops. See RAJWADA-DATA.md and CREDITS.md.
- Street View work: palace gateway, east/north Rajwada Chowk, Gopal Mandir Road and a few Bakshi Gali elevations. Each cited in RAJWADA.md. The actual in-game screenshots live under docs/views/. Original Rajwada panorama https://www.google.com/maps/@?api=1&map_action=pano&pano=tNG1zHyHyucgMsRD4I5HLw&heading=272.05&pitch=20.94
- Areas worth checking next: exact Sarafa and Ranipura shops, Ganesh Cap Mart, Kothari Market, Novelty Market, Heera Lassi, Sanjay Setu, Gujarati Girls School, Regal police office, Monica Galaxy, Treasure Island and High Court. Bombay Boot House was corrected from a duplicate Regal pin to the OSM record near Kothari Market. Confirm storefront positions independently. Document and distinguish verified views from inferred geometry.

## Browser and tools

Follow [AGENTS.md](../AGENTS.md) for Shipyard browser memory. Confirm browser startup before navigation. Refresh snapshots after navigating or changing the page. Keep local profile settings private.

## Milestones

- 9480092 mobile controls and compact menu baseline.
- a5b73e6 cinematic rendering and tree clearance.
- a6bd4c5 map expansion and river crossings.
- 6e92aca original Rajwada street elevations, evidence and review images.
- 7e87863 shop menu and Kothari Market correction. Merged in 3495bf4.
- 241d4ee credits, auto-hiding cursor and monochrome road strips on feature/high-court-credits. Check current branch before continuing.
