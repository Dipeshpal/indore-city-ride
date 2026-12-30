"""Bake dry land and connected water surfaces from the existing Indore tiles."""
import json
from pathlib import Path

from shapely import get_parts, union_all
from shapely.geometry import LineString, Point, Polygon, box

CORE = box(-2450, -2400, 4550, 2200)


def rings(shape):
    # Three.js expects an outer ring followed by its holes, without closing points.
    def points(ring):
        return [[round(x, 3), round(z, 3)] for x, z in list(ring.coords)[:-1]]
    return [[points(p.exterior), *map(points, p.interiors)] for p in get_parts(shape)
            if p.geom_type == "Polygon" and p.area > 0.001]


def bake(tiles, paths):
    def cell(key):
        x, z = (400 * int(n) for n in key.split("_"))
        return box(x, z, x + 400, z + 400)

    def polygon(key, flat):
        x, z = cell(key).bounds[:2]
        return Polygon([(x + a / 10, z + b / 10) for a, b in zip(flat[::2], flat[1::2])]).buffer(0)

    # Merge before cutting any ground. In Old Indore the mapped stream can
    # overlap the wider Kanh channel. Two separate surfaces cap the river.
    streams = [polygon(k, p) for k, tile in tiles.items() for p in tile.get("w", [])]
    river = union_all([LineString(p).intersection(CORE.buffer(-16)).buffer(15) for p in paths])
    water = union_all([river, *streams], grid_size=0.001)
    coast = water.boundary
    terrain = {}

    def cut(key, area):
        wet = water.intersection(area)
        land = area.difference(water)
        assert abs(land.area + wet.area - area.area) < 0.01
        surfaces = rings(wet)
        # Mark an artificial cut on the outgoing edge. Never build a wall
        # across a lake where two adjacent pieces of the mesh meet.
        for surface in surfaces:
            for ring in surface:
                for a, b in zip(ring, ring[1:] + ring[:1]):
                    if a[0] == b[0] or a[1] == b[1]:
                        mid = Point((a[0]+b[0])/2, (a[1]+b[1])/2)
                        if area.boundary.distance(mid) < .001 and coast.distance(mid) > .001:
                            a.append(1)
        terrain[key] = dict(land=rings(land), water=surfaces)

    cut("core", CORE)
    for key, tile in tiles.items():
        if not tile.get("w") and not tile.get("g"):
            continue
        area = cell(key)
        if tile.get("w") and not CORE.covers(area):
            cut(key, area.difference(CORE))
        if tile.get("g") and water.intersects(area):
            lawns = union_all([polygon(key, p) for p in tile["g"]])
            if water.intersects(lawns):
                terrain.setdefault(key, {})["grass"] = rings(lawns.difference(water))
    Path("terrain.json").write_text(json.dumps(terrain, separators=(",", ":")), encoding="utf8")


if __name__ == "__main__":
    root = Path("tiles")
    keys = json.loads((root / "index.json").read_text(encoding="utf8"))["tiles"]
    tiles = {}
    for key in keys:
        data = json.loads((root / f"{key}.json").read_text(encoding="utf8"))
        if "w" in data or "g" in data:
            tiles[key] = data
    bake(tiles, json.loads(Path("city.json").read_text(encoding="utf8"))["water"])
