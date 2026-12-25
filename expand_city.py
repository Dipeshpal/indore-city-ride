"""Generate the Rajwada extension after regenerating the main city database."""

import json
import math
from pathlib import Path

import requests
from shapely import LineString, Polygon, STRtree, union_all, get_parts, Point

from stream_tiles import RAISED


def fetch(w, s, e, n):
    bbox = ",".join(f"{v:.5f}" for v in (w, s, e, n))
    cache = Path.home() / ".cache" / "indore-city-ride" / f"rajwada-{bbox}.json"
    if not cache.exists():
        url = f"https://api.openstreetmap.org/api/0.6/map.json?bbox={bbox}"
        res = requests.get(
            url,
            headers={
                "User-Agent": "IndoreCityRide/1.0 (+https://github.com/Dipeshpal/indore-city-ride)"
            },
            timeout=60,
        )
        if res.status_code == 400 and "nodes" in res.text:
            m = (w + e) / 2
            yield from fetch(w, s, m, n)
            yield from fetch(m, s, e, n)
            return
        res.raise_for_status()
        res.json()
        cache.parent.mkdir(parents=True, exist_ok=True)
        cache.write_bytes(res.content)
    print(bbox, cache.stat().st_size, flush=True)
    yield from json.loads(cache.read_bytes())["elements"]


def tiles():
    for i in range(3):
        for j in range(3):
            w, s = 75.834 + i * 0.014, 22.699 + j * 0.013
            yield from fetch(w, s, w + 0.014, s + 0.013)


# Match the original extract's projected metres and estimated full road widths.
GATE = Point(15, -46.4)
RADIUS = 2000
WIDTHS = {
    "primary": 11,
    "secondary": 9,
    "tertiary": 7,
    "footway": 2,
    "path": 2,
    "service": 4,
}


def build():
    base = json.loads(Path("city.json").read_bytes())
    existing = set()
    for source in ("raw", "east", "pal"):
        existing.update(
            e["id"]
            for e in json.loads(Path(source + ".json").read_bytes())["elements"]
            if e["type"] == "way"
        )
    nodes, ways, shops = {}, {}, {}

    def shop(x, z, t):
        name = t.get("name", t.get("name:en", "")).strip()
        if (
            name
            and t.get("shop") not in (None, "no", "vacant", "closed")
            and math.hypot(x - GATE.x, z - GATE.y) <= RADIUS
        ):
            shops[x, z] = name

    for e in tiles():
        if e["type"] == "node":
            x, z = (
                round((e["lon"] - 75.855) * 102700, 1),
                round((22.718 - e["lat"]) * 111000, 1),
            )
            nodes[e["id"]] = (x, z)
            if "tags" in e:
                shop(x, z, e["tags"])
        elif e["type"] == "way" and "tags" in e:
            ways[e["id"]] = e
    buildings, roads, raised = [], [], []
    for way in ways.values():
        t = way["tags"]
        path = [nodes[i] for i in way["nodes"]]
        if len(path) < 2:
            continue
        if "shop" in t:
            point = (
                Polygon(path).representative_point()
                if path[0] == path[-1] and len(path) >= 4
                else LineString(path).centroid
            )
            shop(round(point.x, 1), round(point.y, 1), t)
        if way["id"] in existing:
            continue
        kind = t.get("highway")
        if (
            kind
            and kind not in ("steps", "construction", "platform")
            and LineString(path).distance(GATE) <= RADIUS
        ):
            roads.append([path, t.get("name", ""), WIDTHS.get(kind, 5)])
            if way["id"] in RAISED:
                raised.append(len(roads) - 1)
        if t.get("building") and len(path) >= 4 and path[0] == path[-1]:
            shape = Polygon(path)
            if shape.distance(GATE) <= RADIUS:
                levels = t.get("building:levels", "")
                buildings.append((shape, int(levels) if levels.isdecimal() else 0))

    # Include base buildings at the edges of the old extracts. Only replace
    # polygons affected by a newly imported road.
    def reserve(lines):
        return [
            LineString(path).buffer(w / 2 + 0.4, quad_segs=12)
            for path, _, w in lines
            if len(path) > 1
        ]

    additional = reserve(roads)
    incoming = STRtree(additional)
    remove = []
    for i, (points, levels) in enumerate(base["b"]):
        shape = Polygon(points).buffer(0)
        if len(incoming.query(shape, predicate="intersects")):
            buildings.append((shape, levels))
            remove.append(i)
    reserved = additional + reserve(base["r"])
    index = STRtree(reserved)
    clean = []
    for shape, levels in buildings:
        if not shape.is_valid:
            shape = shape.buffer(0)
        hits = index.query(shape, predicate="intersects")
        if len(hits):
            shape = shape.difference(union_all([reserved[i] for i in hits]))
        for part in get_parts(shape):
            if part.area >= 3:
                clean.append(
                    [
                        [[round(x, 2), round(z, 2)] for x, z in part.exterior.coords],
                        levels,
                    ]
                )
    data = dict(
        b=clean,
        # stream_tiles.py draws the flyovers. Buildings keep clear of them here.
        r=[road for i, road in enumerate(roads) if i not in raised],
        shops=[[x, z, n] for (x, z), n in sorted(shops.items())],
        remove=remove,
    )
    Path("expansion.json").write_text(
        json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf8"
    )
    print({k: len(v) for k, v in data.items()})


if __name__ == "__main__":
    build()
