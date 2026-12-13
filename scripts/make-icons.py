# Régénérer : python3 scripts/make-icons.py assets/images
# Génère le logo StopAddict (anneau de progression + pousse) en PNG, sans dépendance SVG.
import math, sys
from PIL import Image, ImageDraw

OUT = sys.argv[1]
CREAM = (244, 241, 234, 255)
TRACK = (227, 221, 209, 255)
GREEN = (31, 92, 85, 255)
SS = 4  # suréchantillonnage pour l'anticrénelage

# Géométrie dans un repère 100 x 100 (identique à src/components/Logo.tsx)
RING_R, RING_W, ARC = 38, 9, 0.82
STEM = ((50, 69), (50, 50))
LEFT = [(50, 56), (41, 57), (34, 51), (33, 42), (42, 41), (49, 46), (50, 56)]
RIGHT = [(47.5, 50), (47.5, 38), (55, 30), (67, 29), (67, 41), (60, 48), (52.5, 50)]

def bezier(pts, n=40):
    out = []
    for i in range(0, len(pts) - 1, 3):
        p0, p1, p2, p3 = pts[i:i + 4]
        for k in range(n + 1):
            t = k / n
            a, b, c, d = (1 - t) ** 3, 3 * t * (1 - t) ** 2, 3 * t * t * (1 - t), t ** 3
            out.append((a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]))
    return out

def logo(size, scale, bg=None, mono=None, track=True):
    """scale = diamètre extérieur de l'anneau / taille de l'image."""
    S = size * SS
    img = Image.new('RGBA', (S, S), bg or (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    k = S * scale / (2 * RING_R + RING_W)  # unités -> pixels
    o = S / 2 - 50 * k
    P = lambda x, y: (o + x * k, o + y * k)
    green = mono or GREEN
    w = RING_W * k
    def arc(frac, col):
        # Secteur d'anneau plein (polygone) + bouts arrondis : pas de stries.
        steps = max(2, int(720 * frac))
        ang = [-math.pi / 2 + 2 * math.pi * frac * i / steps for i in range(steps + 1)]
        outer = [P(50 + (RING_R + RING_W / 2) * math.cos(a), 50 + (RING_R + RING_W / 2) * math.sin(a)) for a in ang]
        inner = [P(50 + (RING_R - RING_W / 2) * math.cos(a), 50 + (RING_R - RING_W / 2) * math.sin(a)) for a in reversed(ang)]
        if frac >= 1:
            d.ellipse([*P(50 - RING_R - RING_W / 2, 50 - RING_R - RING_W / 2), *P(50 + RING_R + RING_W / 2, 50 + RING_R + RING_W / 2)], fill=col)
            d.ellipse([*P(50 - RING_R + RING_W / 2, 50 - RING_R + RING_W / 2), *P(50 + RING_R - RING_W / 2, 50 + RING_R - RING_W / 2)], fill=bg or (0, 0, 0, 0))
            return
        d.polygon(outer + inner, fill=col)
        for a in (ang[0], ang[-1]):
            c = P(50 + RING_R * math.cos(a), 50 + RING_R * math.sin(a))
            d.ellipse([c[0] - w / 2, c[1] - w / 2, c[0] + w / 2, c[1] + w / 2], fill=col)
    if track and not mono:
        arc(1, TRACK)
    arc(ARC, green)
    sw = 5 * k
    a, b = P(*STEM[0]), P(*STEM[1])
    d.line([a, b], fill=green, width=round(sw))
    for p in (a, b):
        d.ellipse([p[0] - sw / 2, p[1] - sw / 2, p[0] + sw / 2, p[1] + sw / 2], fill=green)
    for leaf in (LEFT, RIGHT):
        d.polygon([P(x, y) for x, y in bezier(leaf)], fill=green)
    return img.resize((size, size), Image.LANCZOS)

logo(1024, 0.70, bg=CREAM).save(f'{OUT}/icon.png')
logo(512, 0.56).save(f'{OUT}/android-icon-foreground.png')
Image.new('RGBA', (512, 512), CREAM).save(f'{OUT}/android-icon-background.png')
logo(432, 0.56, mono=(255, 255, 255, 255)).save(f'{OUT}/android-icon-monochrome.png')
logo(48, 0.94).save(f'{OUT}/favicon.png')
# Splash natif : fond crème seul, l'animation JS prend le relais.
Image.new('RGBA', (200, 200), (0, 0, 0, 0)).save(f'{OUT}/splash-icon.png')
