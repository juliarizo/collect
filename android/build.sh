#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
sdk="${ANDROID_HOME:?}"
tools="$sdk/build-tools/35.0.0"
jar="$sdk/platforms/android-35/android.jar"
out=$(mktemp -d)
trap 'rm -rf "$out"' EXIT
mkdir "$out/classes"
"$tools/aapt2" compile --dir res -o "$out/resources.zip"
"$tools/aapt2" link -I "$jar" --manifest AndroidManifest.xml -o "$out/game.apk" "$out/resources.zip"
javac --release 8 -classpath "$jar" -d "$out/classes" MainActivity.java
"$tools/d8" --min-api 26 --lib "$jar" --output "$out" "$out"/classes/com/juliarizo/collect/*.class
zip -qj "$out/game.apk" "$out/classes.dex"
"$tools/zipalign" -f -p 4 "$out/game.apk" "$out/aligned.apk"
# Per a proves generem una clau temporal si no s'ha configurat la de publicació.
if [[ -z "${COLLECT_KEYSTORE:-}" ]]; then
  export COLLECT_KEYSTORE="$out/test.p12"
  export STORE_PASSWORD="$(openssl rand -hex 24)"
  keytool -genkeypair -alias collect -dname "CN=Collect Test" -keyalg RSA -keysize 3072 -validity 10000 \
      -keystore "$COLLECT_KEYSTORE" -storepass:env STORE_PASSWORD
fi
"$tools/apksigner" sign --ks "$COLLECT_KEYSTORE" --ks-pass env:STORE_PASSWORD --out Collect.apk "$out/aligned.apk"
"$tools/apksigner" verify --verbose --print-certs Collect.apk
"$tools/aapt" dump badging Collect.apk
sha256sum Collect.apk
