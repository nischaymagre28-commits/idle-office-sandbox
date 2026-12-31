#!/usr/bin/env bash
set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
WEB_DIR="$PROJECT_DIR/../idle-office-sandbox"
BUILD_DIR="$PROJECT_DIR/build"
SDK_DIR="/opt/android-sdk"
BUILD_TOOLS="$SDK_DIR/build-tools/35.0.0"
PLATFORM_JAR="$SDK_DIR/platforms/android-35/android.jar"
KEYSTORE="$PROJECT_DIR/debug.keystore"
OUT_APK="$PROJECT_DIR/OfficeTycoonSandbox.apk"

rm -rf "$BUILD_DIR"
mkdir -p "$BUILD_DIR/gen" "$BUILD_DIR/classes" "$BUILD_DIR/dex" "$BUILD_DIR/res_compiled" "$PROJECT_DIR/assets"

# Sync latest web files into Android assets
cp -f "$WEB_DIR/index.html" "$WEB_DIR/styles.css" "$WEB_DIR/game.js" "$PROJECT_DIR/assets/"

echo "[1/6] Compiling resources with aapt2..."
"$BUILD_TOOLS/aapt2" compile --dir "$PROJECT_DIR/res" -o "$BUILD_DIR/res_compiled/resources.zip"

echo "[2/6] Linking resources and manifest with aapt2..."
"$BUILD_TOOLS/aapt2" link \
  -I "$PLATFORM_JAR" \
  --manifest "$PROJECT_DIR/AndroidManifest.xml" \
  --java "$BUILD_DIR/gen" \
  -A "$PROJECT_DIR/assets" \
  --auto-add-overlay \
  -o "$BUILD_DIR/app-unaligned.apk" \
  "$BUILD_DIR/res_compiled/resources.zip"

echo "[3/6] Compiling Java sources..."
javac --release 11 \
  -classpath "$PLATFORM_JAR" \
  -d "$BUILD_DIR/classes" \
  "$PROJECT_DIR/src/com/officetycoon/sandbox/MainActivity.java" \
  "$BUILD_DIR/gen/com/officetycoon/sandbox/R.java"

echo "[4/6] Converting bytecode to DEX with d8..."
"$BUILD_TOOLS/d8" --lib "$PLATFORM_JAR" --min-api 26 --output "$BUILD_DIR/dex" \
  $(find "$BUILD_DIR/classes" -name '*.class')

echo "[5/6] Adding classes.dex and aligning APK..."
cp "$BUILD_DIR/app-unaligned.apk" "$BUILD_DIR/app-with-dex.apk"
(cd "$BUILD_DIR/dex" && zip -q "$BUILD_DIR/app-with-dex.apk" classes.dex)
"$BUILD_TOOLS/zipalign" -f -p 4 "$BUILD_DIR/app-with-dex.apk" "$BUILD_DIR/app-aligned.apk"

echo "[6/6] Signing APK with debug keystore..."
if [ ! -f "$KEYSTORE" ]; then
  keytool -genkeypair -v \
    -keystore "$KEYSTORE" \
    -storepass android \
    -alias androiddebugkey \
    -keypass android \
    -keyalg RSA \
    -keysize 2048 \
    -validity 10000 \
    -dname "CN=Android Debug,O=Android,C=US" >/dev/null 2>&1
fi

"$BUILD_TOOLS/apksigner" sign \
  --ks "$KEYSTORE" \
  --ks-pass pass:android \
  --ks-key-alias androiddebugkey \
  --key-pass pass:android \
  --out "$OUT_APK" \
  "$BUILD_DIR/app-aligned.apk"

echo "Built APK: $OUT_APK"
ls -lh "$OUT_APK"
