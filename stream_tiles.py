"""Bake open map data for all of Indore into static files for the game.

The game streams tiles/ from its own host as the rider moves, so no map API or
key is needed at runtime. open_data.py lists the sources and dependencies.

Output
- tiles/<i>_<j>.json, one per 400 m square, in decimetres from its corner:
    b  buildings [outline, storeys, style, roof, fronts]
       outline   first corner then steps to the next, x and z interleaved
       style     index into STYLES
       roof      class from open_data.roofs
       fronts    bit mask of the edges that face a street with shops
    r  roads [path in metres, name, width], and 1 for one carriageway of a
       divided road, which runs in its direction of travel
    s  named places [building, edge, name], in order along each edge
    g, w  parks and water, corners x, z in flat lists
    t  trees x, z and height in metres, flattened
    f  [index, fronts] and n  [index, edge, name] for ordinary buildings of
       the hand-built map, whose outlines are in city.json and expansion.json
- tiles/index.json: tile names, "roads" and "areas" for the city map, and
  "metro", the centre line of the elevated metro with its stations, and
  "railway", tracks (1 if trains run there), train routes, level crossings
  [x, z, bearing of the road, its width] and stations, and
  "flyovers", raised decks in their direction of travel: "ramps" holds the
  length of both ramps, "feet" the height at both ends and "two" marks a deck
  with traffic both ways.
- base.json: storeys, styles and roofs for the hand-built map's buildings, and
  "moved", the ones that tiles draw instead.

- routes.json: main roads as a graph, see save_routes.

Derived from OpenStreetMap and Overture, so ODbL 1.0.
"""

import heapq
import json
import math
import re
from collections import defaultdict
from pathlib import Path

import numpy as np
from shapely import LineString, Point, Polygon, STRtree, from_wkb, get_parts, make_valid, transform, union_all
from shapely import box as square
from shapely import line_merge
from shapely.ops import nearest_points, substring

from open_data import EAST, NORTH, SOUTH, WEST, Grid, overpass, overture, project, roofs, trees, unproject

TILE = 400
WIDTHS = {
    "motorway": 14,
    "trunk": 14,
    "primary": 11,
    "secondary": 9,
    "tertiary": 7,
    "motorway_link": 7,
    "trunk_link": 7,
    "primary_link": 7,
    "secondary_link": 7,
    "footway": 2,
    "path": 2,
    "cycleway": 2,
    "service": 4,
}
SKIP = {"steps", "construction", "platform", "proposed", "bridleway", "corridor", "raceway"}
STYLES = ["colony", "old", "market", "industrial", "basti", "tower", "worship", "civic", "temple"]
COLONY, OLD, MARKET, INDUSTRIAL, BASTI, TOWER, WORSHIP, CIVIC, TEMPLE = range(9)
QUIET = (INDUSTRIAL, WORSHIP, CIVIC, TEMPLE)

SACRED = re.compile("worship|religious")
PUBLIC = re.compile(
    "hospital|school|college|education|university|police|library|courthouse|government|civic|train_station|"
    "place_of_learning|campus"
)
FACTORY = re.compile("manufactur|industrial|warehouse|storage|supplier|wholesal")
# Categories that seldom have a shop board, or that are not a building.
BOARDLESS = re.compile(
    "^(atm|park|lake|river|mountain|waterfall|beach|bridge|monument|parking|playground|historic_site|geographic|"
    "land_feature|home_service|real_estate|event_or_party|professional_service|public_|sport_team|sport_league|"
    "street_art|farm$|psychic|astrolog|family_service|social_club|community_and|political|airport|airline|"
    "condominium|apartment)"
)
MEDICAL = re.compile("hospital|clinic|surgery|health|medic|dental|care")
MEDICAL_NAME = re.compile("hospital|clinic|care|cent(er|re)|lab|medic|dental|pharma|health|nursing|diagnos|eye", re.I)

# Hand-modelled scenery stands along these streets and around these points.
ROUTE = {"Sarafa Street", "Rajwada Square", "Mahatma Gandhi Marg", "Shastri Flyover", "Gopal Mandir Road"}
LANDMARKS = [
    (0, -46, 150),
    (311, -101, 70),
    (2410, -405, 90),
    (3257, -635, 60),
    (1681, -237, 60),
    (2105, -330, 60),
]

# Well-known places to jump to, most important first: the map labels earlier
# ones when space is short. Positions come from the data, never typed in.
FAMOUS = {
    "Vijay Nagar": "^vijay nagar( square)?$",
    "Khajrana Ganesh Temple": "^khajrana ganesh mandir$",
    "Bengali Square": "^bengali square$",
    "Chappan Dukan": "chappan|56 (dukan|shops)",
    "Bada Ganpati": "bada ganpati",
    "Annapurna Temple": "^annapurna mandir$",
    "Lal Bagh Palace": "lal ?bagh palace",
    "Indore Junction": "indore (junction|railway)",
    "Indore Airport": "ahilya.*airport|indore airport",
    "Phoenix Citadel": "phoenix citadel",
    "C21 Mall": "c21 mall",
    "Holkar Stadium": "holkar (cricket )?stadium",
    "Bhawarkua Square": "bhawar ?ku",
    "Sarwate Bus Stand": "sarwate",
    "Indore Zoo": "kamla nehru|indore zoo",
    "Radisson Square": "radisson",
    "Rajendra Nagar": "^rajendra nagar",
    "Sudama Nagar": "^sudama nagar",
    "Geeta Bhawan": "geeta bhawan",
    "Gandhi Hall": "^gandhi hall$",
    "Kanch Mandir": "^kanch mandir$",
    "Central Museum": "^central museum",
}
# The shop directory puts other places under these names.
MAPPED = {"Annapurna Temple"}
# Not in the data under a usable name: x, z in metres from map outlines.
PLACED = {"Regional Park": (230, 4500), "Ranjeet Hanuman Temple": (-1970, 1960), "Bijasan Tekri": (-5800, -1360), "Sirpur Lake": (-3780, 1570),
    "King Edward Medical School": (2732, 625), "Nehru Stadium": (2702, 965),
    "M.G.M. Medical College": (2872, 403), "Holkar Science College": (1712, 2462), "ISKCON Temple": (7850, -4270)}


