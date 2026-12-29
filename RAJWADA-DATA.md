# Rajwada map coverage

**Go to → Mapped shops** lists the named records alphabetically. Selecting one places the bike on a nearby accessible street. The Bombay Boot House marker uses the Kothari Market record. Its sign is fitted to the north wall of the mapped building, with the exact entrance unverified.

The [extension](./expansion.json) uses [OpenStreetMap](https://www.openstreetmap.org/copyright) data retrieved on 23 December 2026 (India time). It samples nine adjoining rectangles between 75.834° and 75.876° E and 22.699° and 22.738° N. Distances use the game's local metre projection with a 2,000 m radius around the palace gate at (15, −46.4). Complete roads and building outlines crossing the perimeter can extend outside the circle.

## Novelty Market, Jail Road

Modelled from the December 2026 Street View panorama rL8bgzOXLlzwb8gsb1UdZQ at 22.72058, 75.86160 (4 Jail Rd), looking east. The market occupies the west frontage of the mapped footprint from z -286 to -273, facing the unnamed 7 m OSM way that is Jail Road. Verified from the photo: bilingual fascia "नॉवेल्टी मार्केट / Novelty Market", "Mobile Time & Electronics", blue parking sign, shuttered ground-floor shops and a painted shrine at the south end. Estimated: storey heights (about 3.3 m), six bay widths, upper-floor grilles. Other shop names visible only partially are left unnamed.

## MG Marg storefronts and corrected pins

Positions come from the Google Maps place records (the `!3d/!4d` place coordinates), checked on 23 December 2026. Facades come from dated public photos on each place page. Model coordinates use x = (lon − 75.855) × 102700, z = (22.718 − lat) × 111000. Storey counts replace the random height only for the footprint edge named in `storefronts.js`.

| Place | Maps point | Model point | Photo | Modelled | Uncertain |
|---|---|---|---|---|---|
| Ganesh Cap Mart | 22.71897, 75.85619 | 123, -108 | Dec 2022 | Four storeys of grey ACP, glass ground floor, maroon awning, "गणेश कैप मार्ट" and red GCM boards on the long west face of footprint 1473 | Which face carries the main board; the photo is at night |
| Hira Lassi | 22.71983, 75.85976 | 488, -203 | Mar 2024 | Brown fascia "हीरा लस्सी", red menu strip, open seating bays, white-railed first-floor terrace on the MG Marg face | Pin was at 806, -109 (about 320 m away) and is moved; the footprint is a large mapped block, set to two storeys |
| Kothari Market | 22.71990, 75.86213 | 732, -212 | Mar 2022 | Two-storey shop row on MG Marg, awnings, terrace railing, boards for Jockey, VIP, American Tourister and Jain & Sons | Pin was at 773, -135 (about 80 m off MG Marg) and is moved; board order along the row is approximate; other boards were not legible |
| Monica Galaxy | 22.72085, 75.87358 | 1906, -310 | Nov 2018 | Black fascia with yellow "MONICA GALAXY", white menu band, lit glass ground floor on both corner faces | Upper storeys and height |
| Gujarati Girls School (Shri K. B. Patel) | 22.71758, 75.86638 | 1168, 47 | Sep 2019 | Sign and pin moved only | No mapped footprint at the point, so no building was added |

Not changed: the Regal police office (no reliable place record found) and Bombay Boot House (the OSM node at 768, -170 and the Maps record of "New Bombay Boot House" at 769, -144 may be different shops). The rest of the 2 km circle still uses OSM footprints with estimated heights and generic frontages.

## Vijay Nagar

`vijaynagar.js` draws five landmarks on their mapped outlines. Fronts were read from Google Street View of October 2025, viewed on 25 December 2026. No imagery is stored.

| Building | Viewpoint | Read from the photo | Uncertain |
|---|---|---|---|
| C21 Mall | 22.74395, 75.89318 | Tan cladding over dark shop glass, black screen, blue entrance arch, boards for Trends, max, Lifestyle, DMart and INOX | Height (22.5 m), rear and east walls |
| Malhar Mega Mall | 22.74467, 75.89340 | Tan block, lift tower, Rajhans Cinemas board, red corner, walkway to C21 | Exact walkway position |
| Orbit Mall | 22.74555, 75.89369 | Blue glass between grey-blue bays, yellow centre frame and roof hooks | Shares one mapped outline with Malhar, split by eye |
| Mangal City | 22.75218, 75.89576 | White wing, waving blue glass, white ribs, red shop band, yellow roof sign | Order of shop boards, hotel wing |
| Radisson Blu | 22.74933, 75.90333 | Sand-coloured slab with square windows and a dark crown | Slab position on its podium |
| Apollo Premier | 22.75056, 75.89611 | Stepped floors with ribbon glazing | Floor count, estimated from measured height |

Sayaji Hotel, WOW Crest and Medanta Hospital use the ordinary generator with a colour and name in `corrections.json`.

## Khajrana Ganesh Temple and Bengali Square

`khajrana.js` draws the temple court and Bengali Square; `flyovers.js` draws the raised decks. Positions come from OpenStreetMap, checked against aerial photos. Shapes and colours were read from Google Street View, visitors' panoramas there and Wikimedia Commons photos, viewed on 25 December 2026. No imagery is stored.

| Subject | Viewpoint and date | Read from the photo | Uncertain |
|---|---|---|---|
| Hall and spires | 22.73111, 75.90830 (2017), 22.73103, 75.90852 (2023), Commons `Khajrana Ganesh Temple.jpg` | White pillared hall on a low floor, three banded spires with framed figures, gilded finials, red pennants | Heights, plan of the shrines, which shrine is on each side, the look of the idol |
| Lamp tower, arcade, domed shrine, colonnade | 22.73103, 75.90852 (2023), Commons `Khajrana Ganesh Mandir.jpg` | Tapering beige tower with niches, painted arches with pots, bell dome, white scalloped colonnade | Exact spots (about 5 m), height of the tower |
| Court | Aerial photo, 22.73095, 75.90869 (2017) | Red and grey paving, round mosaics, round fountain with blue tiles | Paving pattern |
| Prasad stalls | 22.73102, 75.90888 (2018) | Continuous stalls with sloping counters, marble walk with a red border | Stall names: the boards only say what is sold |
| Painted walls | 22.73165, 75.90800 and 22.73028, 75.90774 (2023 to 2025) | Coloured panels on Ganeshpuri Main Road, maroon panels at the entrance | The paintings themselves are simplified to flowers |
| Road gateway | 22.73158, 75.90262 (October 2025), seen from the flyover | Red sandstone towers, long beam, stepped gable with a flag | Lettering, height |
| Khajrana flyover | 22.73102, 75.90276 (December 2025) | Two separate decks, brown wave on the outside, yellow and black inside | Deck height (6.6 m) and ramp length (150 m) |
| Bengali Square flyover | 22.72005, 75.90639 (December 2025) | Beige sides, blue rail, piers painted in bright colours | As above, and which pier has which colour |

The statue of Madhavrao Scindia stands at its mapped point; no close photo was found, so its shape is generic. Signals, masts and crossings follow the junction layout, not a survey. The ring road metro line is only proposed in OpenStreetMap and is not drawn.

Bridges raised as flyovers are listed in `FLYOVERS` in `stream_tiles.py`: 46 decks at 24 places, chosen because OpenStreetMap shows a road or railway passing below. Names come from the map; where it has none, the crossing road or "Railway Overbridge" is used. Each deck is cut where it parts from the street beside it. A lane crossing close to the foot moves the foot, or makes a short ramp steeper. Lanes mapped inside a ramp are shifted beside it. Apart from Khajrana and Bengali Square all decks share one plain concrete design, which is not taken from photos. Widths are fitted to the space between the mapped lines. River bridges, the Manik Bagh side arm and the Shastri side arm are still level.

## Phoenix Citadel

`citadel.js` draws the mall on its OpenStreetMap outline. Viewed on 26 December 2026; no imagery is stored.

| Subject | Viewpoint and date | Read from the photo | Uncertain |
|---|---|---|---|
| West front | 22.74625, 75.93442 and 22.74697, 75.93445 (December 2022) | Vaulted porch with a fan window, palm-relief panels, higher round corner towers, column pairs with balconies, INOX boards | Heights (12.5 m walls, 16.8 m towers) are scaled from the photo |
| South front | 22.74454, 75.93595 (December 2025) | Framed bays with carved screens, pillared porch, shop boards on the corner tower | Which shop has which board |
| Roof | Aerial photo | Three domes, vaulted hall, ring of barrel skylights, parking deck to the north | Dome height |
| Garden | Aerial photo | Two long pools, three red courts, drop-off lane below the porch | Planting, pots and lamps are placed freely |

The east and north sides were not seen from the street and are plain. The mall cannot be entered.

## Lal Bagh Palace

`lalbagh.js` draws the palace, its forecourt, the south garden, the gate and the avenue. Viewed on 26 December 2026; no imagery is stored.

| Subject | Source and date | Read from the photo | Uncertain |
|---|---|---|---|
| North front | Commons `Lalbagh palace, Indore.jpg` (2018), `Lalbagh Palace, Indore.jpg` (2016) | Cream walls on a brown plinth, brown window awnings, dark curved canopy, three dark windows above, stepped attic, red paving with yellow lines | Heights (11.8 m to the parapet) are scaled from the photo |
| Side and portico | Commons `Nehru Kendra Lalbagh Palace ... 2.jpg` (2016) | Pilasters, pillared verandas, steps with balustrades, columned portico | Position of the verandas along the side; the east side repeats the west |
| Roof and south garden | Aerial photo | Raised rooms, long glazed ridge, round pool with eight paths | Heights, look of the fountain |
| Gate | 22.70534, 75.84683 (November 2025) | Two tall and two lower stone pillars with urns, lions before the tall ones | Heights, how far back it stands (about 60 m), pattern of the ironwork |

The rooms inside are not modelled.

## Annapurna Temple

`annapurna.js` draws the gate on Annapurna Road, the marble temple and the Ved Mandir. Viewed on 26 December 2026; no imagery is stored.

| Subject | Source and date | Read from the photo | Uncertain |
|---|---|---|---|
| Gate | Commons `010272 Annapurna Temple Indore MP 01.jpg` (2021), `Annapurna temple (42238).jpg` (2025); 22.69029, 75.83756 (October 2025) | Four grey elephants with green caparisons, deep slab, three stepped towers full of figures, painted middle strip, wings with coloured figures above yellow-roofed stalls | Heights (about 14 m), number and identity of the figures |
| Marble temple | Aerial photo; panorama at 22.69017, 75.83818 (April 2024) | Pillared hall with cusped arches, inlaid floor and jali railing; eight-sided stepped roof; round pool to the west | Spire height (81 ft in the [Free Press Journal](https://www.freepressjournal.in/indore/indore-40000-cubic-ft-of-white-marble-being-used-to-construct-new-annapurna-temple)), layout of the shrine, look of the idols |
| Ved Mandir | Commons `... 03.jpg` (2021) and a panorama of 2018 | Three storeys, niches with painted figures, three small towers | Number of windows |

The older shrine that stood here until the marble temple opened is not drawn. Stall names only say what is sold.

## Gandhi Hall, Holkar Stadium, Chappan Dukan, Bada Ganpati and Kanch Mandir

These stand on the hand-built map; `REPLACES` in each module names the mapped outlines they stand in for. Viewed on 26 December 2026; no imagery is stored.

| Subject | Source and date | Read from the photo | Uncertain |
|---|---|---|---|
| Gandhi Hall (`gandhihall.js`) | Commons `Gandhi hall indore.jpg` (2022), `Image 0217 (Indore).png` and `Image 0216 (Indore).jpg` (2016) | Red sandstone, scalloped arcade with a terrace, four domed corner towers, clock tower with turrets, open porch | Heights; the north side was not seen. The clock shows the current time in Indore |
| Holkar Stadium (`stadium.js`) | Aerial photo, Commons `Maharani Usha Raje Cricket Stadium Indore - panoramio.jpg` (2010) | Four blocks of stands with different roofs, yellow, blue and white seats, floodlight masts | Heights, seat pattern, number and place of masts. The match and the score are invented |
| Chappan Dukan (`chappan.js`) | Aerial photo; 22.72350, 75.88476 (November 2025) and 22.72474, 75.88436 (December 2022) | Two rows, blue sails over the walk, planters, letters and bollards at the MG Road end | Which unit each eatery has, the menus and the gate |
| Bada Ganpati (`shrines.js`) | 22.72070, 75.84178 (December 2026), Commons `BadaGanpatiMandir Indore.jpg` (2016) | Red front with blue murals and the name, pink spire with coloured ribs, orange idol with yellow robes and a silver crown | The front is drawn open so that the idol can be seen from the road; the real one is largely closed. Idol about 7 m |
| Kanch Mandir (`shrines.js`) | 22.71636, 75.84906 (December 2026), Commons `Kanch Mandir, Indore.jpg` (2013) | Three fan arches, arched balconies, curved eave, triple kiosk on the roof | Heights; the mirrored rooms inside are not modelled |

## Railway and Indore Junction

For gameplay the station has an estimated eight-metre passage under the clock. Test from (1424, 132) facing west toward platform 1. Shastri uses the two existing carriageways in city.json with the same estimated heights as the visible road. Test the lower route from (1350, −163) facing north across both spans.

`railway.js` draws 95 km of broad-gauge track, five stations and nine level crossings from OpenStreetMap; `junction.js` draws Indore Junction. Viewed on 26 December 2026; no imagery is stored.

| Subject | Source and date | Read from the photo | Uncertain |
|---|---|---|---|
| Entrance block | Commons `Indore Railway Station.jpg` (2019), `Indore Junction entrance (2).jpg` (2012) | Cream walls with maroon lines, glass corners, three-part window, ribbed canopy, clock between the Hindi and English names | Heights and the length of the wings. The station is being rebuilt, so today's front may differ |
| Platforms and footbridges | Mapped platforms 1 to 4; aerial photo | Sheet roofs, two covered footbridges | Drawn 0.5 m high so that visitors can step up; stalls and benches are placed freely |
| Name boards | Commons `Indore Junction - Stationboard.jpg` (2012) | Yellow boards with black letters | |

The timetable is invented: a train every five minutes each way, towards Khandwa and from Mhow to Dewas or Ujjain. Offsets were chosen so that no two trains meet on single track. Engines, coaches, masts and gates are typical shapes. Roads that pass below or above the line in the map get no gate.

## Indore Airport

`airport.js` draws runway 07/25, taxiways, aprons and stands from OpenStreetMap, the terminal and the aircraft. Viewed on 26 December 2026; no imagery is stored.

| Subject | Source and date | Read from the photo | Uncertain |
|---|---|---|---|
| Terminal, apron side | Commons `Indore Airport Terminal.png` and `Indore Airport Terminal 16 5 2018.jpg` | Row of shallow arched roofs on raking struts, dark glass with lighter panes, white band above red brick, blue name boards | Heights, number of arches (nine, counted on the aerial photo) |
| Road side | Aerial photo only | Roof overhang | Doors, canopy and lettering |
| Aircraft | None | Plain airliners without airline marks | Their timetable is invented: two take turns to land from the east, taxi, wait at stand 1 and leave to the west |

The real airfield is closed to the public; the game leaves it open to riders.

## Indore Zoo

`zoo.js` draws the Kamla Nehru Prani Sangrahalaya inside its mapped outline. Viewed on 26 December 2026; no imagery is stored.

| Subject | Source and date | Read from the photo | Uncertain |
|---|---|---|---|
| Gate | Commons `Indore zoo gate.jpg` (2020), panorama at 22.70418, 75.87779 (February 2021) | Sloping cream towers, brown beam with Hindi and English names and animal cut-outs, round fountain | Heights, exact position (a few metres) |
| Aviary | Aerial photo, panorama at 22.70275, 75.87836 (September 2022) | Netted cage on green posts, red path with yellow flowers, tall grass | Round here, about square in reality |
| Enclosures | None | | Placed on open spots along the mapped footpath. Which animals live there, and where, is a guess |

## Central Museum

`museum.js` draws the museum on A.B. Road on its mapped outline. Viewed on 26 December 2026; no imagery is stored.

| Subject | Source and date | Read from the photo | Uncertain |
|---|---|---|---|
| Entrance | Panorama at 22.70561, 75.87894 (November 2025) | Tall cream hall, deep eaves on brackets, red horseshoe frame round a pierced screen, slit windows, red porch, blue board in Hindi and English | Heights, the doors behind the porch |
| Galleries and court | Aerial photo, same panorama | Lower wings round an inner court, round fountain in the forecourt | Lower windows, sides and back |
| Sculptures | Map label "Open Air Display" | | Free shapes, not copies of pieces in the collection. Their number and places are invented |
| Boundary wall | None | The panorama shows a temporary metal fence | A low wall stands there instead |

## Ranjeet Hanuman Temple

`hanuman.js` draws the temple in Gumasta Nagar. Its hall stands on a mapped outline that the shop directory labels as a bank; visitors' panoramas inside that outline show the temple. Viewed on 26 December 2026; no imagery is stored.

| Subject | Source and date | Read from the photo | Uncertain |
|---|---|---|---|
| Hall | Panorama at 22.70037, 75.83579 (February 2023) | Carved sandstone pillars with brackets, scalloped arches, moulded ceiling, marble floor with red lines, steel railings, shrine in the west wall below an orange board, marigolds | Number and spacing of the pillars, heights |
| Main shrine | None that shows the figure clearly | | Its place, the frame and the figure of Hanuman are free |
| Court | Panoramas at 22.70007, 75.83593 and 22.70006, 75.83572 (February 2023) | Tall trees with orange and white bands and round orange seats, tin-roofed shed, yellow pillar with a lantern, benches, red paving | Exact places. The lamp sign is quoted in part |
| Gate and wall | None | | Invented |
| Shri Datta shrine | Shop directory | Name and outline | Everything else |

## Bijasan Tekri

`bijasan.js` draws the temple of Bijasan Mata, its approach and its lake. Outlines of the temple, the shelter, the deck and the lanes are mapped. Viewed on 26 December 2026; no imagery is stored.

| Subject | Source and date | Read from the photo | Uncertain |
|---|---|---|---|
| Temple hall | Panorama at 22.73036, 75.79838 (September 2017) | Pale carved pillars, scalloped arches, orange beams, strings of bulbs, bells, railings of rings, silver counter with a donation box | Number of pillars, the figures of the goddess, the spire |
| Covered way and stalls | Panorama at 22.73032, 75.79859 (September 2018), street photo at 22.72989, 75.79842 (December 2025) | Curved tin roof on red posts, name in red, striped floor, stalls with red scarves, coloured tarpaulins | Number and order of the stalls |
| Red-roofed shelter | Same panorama, aerial photo | Hipped red roof, yellow valance, open sides, flag | Heights |
| Lake | Aerial photo, panorama at 22.72985, 75.79873 (June 2021) | Round shore with a wall, deck, causeway, round platform with a ringed pole | Shore to about 2 m |

The hill itself is not modelled: the ground is flat.

## Sirpur Lake

`sirpur.js` adds life to Sirpur Lake on Dhar Road, a Ramsar wetland. The shores and the lane between the two waters are mapped and match an aerial photo viewed on 26 December 2026. That great cormorants live here is shown by the Commons photo `Great Cormorant at Sirpur Lake, Indore, Madhya Pradesh.jpg` (February 2020). Egrets, ducks and coots are common on such lakes; their number and places are free. The gate, rails, boards and lookout are invented. The aerial photo shows green plant cover on the eastern water, drawn here as floating leaves.

## King Edward Medical School, Nehru Stadium and Sarwate Bus Stand

Viewed on 27 December 2026; no imagery is stored. Aerial photos are Esri World Imagery.

| Place | Sources | Modelled | Estimated |
|---|---|---|---|
| King Edward Medical School (`kingedward.js`) | Aerial photo, Street View of November 2025 on M.Y. Hospital Road (`CHTPon0w0oHaNXhLllalKw`, `t1FGjS47IwL8X7bWfUs8EQ`), two Commons photos of 2016 | Cross-shaped plan, gable with the great window, spires, carriage porch, painted wall and gate no. 5 | Heights, scaled from the street photos, the number of windows, the west end and the name on the porch |
| Nehru Stadium (`nehru.js`) | Mapped outlines, aerial photo, panorama by a visitor of 2017 at the porch, Street View of November 2025 at gate 7 | Open terraces on three sides, pavilion with ribbed roofs, porch and ramps, painted outer wall | Heights, seat colours, numbers of the other gates, masts, windows. The players are invented |
| Sarwate Bus Stand (`busstand.js`) | Aerial photo, panorama by a visitor of March 2022 | Wedge-shaped terminal, finned tower, red letters on the rising fascia, steps, mural, striped canopies | Heights, the walls towards the bays, bay numbers, coaches and their colours |

The mapped outline of the school lies about ten metres off. Two sight lines from the
street cross at the place that the aerial shows, so the model stands there.

## M.G.M. Medical College, Holkar Science College and ISKCON Temple

Viewed on 27 December 2026; no imagery is stored. Aerial photos are Esri World Imagery.

| Place | Sources | Modelled | Estimated |
|---|---|---|---|
| M.G.M. Medical College (`mgm.js`) | Aerial photo, Street View of November 2025 (`fDALElSzlYr7Bp3T5I8aKw`) | White front with the round window, stepped wings, letters on the roof, pierced wall, railing in the colours of the flag | Heights, the entrance (hidden by plants), the rows of windows, all blocks behind. The bust is plain on purpose |
| Holkar Science College (`holkarcollege.js`) | Mapped outlines, aerial photo, panorama by a visitor of November 2019 | Two cream halls with pilasters and arched windows, green roofs, the arched porch, boundary wall | Heights, number of windows, the fronts of the second hall, the name on the porch |
| ISKCON Temple (`iskcon.js`) | Aerial photo, Street View of October 2025 on the lane (`WJahxPMLgF1npDJarUN5Fg`, `aVlqqnwCrVl-aNXbx2ngQg`) | Street wall with emblem and board, white spire with red bands, three-arched gate, low rooms on the lane | Heights, the sides of the shrine, stall, flags. The new temple is known only from above, so its walls stay bare concrete |

Geeta Bhawan has no view of its outside in Street View, only rooms of clinics nearby, so it
keeps its plain blocks.

## Regional Park

`park.js` draws the park on Pipliyapala lake. The lake, paths and buildings are mapped. Viewed on 26 December 2026; no imagery is stored.

| Subject | Source and date | Read from the photo | Uncertain |
|---|---|---|---|
| Painted wall | Panorama at 22.67885, 75.85580 (October 2025) | Orange, yellow, green, pink and blue bands, red coping, barred openings in coloured frames, lettering about Swachh Survekshan | Length and spacing. The words are our own |
| Entrance | Aerial photo | Leaf-shaped shade sail with ribs, zigzag paving, pink building | Heights, name board |
| Walk and plaza | Aerial photo, mapped path | Framed pools and beds beside the path, squares laid cornerwise, small shelters | Depth of the pools, shape of the shelters |
| Maze | Aerial photo | Squares inside each other, east of the walk | Gaps and hedge height are invented. There is a way to the middle |
| Musical fountain | Map label, aerial photo | Brick court, long roofed stand on its west side | Basin, jets, colours and tune are invented |
| Boating | Map label "Park with boating" | | Landing, ticket hut and swan boats are invented |

The channel round the fountain, the northern garden and the nursery are not modelled.

## Sarafa at night

`sarafa.js` sets up the food stalls after dark. Dishes, pans and piles follow Commons photos `Sarafa Galli, Indore.jpg`, `Stall at Sarafa Bajar.jpg`, `Street food shop.jpg` (February 2025), `Jaleba.jpg` and `Malpua and mama bati.jpg` (2015). Boards name dishes only, no vendors. The number, order and place of the stalls are free.

## Night illumination

`floodlight.js` lights the fronts of landmarks after dark. At Rajwada the storeys change colour through five looks. The first follows Commons `Indore Rajwada at night.jpg` and the third `Wide Angle view of Indore Rajwada at night.jpg` (both February 2023); the Indian tricolour and the green and white look follow undated photos of a 26 January. The order and timing are invented. Plain light on the other landmarks is a guess.

## Waste tippers

Yellow tippers with coloured compartments drive among the traffic. The colours follow [the Free Press Journal](https://www.freepressjournal.in/indore/indore-six-bins-each-day-city-makes-first-bid-in-country-to-segregate-waste-in-6-categories): green for wet waste, blue for dry, yellow for sanitary, grey for electronic and black for hazardous, and one more for plastic. The shape of the vehicle, its yellow body and its tune are our own.

## Festivals

`festival.js` stages Rangpanchami, Diwali and Makar Sankranti from general knowledge, not from photos. That the Gair fills Rajwada with powder blown from trucks is well known; the trucks, their places, the dancers, the drum pattern, the rangoli and the strings of lights are invented.

## Roadsides

`roadsides.js` generates kerbs, footpaths, medians and parked two-wheelers beside every main road, in the hand-built map and the tiles. Black and yellow kerb stones, slanted steel railings and parking in front of shops follow Street View of October 2025 around Vijay Nagar and AB Road; no imagery is stored. Their positions, widths, median openings and planting are rules, so an individual street may differ.

Divided roads come from OpenStreetMap one-way pairs. `stream_tiles.py` marks each carriageway and narrows it where the two sides are mapped closer together than the usual width for that class, which leaves room for the median. Nothing is placed on a lane or against a wall; `audit.py` checks this.

## Metro

`metro.js` draws the open Yellow Line, 17.2 km with 16 stations, along the track mapped in OpenStreetMap. The girder, round piers and flared caps follow Street View near Radisson Square. Station canopies, colours, heights, the timetable and the trains are approximate. A pier is moved or left out where it would stand on a mapped lane.

## Rebuilding

1. Follow the [base map extraction instructions](./README.md#geography-and-reuse). Keep the three downloaded input files alongside the generated `city.json`.
2. Install dependencies with `python -m pip install requests "shapely>=2"`.
3. Run `python expand_city.py`. The first run downloads the tiles from the [OSM map API](https://wiki.openstreetmap.org/wiki/API_v0.6#Retrieving_map_data_by_bounding_box:_GET_/api/0.6/map). Later runs reuse the files in `~/.cache/indore-city-ride/`. To refresh, move the cached tiles out of this directory first.
4. Distribute both databases together. Regenerate the extension whenever the base map changes, since its indices refer to the original ordering of `city.json`.

## Data and limits

- Remove the 15 indices in `remove` from the base building list before sorting. Their replacements in `b` reserve room for roads crossing the old extract boundary.
- Append `b` (20,284 building polygons including replacements) and `r` (1,614 roads) to the base lists. Road widths follow the same estimates as the base map. Footprints are clipped to leave at least 0.34 m beside the estimated carriageway. Tiny remnants below 3 m² are omitted. The model uses exterior rings of building ways. Complex relations and courtyards may be missing.
- `shops` contains 92 named shop positions across the circle in [x, z, name] order. Node coordinates locate points of interest. Area labels use a point within the mapped outline. These points may differ from shop entrances. Names reflect OSM records and may be outdated.
- Only four extension polygons report numeric storey counts. Other heights come from Google Open Buildings 2.5D Temporal (`base.json`, written by `stream_tiles.py`). Façades are estimates. The radius describes the geographic query, not a guarantee of complete building or business records.

Both derived databases are available under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). © OpenStreetMap contributors.
