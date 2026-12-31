# Office Tycoon Sandbox (Android APK + Web)

A lightweight HTML5/Canvas idle office tycoon sandbox game wrapped into a pure offline Android WebView APK (`com.officetycoon.sandbox`).

## Download APK

Download the latest signed APK directly from GitHub:

- **[Download OfficeTycoonSandbox.apk (v1.0.0)](https://github.com/nischaymagre28-commits/idle-office-sandbox/raw/main/releases/OfficeTycoonSandbox.apk)** (~21 KB)
- **Compatibility:** Android 8.0+ (`minSdkVersion 26`, `targetSdkVersion 35`)

## Project Structure

```text
.
├── idle-office-sandbox/
│   ├── index.html
│   ├── styles.css
│   └── game.js
└── android/
    ├── AndroidManifest.xml
    ├── build.sh
    ├── src/com/officetycoon/sandbox/MainActivity.java
    ├── res/
    └── assets/
```

## Features

- Offline isometric office canvas animation with rooms and worker dot
- Sandbox balances (`LV 20`, `Cash 12.08M`, `Coins 999999`, `Gems 999999`)
- Zero-cost upgrades, **MAX ALL** button, and instant refill tab
- Managers with passive income multipliers
- Bottom dock tabs (`Shop`, `Build`, `Office`, `Managers`, `Invest`) & drawer UI
- Persistent save via `localStorage`
- Mobile-ready Android safe-area support, dark theme, and adaptive vector icon

## Play in Browser

Open `idle-office-sandbox/index.html` directly in any browser.

## Rebuild the Android APK

Requires Android SDK build-tools (`35.0.0`), platform `android-35`, JDK 11+, and `zip`/`keytool`.

```bash
cd android
chmod +x build.sh
./build.sh
```

> Note: `build.sh` generates a local `debug.keystore` on first run (ignored by `.gitignore`). Update `WEB_DIR` in `android/build.sh` if your web folder path differs.
