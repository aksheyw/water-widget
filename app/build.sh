#!/usr/bin/env bash
# Builds ThreeBottles.apk with the Android SDK's own tools. No Gradle, nothing downloaded.
#
# Needs: JDK 17 or later, zip, and an Android SDK with platform 35 and build-tools 35.0.0.
#   export ANDROID_HOME=/path/to/your/android/sdk
#   export KS_PASS=a-password-of-your-own    # protects your signing key, 6 characters or more
#   ./build.sh
#
# The first run makes a signing key, own.jks. Keep it: Android only accepts an update
# signed with the same key. Git ignores it. Never commit it.
set -euo pipefail
cd "$(dirname "$0")"
: "${ANDROID_HOME:?Set ANDROID_HOME to your Android SDK folder}"
: "${KS_PASS:?Set KS_PASS to a password for your signing key}"
export KS_PASS

tools="$ANDROID_HOME/build-tools/${BUILD_TOOLS:-35.0.0}"
jar="$ANDROID_HOME/platforms/android-35/android.jar"
for need in "$tools/aapt2" "$tools/d8" "$tools/zipalign" "$tools/apksigner" "$jar"; do
  [ -e "$need" ] || { echo "Missing: $need" >&2; exit 1; }
done

out=out
rm -rf "$out"
mkdir -p "$out/gen" "$out/classes"

if [ ! -f own.jks ]; then
  keytool -genkeypair -keystore own.jks -storepass:env KS_PASS -keypass:env KS_PASS \
    -alias own -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=Three Bottles"
fi

# Pictures and layouts
"$tools/aapt2" compile --dir src/main/res -o "$out/res.zip"
sed 's/<manifest /<manifest package="app.threebottles" /' src/main/AndroidManifest.xml > "$out/AndroidManifest.xml"
"$tools/aapt2" link -o "$out/base.apk" -I "$jar" --manifest "$out/AndroidManifest.xml" --java "$out/gen" \
  --min-sdk-version 31 --target-sdk-version 35 \
  --version-code "${VERSION_CODE:-6}" --version-name "${VERSION_NAME:-2.0.1}" -0 webp "$out/res.zip"

# Code
find src/main/java "$out/gen" -name '*.java' > "$out/sources.txt"
javac -nowarn --release 17 -classpath "$jar" -d "$out/classes" "@$out/sources.txt"
find "$out/classes" -name '*.class' > "$out/classes.txt"
"$tools/d8" --release --min-api 31 --lib "$jar" --output "$out" "@$out/classes.txt"
(cd "$out" && zip -q -X base.apk classes.dex)

# Line up and sign
"$tools/zipalign" -f 4 "$out/base.apk" "$out/aligned.apk"
"$tools/apksigner" sign --ks own.jks --ks-pass env:KS_PASS --out "$out/ThreeBottles.apk" "$out/aligned.apk"
echo "Built $PWD/$out/ThreeBottles.apk"
