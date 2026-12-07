#!/usr/bin/env python3
"""
Builds the scroll-scrubbed hero sequence (public/sequence/{desktop,mobile}/NNNN.webp)
from VMS's own photos and shop footage, plus config/sequence.json (frame counts + chapter ranges).

    python3 scripts/build_sequence.py

Requires: Python 3 + Pillow, ffmpeg on PATH.

Each segment is a photo with a slow camera move (Ken Burns) or a clip of real footage.
Segments cross-fade into each other and share one colour grade so the whole thing reads
as one continuous film. To use a single generated/rendered 16:9 shot instead (see
prompts.md in the asset kit), replace SEGMENTS with one {"kind": "video", ...} entry.

Camera moves: (cx, cy, zoom) in normalised source coords. zoom 1 = the largest crop of
the output aspect that fits the source; 1.3 = 30% tighter. `m` overrides for mobile.
"""
import json
import os
import shutil
import subprocess
import tempfile

from PIL import Image, ImageChops, ImageDraw, ImageEnhance, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
G = os.path.join(ROOT, "public/images/gallery")
FOOTAGE = os.path.join(ROOT, "assets/source/shop-footage.mp4")

TARGETS = {
    "desktop": (1280, 720, 64),  # w, h, webp quality
    "mobile": (540, 960, 62),
}
XFADE = 6  # frames of cross-fade between segments
VIDEO_FPS = 10

SEGMENTS = [
    # chapter, kind, source, frames | (start, dur), camera from, camera to, mobile from/to
    dict(ch="intro", kind="photo", src=f"{G}/ram-trx-lifted.webp", n=26,
         a=(0.52, 0.62, 1.0), b=(0.58, 0.7, 1.12), ma=(0.54, 0.5, 1.0), mb=(0.6, 0.62, 1.1)),
    dict(ch="lift", kind="photo", src=f"{G}/ram-2500-lifted.webp", n=24,
         a=(0.5, 0.62, 1.0), b=(0.44, 0.72, 1.35), ma=(0.45, 0.6, 1.0), mb=(0.42, 0.68, 1.25)),
    dict(ch="lift", kind="photo", src=f"{G}/silverado-storefront.webp", n=20,
         a=(0.5, 0.66, 1.15), b=(0.42, 0.74, 1.45), ma=(0.42, 0.6, 1.0), mb=(0.4, 0.7, 1.3)),
    dict(ch="brakes", kind="photo", src=f"{G}/bmw-m3-red-calipers.webp", n=24,
         a=(0.45, 0.72, 1.0), b=(0.5, 0.79, 1.8), ma=(0.45, 0.7, 1.0), mb=(0.5, 0.78, 1.6)),
    dict(ch="brakes", kind="photo", src=f"{G}/corvette-purple-wheels.webp", n=20,
         a=(0.6, 0.7, 1.4), b=(0.62, 0.71, 2.1), ma=(0.6, 0.66, 1.1), mb=(0.62, 0.7, 1.7)),
    dict(ch="tires", kind="video", src=FOOTAGE, t=(3.0, 3.0), a=(0.5, 0.5, 1.0), b=(0.5, 0.52, 1.08)),
    dict(ch="tires", kind="video", src=FOOTAGE, t=(10.0, 2.6), a=(0.55, 0.5, 1.0), b=(0.55, 0.5, 1.06)),
    dict(ch="tires", kind="photo", src=f"{G}/silverado-mountain.webp", n=20,
         a=(0.6, 0.72, 1.5), b=(0.62, 0.76, 2.0), ma=(0.6, 0.68, 1.2), mb=(0.62, 0.74, 1.6)),
    dict(ch="align", kind="video", src=FOOTAGE, t=(18.5, 2.4), a=(0.5, 0.45, 1.0), b=(0.5, 0.45, 1.1)),
    dict(ch="align", kind="photo", src=f"{G}/durango-alignment-rack.webp", n=26,
         a=(0.5, 0.62, 1.0), b=(0.66, 0.66, 1.7), ma=(0.5, 0.55, 1.0), mb=(0.64, 0.62, 1.5)),
    dict(ch="book", kind="photo", src=f"{G}/silverado-lake.webp", n=30,
         a=(0.48, 0.47, 1.5), b=(0.5, 0.45, 1.0), ma=(0.5, 0.5, 1.35), mb=(0.5, 0.5, 1.0)),
]

# Hotspots on the first frame (normalised coords of the FIRST source image).
HOTSPOTS = [
    {"label": "Lift kits", "slug": "lift-kits", "x": 0.662, "y": 0.656},
    {"label": "Wheels", "slug": "custom-wheels", "x": 0.675, "y": 0.80},
    {"label": "Tires", "slug": "tires", "x": 0.862, "y": 0.738},
    {"label": "Alignment", "slug": "alignments", "x": 0.35, "y": 0.83},
]


def ease(t):
    return t * t * (3 - 2 * t)


