"""Rebuild Lake & Laurel garden art from the owner's source PNGs.

Usage: python -I tools/lake-laurel-art.py <source folder> <output art folder>
Needs Pillow and numpy. Development only; the game ships just the WebP results.
"""
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

SRC, OUT = Path(sys.argv[1]), Path(sys.argv[2])
POOL = ThreadPoolExecutor(4)


def arr(im):
    return np.asarray(im.convert("RGBA")).astype(np.float32) / 255


def pic(a):
    return Image.fromarray((np.clip(a, 0, 1) * 255).round().astype(np.uint8), "RGBA")


def save(im, name, width, quality=76):
    im = im.crop(im.getchannel("A").point(lambda a: 255 if a > 20 else 0).getbbox())
    if im.width > width:
        im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
    POOL.submit(im.save, OUT / f"{name}.webp", quality=quality, alpha_quality=60, method=4)


GAPS = {"robin": [(221, 289), (228, 296)], "teapot": [(375, 217), (380, 190)]}


def face(name, holes=False):
    """Lift a card illustration off its ivory background with clean edges."""
    rgb = np.asarray(Image.open(SRC / "matching-pairs" / f"{name}.png").convert("RGB")).astype(np.float32) / 255
    ivory = np.median(np.concatenate([rgb[:8].reshape(-1, 3), rgb[-8:].reshape(-1, 3)]), axis=0)
    distance = np.abs(rgb - ivory).max(axis=2)
    near = Image.fromarray(((distance < 0.075) * 255).astype(np.uint8), "L").copy()
    h, w = distance.shape
    seeds = [(x, y) for x in range(0, w, 20) for y in (0, h - 1)] + [(x, y) for y in range(0, h, 20) for x in (0, w - 1)]
    if holes:  # Spokes and frames enclose background that the border fill cannot reach.
        seeds += [(x, y) for x in range(0, w, 3) for y in range(0, h, 3) if distance[y, x] < 0.03]
    seeds += GAPS.get(name, [])
    for seed in seeds:
        if near.getpixel(seed) == 255:
            ImageDraw.floodfill(near, seed, 128)
    background = Image.fromarray(((np.asarray(near) == 128) * 255).astype(np.uint8), "L")
    edge = np.asarray(background.filter(ImageFilter.MaxFilter(5))) > 0
    alpha = np.where(np.asarray(background) > 0, 0, np.where(edge, np.clip(distance / 0.42, 0, 1), 1))
    safe = np.maximum(alpha, 0.05)[..., None]
    clean = np.clip((rgb - (1 - alpha[..., None]) * ivory) / safe, 0, 1)
    return pic(np.dstack([clean, alpha]))


def prop(name, low=0.80, high=0.95, haze=0.0):
    """The supplied props carry a pale haze in their soft alpha; keep only the solid object."""
    a = arr(Image.open(SRC / "art" / f"{name}.png"))
    rgb, alpha = a[..., :3], a[..., 3]
    pale = (rgb.min(axis=2) > 0.42) & (np.ptp(rgb, axis=2) < 0.2) & (rgb[..., 0] - rgb[..., 1] < 0.05) & (alpha < haze)
    a[..., 3] = np.clip((alpha - low) / (high - low), 0, 1) * (1 - soft(pale, 0.8))
    return pic(a)


def paint(im, mask, colour, gamma=1.0):
    """Recolour masked pixels by their own light and shade."""
    a = arr(im)
    light = a[..., :3].max(axis=2) * 0.55 + a[..., :3].mean(axis=2) * 0.45
    light = light / max(1e-3, np.percentile(light[mask > 0.5], 90))
    light = np.clip(light, 0, 1.15) ** gamma
    target = np.clip(light[..., None] * np.array(colour) / 255, 0, 1)
    m = mask[..., None]
    a[..., :3] = a[..., :3] * (1 - m) + target * m
    return pic(a)


def soft(mask, radius=1.2):
    image = Image.fromarray((np.clip(mask, 0, 1) * 255).astype(np.uint8), "L")
    return np.asarray(image.filter(ImageFilter.GaussianBlur(radius))).astype(np.float32) / 255


def channels(im):
    a = arr(im)
    return a[..., 0], a[..., 1], a[..., 2]


if __name__ == "__main__":
    import importlib.util
    spec = importlib.util.spec_from_file_location("compose", Path(__file__).with_name("lake-laurel-compose.py"))
    compose = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(compose)
    compose.build(sys.modules[__name__])
    POOL.shutdown()
