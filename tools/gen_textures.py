#!/usr/bin/env python3
"""Dibuja las texturas fuente de PocketFlip (art/src/*.png), todas originales y repetibles.

Son imágenes en color continuo; tools/pixelize.py las pasa a la paleta con Bayer 4x4.
Uso: python3 tools/gen_textures.py art/src
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

OUT = Path(sys.argv[1] if len(sys.argv) > 1 else 'art/src')
OUT.mkdir(parents=True, exist_ok=True)


def hx(h):
    return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], np.float32)


def noise(h, w, beta, seed, sx=1., sy=1.):
    """Ruido fractal periódico (se repite sin costura) en [0, 1]."""
    r = np.random.default_rng(seed)
    n = r.standard_normal((h, w))
    fy = np.fft.fftfreq(h)[:, None] * sy
    fx = np.fft.fftfreq(w)[None, :] * sx
    f = np.sqrt(fx ** 2 + fy ** 2); f[0, 0] = 1
    F = np.fft.fft2(n) / f ** beta; F[0, 0] = 0
    v = np.real(np.fft.ifft2(F))
    return (v - v.min()) / (v.max() - v.min())


def ramp(t, cols):
    """Interpola un mapa t en [0,1] por una lista de colores hex."""
    cs = np.stack([hx(c) for c in cols])
    x = np.clip(t, 0, 1) * (len(cs) - 1)
    i = np.minimum(x.astype(int), len(cs) - 2)
    f = (x - i)[..., None]
    return cs[i] * (1 - f) + cs[i + 1] * f


def mix(a, b, m):
    m = np.clip(m, 0, 1)[..., None]
    return a * (1 - m) + b * m


def wrap_draw(size, fn, mode='L', bg=0):
    """Dibuja con PIL repitiendo en los 9 vecinos para que el resultado sea repetible."""
    w, h = size
    im = Image.new(mode, (w, h), bg)
    d = ImageDraw.Draw(im)
    for oy in (-h, 0, h):
        for ox in (-w, 0, w):
            fn(d, ox, oy)
    return im


def walk(r, x, y, n, step, turn, a=None):
    a = r.uniform(0, 2 * np.pi) if a is None else a
    pts = [(x, y)]
    for _ in range(n):
        a += r.normal(0, turn)
        x += np.cos(a) * step; y += np.sin(a) * step
        pts.append((x, y))
    return pts


def save(name, arr, alpha=None):
    arr = np.clip(arr, 0, 255).astype(np.uint8)
    if alpha is not None:
        arr = np.dstack([arr, np.clip(alpha, 0, 255).astype(np.uint8)])
        Image.fromarray(arr, 'RGBA').save(OUT / f'{name}.png')
    else:
        Image.fromarray(arr, 'RGB').save(OUT / f'{name}.png')
    print('·', name)


# ---------- concreto de plaza: una losa por baldosa, juntas en el borde ----------
def concreto():
    W = H = 128; r = np.random.default_rng(11)
    t = .55 + .5 * (noise(H, W, 1.6, 1) - .5) + .22 * (noise(H, W, .5, 2) - .5)
    img = ramp(t, ['6b7078', '878c93', '9aa6b4', 'a5a9ae', 'c3c5c6'])
    # manchas de agua/suciedad más oscuras
    img = mix(img, hx('6b7078'), (noise(H, W, 2.0, 30) > .76) * .35)
    # árido: puntos claros y oscuros sueltos
    sp = r.random((H, W))
    img[sp > .985] = hx('c3c5c6'); img[sp < .012] = hx('525760')
    # juntas de dilatación: 2 px oscuros en el borde (x=0 / x=127 al repetir)
    j = np.zeros((H, W), bool); j[:, 0] = j[:, -1] = True; j[0, :] = j[-1, :] = True
    img[j] = hx('3d4149')
    # desconchones junto a las juntas
    edge = np.zeros((H, W), bool); edge[:, :4] = edge[:, -4:] = True; edge[:4, :] = edge[-4:, :] = True
    chip = edge & (noise(H, W, .8, 3) > .72) & ~j
    img[chip] = hx('6b7078')
    # grietas finas
    cr = wrap_draw((W, H), lambda d, ox, oy: [d.line([(x + ox, y + oy) for x, y in p], fill=255, width=1) for p in CR])
    img = mix(img, hx('525760'), np.asarray(cr) / 255.)
    save('concreto_plaza', img)


# ---------- asfalto con marcas de goma y cera ----------
def asfalto():
    W = H = 128; r = np.random.default_rng(21)
    t = .5 + .35 * (noise(H, W, .3, 4) - .5) + .2 * (noise(H, W, 1.1, 5) - .5)
    img = ramp(t, ['1d1f24', '2c2f36', '3d4149'])
    sp = r.random((H, W))
    img[sp > .975] = hx('525760'); img[sp > .995] = hx('878c93'); img[sp < .02] = hx('0e0f12')
    oil = noise(H, W, 1.8, 6) * .6 + noise(H, W, 1.2, 66) * .4
    img = mix(img, hx('0e0f12'), (oil > .74) * .9)
    img = mix(img, hx('3a332c'), ((oil > .66) & (oil <= .74)) * .7)
    # pintura vial gastada: una franja blanca que cruza
    yy, xx = np.mgrid[0:H, 0:W]
    lane = (np.abs(((xx * .0 + yy) % 128) - 100) < 4) & (noise(H, W, 1.0, 67) > .3)
    img = mix(img, hx('c3c5c6'), lane * .85)

    def skids(d, ox, oy):
        rr = np.random.default_rng(7)
        for _ in range(3):
            p = walk(rr, rr.uniform(0, W), rr.uniform(0, H), 24, 4, .05, a=rr.uniform(-.4, .4))
            d.line([(x + ox, y + oy) for x, y in p], fill=255, width=2)
    img = mix(img, hx('0e0f12'), np.asarray(wrap_draw((W, H), skids)) / 255. * .95)

    def wax(d, ox, oy):
        rr = np.random.default_rng(8)
        for _ in range(6):
            x, y = rr.uniform(0, W), rr.uniform(0, H); L = rr.uniform(8, 22)
            d.line([(x + ox, y + oy), (x + L + ox, y + rr.uniform(-2, 2) + oy)], fill=255, width=1)
    img = mix(img, hx('a5a9ae'), np.asarray(wrap_draw((W, H), wax)) / 255. * .8)
    save('asfalto_grind', img)


# ---------- rampa metálica galvanizada con remaches ----------
def metal():
    W = H = 128; r = np.random.default_rng(31)
    brushed = noise(H, W, .9, 7, sx=.05, sy=1.)  # rayado horizontal
    t = .5 + .9 * (brushed - .5) + .15 * (noise(H, W, .6, 8) - .5)
    img = ramp(t, ['878c93', '9aa6b4', 'c3c5c6', 'e4e2dc'])
    # chapas de 64 px: costura oscura con borde claro debajo
    for y in (0, 32, 64, 96):
        img[y] = hx('2c2f36'); img[(y + 1) % H] = hx('f7f4ea')
    for x in (0, 64):
        img[:, x] = hx('3d4149')
    # óxido que baja desde las esquinas de cada chapa
    rust = np.zeros((H, W), np.float32)
    for cy in (0, 32, 64, 96):
        for cx in (0, 64):
            for k in range(3):
                x0 = (cx + r.integers(-8, 9)) % W; L = r.integers(8, 28)
                for dy in range(L):
                    rust[(cy + 3 + dy) % H, x0] = max(rust[(cy + 3 + dy) % H, x0], 1 - dy / L)
    img = mix(img, hx('a4521f'), np.minimum(1, rust * 1.4))
    # remaches cada 16 px a lo largo de las costuras
    for y in (5, 37, 69, 101):
        for x in range(8, W, 16):
            img[y - 1:y + 2, x - 1:x + 2] = hx('2c2f36')
            img[y - 1, x - 1] = img[y, x] = hx('f7f4ea')
    # arañazos de tabla
    def scr(d, ox, oy):
        rr = np.random.default_rng(9)
        for _ in range(9):
            x, y = rr.uniform(0, W), rr.uniform(0, H); a = rr.uniform(-.5, .5); L = rr.uniform(10, 30)
            d.line([(x + ox, y + oy), (x + np.cos(a) * L + ox, y + np.sin(a) * L + oy)], fill=255, width=1)
    img = mix(img, hx('e4e2dc'), np.asarray(wrap_draw((W, H), scr)) / 255. * .7)
    save('rampa_metal', img)


# ---------- muro de ladrillo con tags y stickers ----------
def ladrillo():
    W, H = 256, 128; r = np.random.default_rng(41)
    img = np.zeros((H, W, 3), np.float32)
    mortar = ramp(noise(H, W, 1., 10), ['6b7078', '878c93'])
    img[:] = mortar
    bw, bh, m = 32, 12, 2  # 128/(12+2) no es entero: usamos 8 hileras de 16
    bh = 14
    n1 = noise(H, W, 1.2, 11)
    for row in range(H // 16):
        y0 = row * 16 + m // 2
        off = (row % 2) * bw // 2
        for col in range(W // bw + 1):
            x0 = col * bw + off + m // 2
            base = ['5a2a22', '8c3b2b', '8c3b2b', 'b5573a'][r.integers(0, 4)]
            for yy in range(y0, y0 + bh - m):
                for xx in range(x0, x0 + bw - m):
                    X = xx % W
                    v = (n1[yy % H, X] - .5) * .5
                    c = hx(base) * (1 + v * .45)
                    img[yy % H, X] = c
    # pintura vieja que se pela (manchas claras con bordes rotos)
    paint = noise(H, W, 1.6, 12)
    img = mix(img, hx('e4e2dc'), (paint > .74) * .95)
    img = mix(img, hx('c3c5c6'), ((paint > .71) & (paint <= .74)) * .9)

    # tags: trazos gruesos con contorno negro y goteos (formas abstractas originales)
    def tag(seed, col, x, y, n):
        rr = np.random.default_rng(seed)
        strokes = []
        cx = x
        for _ in range(n):  # una "letra" por trazo
            p = walk(rr, cx, y + rr.uniform(-6, 6), 7, 4.2, .9, a=rr.uniform(-1.6, 1.6))
            strokes.append(p); cx += rr.uniform(12, 18)
        return strokes, col

    tags = [tag(1, 'ff6a1a', 18, 40, 5), tag(2, '2fcf9c', 140, 30, 4), tag(3, 'f7f4ea', 120, 92, 6), tag(4, 'f2c230', 20, 100, 3)]
    for strokes, col in tags:
        ink = wrap_draw((W, H), lambda d, ox, oy: [d.line([(x + ox, y + oy) for x, y in p], fill=255, width=7, joint='curve') for p in strokes])
        fill = wrap_draw((W, H), lambda d, ox, oy: [d.line([(x + ox, y + oy) for x, y in p], fill=255, width=4, joint='curve') for p in strokes])
        img = mix(img, hx('0e0f12'), np.asarray(ink) / 255.)
        img = mix(img, hx(col), np.asarray(fill) / 255.)
        # goteos
        fa = np.asarray(fill) > 128
        ys, xs = np.nonzero(fa)
        for i in np.random.default_rng(len(col)).choice(len(ys), 5, replace=False):
            L = np.random.default_rng(int(i)).integers(4, 12)
            for k in range(L):
                img[(ys[i] + k) % H, xs[i]] = hx(col)
    # stickers: rectángulos y círculos con borde negro, una esquina levantada
    def stick(d, ox, oy):
        rr = np.random.default_rng(5)
        for (x, y, kind, col) in [(96, 66, 'r', 'f7f4ea'), (210, 70, 'c', 'f2c230'), (60, 14, 'r', '2fcf9c'), (232, 104, 'r', 'ff6a1a')]:
            fillc = tuple(int(v) for v in hx(col))
            if kind == 'r':
                d.rectangle([x + ox, y + oy, x + 17 + ox, y + 10 + oy], fill=fillc, outline=(14, 15, 18), width=1)
                d.rectangle([x + 4 + ox, y + 4 + oy, x + 13 + ox, y + 6 + oy], fill=(14, 15, 18))
                d.polygon([(x + 17 + ox, y + oy), (x + 12 + ox, y + oy), (x + 17 + ox, y + 5 + oy)], fill=(195, 197, 198), outline=(14, 15, 18))
            else:
                d.ellipse([x + ox, y + oy, x + 13 + ox, y + 13 + oy], fill=fillc, outline=(14, 15, 18), width=1)
                d.ellipse([x + 4 + ox, y + 4 + oy, x + 9 + ox, y + 9 + oy], fill=(14, 15, 18))
    st = wrap_draw((W, H), stick, 'RGBA', (0, 0, 0, 0))
    sa = np.asarray(st, np.float32)
    img = mix(img, sa[..., :3], sa[..., 3] / 255.)
    save('ladrillo_tags', img)


# ---------- bordillo / ledge: arriba cemento con cera, lado pintado amarillo y negro ----------
def ledge():
    W, H = 128, 64; r = np.random.default_rng(51)
    TOP = 24
    img = np.zeros((H, W, 3), np.float32)
    top = ramp(.5 + .4 * (noise(TOP, W, 1.2, 13) - .5), ['878c93', 'a5a9ae', 'c3c5c6'])
    wax = noise(TOP, W, 1.0, 14, sx=.15, sy=1.)
    top = mix(top, hx('e4e2dc'), (wax > .58) * .9)
    top = mix(top, hx('f7f4ea'), (wax > .75) * .9)
    for y in (6, 7, 15):  # surcos de grind
        top[y] = mix(top[y][None], hx('6b7078'), np.ones((1, W)) * .9)[0]
    top[0] = hx('6b7078')
    img[:TOP] = top
    # lado: franjas diagonales de 16 px (repite en 128)
    yy, xx = np.mgrid[TOP:H, 0:W]
    stripe = ((xx + yy) // 16) % 2 == 0
    side = np.where(stripe[..., None], hx('f2c230'), hx('1d1f24')).astype(np.float32)
    side *= (1 + (noise(H - TOP, W, 1.3, 15) - .5) * .18)[..., None]
    chip = noise(H - TOP, W, 1.5, 16)
    side = mix(side, hx('878c93'), (chip > .74) * 1.)
    side = mix(side, hx('a5a9ae'), (chip > .82) * 1.)
    side[0] = hx('3d4149'); side[1] = hx('f7f4ea')  # canto superior, pulido de grind
    img[TOP:] = side
    save('ledge_cera', img)


# ---------- coping de tubo: 16 px alrededor x 64 px a lo largo ----------
def coping():
    W, H = 16, 64
    t = .5 + .5 * (noise(H, W, 1.3, 17, sx=1., sy=.2) - .5)
    img = ramp(t, ['1d1f24', '2c2f36', '3d4149'])
    rust = noise(H, W, 1.4, 18, sx=1., sy=.5)
    img = mix(img, hx('a4521f'), (rust > .6) * .95)
    img = mix(img, hx('5a2a22'), ((rust > .55) & (rust <= .6)) * .8)
    # banda pulida en la parte de arriba (u = 0.5 queda arriba en el juego)
    band = np.zeros((H, W)); band[:, 6:10] = 1
    shine = noise(H, W, .8, 19, sx=1., sy=.1)
    img = mix(img, hx('c3c5c6'), band * .95)
    img = mix(img, hx('f7f4ea'), band * (shine > .55))
    save('coping_oxido', img)


# ---------- decals con alfa ----------
def decals():
    W = H = 64
    yy, xx = np.mgrid[0:H, 0:W]
    d = np.hypot(xx - 32, yy - 32) / 30
    blob = 1 - d + (noise(H, W, 1.6, 20) - .5) * .7
    a = np.clip((blob - .15) * 3, 0, 1) * 255
    img = ramp(noise(H, W, 1.2, 21), ['0e0f12', '1d1f24', '3a332c'])
    save('decal_mancha', img, a)

    def cracks(dr, ox, oy):
        rr = np.random.default_rng(22)
        main = walk(rr, 6, 34, 16, 3.6, .35, a=0)
        dr.line(main, fill=255, width=1)
        for i in (4, 9, 13):
            dr.line(walk(rr, *main[i], 5, 3, .4), fill=255, width=1)
    cm = np.asarray(wrap_draw((W, H), lambda dr, ox, oy: cracks(dr, 0, 0) if ox == 0 and oy == 0 else None), np.float32)
    save('decal_grieta', np.zeros((H, W, 3)) + hx('2c2f36'), cm)

    S = 32
    im = Image.new('RGBA', (S, S), (0, 0, 0, 0)); dr = ImageDraw.Draw(im)
    dr.rounded_rectangle([1, 6, 30, 25], 5, fill=(247, 244, 234, 255), outline=(14, 15, 18, 255), width=2)
    dr.ellipse([5, 10, 15, 20], fill=(255, 106, 26, 255), outline=(14, 15, 18, 255))
    dr.rectangle([18, 11, 26, 13], fill=(14, 15, 18, 255)); dr.rectangle([18, 16, 24, 18], fill=(47, 207, 156, 255))
    s = np.asarray(im, np.float32)
    save('decal_sticker', s[..., :3], s[..., 3])


rng0 = np.random.default_rng(3)
CR = [walk(rng0, rng0.uniform(10, 118), rng0.uniform(10, 118), 14, 3.5, .5) for _ in range(2)]
concreto(); asfalto(); metal(); ladrillo(); ledge(); coping(); decals()
