#!/bin/bash
# Baut die Blaulicht-Taxi-APK ohne Gradle aus Ubuntu-Paketen (android-sdk-platform-23, aapt, dalvik-exchange, zipalign, apksigner).
# Aufruf: ./build.sh VERSIONCODE VERSIONNAME   Schluessel: $KEYS (Standard /home/user/apk_keys) mit blaulicht-taxi.jks und pass.txt
set -euo pipefail
cd "$(dirname "$0")"
VC=${1:-1}; VN=${2:-1.0}; KEYS=${KEYS:-/home/user/apk_keys}
AJ=/usr/lib/android-sdk/platforms/android-23/android.jar
rm -rf build && mkdir -p build/gen build/classes
sed -i "s/static final String VERSION = \".*\";/static final String VERSION = \"$VN\";/" src/io/github/brosion99/blaulichttaxi/BuildConfigInfo.java
aapt2 compile --dir res -o build/res.zip
aapt2 link -I "$AJ" --manifest AndroidManifest.xml -o build/app.unaligned.apk --java build/gen \
  --min-sdk-version 24 --target-sdk-version 34 --version-code "$VC" --version-name "$VN" --auto-add-overlay build/res.zip
javac -nowarn -Xlint:-options -source 8 -target 8 -bootclasspath "$AJ" -d build/classes $(find src build/gen -name '*.java')
dalvik-exchange --dex --min-sdk-version=24 --output=build/classes.dex build/classes
python3 -c "import zipfile; z=zipfile.ZipFile('build/app.unaligned.apk','a'); z.write('build/classes.dex','classes.dex'); z.close()"
zipalign -p -f 4 build/app.unaligned.apk build/app.aligned.apk
apksigner sign --ks "$KEYS/blaulicht-taxi.jks" --ks-key-alias blaulicht --ks-pass "file:$KEYS/pass.txt" \
  --out build/Blaulicht-Taxi.apk build/app.aligned.apk
apksigner verify --print-certs build/Blaulicht-Taxi.apk | head -3
ls -l build/Blaulicht-Taxi.apk
