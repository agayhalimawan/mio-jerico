#!/usr/bin/env python3
"""Lossless head cutouts for MIO.JERICO.

    pip install pillow numpy rembg onnxruntime
    python tools/extract_jerico.py            # reads assets/raw, writes assets/rider

Every mask is (portrait matte) AND (hand-traced polygon). The matte handles
hair; the polygon removes chopsticks, the chin hand, the table QR stand and
the pillion passenger. Coordinates are pixels of the original photos.
Nothing is resized and opaque pixels are never altered.
Photos are matted one per process run, because the model needs a lot of RAM.
"""
import argparse, io, json, subprocess, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
RAW, OUT = ROOT / "assets/raw", ROOT / "assets/rider"
CACHE = RAW / ".matte"

# crop: matte window in the photo. poly / eyes / chin: relative to that crop.
FACES = {
    "face-laugh": dict(raw="laugh", crop=(200, 130, 540, 640), gain=1.75,
        eyes=((146, 234), (243, 227)), chin=(195, 405), poly=[
        (0, 0), (340, 0), (340, 300), (290, 300), (266, 328), (252, 350), (238, 372), (226, 389),
        (211, 401), (194, 406), (170, 402), (142, 389), (116, 368), (98, 340), (88, 314), (66, 317), (0, 312)]),
    "face-sly": dict(raw="sly", crop=(330, 300, 930, 1000), gain=1.0,
        eyes=((123, 327), (259, 340)), chin=(190, 575), poly=[
        (0, 0), (600, 0), (600, 440), (452, 462), (430, 474), (412, 480), (400, 512), (380, 545),
        (352, 552), (325, 537), (300, 520), (277, 502), (262, 486), (245, 474), (215, 470),
        (197, 480), (183, 495), (150, 503), (118, 508), (0, 512)]),
    "face-smile": dict(raw="smile", crop=(130, 0, 440, 360), gain=1.0, choke=5,
        eyes=((115, 141), (185, 141)), chin=(140, 275), poly=[
        (0, 0), (310, 0), (310, 212), (228, 212), (220, 207), (216, 228), (208, 244), (197, 254),
        (181, 265), (162, 273), (140, 275), (122, 270), (107, 257), (96, 238), (88, 222), (82, 208), (0, 210)]),
    "face-panic": dict(raw="panic", crop=(0, 0, 520, 760), gain=1.0,
        eyes=((172, 277), (340, 260)), chin=(300, 612), poly=[
        (0, 175), (12, 110), (40, 60), (85, 22), (140, 3), (170, 0), (520, 0), (520, 540), (392, 562),
        (368, 594), (346, 608), (300, 614), (250, 610), (200, 598), (150, 582), (115, 558), (88, 528),
        (68, 494), (58, 478), (30, 477), (8, 462), (0, 450)]),
    "face-helmet": dict(raw="helmet", crop=(500, 0, 710, 230), gain=1.15,
        eyes=((92, 120), (123, 122)), chin=(100, 178), poly=[
        (49, 50), (60, 46), (70, 38), (82, 32), (95, 28), (112, 26), (135, 30), (152, 44), (170, 70), (170, 120),
        (156, 150), (146, 168), (134, 166), (124, 158), (119, 163), (113, 172), (102, 179), (90, 178),
        (78, 171), (69, 162), (63, 156), (54, 156), (47, 151), (44, 138), (42, 118), (41, 100), (42, 80), (44, 62)]),
}


def find_raw(stem):
    for ext in ("jpg", "jpeg", "png", "webp"):
        p = RAW / f"{stem}.{ext}"
        if p.exists():
            return p
    return None


def matte(stem, crop):
    CACHE.mkdir(parents=True, exist_ok=True)
    p = CACHE / f"{stem}.png"
    if not p.exists():
        try:
            from rembg import new_session, remove
        except ImportError:
            print(f"  ! rembg missing: {stem} uses the traced polygon only")
            return Image.new("L", (crop[2] - crop[0], crop[3] - crop[1]), 255)
        im = Image.open(find_raw(stem)).convert("RGB").crop(crop)
        remove(im, session=new_session("birefnet-portrait"), only_mask=True).save(p)
    return Image.open(p).convert("L")


def poly_mask(size, pts, s=8):
    m = Image.new("L", (size[0] * s, size[1] * s), 0)
    ImageDraw.Draw(m).polygon([(x * s, y * s) for x, y in pts], fill=255)
    soft = max(1.0, size[0] / 300)
    return m.resize(size, Image.LANCZOS).filter(ImageFilter.GaussianBlur(soft * .8))


