"""Rasterize Natural Earth 1:50m land (public domain) to an equirectangular grayscale WebP.

Usage: python scripts/assets/build-earth-mask.py
Needs: Pillow. Writes public/globe/earth-mask.webp (2048x1024, land = white).
"""

import io
import json
import urllib.request
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

URL = "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_land.geojson"
W, H = 2048, 1024
SS = 2  # supersample for smoother coastlines
OUT = Path(__file__).resolve().parents[2] / "public" / "globe" / "earth-mask.webp"


def project(ring):
    return [((lon + 180) / 360 * W * SS, (90 - lat) / 180 * H * SS) for lon, lat in ring]


def main():
    with urllib.request.urlopen(URL) as res:
        data = json.load(io.TextIOWrapper(res, encoding="utf-8"))

    img = Image.new("L", (W * SS, H * SS), 0)
    draw = ImageDraw.Draw(img)
    for feature in data["features"]:
        geom = feature["geometry"]
        polys = geom["coordinates"] if geom["type"] == "MultiPolygon" else [geom["coordinates"]]
        for poly in polys:
            draw.polygon(project(poly[0]), fill=255)
            for hole in poly[1:]:
                draw.polygon(project(hole), fill=0)

    img = img.resize((W, H), Image.LANCZOS).filter(ImageFilter.GaussianBlur(1))
    OUT.parent.mkdir(parents=True, exist_ok=True)
    img.save(OUT, "WEBP", quality=80)
    print(f"wrote {OUT} ({OUT.stat().st_size / 1024:.0f} KB)")


if __name__ == "__main__":
    main()
