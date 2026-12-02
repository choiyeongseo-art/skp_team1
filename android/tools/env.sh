#!/bin/sh
# Source from build.sh or test.sh, which sets ANDROID_PROJECT_ROOT.
BUSANDROP_TOOLCHAIN="$(dirname "$ANDROID_PROJECT_ROOT")/.local/android-toolchain"
if [ -z "${JAVA_HOME:-}" ]; then
  for candidate in "$BUSANDROP_TOOLCHAIN"/jdk/*/Contents/Home; do
    if [ -x "$candidate/bin/java" ]; then export JAVA_HOME="$candidate"; break; fi
  done
fi
export ANDROID_HOME="${ANDROID_HOME:-$BUSANDROP_TOOLCHAIN/sdk}"
export ANDROID_SDK_ROOT="$ANDROID_HOME"
export GRADLE_USER_HOME="${GRADLE_USER_HOME:-$BUSANDROP_TOOLCHAIN/gradle-cache}"
export ANDROID_USER_HOME="$BUSANDROP_TOOLCHAIN/android-user"
export ANDROID_EMULATOR_HOME="$BUSANDROP_TOOLCHAIN/emulator-user"
export ANDROID_AVD_HOME="$BUSANDROP_TOOLCHAIN/avd"
export PATH="$JAVA_HOME/bin:$ANDROID_HOME/platform-tools:$ANDROID_HOME/cmdline-tools/latest/bin:$BUSANDROP_TOOLCHAIN/gradle-8.13/bin:$PATH"
