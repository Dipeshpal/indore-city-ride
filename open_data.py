"""Open datasets for Indore, fetched once and cached for stream_tiles.py.

Nothing here runs in the game. Every source is free and needs no key:

- Overture Maps buildings: OpenStreetMap, Google Open Buildings and Microsoft
  footprints already merged into one layer (ODbL 1.0).
- Overture Maps places: shop and institution names (CDLA-Permissive 2.0,
  Apache 2.0 and CC0 1.0, by record).
- Google Open Buildings 2.5D Temporal, 2023: building height (CC BY 4.0).
- Meta and WRI canopy height maps v2: tree crowns (CC BY 4.0).
- ESA WorldCover Sentinel-2 composite, 2021: roof colour (CC BY 4.0).
- OpenStreetMap roads and localities through Overpass (ODbL 1.0).

Install with: python -m pip install duckdb rasterio scipy requests "shapely>=2"
"""

import json
import math
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np
import rasterio
import requests
import shapely
from rasterio.enums import Resampling
from rasterio.features import rasterize
from rasterio.warp import transform, transform_bounds
from rasterio.windows import from_bounds
from scipy import ndimage

# Window around the Indore municipal limits (75.795-75.929 E, 22.657-22.787 N).
WEST, SOUTH, EAST, NORTH = BOUNDS = 75.78, 22.64, 75.95, 22.79
OVERTURE = "2026-12-16.0"
CACHE = Path.home() / ".cache" / "indore-city-ride" / "open-data"
UTM = "EPSG:32643"
CELL = 2  # metres per cell of the sampling grid
OVERPASS = "https://overpass-api.de/api/interpreter"
AGENT = {"User-Agent": "IndoreCityRide/1.0 (+https://github.com/Dipeshpal/indore-city-ride)"}
GDAL = {
    "GDAL_DISABLE_READDIR_ON_OPEN": "EMPTY_DIR",
    "GDAL_HTTP_MERGE_CONSECUTIVE_RANGES": "YES",
    "GDAL_HTTP_MAX_RETRY": "4",
}


def project(lon, lat):
    """Local game metres. Works on numbers and on arrays."""
    return (lon - 75.855) * 102700, (22.718 - lat) * 111000


def unproject(x, z):
    return x / 102700 + 75.855, 22.718 - z / 111000


def cached(name, make):
    file = CACHE / name
    if not file.exists():
        CACHE.mkdir(parents=True, exist_ok=True)
        start = time.time()
        make(file)
        print(name, f"{file.stat().st_size / 1e6:.1f} MB", f"{time.time() - start:.0f} s", flush=True)
    return file


def overture():
    """Open the Indore extract of Overture buildings and places."""
    import duckdb

    def make(file):
        part = file.with_suffix(".part")
        part.unlink(missing_ok=True)
        db = duckdb.connect(str(part))
        db.execute("install httpfs; load httpfs; install spatial; load spatial; set s3_region='us-west-2'")
        source = f"s3://overturemaps-us-west-2/release/{OVERTURE}/theme=%s/type=%s/*"
        inside = f"bbox.xmin < {EAST} and bbox.xmax > {WEST} and bbox.ymin < {NORTH} and bbox.ymax > {SOUTH}"
        db.execute(f"""create table building as select st_aswkb(geometry) as shape, num_floors as floors,
            subtype as use from read_parquet('{source % ("buildings", "building")}') where {inside}""")
        db.execute(f"""create table place as select names."primary" as name, basic_category as kind, confidence,
            operating_status as status, st_x(geometry) as lon, st_y(geometry) as lat
            from read_parquet('{source % ("places", "place")}') where {inside}""")
        db.close()
        part.rename(file)

    return duckdb.connect(str(cached(f"overture-{OVERTURE}.db", make)), read_only=True)


def overpass(name, query):
    def make(file):
        for attempt in range(5):
            res = requests.post(OVERPASS, data={"data": query}, headers=AGENT, timeout=240)
            if res.status_code not in (429, 504):
                break
            time.sleep(30 * (attempt + 1))
        res.raise_for_status()
        file.write_bytes(res.content)

    return json.loads(cached(name, make).read_bytes())["elements"]