def defringe(rgb, a, rounds=12):
    """Give edge pixels the colour of their nearest solid neighbour (no halo)."""
    known = a >= 250
    src = rgb.astype(np.float64) * known[..., None]
    w = known.astype(np.float64)
    for _ in range(rounds):
        s, n = np.zeros_like(src), np.zeros_like(w)
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                s += np.roll(src, (dy, dx), (0, 1)); n += np.roll(w, (dy, dx), (0, 1))
        new = (w == 0) & (n > 0)
        src[new] = s[new] / n[new][:, None]; w[new] = 1
    out = rgb.copy()
    edge = (a > 0) & ~known & (w > 0)
    out[edge] = np.clip(src[edge] * .96, 0, 255).astype(np.uint8)
    out[a == 0] = 0
    return out


def save_lossless(im, name):
    enc = {}
    b = io.BytesIO(); im.save(b, "WEBP", lossless=True, quality=100, method=6, exact=True); enc["webp"] = b.getvalue()
    b = io.BytesIO(); im.save(b, "PNG", optimize=True, compress_level=9); enc["png"] = b.getvalue()
    ext = min(enc, key=lambda k: len(enc[k]))
    back = np.asarray(Image.open(io.BytesIO(enc[ext])).convert("RGBA"))
    assert np.array_equal(back, np.asarray(im)), f"{name}: encode is not lossless"
    for old in OUT.glob(name + ".*"):
        old.unlink()
    p = OUT / f"{name}.{ext}"; p.write_bytes(enc[ext])
    return p


def hexc(c):
    return "#%02X%02X%02X" % tuple(int(v) for v in c)


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--matte-only"); o = ap.parse_args()
    if o.matte_only:
        c = FACES[o.matte_only]; matte(c["raw"], c["crop"]); return
    OUT.mkdir(parents=True, exist_ok=True)
    man, colors = {}, dict(hairColor="#171516", hairHighlight="#3A3436", skinTone="#C08562")
    for name, c in FACES.items():
        p = find_raw(c["raw"])
        if not p:
            print(f"  - {name}: no raw photo, vector fallback will be used"); continue
        if not (CACHE / f"{c['raw']}.png").exists():
            subprocess.run([sys.executable, __file__, "--matte-only", name], check=True)
        src = np.asarray(Image.open(p).convert("RGB").crop(c["crop"]))
        size = (src.shape[1], src.shape[0])
        m = matte(c["raw"], c["crop"])
        if c.get("choke"):                                            # trims the green wall spill
            m = m.filter(ImageFilter.MinFilter(c["choke"])).filter(ImageFilter.GaussianBlur(.9))
        m = np.asarray(m, float)
        m = np.clip((m - 46) / (232 - 46), 0, 1)                      # pull the edge ~1px inward
        a = np.rint(m * np.asarray(poly_mask(size, c["poly"]), float)).astype(np.uint8)
        a[a < 6] = 0
        rgb = defringe(src, a)
        assert np.array_equal(rgb[a >= 250], src[a >= 250])           # solid pixels untouched
        ys, xs = np.nonzero(a)
        x0, y0, x1, y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
        im = Image.fromarray(np.dstack([rgb, a])[y0:y1, x0:x1], "RGBA")
        f = save_lossless(im, name)
        rel = lambda q: [int(q[0] - x0), int(q[1] - y0)]
        man[name] = dict(src=f"./assets/rider/{f.name}", w=im.width, h=im.height,
                         eyes=[rel(e) for e in c["eyes"]], chin=rel(c["chin"]), gain=c["gain"])
        print(f"  + {f.name}: {im.width}x{im.height}, {f.stat().st_size/1024:.1f} KB")
        if name == "face-smile":
            hair = rgb[26:44, 105:180].reshape(-1, 3); lum = hair.sum(1)
            colors["hairColor"] = hexc(np.median(hair, 0))
            colors["hairHighlight"] = hexc(np.clip(hair[lum >= np.percentile(lum, 90)].mean(0) * 1.4 + 18, 0, 255))
            colors["skinTone"] = hexc(np.median(rgb[160:200, 92:112].reshape(-1, 3), 0))
    js = "// AUTO-GENERATED by tools/extract_jerico.py. Lists only files that exist.\nwindow.MIO_ASSETS = "
    (ROOT / "js/rider-manifest.js").write_text(js + json.dumps(dict(faces=man, **colors), indent=2) + ";\n")
    print("  colours:", colors)


if __name__ == "__main__":
    main()