# OpenStreetMap bridges drawn as raised decks: the name riders see, the width of
# one deck and its ways in order. Other bridges stay level with the ground.
FLYOVERS = [
    ("Bengali Square Flyover", 11, [191774925]),
    ("Khajrana Flyover", 10, [903235306]),
    ("Bengali Square Flyover", 11, [1264456592]),
    ("Khajrana Flyover", 10, [1497305026]),
    ("Atal Bridge", 10.2, [1026012560]),
    ("Atal Bridge", 10.2, [1026012561]),
    ("Ring Road Flyover", 10.2, [598631664]),
    ("Ring Road Flyover", 10.2, [1352817697, 598631665]),
    ("Kesar Bagh Road Flyover", 8, [912868989, 191972153, 912868986]),
    ("Kesar Bagh Road Flyover", 8, [912868987, 191972166, 912868988]),
    ("Laxman Singh Gaur Marg Flyover", 10.3, [1203850294]),
    ("Laxman Singh Gaur Marg Flyover", 10.3, [1497620287]),
    ("Bhawarkua Flyover", 11, [1497591572]),
    ("Bhawarkua Flyover", 11, [1497591573]),
    ("Bhawarkuwa Road Overbridge", 6.5, [1026722276, 191943355]),
    ("Bhawarkuwa Road Overbridge", 7.2, [191943358, 1026722275]),
    ("Manik Bagh Flyover", 6.9, [191972133]),
    ("Manik Bagh Flyover", 6.9, [191972136, 1316359083]),
    ("Rajendra Nagar Flyover", 7, [191972123]),
    ("Rajendra Nagar Flyover", 7, [191972128]),
    ("Rajendra Nagar Flyover", 7, [1026972137, 191972206]),
    ("Sardar Patel Flyover", 9, [191817520, 191817489]),
    ("Rajkumar Bridge", 9, [191817193]),
    ("Rajkumar Bridge", 7, [191817438]),
    ("Railway Overbridge", 9, [191824792]),
    ("Railway Overbridge", 7, [191943520]),
    ("MR10 Flyover", 9.8, [191494984]),
    ("MR10 Flyover", 9.8, [191494987]),
    ("Ujjain Road Overbridge", 8.6, [191926801, 912442472]),
    ("Ujjain Road Overbridge", 8.6, [192315875, 191928249]),
    ("Super Corridor Flyover", 10, [909504557, 191953204, 909504559]),
    ("Super Corridor Flyover", 10, [909504558, 191953205, 909504556]),
    ("Super Corridor Flyover", 10, [1453525057]),
    ("Super Corridor Flyover", 10, [1453525058]),
    ("Indore Bypass Flyover", 13, [385837703]),
    ("Indore Bypass Flyover", 13, [385837704]),
    ("Kanadia Road Flyover", 13, [1316629340, 385837707, 385837698]),
    ("Kanadia Road Flyover", 13, [385837699, 385837708, 1316629338]),
    ("Bicholi Hapsi Flyover", 13, [1316629333, 385837705, 1316629335]),
    ("Bicholi Hapsi Flyover", 13, [1316629334, 385837706, 1316629332]),
    ("Milan Heights Flyover", 13, [701859801, 701859805, 1316619607]),
    ("Milan Heights Flyover", 13, [1316619606, 701859808, 701859804]),
    ("Devguradiya Flyover", 13, [572777581, 467720820, 913161408]),
    ("Devguradiya Flyover", 13, [913161407, 467720822, 572777584]),
    ("Indore Bypass Flyover", 13, [913161411, 467721987, 908594791]),
    ("Indore Bypass Flyover", 13, [908608686, 467721990, 913161412]),
]
# Places each train service passes in order, in metres on the map: towards
# Khandwa, and from Mhow to Dewas and to Ujjain. Both directions use tracks of
# their own through Indore Junction.
TRAINS = [
    [(5567, -9489), (1381, -127), (-5324, 9899)],
    [(-8637, 17350), (1352, 60), (5560, -9491)],
    [(-8637, 17350), (1352, 60), (-7869, -14871)],
]
RAISED = {way for _, _, ways in FLYOVERS for way in ways}
# Deck height, usual ramp length and the height a deck needs above a lane that
# passes below, as drawn by flyovers.js. All are estimates.
TOP, RAMP, ROOM = 6.6, 150, 4.4


def covered(x, z):
    return (-600 <= x <= 4170 and -1250 <= z <= 435) or (x - 15) ** 2 + (z + 46.4) ** 2 <= 2000**2


def key(x, z):
    return f"{math.floor(x / TILE)}_{math.floor(z / TILE)}"


def corner(k):
    return [int(v) * TILE for v in k.split("_")]


def read_halves(ways):
    """Carriageways of divided roads by way id, with the width that leaves room
    for the median. Road classes only give a typical width, which is too much
    where the two sides are mapped close together."""
    lines = {}
    for way in ways:
        tags = way["tags"]
        if WIDTHS.get(tags["highway"], 5) >= 7 and tags.get("oneway") in ("yes", "-1") and "junction" not in tags:
            path = [project(p["lon"], p["lat"]) for p in way["geometry"] if p]
            if len(path) > 1:
                lines[way["id"]] = LineString(path[::-1] if tags["oneway"] == "-1" else path)
    ids, shapes, halves = list(lines), list(lines.values()), {}
    index = STRtree(shapes)

    def heading(line, s):
        a, b = line.interpolate(max(0, s - 2)), line.interpolate(min(line.length, s + 2))
        length = math.hypot(b.x - a.x, b.y - a.y) or 1
        return (b.x - a.x) / length, (b.y - a.y) / length

    for i, line in enumerate(shapes):
        steps, gaps = max(1, round(line.length / 10)), []
        for k in range(steps):
            s = (k + 0.5) * line.length / steps
            p, (dx, dz) = line.interpolate(s), heading(line, s)
            found = [shapes[j].distance(p) for j in index.query(p.buffer(24)) if j != i and shapes[j].distance(p) < 24
                     and np.dot((dx, dz), heading(shapes[j], shapes[j].project(p))) < -0.9]
            if found:
                gaps.append(min(found))
        if len(gaps) >= steps / 2:
            halves[ids[i]] = round(max(6, float(np.median(gaps)) - 1.2), 1)
    return halves