class Grid:
    """A 2 m UTM grid over the window, holding building height and presence."""

    def __init__(self):
        box = [math.floor(v / CELL) * CELL for v in transform_bounds("EPSG:4326", UTM, *BOUNDS)]
        self.left, self.bottom, self.right, self.top = box
        self.cols = int((self.right - self.left) / CELL)
        self.rows = int((self.top - self.bottom) / CELL)
        self.affine = rasterio.transform.from_origin(self.left, self.top, CELL, CELL)
        self.height, self.presence = np.load(cached("height-2023.npz", self.fetch))["a"].astype("f4")

    def fetch(self, file):
        root = "https://storage.googleapis.com/open-buildings-temporal-data/"
        manifest = requests.get(root + "v1/manifests/39_EPSG_32643_2023_06_30.json", timeout=60).json()
        prefix = manifest["uriPrefix"].replace("gs://open-buildings-temporal-data/", root)
        urls = []
        for tileset in manifest["tilesets"]:
            for source in tileset["sources"]:
                at, size = source["affineTransform"], source["dimensions"]
                x, y = at["translateX"], at["translateY"]
                if (
                    x < self.right
                    and x + size["width"] / 2 > self.left
                    and y > self.bottom
                    and y - size["height"] / 2 < self.top
                ):
                    urls.append(prefix + source["uris"][0])
        out = np.full((2, self.rows, self.cols), np.nan, "f4")

        def read(url):
            with rasterio.Env(**GDAL), rasterio.open("/vsicurl/" + url) as src:
                b = src.bounds
                x0, y0 = max(b.left, self.left), max(b.bottom, self.bottom)
                x1, y1 = min(b.right, self.right), min(b.top, self.top)
                shape = (2, round((y1 - y0) / CELL), round((x1 - x0) / CELL))
                window = from_bounds(x0, y0, x1, y1, src.transform)
                # Bands: fractional count, height, presence.
                return x0, y1, src.read([2, 3], window=window, out_shape=shape, resampling=Resampling.average)

        with ThreadPoolExecutor(6) as pool:
            for x, y, data in pool.map(read, urls):
                col, row = round((x - self.left) / CELL), round((self.top - y) / CELL)
                view = out[:, row : row + data.shape[1], col : col + data.shape[2]]
                data = data[:, : view.shape[1], : view.shape[2]]
                view[:] = np.where(data > -90, data, view)
        np.savez_compressed(file, a=np.nan_to_num(out).astype("f2"))

    def index(self, x, z):
        """Row and column of local game coordinates, clipped to the grid."""
        lon, lat = unproject(np.asarray(x), np.asarray(z))
        e, n = transform("EPSG:4326", UTM, lon, lat)
        col = ((np.asarray(e) - self.left) / CELL).astype(int)
        row = ((self.top - np.asarray(n)) / CELL).astype(int)
        return row.clip(0, self.rows - 1), col.clip(0, self.cols - 1)

    def label(self, shapes):
        """Rasterize local-metre polygons as 1-based labels."""

        def to_utm(xy):
            lon, lat = unproject(xy[:, 0], xy[:, 1])
            return np.column_stack(transform("EPSG:4326", UTM, lon, lat))

        warped = shapely.transform(np.array(shapes, dtype=object), to_utm)
        return rasterize(
            ((s, i + 1) for i, s in enumerate(warped)),
            out_shape=(self.rows, self.cols),
            transform=self.affine,
            dtype="int32",
        )

    def storeys(self, shapes, labels):
        """Storeys per shape from the 90th percentile height inside it."""
        inside = (labels > 0) & (self.presence > 0.2)
        ids, metres = labels[inside], self.height[inside]
        order = np.lexsort((metres, ids))
        ids, metres = ids[order], metres[order]
        wanted = np.arange(1, len(shapes) + 1)
        first = np.searchsorted(ids, wanted)
        last = np.searchsorted(ids, wanted, side="right")
        roof = np.zeros(len(shapes))
        seen = last > first
        roof[seen] = metres[(first + (last - first - 1) * 0.9).astype(int)[seen]]
        # Footprints under a cell or two are read at their centre.
        lost = np.flatnonzero(~seen)
        if len(lost):
            centres = [shapes[i].centroid for i in lost]
            row, col = self.index([c.x for c in centres], [c.y for c in centres])
            roof[lost] = self.height[row, col]
        # Checked against about 90 tagged buildings: a storey is some 3.1 m and
        # this percentile sits about 1 m high from parapets and stair heads.
        return np.where(roof > 1.5, np.clip(np.rint((roof - 1) / 3.1), 1, 35), 0).astype(int)


