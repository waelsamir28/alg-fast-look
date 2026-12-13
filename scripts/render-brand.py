#!/usr/bin/env python3
"""Render the ALG-FASTLOCK mark to PNG and a multi-resolution Windows ICO."""
from pathlib import Path
import math
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "public" / "assets"
SIZE = 1024
im = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
d = ImageDraw.Draw(im)
d.rounded_rectangle((32, 32, SIZE-32, SIZE-32), radius=248, fill=(12, 17, 34, 255))
cx, cy = 512, 496
rx, ry = 335, 218
upper, lower = [], []
for i in range(121):
    t=i/120
    x=cx-rx+2*rx*t
    arc=ry*math.sin(math.pi*t)
    upper.append((x,cy-arc)); lower.append((x,cy+arc))
# Smooth eye ring as a filled vector-like ribbon (no segmented line joins).
outer_upper, outer_lower, inner_upper, inner_lower = [], [], [], []
for i in range(161):
    t=i/160
    x=cx-rx+2*rx*t
    arc=248*math.sin(math.pi*t)
    outer_upper.append((x,cy-arc)); outer_lower.append((x,cy+arc))
    xi=cx-300+600*t
    inner_arc=182*math.sin(math.pi*t)
    inner_upper.append((xi,cy-inner_arc)); inner_lower.append((xi,cy+inner_arc))
# A single smooth ring, with a restrained glow behind it.
mask=Image.new("L",im.size,0)
md=ImageDraw.Draw(mask)
md.polygon(outer_upper+list(reversed(outer_lower)),fill=255)
md.polygon(inner_upper+list(reversed(inner_lower)),fill=0)
glow=mask.filter(ImageFilter.GaussianBlur(32)).point(lambda p:int(p*.38))
halo=Image.new("RGBA",im.size,(56,150,248,0)); halo.putalpha(glow)
im=Image.alpha_composite(im,halo)
# Blue-to-indigo gradient clipped to the eye stroke.
grad=Image.new("RGBA",im.size,(0,0,0,0)); pix=grad.load()
for y in range(250,750):
    t=max(0,min(1,(y-250)/500))
    c=(int(56*(1-t)+99*t),int(189*(1-t)+102*t),int(248*(1-t)+241*t),255)
    for x in range(140,884):
        if mask.getpixel((x,y)): pix[x,y]=c
im=Image.alpha_composite(im,grad)
d=ImageDraw.Draw(im)
# Iris: clear lens ring, with dark center.
d.ellipse((cx-125,cy-125,cx+125,cy+125),fill=(12,17,34,255),outline=(83,137,244,255),width=36)
d.ellipse((cx-96,cy-96,cx+96,cy+96),outline=(56,189,248,255),width=12)
# Lightning bolt with a crisp dark keyline.
bolt=[(557,318),(432,522),(514,522),(466,686),(625,454),(535,454)]
d.polygon(bolt,fill=(10,15,30,255))
inner=[(552,349),(458,506),(538,506),(490,654),(598,470),(516,470)]
d.polygon(inner,fill=(94,183,250,255))
im.resize((256,256),Image.Resampling.LANCZOS).save(OUT/"alg-fastlock.png",optimize=True)
im.resize((256,256),Image.Resampling.LANCZOS).save(OUT/"app.ico",format="ICO",sizes=[(16,16),(32,32),(48,48),(256,256)])
print(f"Rendered {OUT/'alg-fastlock.png'} and {OUT/'app.ico'}")
