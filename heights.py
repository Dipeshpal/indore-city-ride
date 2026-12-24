"""Sample measured building heights for Indore into heights.json.

Source: DLR World Settlement Footprint 3D v2 building height (CC BY 4.0),
average height of the buildings in each 2.8 arcsec (~90 m) cell. Only the
Indore window is read from the global GeoTIFF over HTTP range requests.
Each cell becomes one base-36 character holding storeys at 3.2 m each;
"0" means no buildings were measured there.
"""

import json

import numpy as np
import rasterio
from rasterio.windows import from_bounds

from stream_tiles import EAST, NORTH, SOUTH, WEST

SOURCE = "/vsicurl/https://download.geoservice.dlr.de/WSF3D/files/global/WSF3D_V02_BuildingHeight.tif"
STOREY = 3.2


def build():
    with rasterio.open(SOURCE) as src:
        window = from_bounds(WEST, SOUTH, EAST, NORTH, src.transform).round_offsets().round_lengths()
        cells = src.read(1, window=window).astype(float)
        origin = src.window_transform(window)
    metres = np.where(cells > 0, cells * 0.1, 0)
    storeys = np.clip(np.rint(metres / STOREY), 0, 35).astype(int)
    storeys[(metres > 0) & (storeys == 0)] = 1
    digits = "0123456789abcdefghijklmnopqrstuvwxyz"
    rows, cols = storeys.shape
    out = {
        "west": origin.c,
        "north": origin.f,
        "step": origin.a,
        "cols": cols,
        "rows": rows,
        "storeys": "".join(digits[s] for s in storeys.ravel()),
    }
    with open("heights.json", "w", encoding="utf8") as f:
        json.dump(out, f, separators=(",", ":"))
    print(rows, "x", cols, "cells,", int((storeys > 0).sum()), "with buildings, max", storeys.max(), "storeys")


if __name__ == "__main__":
    build()
