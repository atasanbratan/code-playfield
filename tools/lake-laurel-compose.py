"""Compose variants and new garden pieces from the cleaned source art."""
import math
import random
import numpy as np
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter

BLOOMS = [(228, 198, 78), (391, 253, 69), (342, 75, 63), (264, 301, 35), (480, 238, 48)]
PLAIN = {"butterfly": 200, "watering-can": 240, "sunflower": 260, "robin": 240, "iris": 220, "shell": 150,
         "goldfish": 180, "teapot": 220, "violin": 230, "sailboat": 300, "lighthouse": 260, "poppy": 200,
         "ladybug": 110, "strawberry": 150, "honey": 170}


def tint_roses(t, roses, colour, gamma):
    r, g, b = t.channels(roses)
    return t.paint(roses, t.soft((r - g > 0.10) & (b - g > -0.03)), colour, gamma)


def blossoms(t, roses):
    """Single blooms cut from the rose pot, for garlands and the flowered fountain."""
    r, g, b = t.channels(roses)
    petals = t.soft((r - g > 0.08) & (b - g > -0.08), 1.5)
    result = []
    for x, y, radius in BLOOMS:
        a = t.arr(roses)
        yy, xx = np.mgrid[0:a.shape[0], 0:a.shape[1]]
        disc = np.clip(radius - np.hypot(xx - x, yy - y), 0, 1)
        inner = np.hypot(xx - x, yy - y) < radius * 0.6
        a[..., 3] *= disc * np.maximum(petals, inner)
        result.append(t.pic(a).crop((x - radius, y - radius, x + radius, y + radius)))
    return result


def stamp(canvas, piece, x, y, size, angle=0):
    piece = piece.resize((round(size), round(size * piece.height / piece.width)), Image.LANCZOS)
    piece = piece.rotate(angle, Image.BICUBIC, expand=True)
    canvas.alpha_composite(piece, (round(x - piece.width / 2), round(y - piece.height / 2)))


def tree(t, roses, fruit, seed, leaves=None):
    """A potted tree: the terracotta pot, a trunk and a round crown of painted sprigs."""
    rng = random.Random(seed)
    canvas = Image.new("RGBA", (640, 960))
    trunk = Image.new("RGBA", canvas.size)
    pen = ImageDraw.Draw(trunk)
    for i in range(26):
        shade = 70 + 45 * math.sin(i / 25 * math.pi)
        pen.line([(307 + i, 420), (303 + i * 1.25, 700)], fill=(round(shade * 1.25), round(shade * .86), 42, 255), width=2)
    canvas.alpha_composite(trunk.filter(ImageFilter.GaussianBlur(0.7)))
    pot = t.arr(roses.crop((160, 336, 450, 590)))
    foliage = (pot[..., 0] < pot[..., 1] * 1.08) | (pot[..., 2] > pot[..., 1] * 1.02)
    foliage[60:] = False
    pot[..., 3] *= 1 - t.soft(foliage)
    canvas.alpha_composite(t.pic(pot), (320 - 145, 676))
    leaf = t.face("oak-leaf")
    for i in range(11):
        stamp(canvas, leaf, 222 + i * 19, 690 - math.sin(i / 10 * math.pi) * 22, 74, rng.uniform(-80, 80))
    for ring, count, size in ((205, 15, 205), (130, 10, 200), (50, 6, 190)):
        for i in range(count):
            angle = i / count * math.tau + rng.uniform(-.2, .2)
            sprig = rng.choice(leaves) if leaves else fruit
            stamp(canvas, sprig, 320 + math.cos(angle) * ring, 320 + math.sin(angle) * ring * .98,
                  size * rng.uniform(.88, 1.08), rng.uniform(-50, 50))
    return canvas


def garland(blooms, leaf):
    rng = random.Random(7)
    canvas = Image.new("RGBA", (1500, 170))
    for layer, count in ((leaf, 70), (None, 58)):
        for i in range(count):
            x = 40 + i / (count - 1) * 1420
            y = 85 + math.sin(x / 1500 * math.pi * 6) * 14 + rng.uniform(-20, 20)
            stamp(canvas, layer or rng.choice(blooms), x, y, rng.uniform(42, 74), rng.uniform(0, 360))
    return canvas


