"""Make the small surface textures and sky that phones load.

Reads assets/pbr/*.jpg and assets/sky.hdr, and writes assets/pbr/1k/*.webp and
assets/sky_1k.hdr at half their size. Run it after changing one of those files.
Needs Pillow and numpy.
"""

from pathlib import Path

import numpy as np
from PIL import Image


def read_hdr(path):
    raw = Path(path).read_bytes()
    head = raw.index(b"\n\n") + 2
    end = raw.index(b"\n", head)
    _, h, _, w = raw[head:end].split()
    h, w, at = int(h), int(w), end + 1
    out = np.zeros((h, 4, w), np.uint8)
    for y in range(h):
        at += 4
        for c in range(4):
            x = 0
            while x < w:
                n = raw[at]
                if n > 128:
                    out[y, c, x : x + n - 128] = raw[at + 1]
                    x, at = x + n - 128, at + 2
                else:
                    out[y, c, x : x + n] = np.frombuffer(raw, np.uint8, n, at + 1)
                    x, at = x + n, at + 1 + n
    rgbe = out.transpose(0, 2, 1)
    return rgbe[..., :3].astype(np.float64) * np.ldexp(1.0, rgbe[..., 3].astype(int) - 136)[..., None]


def runs(row):
    out, x = bytearray(), 0
    while x < len(row):
        same = 1
        while x + same < len(row) and same < 127 and row[x + same] == row[x]:
            same += 1
        if same > 3:
            out += bytes((128 + same, row[x]))
            x += same
            continue
        n = 1
        while x + n < len(row) and n < 128 and not (x + n + 3 < len(row) and row[x + n] == row[x + n + 1] == row[x + n + 2] == row[x + n + 3]):
            n += 1
        out += bytes((n,)) + row[x : x + n].tobytes()
        x += n
    return out


def write_hdr(path, rgb):
    h, w, _ = rgb.shape
    top = rgb.max(-1)
    exponent = np.where(top > 1e-32, np.frexp(np.maximum(top, 1e-32))[1], -128)
    rgbe = np.dstack([np.clip(rgb * np.ldexp(1.0, 8 - exponent)[..., None], 0, 255).astype(np.uint8), (exponent + 128).astype(np.uint8)])
    body = bytearray(f"#?RADIANCE\nFORMAT=32-bit_rle_rgbe\n\n-Y {h} +X {w}\n".encode())
    for y in range(h):
        body += bytes((2, 2, w >> 8, w & 255))
        for c in range(4):
            body += runs(rgbe[y, :, c])
    Path(path).write_bytes(body)


if __name__ == "__main__":
    out = Path("assets/pbr")
    (out / "1k").mkdir(parents=True, exist_ok=True)
    for file in sorted(out.glob("*.jpg")):
        image, quality = Image.open(file).convert("RGB"), 88 if file.stem.endswith("_nor") else 80
        image.resize((image.width // 2, image.height // 2), Image.LANCZOS).save(out / "1k" / f"{file.stem}.webp", quality=quality, method=6, use_sharp_yuv=True)
    sky = read_hdr("assets/sky.hdr")
    h, w, _ = sky.shape
    write_hdr("assets/sky_1k.hdr", sky.reshape(h // 2, 2, w // 2, 2, 3).mean((1, 3)))
