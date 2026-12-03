# PocketFlip

Juego para Android: tu móvil es la tabla. Lánzalo girándolo, atrápalo con la pantalla hacia arriba y encadena trucos (kickflip, heelflip, shove-it, 360 flip, impossible…). También tiene un modo con gestos, para jugar sin lanzar el móvil.

> Juega encima de la cama o del sofá.

## Descargar el APK

Cada push a `main` compila el APK con GitHub Actions y crea una release nueva con número de versión:
la release más reciente (`Releases → PocketFlip 1.0.N → PocketFlip-1.0.N.apk`). La versión instalada se ve al final del menú del juego. En Android, permite "instalar apps de origen desconocido" para el navegador con el que lo descargues.

## Estructura

- `www/index.html`: el juego completo (HTML + JS, sin dependencias).
- `android/`: proyecto Android generado con Capacitor (orientación fija en vertical).
- `.github/workflows/android.yml`: compila y publica el APK.

## Compilar en local (opcional)

```bash
npm ci
npx cap sync android
cd android && ./gradlew assembleDebug
```
