# Indore City Ride

[Play in your browser](https://indore-city-ride.vercel.app/) ? [Contributing](CONTRIBUTING.md)

All pictures are from the game.

<table>
<tr><td><img src="docs/views/rajwada.jpg" alt="Rajwada" width="280"><br>Rajwada</td><td><img src="docs/views/rajwada-night.jpg" alt="Rajwada after dark" width="280"><br>Rajwada after dark</td><td><img src="docs/views/gair.jpg" alt="Rangpanchami Gair" width="280"><br>Rangpanchami Gair</td></tr>
<tr><td><img src="docs/views/sarafa.jpg" alt="Sarafa night market" width="280"><br>Sarafa night market</td><td><img src="docs/views/khajrana.jpg" alt="Khajrana Ganesh Temple" width="280"><br>Khajrana Ganesh Temple</td><td><img src="docs/views/lalbagh.jpg" alt="Lal Bagh Palace" width="280"><br>Lal Bagh Palace</td></tr>
<tr><td><img src="docs/views/temple.jpg" alt="Ranjeet Hanuman Temple" width="280"><br>Ranjeet Hanuman Temple</td><td><img src="docs/views/chappan.jpg" alt="Chappan Dukan" width="280"><br>Chappan Dukan</td><td><img src="docs/views/annapurna.jpg" alt="Annapurna Temple" width="280"><br>Annapurna Temple</td></tr>
<tr><td><img src="docs/views/stadium.jpg" alt="Holkar Stadium" width="280"><br>Holkar Stadium</td><td><img src="docs/views/citadel.jpg" alt="Phoenix Citadel" width="280"><br>Phoenix Citadel</td></tr>
<tr><td><img src="docs/views/fountain.jpg" alt="Regional Park" width="280"><br>Regional Park</td><td><img src="docs/views/diwali.jpg" alt="Diwali on MG Marg" width="280"><br>Diwali on MG Marg</td><td><img src="docs/views/monsoon.jpg" alt="Monsoon at Regal" width="280"><br>Monsoon at Regal</td></tr>
<tr><td><img src="docs/views/bijasan.jpg" alt="Stalls at Bijasan Tekri" width="280"><br>Stalls at Bijasan Tekri</td><td><img src="docs/views/kites.jpg" alt="Makar Sankranti at the Chhatris" width="280"><br>Makar Sankranti at the Chhatris</td><td><img src="docs/views/junction.jpg" alt="Indore Junction" width="280"><br>Indore Junction</td></tr>
<tr><td><img src="docs/views/kingedward.jpg" alt="King Edward Medical School" width="280"><br>King Edward Medical School</td><td><img src="docs/views/busstand.jpg" alt="Sarwate Bus Stand" width="280"><br>Sarwate Bus Stand</td><td><img src="docs/views/nehru.jpg" alt="Nehru Stadium" width="280"><br>Nehru Stadium</td></tr>
<tr><td><img src="docs/views/mgm.jpg" alt="M.G.M. Medical College" width="280"><br>M.G.M. Medical College</td><td><img src="docs/views/holkarcollege.jpg" alt="Holkar Science College" width="280"><br>Holkar Science College</td><td><img src="docs/views/iskcon.jpg" alt="ISKCON Temple" width="280"><br>ISKCON Temple</td></tr>
</table>

Run `npm ci` and `npm start` with Node and Python 3 installed. Open http://127.0.0.1:5185. The local server serves Three.js from node_modules.

## Riding

Start tour takes you from Sarafa to Palasia via Rajwada, Krishnapura Chhatris, Mahatma Gandhi Marg, Shastri Flyover and Regal. The speed selector sets the tour pace and manual top speed. Use Go to for individual stops.

Choose **Indore Junction** and head straight through the passage below the clock to reach platform 1. Ride or walk beside the trains and under Shastri Bridge. Approach a ramp to ride on top. Map drops on clear platforms and tracks stay at ground level. Trains and closed gates still block movement.

- WASD or arrows to ride. Space brakes. The default limit is 60 km/h. Hold W or the up arrow to accelerate. Shift boosts to 100 km/h. Steering or pedalling takes over from the tour.
- In chase view the rear lights brighten when you brake. Motor vehicles flash an amber indicator during turns. Around Rajwada, the bike responds to utility covers and asphalt repairs. These street details are illustrative. Reduced motion disables the bounce.
- In the ride menu or desktop More, choose Graphics to restart with a different preset. Auto picks a preset for the device. Ultra uses High effects with a higher render resolution and is intended for powerful devices. Battery saver caps the game at 30 FPS without restarting. Both settings are saved locally.
- Click the view to look around with the mouse alone. Then the left button rings the bell, the right button zooms, the wheel changes the radio station and Esc frees the mouse. Dragging works too. On foot with a captured mouse, W, A, S and D follow the camera. Hold C to look behind.
- On touch screens a sideways swipe drags the scene. Up and down is inverted for mouse and touch: drag down to look up. Release for automatic centering or press C. The camera starts centered behind the rider. V cycles through aerial, first person and chase views. R returns to Rajwada.
- Press X, or use the vehicle menu, to change between the bicycle, a scooter, a motorbike and an auto-rickshaw. Each has its own speed, steering, size, engine sound and horn. With boost they reach 100, 110, 120 and 80 km/h. These values are set for play. The game remembers your choice, and `?ride=auto` in a link picks one.
- Auto fares: in the auto-rickshaw press Auto fares. Drive to the people waiting at the kerb, stop to let them in, and stop again at their landmark. The meter runs with the distance, and a ride without knocks earns a tip. The rates are made up, and the earnings stay in your browser.
- With a mouse, the buttons fade while you ride and come back when you move it.
- The side map turns with the view and shows landmarks, the route and north. Press Z to make it bigger. Click it or press M for the full route. North is up. Gold indicates the tour and mint marks your heading.
- Press E for the bell or horn. Engines, horns, voices and birds sound from where they are. Sound starts on interaction and can be muted.
- Nearby pedestrians occasionally speak Indori slang. Male and female speakers take turns when both are nearby. The game looks for matching Hindi voices, then English voices reading Roman Hindi with captions. Devices with one voice use pitch changes where supported. Mute street sound to silence pedestrians independently of the radio.
- Live Indian radio starts on the first tap or key unless you previously turned it off. T toggles playback. Q or N skips stations. If the browser needs another tap, choose **Radio: play**. **Radio: retry** reconnects after a failure. The browser caches Radio Browser station metadata for six hours and streams directly from the broadcaster.
- The time menu follows the real sun in Indore (Indian time) or stays at morning, afternoon, sunset or night. Add `?time=night` to a link to share one.
- People and vehicles make room for you, brake or honk. Glancing off a wall scrapes along it; a fast square hit throws you off the bike for two seconds.
- After dark, Rajwada changes colour storey by storey as it does in reality, and other landmarks are floodlit. Pick Night in the menu to see it.
- Sarafa turns into its night food market after dark: some seventy stalls with steaming pans under strings of bulbs.
- Poha Express: press Deliver food, collect an order at Chappan Dukan or Sarafa and bring it to a landmark while it is hot. Tips are better the faster you are.
- Postcard (K, or Postcard in the menu): turns the view into a picture postcard with the place and date, to save or share.
- Festivals: pick Rangpanchami Gair to see powder trucks and dancers fill Rajwada Square, or Diwali for strings of lights, clay lamps, a rangoli at the palace gate and, after dark, fireworks over the whole city. Makar Sankranti fills the sky with kites, by itself from 13 to 15 January. Links work too: `?festival=diwali&time=night`.
- Weather: switch to monsoon rain in the menu. Roads get wet and shiny, people open umbrellas, and it thunders now and then.
- Indore Darshan: open the stamp book (P, or Stamps in the menu) and collect a stamp at each of 29 landmarks. "Ride" gives directions over real roads: arrows on the road, the next turn in a banner and a line on the map. Press Auto in the banner (O) to let the bicycle ride there by itself; steer or brake to take over. "Jump" takes you there at once, "Surprise me" picks a landmark you have not seen, and "Auto tour" rides from one landmark to the next by itself until you take over. Stamps and the distance ridden stay in your browser.
- You can ride on any open ground. Buildings, walls, water and the flyover sides stop the bike, and the palace is for walking.
- On phones, tap the gamepad between the controls to choose Classic (both arrows on the left), Split arrows, Left joystick or Right joystick. Classic is the default. Your choice is saved on this device and adapts to portrait and landscape.
- Tap Ride to cruise, Coast to roll or Brake to stop. Drag the joystick to steer, push up to cruise and pull down to brake. The first driving gesture requests fullscreen where supported. Desktop settings are under More.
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

The tour uses a scripted path. Manual riding checks nearby walls, moving vehicles, people and parked scooters, and allows riding on open ground. Traffic follows scripted lanes and swerves or stops for the rider and no full intersection simulation. The game is for exploration, not navigation.

## Streaming the rest of Indore

No building outside the hand-built 2 km around Rajwada is modelled by hand. `python stream_tiles.py` bakes free open data into 400 m tiles covering the whole municipal area (about 17 x 17 km), and the game turns them into buildings as you ride. The site serves these static files itself, so there is no map API, key or running cost.

| Data | Used for |
|---|---|
| [Overture Maps](https://overturemaps.org/) buildings (OpenStreetMap, Google Open Buildings, Microsoft) | 335,000 outlines |
| [Google Open Buildings 2.5D Temporal](https://sites.research.google/gr/open-buildings/temporal/) | Height of each building |
| Overture Maps places | 10,000 shop and institution names |
| [Meta and WRI canopy height](https://registry.opendata.aws/dataforgood-fb-forestsv2/) | Position and height of 190,000 trees |
| [ESA WorldCover Sentinel-2 composite](https://esa-worldcover.org/) | Roof colour of buildings over 150 m2 |
| OpenStreetMap | Roads, parks, lakes, place positions |

`open_data.py` downloads and samples the sources (`python -m pip install duckdb rasterio scipy requests "shapely>=2"`) and caches them in `~/.cache/indore-city-ride/open-data`. The tile format is described at the top of `stream_tiles.py`.

`stream_tiles.py` also generates `terrain.json`. After editing water or grass outlines by hand, run `python basins.py` to rebuild the shoreline from the local tiles. Each surface stores an outer ring and any holes. A third coordinate of 1 marks an edge shared with another water mesh so it needs no bank. The shared water height in `water.js` is a gameplay estimate, 2.2 metres below street level.

`kit.js` draws each building from its outline, storeys and one of nine styles (colony, old city, market, tower, basti, industrial, civic, mandir, other worship) read from its size and neighbours. It adds windows, balconies, shutters, signboards, stair heads, water tanks, street poles and wires. Walls within about 750 m load over several frames, and close-up detail is added near the rider.

What is real and what is not: positions, outlines, roads, trees and names come from the data. Heights are satellite estimates, close for tall buildings and within about a storey for most low ones. Wall colours, windows and balconies are invented, because no open dataset records how Indore's walls look. Names can be out of date or on the wrong face of a building.

`roadsides.js` adds kerbs, footpaths, medians with railings and parked two-wheelers along the main roads of the whole city. They follow rules, not surveys.

Vijay Nagar has modelled landmarks (`vijaynagar.js`: C21, Malhar and Orbit malls, Mangal City, Radisson Blu, Apollo Premier). `metro.js` runs trains on the elevated Yellow Line across the city. `khajrana.js` models Khajrana Ganesh Temple with its court, prasad stalls and gates, and the surroundings of Bengali Square. Park the bike and walk into the temple hall. `citadel.js` models Phoenix Citadel mall with its garden, and `lalbagh.js` Lal Bagh Palace with its gate, avenue and garden. `annapurna.js` models Annapurna Temple: ride between the elephants, then park and walk into the hall. In the old city, `gandhihall.js`, `stadium.js` (ride onto the pitch through the gaps between the stands), `chappan.js` and `shrines.js` model Gandhi Hall, Holkar Stadium, Chappan Dukan, Bada Ganpati and Kanch Mandir. `kingedward.js`, `nehru.js` (ride onto the field from the north or the south-east) and `busstand.js` model King Edward Medical School, Nehru Stadium and Sarwate Bus Stand. `mgm.js`, `holkarcollege.js` and `iskcon.js` model M.G.M. Medical College, Holkar Science College and ISKCON Temple at Nipania. `railway.js` runs trains on the mapped lines: watch for closing gates at level crossings, and see the next arrival on the street sign at Indore Junction (`junction.js`). `airport.js` builds Indore Airport, where aircraft land and take off over the city. `zoo.js` builds Indore Zoo with animals that walk about, along the footpath from the gate. `museum.js` models the Central Museum with stone sculptures in its court. `sirpur.js` brings birds to Sirpur Lake: ride the bank between its two waters. `bijasan.js` models Bijasan Tekri near the airport with its temple, scarf stalls and round lake. `hanuman.js` models Ranjeet Hanuman Temple with its carved hall, which you can walk into. `park.js` builds Regional Park on Pipliyapala lake: ride through the hedge maze, watch the boats, and come after dark for the musical fountain. `officer.js` puts a dancing traffic officer at High Court Square, an invented figure in tribute to Indore's traffic police: stop close by for a salute. `flyovers.js` raises flyovers and railway overbridges at 24 places across the city: ride over them, or pass below. See [sources and limits](RAJWADA-DATA.md).

### Correcting a building

Buildings cannot be edited on the site. To correct one, open a pull request that adds a record to `corrections.json`; it goes live once the owner merges it:

```json
[{ "x": -2445.7, "z": 2592, "storeys": 6, "style": "market", "color": "#a9c6dd", "name": "Example Store" }]
```

`x` and `z` are any point inside the building in game metres. Corrections survive a new data bake.

## Build and tests

Run `npm run build` for the static production files in `dist`. Vercel builds them on deployment.

With the server running and Python Playwright and Edge installed, use `python check.py` for screenshots, `python verify.py` for the tour and control checks and `python audit.py` for road clearance on mapped roads at least four metres wide.

See the [credits and contribution page](https://indore-city-ride.vercel.app/credits/) for the project, data sources and links to contribute.

## License

Original code is MIT licensed. See [credits and data terms](CREDITS.md) for map data and asset licenses.
