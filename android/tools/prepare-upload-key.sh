#!/bin/sh
set -eu
umask 077
ANDROID_PROJECT_ROOT="$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)"
. "$ANDROID_PROJECT_ROOT/tools/env.sh"
keydir="$(dirname "$ANDROID_PROJECT_ROOT")/.local/android-signing"
mkdir -p "$keydir"
if [ -f "$keydir/upload.jks" ]; then echo 'Upload key already exists; preserved.'; exit 0; fi
if [ -f "$keydir/upload-password" ]; then echo 'Existing password without key; review manually.' >&2; exit 1; fi
python3 - "$keydir/upload-password" <<'PY'
import secrets,sys,pathlib
p=pathlib.Path(sys.argv[1]);p.write_text(secrets.token_urlsafe(32));p.chmod(0o600)
PY
keytool -genkeypair -keystore "$keydir/upload.jks" -storetype JKS -alias busandrop-upload -keyalg RSA -keysize 4096 -validity 10000 -dname 'CN=BUSAN DROP, OU=Mobile, O=BUSAN DROP, C=KR' -storepass:file "$keydir/upload-password" -keypass:file "$keydir/upload-password" > "$keydir/key-generation.log" 2>&1
chmod 600 "$keydir/upload.jks"
echo 'Upload key created locally. Back up .local/android-signing securely before Play upload.'