def roofs(shapes):
    """Roof class per shape: 0 concrete, 1 pale, 2 blue sheet, 3 red or rust, 4 dark.

    Sentinel-2 cells are 10 m, so only roofs of 150 m2 or more are read.
    """

    def make(file):
        url = (
            "/vsicurl/https://esa-worldcover-s2.s3.amazonaws.com/rgbnir/2021/N22/"
            "ESA_WorldCover_10m_2021_v200_N22E075_S2RGBNIR.tif"
        )
        with rasterio.Env(**GDAL), rasterio.open(url) as src:
            window = from_bounds(*BOUNDS, src.transform).round_offsets().round_lengths()
            at = np.array(src.window_transform(window)[:6])
            np.savez_compressed(file, a=src.read([1, 2, 3], window=window), t=at)

    data = np.load(cached("sentinel2-2021.npz", make))
    image, at = data["a"].astype("f4"), data["t"]
    out = np.zeros(len(shapes), int)
    big = [i for i, s in enumerate(shapes) if s.area >= 150]
    points = [shapes[i].representative_point() for i in big]
    lon, lat = unproject(np.array([p.x for p in points]), np.array([p.y for p in points]))
    col = ((lon - at[2]) / at[0]).astype(int).clip(0, image.shape[2] - 1)
    row = ((lat - at[5]) / at[4]).astype(int).clip(0, image.shape[1] - 1)
    red, green, blue = image[:, row, col]
    light = red + green + blue
    # Compare with the city's own typical roof, which removes haze and season.
    warm = (red / blue) / np.median(red / blue)
    glow = light / np.median(light)
    kind = np.zeros(len(big), int)
    kind[glow < 0.72] = 4
    kind[glow > 1.45] = 1
    kind[warm > 1.22] = 3
    kind[warm < 0.76] = 2
    out[big] = kind
    return out


def trees():
    """Crown tops as arrays of local x, z and height in metres."""

    def quadkey(lon, lat, zoom=10):
        n = 2**zoom
        x = int((lon + 180) / 360 * n)
        y = int((1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n)
        return "".join(str((x >> i & 1) + 2 * (y >> i & 1)) for i in range(zoom - 1, -1, -1))

    def make(file):
        root = "/vsicurl/https://dataforgood-fb-data.s3.amazonaws.com/forests/v2/global/dinov3_global_chm_v2_ml3/chm/"
        found = []
        for key in sorted({quadkey(lon, lat) for lon in (WEST, EAST) for lat in (SOUTH, NORTH)}):
            with rasterio.Env(**GDAL), rasterio.open(f"{root}{key}.tif") as src:
                want, have = transform_bounds("EPSG:4326", src.crs, *BOUNDS), src.bounds
                box = (
                    max(want[0], have.left),
                    max(want[1], have.bottom),
                    min(want[2], have.right),
                    min(want[3], have.top),
                )
                window = from_bounds(*box, src.transform).round_offsets().round_lengths()
                canopy = src.read(1, window=window).astype("f4")
                at = src.window_transform(window)
                smooth = ndimage.gaussian_filter(canopy, 1.2)
                top = (smooth == ndimage.maximum_filter(smooth, 7)) & (canopy >= 4)
                row, col = np.nonzero(top)
                lon, lat = transform(src.crs, "EPSG:4326", at.c + (col + 0.5) * at.a, at.f + (row + 0.5) * at.e)
                x, z = project(np.array(lon), np.array(lat))
                found.append(np.stack([x, z, canopy[row, col]]))
        np.savez_compressed(file, a=np.concatenate(found, axis=1).astype("f4"))

    return np.load(cached("trees-chm-v2.npz", make))["a"]