def cats(t, cat):
    r, g, b = t.channels(cat)
    fur = t.soft((r - b > 0.16) & (r > g * 1.08) & (g > b * 1.02), 1.5)
    yy, xx = np.mgrid[0:fur.shape[0], 0:fur.shape[1]]
    fur[np.hypot(xx - 344, yy - 280) < 24] = 0  # Keep the gold tag.
    pink = np.hypot(xx - 334, yy - 170) < 16
    fur[pink] = 0
    coats = {"ginger": cat, "grey": t.paint(cat, fur, (166, 169, 176)), "cream": t.paint(cat, fur, (255, 226, 182), .75)}
    for coat, image in coats.items():
        yield coat, image, asleep(t, image)


def asleep(t, image):
    """Close the eyes: brush neighbouring fur over them and draw a soft lash line."""
    result = image.copy()
    for x, y, tilt in ((288, 139, 8), (362, 127, -14)):
        patch = image.crop((x - 26, y - 46, x + 26, y - 18)).resize((52, 40), Image.LANCZOS)
        mask = Image.new("L", patch.size)
        ImageDraw.Draw(mask).ellipse((3, 2, 48, 37), fill=255)
        result.paste(patch, (x - 26, y - 20), Image.composite(mask.filter(ImageFilter.GaussianBlur(3)),
                     Image.new("L", patch.size), patch.getchannel("A")))
        lash = Image.new("RGBA", (56, 40))
        ImageDraw.Draw(lash).arc((8, 2, 48, 27), 20, 160, fill=(62, 40, 28, 235), width=4)
        stamp(result, lash.filter(ImageFilter.GaussianBlur(0.8)), x, y + 2, 56, tilt)
    return result


def build(t):
    roses, fountain = t.prop("roses", haze=0.985), t.prop("fountain", 0.86, 0.97)
    colours = {"gold": ((255, 208, 66), .4), "white": ((255, 250, 240), .45), "lavender": ((204, 166, 240), .8)}
    t.save(roses, "roses", 380)
    for name, (colour, gamma) in colours.items():
        t.save(tint_roses(t, roses, colour, gamma), "roses-" + name, 380)
    t.save(t.prop("bench", haze=0.99), "bench", 440)
    t.save(fountain, "fountain", 440)
    r, g, b = t.channels(fountain)
    t.save(t.paint(fountain, t.soft((r > b) & (r - b < .5)), (166, 204, 240), .85), "fountain-blue", 440)
    blooms, leaf = blossoms(t, roses), t.face("oak-leaf")
    flowered = fountain.copy()
    rng = random.Random(3)
    for i in range(34):
        angle = math.pi * (0.02 + 0.96 * i / 33)
        x, y = 313 + math.cos(angle) * 262, 432 + math.sin(angle) * 62
        stamp(flowered, leaf, x, y + rng.uniform(-8, 12), 44, rng.uniform(0, 360))
        stamp(flowered, rng.choice(blooms), x, y + rng.uniform(-8, 10), rng.uniform(34, 50), rng.uniform(0, 360))
    t.save(flowered, "fountain-flowers", 440)
    for coat, awake, closed in cats(t, t.prop("cat", 0.86, 0.97)):
        t.save(awake, "cat-" + coat, 300)
        t.save(closed, "cat-" + coat + "-asleep", 300)
    t.save(tree(t, roses, t.face("lemon"), 2), "lemon-tree", 300)
    t.save(tree(t, roses, t.face("cherries", holes=True), 5), "cherry-tree", 300)
    greens = [ImageEnhance.Brightness(leaf).enhance(light).resize((round(leaf.width * .8), leaf.height))
              for light in (1.0, 1.25, 1.5, 1.7)]
    t.save(tree(t, roses, leaf, 4, greens), "oak-tree", 250)
    t.save(tree(t, roses, t.face("grapes"), 6), "grape-tree", 250)
    t.save(garland(blooms, leaf), "garland", 860)
    t.save(t.face("bicycle", holes=True), "bicycle", 340)
    for name, width in PLAIN.items():
        t.save(t.face(name, holes=name == "iris"), "garden-" + name, width)
