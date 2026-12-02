#!/bin/sh
set -eu
ANDROID_PROJECT_ROOT="$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)"
. "$ANDROID_PROJECT_ROOT/tools/env.sh"
cd "$ANDROID_PROJECT_ROOT"
if [ "$#" -eq 0 ]; then set -- assembleDebug bundleRelease lintDebug; fi
exec ./gradlew --console=plain "$@"
