#!/usr/bin/env bash
set -euo pipefail
: "${ANDROID_HOME:?Android SDK required}" "${SG_STORE:?PKCS12 file required}" "${SG_PASSWORD_FILE:?Password file required}"
tools="$ANDROID_HOME/build-tools/34.0.0"
input=app/build/outputs/apk/release/app-release-unsigned.apk
out="${1:?output APK path required}"
"$tools/apksigner" sign --ks "$SG_STORE" --ks-key-alias sodden --ks-pass "file:$SG_PASSWORD_FILE" --out "$out" "$input"
"$tools/zipalign" -c 4 "$out"
cert=$("$tools/apksigner" verify --print-certs "$out" | awk '/Signer #1 certificate SHA-256 digest:/ {print $NF}')
[[ "$cert" == "$(cat scripts/release.sha256)" ]] || { echo 'Unexpected Android signing identity'; exit 1; }
unzip -p "$out" assets/game.html | cmp - app/src/main/assets/game.html
echo "Verified release certificate $cert"
