"""Generate upright responsive gallery assets from the photographer's originals."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import json
import sys
from PIL import Image, ImageOps

root = Path(__file__).resolve().parents[1]
public = root / "public"
meta = root / "src/content"
if len(sys.argv) != 2:
    raise SystemExit("Pass the originals directory containing horizontal/ and vertical/.")
source = Path(sys.argv[1]).resolve()

entries = json.loads((meta / "gallery-source.json").read_text())
# The original collections contain quarter-turned copies of the same scenes.
# This audited per-photo inventory distinguishes aspect ratio from scene orientation.
upright_sources = json.loads((meta / "gallery-orientation.json").read_text())
if set(upright_sources) != {entry["name"] for entry in entries} or not set(upright_sources.values()) <= {"horizontal", "vertical"}:
    raise SystemExit("The upright source inventory must cover every original photo.")


def write_image(img, relative_path, quality):
    out = public / relative_path
    out.parent.mkdir(parents=True, exist_ok=True)
    img.save(out, "WEBP", quality=quality, method=5)
    return {"src": "/" + relative_path, "width": img.width, "height": img.height}


def photo(entry):
    name = entry["name"]
    src = source / upright_sources[name] / f"{name}.{entry['extension']}"
    with Image.open(src) as original:
        img = ImageOps.exif_transpose(original).convert("RGB")
        full = img.copy()
        full.thumbnail((1500, 1500), Image.Resampling.LANCZOS)
        mobile = ImageOps.fit(img, (456, 570), Image.Resampling.LANCZOS)
        desktop = ImageOps.fit(img, (720, 480), Image.Resampling.LANCZOS)
        return {
            **entry,
            "image": write_image(full, f"media/photos/full/{name}.webp", 80),
            "thumbnail": write_image(mobile, f"media/photos/thumb/{name}.webp", 76),
            "landscapeThumbnail": write_image(desktop, f"media/photos/thumb-landscape/{name}.webp", 76),
        }


with ThreadPoolExecutor(max_workers=4) as pool:
    gallery = list(pool.map(photo, entries))
(meta / "gallery-assets.json").write_text(json.dumps(gallery, ensure_ascii=False) + "\n")
