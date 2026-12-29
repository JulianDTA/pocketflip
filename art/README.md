# Texturas del spot (16-bit)

Todo lo que se ve alrededor de la tabla son texturas pixel art que se pueden repetir. Usan una sola paleta de 20 colores (`palette.hex`) y dithering ordenado Bayer 4x4. Se dibujan sin luz: los colores de la paleta llegan tal cual a la pantalla, y la única sombra es la de la tabla, calculada en tiempo real.

| Archivo | Qué es |
|---|---|
| `textures.json` | Manifiesto: id, superficie, tileable_x/y, prompt_en, notas_uv, paleta y regla de decals |
| `palette.hex` | Los 20 colores compartidos (grises de asfalto y concreto, 2 acentos de grafiti, 1 óxido…) |
| `sizes.json` | Tamaño final de cada textura |
| `src/` | Fuentes en color continuo |
| `report.json` | Contraste de cada textura tras la conversión |

Las texturas finales están en `www/tex/`.

## Regenerar

```sh
python3 tools/gen_textures.py art/src          # dibuja las fuentes (procedurales, originales)
python3 tools/pixelize.py art/src www/tex \
    --sizes art/sizes.json --palette art/palette.hex --report art/report.json
```

## Usar tus propios PNG

1. Pon tus PNG en `art/src/` con el mismo nombre que su id (por ejemplo `asfalto_grind.png`). Pueden salir de un generador de imágenes con los `prompt_en` del manifiesto.
2. Ejecuta `pixelize.py` como arriba. Si son imágenes grandes, añade `--suavizar`: promedia por bloques antes del nearest-neighbor y queda menos ruido.

El script hace lo siguiente:

- Conserva el canal alfa.
- Escala con nearest-neighbor al tamaño de `sizes.json`.
- Remapea a la paleta con Bayer 4x4. La fuerza del dithering se ajusta con `--spread`.
- Marca con `!` las imágenes con poco contraste: rango de luminancia p5–p95 por debajo de `--min-rango` (0.22), o menos de 3 colores.

La mancha y la grieta salen marcadas a propósito: son de un solo tono oscuro y el contraste lo ponen contra el suelo.

## Decals

Alfa limpio: solo 0 o 255, sin halo blanco.

- Los bordes suaves se hacen con Bayer sobre el alfa.
- Los píxeles transparentes toman el color del borde opaco, así el mipmapping no saca un contorno claro.
- En el juego se dibujan con `alphaTest: 0.5` y `polygonOffset`.
