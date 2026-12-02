#!/bin/sh
set -eu
ANDROID_PROJECT_ROOT="$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)"
. "$ANDROID_PROJECT_ROOT/tools/env.sh"
output="$ANDROID_PROJECT_ROOT/app/build/host-tests"
mkdir -p "$output"
javac -d "$output" "$ANDROID_PROJECT_ROOT/app/src/main/java/com/busandrop/app/NavigationPolicy.java" "$ANDROID_PROJECT_ROOT/app/src/main/java/com/busandrop/app/OAuthRoute.java" "$ANDROID_PROJECT_ROOT/tests/RouteTests.java"
java -cp "$output" com.busandrop.app.RouteTests
