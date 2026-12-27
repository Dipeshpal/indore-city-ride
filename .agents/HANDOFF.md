# Indore City Ride handoff

Updated 26 December 2026. Read [project context](PROJECT-CONTEXT.md), [rules](../AGENTS.md),
CONTRIBUTING.md and RAJWADA-DATA.md first. Verify local and remote state before resuming.

## State

- Repo https://github.com/Dipeshpal/indore-city-ride, live at https://indore-city-ride.vercel.app/.
  Vercel deploys `main`. A preview deployment alone does not update production.
- All of Indore streams as 400 m tiles from `tiles/`, baked by `stream_tiles.py`.
- Visual target: **2. Cinematic Realism**, [the chosen panel](references/cinematic-realism.svg).
  Never present concept art as a game screenshot.
- The building editor was removed on purpose. Corrections come only through GitHub.
- The owner asks for merged work: focused branches, PRs, all checks green, then
  `gh pr merge N --merge --admin`. Run `gh pr checks N` without a pipe, so that its
  exit code counts.

## How a landmark is added

1. Find the mapped outline and look at aerial, Street View and Commons photos. Do not
   commit imagery. If the outside was never seen, do not invent a front.
2. Write a module that exports any of these, and add it to `PLACES` in ride.js and to
   the list in build.cjs:
   - `MODELS`: `{ at, draw }`, drawn instead of the tile building that holds the point `at`.
   - `REPLACES`: points in hand-built outlines (city.json, expansion.json) to leave out.
   - `SCENES`: `{ at, draw, trees, lawns }`, scenery owned by the tile that holds `at`.
   - `bare` in a scene lists areas where baked trees are left out, `waters` adds lakes.
   - `mandir(x, z)`: true on floors kept for walkers.
3. Use `tools(k, signs).front(a, b)`: a wall from a to b, left to right as seen from
   outside, with `box`, `panel`, `sheet`, `arch`, `board` and `at`. `k.clear(x, z, r)`
   tells whether a prop keeps lanes free; only scenes receive it, models do not.
4. Add an arrival spot to `VIEWS`, a name to `KNOWN`, a stamp to `PLACES` in passport.js,
   night light to floodlight.js, and a source table to RAJWADA-DATA.md.
5. Audit the lanes around it, then run the checks below.

## Modules

| File | What it does |
|---|---|
| flyovers.js, railway.js, metro.js, airport.js | Decks, trains with gates, metro, aircraft |
| citadel, lalbagh, annapurna, khajrana, gandhihall, stadium, chappan, shrines, junction, zoo, museum, park, hanuman, bijasan, sirpur, kingedward, nehru, busstand, mgm, holkarcollege, iskcon, vijaynagar (.js) | Landmarks |
| festival.js, weather.js, park.js `leisure`, sirpur.js `sanctuary` | Moving things that are built on the first visit and hidden when far |
| officer.js, sarafa.js, floodlight.js, weather.js, daylight.js, festival.js | Dancing officer, night market, façade light, rain, sun and lamps, Gair and Diwali |
| mirror.js | Second view from below for wet streets, lakes and the river, and rain puddles (`reflective`) |
| shafts.js | Sun shafts through the shadow map and halos of street lamps, half size |
| particles.js | One pool for wheel dust, spray, exhaust and leaves: `bits.emit(kind, …)` |
| people.js | Clothes and figures of the pedestrians, six meshes each |
| garage.js | Vehicles of the player: `RIDES` holds speed, steering, size and camera of each. `ride.now` is the one in use |
| passport.js, navigate.js, delivery.js, fares.js, postcard.js | Stamp book, directions over `routes.json`, Poha Express, auto-rickshaw fares, postcards |

## Checks

`npm start` serves 127.0.0.1:5185. Then `python verify.py`, `python audit.py`
(`AUDIT_ALL=1` for every place and flyover), `python speed.py http://127.0.0.1:5186/`
against a served `dist`, and `npm run build`. The full bake takes about four minutes and
needs the packages listed in open_data.py. Run graphics-heavy checks one at a time.

## Loading

`npm run build` writes preload hints for every module, the data files and, on phones, the
half-size textures and sky made by `textures.py`. The split must match `quality()` in
post.js. The title screen stays until the main shaders are built (`compileAsync`).

## Light and quality levels

daylight.js filters the sky of the hour into `scene.environment` (`relight`) after a visible
change. Only `high` has blurred shadows (`softShadows`, patches a three.js shader and warns in
the console when that no longer fits), light shafts, the street mirror and lacquered car paint.
Phones (`med`) keep puddles, particles, sky light and colour grading by hour and weather
(`MOODS` in post.js). The mirror adds 6 to 8 ms on an Intel Arc, so it runs only in rain or
near water, and every second frame when frames take over 22 ms.

## Memory

Static geometry goes through `pack()` in buffers.js: small number types, and no copy in main
memory after upload. Do not read or change such geometry later. ride.js reloads the page when
the browser restores a lost graphics context.

## Open ideas

- No usable outside view was found for White Church, Daly College, M.Y. Hospital and
  the High Court.
- Geeta Bhawan Temple also has no outside view. Photos by the owner would help.
- River bridges, the Manik Bagh side arm and the Shastri side arm are still level.
- The rooms inside Lal Bagh Palace and Kanch Mandir are not modelled.
- The touch controls have only been tested on emulated phones. Firefox runs everything. In
  Playwright's WebKit for Windows all code and shaders load, but that build blanks any WebGL
  canvas that is resized, even in a five-line page, so it says nothing about rotating a real
  iPhone. Try one, and the postcard, which resizes the canvas for a moment.
