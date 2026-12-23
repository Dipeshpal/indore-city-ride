# Rajwada map coverage

**Go to → Mapped shops** lists the named records alphabetically. Selecting one places the bike on a nearby accessible street. The Bombay Boot House marker uses the Kothari Market record. Its sign is fitted to the north wall of the mapped building, with the exact entrance unverified.

The [extension](./expansion.json) uses [OpenStreetMap](https://www.openstreetmap.org/copyright) data retrieved on 23 December 2026 (India time). It samples nine adjoining rectangles between 75.834° and 75.876° E and 22.699° and 22.738° N. Distances use the game's local metre projection with a 2,000 m radius around the palace gate at (15, −46.4). Complete roads and building outlines crossing the perimeter can extend outside the circle.

## Novelty Market, Jail Road

Modelled from the December 2026 Street View panorama rL8bgzOXLlzwb8gsb1UdZQ at 22.72058, 75.86160 (4 Jail Rd), looking east. The market occupies the west frontage of the mapped footprint from z -286 to -273, facing the unnamed 7 m OSM way that is Jail Road. Verified from the photo: bilingual fascia "नॉवेल्टी मार्केट / Novelty Market", "Mobile Time & Electronics", blue parking sign, shuttered ground-floor shops and a painted shrine at the south end. Estimated: storey heights (about 3.3 m), six bay widths, upper-floor grilles. Other shop names visible only partially are left unnamed.

## Rebuilding

1. Follow the [base map extraction instructions](./README.md#geography-and-reuse). Keep the three downloaded input files alongside the generated `city.json`.
2. Install dependencies with `python -m pip install requests "shapely>=2"`.
3. Run `python expand_city.py`. The first run downloads the tiles from the [OSM map API](https://wiki.openstreetmap.org/wiki/API_v0.6#Retrieving_map_data_by_bounding_box:_GET_/api/0.6/map). Later runs reuse the files in `~/.cache/indore-city-ride/`. To refresh, move the cached tiles out of this directory first.
4. Distribute both databases together. Regenerate the extension whenever the base map changes, since its indices refer to the original ordering of `city.json`.

## Data and limits

- Remove the 15 indices in `remove` from the base building list before sorting. Their replacements in `b` reserve room for roads crossing the old extract boundary.
- Append `b` (20,284 building polygons including replacements) and `r` (1,614 roads) to the base lists. Road widths follow the same estimates as the base map. Footprints are clipped to leave at least 0.34 m beside the estimated carriageway. Tiny remnants below 3 m² are omitted. The model uses exterior rings of building ways. Complex relations and courtyards may be missing.
- `shops` contains 92 named shop positions across the circle in [x, z, name] order. Node coordinates locate points of interest. Area labels use a point within the mapped outline. These points may differ from shop entrances. Names reflect OSM records and may be outdated.
- Only four extension polygons report numeric storey counts. Most heights and façades are estimates. The radius describes the geographic query, not a guarantee of complete building or business records.

Both derived databases are available under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). © OpenStreetMap contributors.
