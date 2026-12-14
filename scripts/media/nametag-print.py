"""Turns the lifted portrait into a 1-bit, label-printer style image for the homepage name tag."""
import sys
from PIL import Image, ImageOps, ImageEnhance, ImageFilter
src, out = sys.argv[1], sys.argv[2]
width = 200  # dots across; ~1.1 CSS px per dot at the tag's display size
im = Image.open(src).convert("RGBA")
im = im.crop((240, 190, 1020, 1230))  # head and shoulders, 3:4
white = Image.new("RGBA", im.size, (255, 255, 255, 255))
im = Image.alpha_composite(white, im).convert("L")
im = ImageOps.autocontrast(im, cutoff=1)
im = im.point(lambda v: int(255 * (v / 255) ** 0.8))  # lift midtones so skin doesn't go muddy
im = ImageEnhance.Contrast(im).enhance(1.25)
im = im.filter(ImageFilter.UnsharpMask(radius=3, percent=140, threshold=1))
h = round(width * im.height / im.width)
im = im.resize((width, h), Image.LANCZOS)
# Floyd-Steinberg reads best for faces; an ordered (Bayer) dither muddied the features.
im = im.convert("1", dither=Image.Dither.FLOYDSTEINBERG)
# 3x nearest-neighbour upscale keeps every dot crisp when the browser scales it.
im = im.resize((width * 3, h * 3), Image.NEAREST).convert("1")
im.save(out, optimize=True)
print(out, im.size)
