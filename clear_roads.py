"""Run after node extract.cjs. Reserve mapped carriageways before extrusion."""
import json
from pathlib import Path
from shapely import LineString, Polygon, STRtree, union_all, get_parts

file = Path("city.json")
city = json.loads(file.read_text(encoding="utf8"))
roads = [LineString(p).buffer(width / 2 + .37, quad_segs=4)
         for p, _, width in city["r"] if len(p) > 1]
tree = STRtree(roads)
clean = []
for points, levels in city["b"]:
    if len(points) < 4:
        continue
    shape = Polygon(points).buffer(0)
    near = tree.query(shape, predicate="intersects")
    if len(near):
        shape = shape.difference(union_all([roads[i] for i in near]))
    for poly in get_parts(shape):
        if poly.area < 3:
            continue
        clean.append([[[round(x, 2), round(z, 2)] for x,z in poly.exterior.coords], levels])
city["b"] = clean
file.write_text(json.dumps(city, ensure_ascii=False, separators=(",", ":")), encoding="utf8")
