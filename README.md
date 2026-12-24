# Indore City Ride

[Play in your browser](https://indore-city-ride.vercel.app/) ? [Contributing](CONTRIBUTING.md)

Run `npm ci` and `npm start` with Node and Python 3 installed. Open http://127.0.0.1:5185. The local server serves Three.js from node_modules.

## Riding

Start tour takes you from Sarafa to Palasia via Rajwada, Krishnapura Chhatris, Mahatma Gandhi Marg, Shastri Flyover and Regal. The speed selector sets the tour pace and manual top speed. Use Go to for individual stops.

- WASD or arrows to ride. Space brakes, The default limit is 60 km/h. Hold W or the up arrow to accelerate. Shift boosts to 100 km/h. Steering or pedalling takes over from the tour.
- Drag to look around. Release for automatic centering or press C. V cycles through full bike, aerial and first person. R returns to Rajwada.
- Click the map or press M for the full route. North is up. Gold indicates the tour and mint marks your heading.
- Press B for the bicycle bell. Sound starts on interaction and can be muted.
- Press F (or Park & walk) to park the bike and continue on foot; Shift jogs. Near the Rajwada gate the button becomes Park at Rajwada: the bike goes into the marked two-wheeler bay and you start at the gate, free to walk through the passage into the courtyard. Walk back to the bike and press F again to ride.
- On desktop a keyboard controls panel opens on load; any key closes it and H shows it again.
- Use the Street View link near selected landmarks for a visual comparison. Elsewhere Google Maps opens the approximate rider location.

## Cinematic rendering

The renderer uses ACES filmic tone mapping, warm directional sunlight, sky fill and textured relief. A generated window atlas batches the glazing by city sector. Tree placement checks the full crown against mapped buildings and custom frontage bounds before drawing. On mobile, open the ride menu to change destinations or go full screen.

## Geography and reuse

Street and building data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright). city.json is distributed under ODbL. Download the three extracts as [raw.json](https://api.openstreetmap.org/api/0.6/map.json?bbox=75.849,22.714,75.862,22.723), [east.json](https://api.openstreetmap.org/api/0.6/map.json?bbox=75.861,22.716,75.879,22.726) and [pal.json](https://api.openstreetmap.org/api/0.6/map.json?bbox=75.878,22.718,75.897,22.730), then run `node extract.cjs` followed by `python clear_roads.py` with Shapely 2 installed. Coordinates are approximate metres east and south from 22.718 N, 75.855 E. Route anchors use the current map snapshot and may require updating after OSM edits.

See [Rajwada map coverage](RAJWADA-DATA.md) for the 2 km expansion, shop pins and regeneration steps. Zoom in on the full map for shop labels.

Use **Go to** for Gopal Mandir Road, Bakshi Gali, East market or North market. See [street references](RAJWADA.md) for the individual viewpoints and modelling limits.

The palace, garden, several shopfronts, Regal and Treasure Island were modelled using local references. Frontage widths, signs and tenant positions are approximate. Commercial names reflect visible historical signage, not a current business directory. Buildings outside these areas are procedural.

The tour uses a scripted path. Manual riding checks nearby walls, moving vehicles, people and parked scooters, and allows riding on paved areas. Traffic uses scripted lanes, with simplified stopping and no full intersection simulation. The game is for exploration, not navigation.

## Streaming the rest of Indore

Beyond the hand-built 2 km around Rajwada, the game streams the rest of Indore (about 17 x 17 km) as you ride. `python stream_tiles.py` cuts OpenStreetMap buildings, roads and named shops, plus Microsoft footprints for buildings OSM lacks, into 400 m tiles in `tiles/`. The site serves these static files itself, so there is no map API, key or running cost. Tiles within about 750 m load one per frame. Tiles beyond about 1.2 km are removed together with their collision.

Streamed areas use real positions, outlines, roads and shop names. Facades come from the same generator as the base map. No open dataset records how Indore's walls actually look. Almost every Indore building in OSM is tagged only `building=yes`, so the game infers each streamed building's use from the map around it. Walls facing a road at least 7 m wide get ground-floor shops with shutters, signboards and an awning. A named temple, school, hospital or shop inside an outline sets its colour and style. Outlines over 2,500 m² away from main roads become single-storey industrial sheds. Mapillary street photos were checked as a facade source, but Indore has only about 1,100, all from 2016 to 2018.

Heights, everywhere in the game, use OSM storey counts where mapped. Otherwise they use measured heights from the DLR World Settlement Footprint 3D (CC BY 4.0). That dataset gives the average building height in each 90 m cell, so the game varies each building by up to one storey around its cell's average. `python heights.py` reads only the Indore window of the global file into `heights.json` (about 42 KB) and needs `rasterio`. Cells with no measured buildings fall back to a random estimate of one to three storeys.

## Build and tests

Run `npm run build` for the static production files in `dist`. Vercel builds them on deployment.

With the server running and Python Playwright and Edge installed, use `python check.py` for screenshots, `python verify.py` for the tour and control checks and `python audit.py` for road clearance on mapped roads at least four metres wide.

See the [credits and contribution page](https://indore-city-ride.vercel.app/credits/) for the project, data sources and links to contribute.

## License

Original code is MIT licensed. See [credits and data terms](CREDITS.md) for map data and asset licenses.
