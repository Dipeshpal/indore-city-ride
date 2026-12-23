"""Cut OpenStreetMap buildings and roads for the rest of Indore into static tiles.

The game streams these files from its own host as the rider moves, so no map
API or key is needed at runtime. Data is fetched once from the public Overpass
API and cached under ~/.cache/indore-city-ride/. Output: tiles/<i>_<j>.json
and tiles/index.json. Licensed ODbL 1.0, (c) OpenStreetMap contributors.
"""

import json
import math
import time
from collections import defaultdict
from pathlib import Path

import gzip

import requests
from shapely import LineString, Polygon, STRtree, get_parts, union_all

# Indore municipal area, roughly 17 x 17 km around Rajwada.
WEST, SOUTH, EAST, NORTH = 75.78, 22.64, 75.95, 22.79
STEP = 0.05
TILE = 400
OVERPASS = "https://overpass-api.de/api/interpreter"
WIDTHS = {
    "trunk": 14,
    "primary": 11,
    "secondary": 9,
    "tertiary": 7,
    "footway": 2,
    "path": 2,
    "service": 4,
}
SKIP = {"steps", "construction", "platform", "proposed", "bridleway", "corridor"}


def project(lon, lat):
    return round((lon - 75.855) * 102700, 1), round((22.718 - lat) * 111000, 1)


# The hand-built world in ride.js (keep in step with inBounds there).
def covered(x, z):
    return (-600 <= x <= 4170 and -1250 <= z <= 435) or (x - 15) ** 2 + (z + 46.4) ** 2 <= 2000**2


def fetch(w, s, e, n):
    bbox = f"{s:.3f},{w:.3f},{n:.3f},{e:.3f}"
    cache = Path.home() / ".cache" / "indore-city-ride" / f"overpass-{bbox}.json"
    if not cache.exists():
        query = f"""[out:json][timeout:180];
(way["building"]({bbox});way["highway"]({bbox}););
(._;>;);out skel qt;way["building"]({bbox});out tags;way["highway"]({bbox});out tags;
node["name"]["shop"]({bbox});out;node["name"]["amenity"]({bbox});out;"""
        for attempt in range(5):
            res = requests.post(
                OVERPASS,
                data={"data": query},
                headers={"User-Agent": "IndoreCityRide/1.0 (+https://github.com/Dipeshpal/indore-city-ride)"},
                timeout=240,
            )
            if res.status_code in (429, 504):
                time.sleep(30 * (attempt + 1))
                continue
            res.raise_for_status()
            break
        cache.parent.mkdir(parents=True, exist_ok=True)
        cache.write_bytes(res.content)
    print(bbox, cache.stat().st_size, flush=True)
    return json.loads(cache.read_bytes())["elements"]


def build():
    nodes, ways, pois = {}, {}, {}
    lon = WEST
    while lon < EAST - 1e-9:
        lat = SOUTH
        while lat < NORTH - 1e-9:
            for e in fetch(lon, lat, min(lon + STEP, EAST), min(lat + STEP, NORTH)):
                if e["type"] == "node":
                    nodes[e["id"]] = project(e["lon"], e["lat"])
                    t = e.get("tags", {})
                    if t.get("name"):
                        pois[e["id"]] = [*nodes[e["id"]], t["name"], t.get("shop") or t.get("amenity", "")]
                elif e["type"] == "way":
                    way = ways.setdefault(e["id"], {})
                    if "nodes" in e:
                        way["nodes"] = e["nodes"]
                    if "tags" in e:
                        way["tags"] = e["tags"]
            lat += STEP
        lon += STEP

    roads, shapes = [], []
    for way in ways.values():
        t, ids = way.get("tags", {}), way.get("nodes", [])
        path = [nodes[i] for i in ids if i in nodes]
        if len(path) < 2:
            continue
        kind = t.get("highway")
        if kind and kind not in SKIP:
            # Keep runs whose segments leave the hand-built world.
            run = []
            for a, b in zip(path, path[1:]):
                if covered((a[0] + b[0]) / 2, (a[1] + b[1]) / 2):
                    if len(run) > 1:
                        roads.append([run, t.get("name", ""), WIDTHS.get(kind, 5)])
                    run = []
                    continue
                if not run:
                    run = [a]
                run.append(b)
            if len(run) > 1:
                roads.append([run, t.get("name", ""), WIDTHS.get(kind, 5)])
        if t.get("building") and len(path) >= 4 and path[0] == path[-1]:
            shape = Polygon(path)
            c = shape.centroid
            if not covered(c.x, c.y):
                levels = t.get("building:levels", "")
                shapes.append((shape, int(levels) if levels.isdecimal() and int(levels) < 40 else 0))

    # Microsoft footprints (ODbL) fill buildings OSM has not mapped yet.
    osm = STRtree([shape for shape, _ in shapes])
    for q in ("123123231", "123123320"):
        source = Path.home() / ".cache" / "indore-city-ride" / "ms" / f"{q}.gz"
        if not source.exists():
            continue
        for line in gzip.open(source, "rt"):
            ring = json.loads(line)["geometry"]["coordinates"][0]
            lon, lat = ring[0]
            if not (WEST < lon < EAST and SOUTH < lat < NORTH):
                continue
            shape = Polygon([project(*p) for p in ring])
            c = shape.centroid
            if shape.is_valid and not covered(c.x, c.y) and not len(osm.query(shape, predicate="intersects")):
                shapes.append((shape, 0))

    # Clip footprints off the carriageways so every mapped road is rideable.
    reserved = [LineString(p).buffer(w / 2 + 0.4, quad_segs=4) for p, _, w in roads]
    index = STRtree(reserved)
    tiles = defaultdict(lambda: {"b": [], "r": []})
    key = lambda x, z: f"{math.floor(x / TILE)}_{math.floor(z / TILE)}"
    for shape, levels in shapes:
        if not shape.is_valid:
            shape = shape.buffer(0)
        hits = index.query(shape, predicate="intersects")
        if len(hits):
            shape = shape.difference(union_all([reserved[i] for i in hits]))
        for part in get_parts(shape):
            if part.area >= 3 and part.geom_type == "Polygon":
                c = part.centroid
                tiles[key(c.x, c.y)]["b"].append(
                    [[[round(x, 1), round(z, 1)] for x, z in part.exterior.coords], levels]
                )
    for x, z, name, kind in pois.values():
        if not covered(x, z):
            tiles[key(x, z)].setdefault("s", []).append([x, z, name, kind])
    # A road run goes in every tile it touches so each tile is rideable alone.
    for path, name, width in roads:
        for k in {key(*p) for p in path}:
            tiles[k]["r"].append([path, name, width])

    out = Path("tiles")
    out.mkdir(exist_ok=True)
    for old in out.glob("*.json"):
        old.unlink()
    for k, data in tiles.items():
        (out / f"{k}.json").write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf8")
    (out / "index.json").write_text(json.dumps(sorted(tiles), separators=(",", ":")))
    print(len(tiles), "tiles", sum(len(t["b"]) for t in tiles.values()), "buildings", len(roads), "roads")


if __name__ == "__main__":
    build()
