#!/usr/bin/env python3
"""Convierte PNG a texturas 16-bit para PocketFlip.

1. Lee cada PNG de la carpeta de entrada y conserva su canal alfa si lo tiene.
2. Lo escala con nearest-neighbor al tamaño de sizes.json (clave = nombre sin .png).
   Con --suavizar promedia por bloques antes (mejor para imágenes grandes de IA).
3. Remapea los colores a la paleta .hex con Bayer dithering 4x4.
   El alfa también se pasa por Bayer: queda solo 0 o 255 (sin halo), y el RGB
   de los píxeles transparentes se rellena con el del vecino opaco más cercano.
4. Guarda un reporte JSON y avisa de las imágenes con poco contraste.

Uso:
  python3 tools/pixelize.py art/src www/tex --sizes art/sizes.json \
      --palette art/palette.hex --report art/report.json
"""
import argparse, json, sys
from pathlib import Path

import numpy as np
from PIL import Image

BAYER4 = np.array([[0, 8, 2, 10],
                   [12, 4, 14, 6],
                   [3, 11, 1, 9],
                   [15, 7, 13, 5]], dtype=np.float32)
BAYER4 = (BAYER4 + .5) / 16  # umbrales en (0, 1)


def load_palette(path):
    cols = []
    for line in Path(path).read_text().splitlines():
        line = line.strip().lstrip('#')
        if not line or line.startswith(';'):
            continue
        cols.append([int(line[i:i + 2], 16) for i in (0, 2, 4)])
    if not cols:
        sys.exit(f'paleta vacía: {path}')
    return np.array(cols, dtype=np.float32)


def resize(img, size, smooth):
    w, h = size
    if smooth and (img.width > w or img.height > h):
        img = img.resize((w, h), Image.Resampling.BOX)
    return img.resize((w, h), Image.Resampling.NEAREST)


def to_linear_ish(rgb):
    # distancia ponderada: el ojo nota más el verde que el azul
    return rgb * np.array([.30, .59, .11], dtype=np.float32) ** .5


def dither_to_palette(rgb, pal, spread):
    h, w, _ = rgb.shape
    thr = np.tile(BAYER4, (h // 4 + 1, w // 4 + 1))[:h, :w] - .5
    src = rgb + thr[..., None] * spread
    a = to_linear_ish(src).reshape(-1, 1, 3)
    b = to_linear_ish(pal).reshape(1, -1, 3)
    idx = ((a - b) ** 2).sum(-1).argmin(1)
    return pal[idx].reshape(h, w, 3), idx.reshape(h, w)


def clean_alpha(alpha, rgb):
    """Alfa binario con Bayer y relleno del color de borde, sin halo blanco."""
    h, w = alpha.shape
    thr = np.tile(BAYER4, (h // 4 + 1, w // 4 + 1))[:h, :w]
    opaque = alpha / 255. > thr
    out = rgb.copy()
    if opaque.any() and not opaque.all():
        filled = opaque.copy()
        for _ in range(max(h, w)):  # dilata el color opaco hacia lo transparente
            if filled.all():
                break
            grow = filled.copy()
            acc = np.zeros_like(out); cnt = np.zeros((h, w), np.float32)
            for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                m = np.roll(filled, (dy, dx), (0, 1))
                v = np.roll(out, (dy, dx), (0, 1))
                new = m & ~filled
                acc[new] += v[new]; cnt[new] += 1
                grow |= new
            nz = cnt > 0
            out[nz] = acc[nz] / cnt[nz][:, None]
            filled = grow
    return opaque, out


def contrast_stats(rgb, mask):
    luma = (rgb @ np.array([.2126, .7152, .0722], dtype=np.float32)) / 255.
    v = luma[mask] if mask is not None and mask.any() else luma.ravel()
    p5, p95 = np.percentile(v, [5, 95])
    return float(p95 - p5), float(v.std())


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('src'); ap.add_argument('dst')
    ap.add_argument('--sizes', required=True)
    ap.add_argument('--palette', required=True)
    ap.add_argument('--report', default=None)
    ap.add_argument('--spread', type=float, default=40., help='fuerza del dithering en niveles 0-255 (40 por defecto)')
    ap.add_argument('--suavizar', action='store_true', help='promediar por bloques antes del nearest-neighbor')
    ap.add_argument('--min-rango', type=float, default=.22, help='rango de luminancia p5-p95 mínimo (0-1)')
    args = ap.parse_args()

    sizes = json.loads(Path(args.sizes).read_text())
    pal = load_palette(args.palette)
    src, dst = Path(args.src), Path(args.dst)
    dst.mkdir(parents=True, exist_ok=True)
    report, low = [], []

    for f in sorted(src.glob('*.png')):
        key = f.stem
        if key not in sizes:
            print(f'· {f.name}: sin tamaño en {args.sizes}, se salta'); continue
        img = Image.open(f)
        has_alpha = img.mode in ('RGBA', 'LA', 'PA') or (img.mode == 'P' and 'transparency' in img.info)
        img = img.convert('RGBA' if has_alpha else 'RGB')
        img = resize(img, sizes[key], args.suavizar)
        arr = np.asarray(img, dtype=np.float32)
        rgb = arr[..., :3]
        mask = None
        if has_alpha:
            mask, rgb = clean_alpha(arr[..., 3], rgb)
        q, idx = dither_to_palette(rgb, pal, args.spread)
        out = q.astype(np.uint8)
        if has_alpha:
            out = np.dstack([out, (mask * 255).astype(np.uint8)])
        Image.fromarray(out, 'RGBA' if has_alpha else 'RGB').save(dst / f.name, optimize=True)

        rng, std = contrast_stats(q, mask)
        used = int(len(np.unique(idx[mask] if mask is not None else idx)))
        flag = rng < args.min_rango or used < 3
        report.append({'archivo': f.name, 'tamano': sizes[key], 'alfa': has_alpha,
                       'rango_luma': round(rng, 3), 'desv_luma': round(std, 3),
                       'colores_usados': used, 'poco_contraste': flag})
        if flag:
            low.append(f.name)
        print(f"{'!' if flag else '·'} {f.name:22s} {sizes[key][0]}x{sizes[key][1]}  rango {rng:.2f}  colores {used}")

    if args.report:
        Path(args.report).write_text(json.dumps({'paleta': len(pal), 'texturas': report, 'poco_contraste': low},
                                                ensure_ascii=False, indent=2) + '\n')
    if low:
        print('Poco contraste:', ', '.join(low))


if __name__ == '__main__':
    main()