def crop_box(src_w, src_h, out_w, out_h, cx, cy, zoom):
    aspect = out_w / out_h
    if src_w / src_h > aspect:
        ch = src_h
        cw = ch * aspect
    else:
        cw = src_w
        ch = cw / aspect
    cw /= zoom
    ch /= zoom
    x = min(max(cx * src_w - cw / 2, 0), src_w - cw)
    y = min(max(cy * src_h - ch / 2, 0), src_h - ch)
    return (x, y, x + cw, y + ch)


_vignette = {}


def grade(im):
    """One look for every frame: night-garage contrast, warm mids, darker sky, vignette."""
    im = ImageEnhance.Brightness(im).enhance(0.8)
    im = ImageEnhance.Contrast(im).enhance(1.14)
    im = ImageEnhance.Color(im).enhance(0.92)
    r, g, b = im.split()
    r = r.point(lambda v: min(255, int(v * 1.04)))
    b = b.point(lambda v: int(v * 0.93))
    im = Image.merge("RGB", (r, g, b))
    key = im.size
    if key not in _vignette:
        w, h = key
        m = Image.new("L", (w, h), 70)
        ImageDraw.Draw(m).ellipse((-w * 0.15, -h * 0.25, w * 1.15, h * 1.25), fill=255)
        m = m.filter(ImageFilter.GaussianBlur(min(w, h) * 0.22))
        # darken the top (bright daytime skies) so every shot sits in the same night-garage mood
        top = Image.linear_gradient("L").resize((w, h)).point(lambda v: 150 + v * 105 // 255)
        _vignette[key] = ImageChops.multiply(m, top)
    black = Image.new("RGB", im.size, (6, 6, 6))
    return Image.composite(im, black, _vignette[key])


def video_frames(seg, tmp):
    start, dur = seg["t"]
    out = os.path.join(tmp, f"v{start}")
    os.makedirs(out, exist_ok=True)
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-ss", str(start), "-t", str(dur), "-i", seg["src"],
         "-vf", f"fps={VIDEO_FPS}", os.path.join(out, "%04d.png")],
        check=True,
    )
    return [Image.open(os.path.join(out, f)).convert("RGB") for f in sorted(os.listdir(out))]


def render_segment(seg, target, tmp):
    w, h, _ = TARGETS[target]
    a = seg.get("ma", seg["a"]) if target == "mobile" else seg["a"]
    b = seg.get("mb", seg["b"]) if target == "mobile" else seg["b"]
    if seg["kind"] == "photo":
        src = Image.open(seg["src"]).convert("RGB")
        sources = [src] * seg["n"]
    else:
        sources = video_frames(seg, tmp)
    n = len(sources)
    frames = []
    for i, s in enumerate(sources):
        t = ease(i / max(1, n - 1))
        cam = [a[k] + (b[k] - a[k]) * t for k in range(3)]
        box = crop_box(s.width, s.height, w, h, *cam)
        frames.append(grade(s.resize((w, h), Image.LANCZOS, box=box)))
    return frames


def build(target, tmp):
    w, h, q = TARGETS[target]
    out_dir = os.path.join(ROOT, "public/sequence", target)
    shutil.rmtree(out_dir, ignore_errors=True)
    os.makedirs(out_dir)
    frames, chapters = [], []
    for seg in SEGMENTS:
        seg_frames = render_segment(seg, target, tmp)
        if frames:
            # cross-fade: blend the tail of what we have with the head of the new segment
            k = min(XFADE, len(seg_frames), len(frames))
            for j in range(k):
                alpha = (j + 1) / (k + 1)
                frames[-k + j] = Image.blend(frames[-k + j], seg_frames[j], alpha)
            seg_frames = seg_frames[k:]
        start = len(frames)
        frames.extend(seg_frames)
        if chapters and chapters[-1]["id"] == seg["ch"]:
            chapters[-1]["end"] = len(frames)
        else:
            chapters.append({"id": seg["ch"], "start": start, "end": len(frames)})
        print(f"  {target}: {seg['ch']:<7} {os.path.basename(seg['src']):<32} -> {len(frames)} frames")
    total = 0
    for i, f in enumerate(frames):
        p = os.path.join(out_dir, f"{i + 1:04d}.webp")
        f.save(p, "WEBP", quality=q, method=6)
        total += os.path.getsize(p)
    print(f"  {target}: {len(frames)} frames, {total / 1e6:.1f} MB")
    return {"count": len(frames), "width": w, "height": h, "chapters": chapters}


def main():
    meta = {}
    with tempfile.TemporaryDirectory() as tmp:
        for t in TARGETS:
            meta[t] = build(t, tmp)
    first = Image.open(SEGMENTS[0]["src"])
    meta["hotspots"] = {
        "sourceWidth": first.width,
        "sourceHeight": first.height,
        "desktopCamera": SEGMENTS[0]["a"],
        "mobileCamera": SEGMENTS[0].get("ma", SEGMENTS[0]["a"]),
        "points": HOTSPOTS,
    }
    with open(os.path.join(ROOT, "config/sequence.json"), "w") as f:
        json.dump(meta, f, indent=2)
    print("wrote config/sequence.json")


if __name__ == "__main__":
    main()