def read_roads():
    box = f"{SOUTH},{WEST},{NORTH},{EAST}"
    ways = overpass("roads.json", f'[out:json][timeout:180];way["highway"]({box});out tags geom;')
    streets, main, halves, bridges = [], [], read_halves(ways), {}
    for way in ways:
        tags = way["tags"]
        kind = tags["highway"]
        if kind in SKIP or tags.get("area") == "yes":
            continue
        path = [tuple(round(v, 1) for v in project(p["lon"], p["lat"])) for p in way["geometry"] if p]
        name, width = tags.get("name", ""), WIDTHS.get(kind, 5)
        if width >= 7 and len(path) > 1:
            main.append((path, name, width))
        half = way["id"] in halves
        if way["id"] in RAISED:
            bridges[way["id"]] = path, name, tags.get("oneway") == "yes"
            continue
        if half:
            width = min(width, halves[way["id"]])
            if tags["oneway"] == "-1":
                path.reverse()
        # Keep runs whose segments leave the hand-built world.
        run = []
        for a, b in zip(path, path[1:]):
            if covered((a[0] + b[0]) / 2, (a[1] + b[1]) / 2):
                if len(run) > 1:
                    streets.append((run, name, width, half))
                run = []
                continue
            run = run or [a]
            run.append(b)
        if len(run) > 1:
            streets.append((run, name, width, half))
    # Hand-built streets matter to a ramp as well.
    around = streets + [(p, name, width, False) for p, name, width in read_base()[1]]
    decks, lines = [], []
    for name, _, ids in FLYOVERS:
        path = bridges[ids[0]][0][:]
        for way in ids[1:]:
            assert bridges[way][0][0] == path[-1], (name, way)
            path += bridges[way][0][1:]
        lines.append(LineString(path))
    for (name, width, ids), line in zip(FLYOVERS, lines):
        street, one_way = bridges[ids[0]][1:]
        # An arm that leaves another deck in mid-air has no foot at that end.
        held = [any(o is not line and o.distance(Point(p)) < 1 and 30 < o.project(Point(p)) < o.length - 30 for o in lines)
                for p in (line.coords[0], line.coords[-1])]
        foot, deck, end, lengths = ramps(line, width, around, held)
        decks.append({"name": name, "width": width, "path": deck, "ramps": lengths, "feet": [0, 0], "held": held, "two": not one_way})
        street = re.sub(r"^Atal Bridge |( \(ROB\))? ?Flyover$", "", street) or name
        streets += [(piece, street, width - 0.8, one_way) for piece in (foot, end) if piece]
    for deck in decks:
        for k, held in enumerate(deck.pop("held")):
            if held:
                p = Point(deck["path"][-k])
                deck["feet"][k] = max(round(rise(d, LineString(d["path"]).project(p)), 2) for d in decks
                                      if d is not deck and LineString(d["path"]).distance(p) < 1)
    streets = [(aside(path, width, decks), name, width, half) for path, name, width, half in streets]
    return streets, main, decks


def aside(path, width, decks):
    """Move a street clear of the ramp walls it runs along. Maps draw such
    lanes by their centre lines, which leaves too little room for both."""
    if width < 4:
        return path
    line, moved = LineString(path), False
    walls = [(LineString(d["path"]), d) for d in decks if d["width"] + width + 2 > 2 * line.distance(LineString(d["path"]))]
    for wall, deck in walls:
        room, points = (width + deck["width"]) / 2 + 1, []
        stops = {line.project(Point(p)) for p in path} | {float(s) for s in range(0, int(line.length), 8)}
        for s in sorted(stops):
            p = line.interpolate(s)
            t = wall.project(p)
            q, gap = wall.interpolate(t), wall.distance(p)
            if not 0 < t < wall.length:
                # Just past the foot, keep beside the line of the ramp.
                a, b = wall.interpolate(max(0, t - 2)), wall.interpolate(min(wall.length, t + 2))
                along = ((p.x - q.x) * (b.x - a.x) + (p.y - q.y) * (b.y - a.y)) / a.distance(b)
                gap = gap if abs(along) < min(10, gap) else math.inf
            # Only beside the ramp itself, and never across its line.
            if 0.5 < gap < room and rise(deck, t) < 4.2:
                points.append((round(q.x + (p.x - q.x) * room / gap, 1), round(q.y + (p.y - q.y) * room / gap, 1)))
                moved = True
            elif s in (0, line.length) or any(abs(p.x - x) + abs(p.y - z) < 0.01 for x, z in path) or gap < room * 1.6:
                points.append((round(p.x, 1), round(p.y, 1)))
        line = LineString(points) if moved else line
    return [tuple(p) for p in line.coords] if moved else path


