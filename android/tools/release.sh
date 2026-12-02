#!/bin/sh
set -eu
ANDROID_PROJECT_ROOT="$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)"
. "$ANDROID_PROJECT_ROOT/tools/env.sh"
keydir="$(dirname "$ANDROID_PROJECT_ROOT")/.local/android-signing"
if [ ! -f "$keydir/upload.jks" ] || [ ! -f "$keydir/upload-password" ]; then echo 'Local upload key is missing.' >&2; exit 1; fi
export BUSANDROP_ANDROID_KEYSTORE="$keydir/upload.jks"
export BUSANDROP_ANDROID_KEY_ALIAS=busandrop-upload
export BUSANDROP_ANDROID_STORE_PASSWORD="$(cat "$keydir/upload-password")"
export BUSANDROP_ANDROID_KEY_PASSWORD="$BUSANDROP_ANDROID_STORE_PASSWORD"
cd "$ANDROID_PROJECT_ROOT"
exec ./gradlew --no-configuration-cache --console=plain assembleRelease bundleRelease lintRelease
