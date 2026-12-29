# PocketFlip

Juego para Android: tu móvil es la tabla. Lánzalo girándolo, atrápalo con la pantalla hacia arriba y encadena trucos (kickflip, heelflip, shove-it, 360 flip, impossible…). También tiene un modo con gestos, para jugar sin lanzar el móvil.

> Juega encima de la cama o del sofá.

## Descargar el APK

Cada push a `main` compila el APK con GitHub Actions y crea una release nueva con número de versión:
la release más reciente (`Releases → PocketFlip 1.0.N → PocketFlip-1.0.N.apk`). La versión instalada se ve al final del menú del juego. En Android, permite "instalar apps de origen desconocido" para el navegador con el que lo descargues.

## Estructura

- `www/index.html`: el juego completo (HTML + JS, sin dependencias).
- `www/look.js`: diseños de la tabla (abajo, ruedas y lija) y su dibujo en texturas.
- `www/editor.js`: editor de pixel art 16-bit del Taller.
- `www/tex/`: texturas 16-bit del spot (paleta de 20 colores, Bayer 4x4). Cómo se hacen y cómo meter las tuyas: `art/README.md`.
- `art/` y `tools/`: manifiesto de texturas, paleta, generador y conversor (Python + Pillow + numpy).
- `android/`: proyecto Android generado con Capacitor (orientación fija en vertical).
- `.github/workflows/android.yml`: compila y publica el APK.

## Compilar en local (opcional)

```bash
npm ci
npx cap sync android
cd android && ./gradlew assembleDebug
```