def save_routes():
    """routes.json: main roads as a graph for finding the way. "n" holds corner
    points x, z of junctions in metres, flattened; "e" the roads between them,
    [from, to, 1 if one way, points between x, z ...]."""
    box = f"{SOUTH},{WEST},{NORTH},{EAST}"
    ways = [w for w in overpass("roads.json", f'[out:json][timeout:180];way["highway"]({box});out tags geom;')
            if WIDTHS.get(w["tags"]["highway"], 5) >= 7 or w["tags"]["highway"] in ("unclassified", "residential") and w["tags"].get("name")]
    paths = []
    for way in ways:
        path = [tuple(round(v, 1) for v in project(p["lon"], p["lat"])) for p in way["geometry"] if p]
        single = way["tags"].get("oneway") in ("yes", "-1") or way["tags"].get("junction") == "roundabout"
        paths.append((path[::-1] if way["tags"].get("oneway") == "-1" else path, int(single)))
    used = defaultdict(int)
    for path, _ in paths:
        for i, p in enumerate(path):
            used[p] += 2 if i in (0, len(path) - 1) else 1
    links, edges = defaultdict(set), []
    for path, single in paths:
        start = 0
        for i in range(1, len(path)):
            if used[path[i]] > 1:
                run = path[start : i + 1]
                if run[0] != run[-1]:
                    edges.append((run, single))
                    links[run[0]].add(run[-1])
                    links[run[-1]].add(run[0])
                start = i
    # Only the connected network counts.
    best, seen = set(), set()
    for node in links:
        if node in seen:
            continue
        part, stack = {node}, [node]
        while stack:
            for other in links[stack.pop()] - part:
                part.add(other)
                stack.append(other)
        seen |= part
        best = max(best, part, key=len)
    nodes = {p: i for i, p in enumerate(sorted(best))}
    flat = [[nodes[run[0]], nodes[run[-1]], single, *(round(v) for p in LineString(run).simplify(2).coords[1:-1] for v in p)]
            for run, single in edges if run[0] in nodes]
    save("routes.json", {"n": [round(v) for p in nodes for v in p], "e": flat})
    print("routes", len(nodes), "junctions,", len(flat), "roads,", Path("routes.json").stat().st_size // 1024, "kB")


def rise(deck, s):
    """Height of a deck at distance s, the same curve as in flyovers.js."""
    length = LineString(deck["path"]).length
    return min(f + (TOP - f) * (1 - math.cos(math.pi * max(0, min(1, d / r)))) / 2
               for f, d, r in zip(deck["feet"], (s, length - s), deck["ramps"]))


def ramps(line, width, streets, held):
    """Split a bridge where it parts from the street beside it at either end:
    level road, raised deck, level road. Also returns the length of both ramps."""
    beside = [(LineString(p), w) for p, _, w, _ in streets if w > 2 and LineString(p).distance(line) < 20]

    def joined(p):
        s = line.project(p)
        a, b = line.interpolate(max(0, s - 2)), line.interpolate(min(line.length, s + 2))
        for other, w in beside:
            if other.distance(p) < (width + w) / 2 + 0.6:
                t = other.project(p)
                c, d = other.interpolate(max(0, t - 2)), other.interpolate(min(other.length, t + 2))
                turn = (b.x - a.x) * (d.x - c.x) + (b.y - a.y) * (d.y - c.y)
                if abs(turn) > 0.8 * a.distance(b) * c.distance(d):
                    return True
        return False

    def reach(steps, fixed):
        if fixed:
            return 0, 60
        # Where a lane crosses close to the foot, a long deck starts beyond it.
        near = [d for d in range(0, int(line.length * 0.6), 2) if any(other.distance(steps(d)) < w / 2 + 2 for other, w in crossing)]
        low = [d for k, d in enumerate(near) if near[0] < 110 and (d < 110 or d - near[0] == 2 * k)]
        s = low[-1] + 4 if low and (low[0] <= 55 or line.length - low[-1] >= 420) else 0
        # A street that joins at an angle counts only near the end itself.
        for d in range(s, int(line.length * 0.3), 2):
            if joined(steps(d)):
                s = d + 2
            elif d > s + 12:
                break
        # A short one climbs faster instead.
        room = min([d for d in near if d > s] or [s + RAMP]) - s
        ramp = min(RAMP, line.length * 0.4, max(80, room / math.acos(1 - 2 * ROOM / TOP) * math.pi))
        return s, round(ramp)

    crossing = [(o, w) for o, w in beside if o.crosses(line)]
    a, first = reach(line.interpolate, held[0])
    b, last = reach(lambda d: line.interpolate(line.length - d), held[1])
    b = line.length - b

    def piece(s, e):
        return [(round(x, 1), round(z, 1)) for x, z in substring(line, s, e).coords] if e - s > 1 else None

    return piece(0, a), piece(a, b), piece(b, line.length), [first, last]


def read_base():
    """The hand-built map: its footprints in ride.js order, roads and water."""
    city = json.loads(Path("city.json").read_text(encoding="utf8"))
    extra = json.loads(Path("expansion.json").read_text(encoding="utf8"))
    gone = set(extra["remove"])
    rings = [p for i, (p, _) in enumerate(city["b"]) if i not in gone] + [p for p, _ in extra["b"]]
    return [Polygon(p) for p in rings], [r for r in city["r"] + extra["r"] if len(r[0]) > 1], city


def read_buildings(db, base):
    """Overture footprints outside the hand-built map, in local metres."""
    taken = STRtree(base)
    rows = db.execute("select shape, floors, use from building").fetchall()
    outlines = transform(from_wkb([bytes(r[0]) for r in rows]), lambda p: np.column_stack(project(p[:, 0], p[:, 1])))
    shapes, floors, use = [], [], []
    for shape, (_, tagged, kind) in zip(outlines, rows):
        for part in get_parts(shape if shape.is_valid else make_valid(shape)):
            if part.geom_type != "Polygon" or part.area < 5:
                continue
            c = part.centroid
            lon, lat = unproject(c.x, c.y)
            if covered(c.x, c.y) or not (WEST < lon < EAST and SOUTH < lat < NORTH):
                continue
            if len(taken.query(part, predicate="intersects")):
                continue
            shapes.append(part)
            floors.append(tagged or 0)
            use.append(kind)
    print(len(rows), "footprints,", len(shapes), "outside the hand-built map", flush=True)
    return shapes, floors, use


def read_places(db):
    rows = db.execute("""select name, coalesce(kind, ''), lon, lat from place
        where confidence >= 0.6 and name is not null and coalesce(status, 'open') = 'open'
        order by confidence desc, name""").fetchall()
    out, seen = [], defaultdict(list)
    for name, kind, lon, lat in rows:
        x, z = project(lon, lat)
        name = " ".join(name.split())
        board = bool(kind) and not BOARDLESS.search(kind)
        # Records of a single doctor are people, not signboards.
        if MEDICAL.search(kind) and not MEDICAL_NAME.search(name):
            board = False
        if not 3 <= len(name) <= 34 or re.search(r"\d{5}|www|\.com|@|http", name.lower()):
            board = False
        plain = re.sub(r"\W", "", name.lower())
        if any(math.hypot(x - u, z - v) < 80 for u, v in seen[plain]):
            continue
        seen[plain].append((x, z))
        out.append((x, z, name, kind, board))
    return out


def read_styles(shapes, storeys, use, places, tree):
    """Read each building's style from its size and its neighbours."""
    centre = np.array([(s.centroid.x, s.centroid.y) for s in shapes])
    area = np.array([s.area for s in shapes])
    by_cell = defaultdict(list)
    for i, c in enumerate(map(tuple, np.floor(centre / 100).astype(int))):
        by_cell[c].append(i)
    trade, works, inside = defaultdict(int), defaultdict(int), {}
    for x, z, name, kind, _ in places:
        c = math.floor(x / 100), math.floor(z / 100)
        if FACTORY.search(kind):
            works[c] += 1
        elif kind and not SACRED.search(kind) and not BOARDLESS.search(kind):
            trade[c] += 1
        role = WORSHIP if SACRED.search(kind) else CIVIC if PUBLIC.search(kind) else None
        if kind == "hindu_place_of_worship" and re.search("mandir|temple", name, re.I):
            role = TEMPLE
        if role is not None:
            for hit in tree.query(Point(x, z), predicate="intersects")[:1]:
                inside.setdefault(int(hit), role)
    out = np.full(len(shapes), COLONY)
    for c, members in by_cell.items():
        a = area[members]
        ring = [(c[0] + i, c[1] + j) for i in (-1, 0, 1) for j in (-1, 0, 1)]
        shops, sheds = sum(trade[r] for r in ring), sum(works[r] for r in ring)
        large = a[a > 500].sum() / a.sum()
        cramped = np.median(a) < 42 and len(a) > 25
        for i in members:
            if storeys[i] >= 5 and area[i] > 120:
                out[i] = TOWER
            elif storeys[i] <= 4 and area[i] > 350 and (sheds > shops or (large > 0.6 and shops < 6)):
                out[i] = INDUSTRIAL
            elif shops >= 14 and area[i] > 60:
                out[i] = MARKET
            elif cramped and storeys[i] <= 2 and area[i] < 90:
                out[i] = BASTI
    old = np.hypot(centre[:, 0] + 120, centre[:, 1] + 40) < 1100
    out[old & (out != TOWER)] = OLD
    for i, role in inside.items():
        # A shrine inside a mall or a tutor in a tower does not name the block.
        if (role in (WORSHIP, TEMPLE) and area[i] < 1500 and storeys[i] <= 4) or (role == CIVIC and area[i] > 150):
            out[i] = role
    named = {"religious": WORSHIP, "education": CIVIC, "medical": CIVIC, "civic": CIVIC, "industrial": INDUSTRIAL}
    for i, u in enumerate(use):
        out[i] = named.get(u, out[i])
    return out


def edge_roads(ring, index, lines, widths):
    """For each edge: the gap to the nearest road edge and that road's width."""
    out = []
    for (x, z), (u, v) in zip(ring, ring[1:]):
        best = (99, 0)
        if math.hypot(u - x, v - z) >= 2.5:
            mid = Point((x + u) / 2, (z + v) / 2)
            for i in index.query(mid.buffer(16)):
                gap = lines[i].distance(mid) - widths[i] / 2
                if gap < best[0]:
                    best = (gap, widths[i])
        out.append(best)
    return out


def clip(shapes, lines, widths, viaduct):
    """Cut footprints off the carriageways so every mapped road is rideable."""
    reserved = [line.buffer(w / 2 + 0.4, quad_segs=4) for line, w in zip(lines, widths)]
    index = STRtree(reserved)
    for i, shape in enumerate(shapes):
        if shape.intersects(viaduct):
            shape = shape.difference(viaduct)
        hits = index.query(shape, predicate="intersects")
        if len(hits):
            shape = shape.difference(union_all([reserved[h] for h in hits]))
        for part in get_parts(shape):
            if part.geom_type != "Polygon" or part.area < 5:
                continue
            part = Polygon(part.exterior)
            slim = part.simplify(0.25)
            # Simplifying may cut a corner back over the kerb; keep it only if clear.
            if len(hits) and any(slim.intersects(lines[h].buffer(widths[h] / 2 + 0.3)) for h in hits):
                slim = part
            if slim.is_valid and slim.geom_type == "Polygon" and slim.area >= 5:
                yield i, slim


def faces_of(ring, index, lines, widths, kind):
    """Road gaps per edge, and the bit mask of edges that would hold shops."""
    faces, fronts = edge_roads(ring, index, lines, widths), 0
    if kind not in QUIET:
        for e, (gap, width) in enumerate(faces[:30]):
            if gap < 8 and width >= (5 if kind == MARKET else 7):
                fronts |= 1 << e
    return faces, fronts


def boards(parts, rings, faces, places):
    """Give each named place the street edge it most likely stands on."""
    index, out = STRtree(parts), defaultdict(list)
    for x, z, name, kind, board in places:
        if not board:
            continue
        point, best = Point(x, z), (30, None)
        for j in index.query(point.buffer(20)):
            away = parts[j].distance(point)
            for e, (gap, width) in enumerate(faces[j][:30]):
                if gap > 12:
                    continue
                (a, c), (d, f) = rings[j][e], rings[j][e + 1]
                dx, dz = d - a, f - c
                t = min(1, max(0, ((x - a) * dx + (z - c) * dz) / (dx * dx + dz * dz)))
                score = away * 1.5 + math.hypot(x - a - t * dx, z - c - t * dz) * 0.4 + gap * 0.3 - min(width, 11) * 0.4
                if score < best[0]:
                    best = (score, (int(j), e, t))
        if best[1]:
            j, e, t = best[1]
            shop = not (SACRED.search(kind) or PUBLIC.search(kind) or FACTORY.search(kind))
            out[j, e].append((t, name, shop))
    return {k: ([name for _, name, _ in sorted(v)], any(shop for _, _, shop in v)) for k, v in out.items()}


def route_lines(local, city):
    return [LineString(p) for p, name, _ in local if name in ROUTE] + [LineString(city["east"])]


def modelled(point, route, margin):
    """Whether a point is among the hand-modelled scenery."""
    return any(math.hypot(point.x - a, point.y - b) < r for a, b, r in LANDMARKS) or any(
        r.distance(point) < margin for r in route
    )


def plant(tiles, grid, labels, streets, local, city, viaduct):
    """Keep mapped crowns that stand clear of roofs, roads, water and the route."""
    x, z, h = trees()
    row, col = grid.index(x, z)
    free = labels[row, col] == 0
    x, z, h = x[free], z[free], h[free]
    paths = [LineString(p) for p, _, _ in streets + local]
    widths = [w for _, _, w in streets + local]
    roads = STRtree(paths)
    water = [LineString(p) for p in city["water"] if len(p) > 1]
    route = route_lines(local, city)
    # Thin overlapping crowns, tallest first.
    taken, kept = set(), 0
    for i in np.argsort(-h, kind="stable"):
        X, Z, H = float(x[i]), float(z[i]), float(h[i])
        cell = int(X // 3), int(Z // 3)
        if cell in taken:
            continue
        point = Point(X, Z)
        if viaduct.distance(point) < 3:
            continue
        if any(paths[j].distance(point) < widths[j] / 2 + 1.3 for j in roads.query(point.buffer(9))):
            continue
        if covered(X, Z) and (any(w.distance(point) < 19 for w in water) or modelled(point, route, 26)):
            continue
        reach = max(1, min(3, round(H / 5)))
        for a in range(1 - reach, reach):
            for b in range(1 - reach, reach):
                taken.add((cell[0] + a, cell[1] + b))
        k = key(X, Z)
        ox, oz = corner(k)
        tiles[k].setdefault("t", []).extend([round((X - ox) * 10), round((Z - oz) * 10), round(H)])
        kept += 1
    return kept


def ground(tiles, local, city):
    """Cut mapped parks, playing fields, lakes and streams into the tiles."""
    box = f"{SOUTH},{WEST},{NORTH},{EAST}"
    ways = overpass(
        "ground.json",
        f'[out:json][timeout:180];(way["leisure"~"^(park|garden|pitch|golf_course|playground)$"]({box});'
        f'way["landuse"~"^(grass|recreation_ground|forest|village_green|cemetery)$"]({box});'
        f'way["natural"~"^(wood|scrub|grassland|water)$"]({box});way["waterway"~"^(river|stream|canal|drain)$"]({box}););'
        "out tags geom;",
    )
    route, count = route_lines(local, city), {"g": 0, "w": 0}
    for way in ways:
        path = [project(p["lon"], p["lat"]) for p in way["geometry"] if p]
        kind = "w" if way["tags"].get("natural") == "water" or "waterway" in way["tags"] else "g"
        if "waterway" in way["tags"]:
            if len(path) < 2:
                continue
            shape = LineString(path).buffer(7 if way["tags"]["waterway"] == "river" else 2.5, quad_segs=2)
        elif len(path) < 4 or path[0] != path[-1]:
            continue
        else:
            shape = make_valid(Polygon(path))
        shape = shape.simplify(0.5)
        x0, z0, x1, z1 = shape.bounds
        for i in range(math.floor(x0 / TILE), math.floor(x1 / TILE) + 1):
            for j in range(math.floor(z0 / TILE), math.floor(z1 / TILE) + 1):
                # Rivers arrive whole; keep the stretch beside mapped streets.
                if f"{i}_{j}" not in tiles:
                    continue
                cell = square(i * TILE, j * TILE, (i + 1) * TILE, (j + 1) * TILE)
                for part in get_parts(shape.intersection(cell)):
                    c = part.centroid
                    if part.geom_type != "Polygon" or part.area < 30:
                        continue
                    # The hand-built map has its own river channel.
                    if covered(c.x, c.y) and ("waterway" in way["tags"] or modelled(c, route, 40)):
                        continue
                    flat = [v for p in compact(part.exterior.coords, i * TILE, j * TILE) for v in p]
                    tiles[f"{i}_{j}"].setdefault(kind, []).append(flat)
                    count[kind] += 1
    return count


def read_railway(roads):
    """Tracks, the ways trains take over them, and the roads that cross."""
    box = f"{SOUTH},{WEST},{NORTH},{EAST}"
    found = overpass(
        "tracks.json",
        f'[out:json][timeout:180];(way["railway"~"^(rail|narrow_gauge|construction|disused|abandoned)$"]({box});'
        f'node["railway"="level_crossing"]({box});node["railway"~"^(station|halt)$"]({box}););out tags geom;',
    )
    # The metro depot has standard gauge.
    ways = [e for e in found if e["type"] == "way" and e["tags"]["railway"] == "rail" and e["tags"].get("gauge") != "1435"]
    lines = [[tuple(round(v, 1) for v in project(p["lon"], p["lat"])) for p in e["geometry"]] for e in ways]
    links = defaultdict(set)
    for path in lines:
        for a, b in zip(path, path[1:]):
            links[a].add(b)
            links[b].add(a)
    ends = [p for p in links if len(links[p]) == 1]

    def way(points):
        """Shortest run through these places without doubling back at a switch."""
        nodes = [min(links if 0 < i < len(points) - 1 else ends, key=lambda p: math.dist(p, q)) for i, q in enumerate(points)]
        before, run = None, []
        for start, goal in zip(nodes, nodes[1:]):
            queue, done, cost, came = [(0, start, before or start)], set(), {}, {}
            while queue:
                c, n, p = heapq.heappop(queue)
                if (n, p) in done:
                    continue
                done.add((n, p))
                if n == goal:
                    break
                for m in links[n]:
                    if p != n and np.dot((n[0] - p[0], n[1] - p[1]), (m[0] - n[0], m[1] - n[1])) < 0.8 * math.dist(p, n) * math.dist(n, m):
                        continue
                    if c + math.dist(n, m) < cost.get((m, n), math.inf):
                        cost[m, n], came[m, n] = c + math.dist(n, m), (n, p)
                        heapq.heappush(queue, (cost[m, n], m, n))
            assert n == goal, ("no way to", goal)
            state, leg = (n, p), [n]
            while state in came:
                state = came[state]
                leg.append(state[0])
            before, run = p, run[:-1] + leg[::-1]
        return run

    routes = [way(points) for points in TRAINS]
    main = {frozenset(pair) for run in routes for pair in zip(run, run[1:])}
    crossings = []
    bridges = [LineString(p) for e, p in zip(ways, lines) if e["tags"].get("bridge")]
    index = STRtree([LineString(p) for p, *_ in roads])
    for run in routes:
        line = LineString(run)
        for j in index.query(line, predicate="intersects"):
            path, name, width = roads[j][:3]
            road = LineString(path)
            if width < 4 or name == "Shastri Flyover":
                continue
            for p in get_parts(line.intersection(road)):
                if p.geom_type != "Point" or any(math.dist((p.x, p.y), c[:2]) < 14 for c in crossings) or any(b.distance(p) < 12 for b in bridges):
                    continue
                s = road.project(p)
                a, b = road.interpolate(max(0, s - 3)), road.interpolate(min(road.length, s + 3))
                crossings.append([round(p.x, 1), round(p.y, 1), round(math.atan2(b.y - a.y, b.x - a.x), 2), width])
    stations = [[*(round(v) for v in project(e["lon"], e["lat"])), e["tags"]["name"]] for e in found
                if e["type"] == "node" and e["tags"]["railway"] in ("station", "halt") and e["tags"].get("station") != "subway"]
    print("railway", round(sum(LineString(p).length for p in lines)), "m of track,", len(crossings), "level crossings,", [s[2] for s in stations],
          [round(LineString(r).length) for r in routes])

    def flat(path):
        return [v for p in path for v in p]

    return union_all([LineString(p) for p in lines]), {
        "tracks": [[flat(p), int(any(frozenset(pair) in main for pair in zip(p, p[1:])))] for p in lines],
        "routes": [flat(r) for r in routes], "crossings": crossings, "stations": stations}


def read_metro():
    """Centre line of the open Yellow Line viaduct and its stations along it."""
    box = f"{SOUTH},{WEST},{NORTH},{EAST}"
    found = overpass(
        "metro.json",
        f'[out:json][timeout:120];(way["railway"="subway"]["bridge"][!"service"][!"construction"]({box});'
        f'node["railway"="stop"]["name"]({box}););out tags geom;',
    )
    ways = [LineString([project(p["lon"], p["lat"]) for p in e["geometry"]]) for e in found if e["type"] == "way"]
    tracks = sorted(get_parts(line_merge(union_all(ways))), key=lambda g: -g.length)
    # Walk one track and take the middle between it and the other.
    first, rest = tracks[0], union_all(tracks[1:])
    middle = []
    for s in np.arange(0, first.length, 9):
        p = first.interpolate(s)
        q = rest.interpolate(rest.project(p)) if rest.geom_type == "LineString" else nearest_points(rest, p)[0]
        near = p.distance(q) < 14
        middle.append(((p.x + q.x) / 2, (p.y + q.y) / 2) if near else (p.x, p.y))
    line = LineString(middle)
    stops = {}
    for e in found:
        if e["type"] == "node":
            p = Point(project(e["lon"], e["lat"]))
            if line.distance(p) < 15:
                stops.setdefault(e["tags"]["name"], []).append(line.project(p))
    stations = sorted((round(float(np.mean(v)), 1), name) for name, v in stops.items())
    # A renamed station may still have a stop under its old working name.
    stations = [s for s in stations if not (
        re.fullmatch(r"Super Corridor \d", s[1]) and any(o != s and abs(o[0] - s[0]) < 100 for o in stations))]
    print("metro", round(line.length), "m,", len(tracks), "tracks", [round(g.length) for g in tracks[:4]], stations)
    return line, stations


def areas(places):
    box = f"{SOUTH},{WEST},{NORTH},{EAST}"
    kinds = "amenity shop tourism leisure railway aeroway place landuse junction historic".split()
    named = overpass(
        "named.json",
        "[out:json][timeout:180];(" + "".join(f'nwr["name"]["{k}"]({box});' for k in kinds) + ");out center tags;",
    )
    pool = [(e["tags"]["name"], *project(*((e.get("center") or e)[a] for a in ("lon", "lat")))) for e in named]
    out = []
    for label, pattern in FAMOUS.items():
        hits = [p for p in pool if re.search(pattern, p[0], re.I)]
        if label not in MAPPED:
            hits += [(name, x, z) for x, z, name, _, _ in places if re.search(pattern, name, re.I)]
        if not hits:
            print("no position for", label)
            continue
        # The middle of the matches resists a single misplaced record.
        mx, mz = np.median([p[1] for p in hits]), np.median([p[2] for p in hits])
        name, x, z = min(hits, key=lambda p: math.hypot(p[1] - mx, p[2] - mz))
        lon, lat = unproject(x, z)
        print(f"{label}: {name!r}, one of {len(hits)}, at {lat:.4f}, {lon:.4f}")
        out.append([round(x), round(z), label])
    return out + [[x, z, label] for label, (x, z) in PLACED.items()]


def compact(ring, ox, oz):
    """Corner points in whole decimetres from the tile corner, without repeats."""
    points = [(round((x - ox) * 10), round((z - oz) * 10)) for x, z in ring[:-1]]
    return [p for before, p in zip(points[-1:] + points, points) if p != before]


def save(path, data):
    Path(path).write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf8")


def build():
    db, grid = overture(), Grid()
    streets, main, decks = read_roads()
    beams = [(deck["path"], deck["name"], deck["width"]) for deck in decks]
    places = read_places(db)
    base, local, city = read_base()
    shapes, floors, use = read_buildings(db, base)

    # Both sets are sampled together, so trees can avoid every roof.
    everything = shapes + base
    labels = grid.label(everything)
    tagged = np.array(floors + [0] * len(base))
    storeys = np.where(tagged > 0, tagged, grid.storeys(everything, labels))
    known = storeys > 0
    storeys[~known] = 1
    roof = roofs(everything)
    style = read_styles(everything, storeys, use + [None] * len(base), places, STRtree(everything))
    n = len(shapes)
    digits = "0123456789abcdefghijklmnopqrstuvwxyz"
    lines, widths = [LineString(p) for p, *_ in streets + beams], [road[2] for road in streets + beams]
    index = STRtree(lines)
    rails, railway = read_railway(streets + local)
    track = rails.buffer(2.7)
    # Buildings of the hand-built map that stand on a road of the streamed map
    # move to the tiles, where they are clipped like the rest.
    moved = [i for i, s in enumerate(base) if any(
        lines[j].distance(s) < widths[j] / 2 + 0.4 for j in index.query(s.buffer(8))) or s.intersects(track)]
    save("base.json", {
        "moved": moved,
        "storeys": "".join(digits[min(s, 35)] if k else "0" for s, k in zip(storeys[n:], known[n:])),
        "styles": "".join(map(str, style[n:])),
        "roofs": "".join(map(str, roof[n:])),
    })
    print("sampled heights, roofs and styles;", len(moved), "hand-built buildings moved to tiles", flush=True)

    tiles, parts, rings, faces, records = defaultdict(dict), [], [], [], []
    # The hand-built map's roads cross the seam, so tiles keep clear of them too.
    both = [road[:3] for road in streets + beams] + local
    all_lines, all_widths = [LineString(p) for p, _, _ in both], [w for _, _, w in both]
    all_index = STRtree(all_lines)
    metro, stations = read_metro()
    viaduct = union_all([metro.buffer(5.5)] + [substring(metro, s - 70, s + 70).buffer(12, cap_style="flat") for s, _ in stations] + [track])
    source = list(range(n)) + [n + i for i in moved]
    for i, part in clip([everything[i] for i in source], all_lines, all_widths, viaduct):
        i = source[i]
        k = key(part.centroid.x, part.centroid.y)
        ox, oz = corner(k)
        ring = compact(part.exterior.coords, ox, oz)
        if len(ring) < 3:
            continue
        outline = [*ring[0]]
        for a, b in zip(ring, ring[1:]):
            outline += [b[0] - a[0], b[1] - a[1]]
        rings.append([(x / 10 + ox, z / 10 + oz) for x, z in ring + ring[:1]])
        gaps, fronts = faces_of(rings[-1], all_index, all_lines, all_widths, style[i])
        faces.append(gaps)
        parts.append(part)
        found = tiles[k].setdefault("b", [])
        found.append([outline, int(storeys[i]), int(style[i]), int(roof[i]), fronts])
        records.append((k, len(found) - 1))
    names = 0
    outside = [p for p in places if not covered(p[0], p[1])]
    for (j, e), (found, shop) in boards(parts, rings, faces, outside).items():
        k, b = records[j]
        building = tiles[k]["b"][b]
        if shop and building[2] not in QUIET:
            building[4] |= 1 << e
        for name in found:
            tiles[k].setdefault("s", []).append([b, e, name])
            names += 1

    # Ordinary buildings of the hand-built map get the same shops and names.
    # Those along the ride route already have modelled fronts.
    base_lines, base_widths = [LineString(p) for p, _, _ in local], [w for _, _, w in local]
    base_index, route, taken = STRtree(base_lines), route_lines(local, city), set(moved)
    plain = [i for i, s in enumerate(base) if i not in taken and not modelled(s.centroid, route, 34)]
    base_rings = [list(base[i].exterior.coords) for i in plain]
    base_faces, base_fronts = [], {}
    for i, ring in zip(plain, base_rings):
        gaps, base_fronts[i] = faces_of(ring, base_index, base_lines, base_widths, style[n + i])
        base_faces.append(gaps)
    inner = [p for p in places if covered(p[0], p[1])]
    for (j, e), (found, shop) in boards([base[i] for i in plain], base_rings, base_faces, inner).items():
        i = plain[j]
        if shop and style[n + i] not in QUIET:
            base_fronts[i] |= 1 << e
        tile = tiles[key(base[i].centroid.x, base[i].centroid.y)]
        for name in found:
            tile.setdefault("n", []).append([i, e, name])
            names += 1
    for i, fronts in base_fronts.items():
        tiles[key(base[i].centroid.x, base[i].centroid.y)].setdefault("f", []).append([i, fronts])

    # A road run goes in every tile it touches, so each tile is rideable alone
    # and street furniture near an edge can keep clear of the lane beyond.
    for (path, name, width, half), line in zip(streets, lines):
        x0, z0, x1, z1 = line.bounds
        for i in range(math.floor((x0 - 12) / TILE), math.floor((x1 + 12) / TILE) + 1):
            for j in range(math.floor((z0 - 12) / TILE), math.floor((z1 + 12) / TILE) + 1):
                if line.distance(square(i * TILE, j * TILE, (i + 1) * TILE, (j + 1) * TILE)) < 12:
                    tiles[f"{i}_{j}"].setdefault("r", []).append([path, name, width] + [1] * half)
    print("parks and water", ground(tiles, local, city))
    planted = plant(tiles, grid, labels, [road[:3] for road in streets + beams], local, city, viaduct)

    out = Path("tiles")
    out.mkdir(exist_ok=True)
    for old in out.glob("*.json"):
        old.unlink()
    for k, data in tiles.items():
        save(out / f"{k}.json", data)
    from basins import bake
    bake(tiles, city["water"])
    # Main roads for the city map, simplified to about 4 m.
    roads = [[[round(v) for p in LineString(path).simplify(4).coords for v in p], width] for path, _, width in main]
    save(out / "index.json", {"tiles": sorted(tiles), "roads": roads, "areas": areas(places), "metro": {
        "path": [round(v, 1) for p in metro.coords for v in p], "stations": stations}, "railway": railway,
        "flyovers": [{**deck, "path": [v for p in deck["path"] for v in p]} for deck in decks]})
    print(len(tiles), "tiles,", len(parts), "buildings,", names, "names,", planted, "trees,", len(streets), "roads")
    print("styles", dict(zip(STYLES, np.bincount(style, minlength=9).tolist())), "roofs", np.bincount(roof).tolist())
    print("storeys", np.bincount(storeys).tolist(), "unmeasured", int((~known).sum()))


if __name__ == "__main__":
    save_routes()
    build()
