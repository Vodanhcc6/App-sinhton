#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
MOBILE_DIR="$(cd "${SCRIPT_DIR}/.." && pwd)"
REPO_ROOT="$(cd "${MOBILE_DIR}/../.." && pwd)"
DIST_DIR="${REPO_ROOT}/dist-apk"
MODEL_CACHE="${HOME}/.cache/app-sinhton-models/bioclip_vision_q8.onnx"
OUT_APK="${DIST_DIR}/app-sinhton-hybrid-v0.1.1.apk"

export ANDROID_HOME="${ANDROID_HOME:-/opt/android-sdk}"
export ANDROID_SDK_ROOT="${ANDROID_HOME}"

# 1. Ensure quantized BioCLIP ONNX model exists locally
bash "${SCRIPT_DIR}/download-bioclip-onnx.sh"
export BIOCLIP_ONNX_PATH="${MODEL_CACHE}"

# 2. Generate Android native project via Expo prebuild (idempotent --clean)
echo "[build-hybrid-apk] Running expo prebuild --platform android --clean..."
(
  cd "${MOBILE_DIR}"
  npx expo prebuild --platform android --clean --no-install
)

# 2b. Verify OnnxruntimePackage registration (guards against unimodule.json exclusion)
MAIN_APP_KT="${MOBILE_DIR}/android/app/src/main/java/com/vodanhcc6/appsinhton/MainApplication.kt"
PKG_LIST_JAVA="$(find "${MOBILE_DIR}/android" -name 'PackageList.java' | head -n 1 || true)"
if grep -q "OnnxruntimePackage()" "${MAIN_APP_KT}"; then
  echo "[build-hybrid-apk] Verified OnnxruntimePackage() in MainApplication.kt"
elif [[ -n "${PKG_LIST_JAVA}" ]] && grep -q "OnnxruntimePackage()" "${PKG_LIST_JAVA}"; then
  echo "[build-hybrid-apk] Verified OnnxruntimePackage() in PackageList.java"
else
  echo "[build-hybrid-apk] ERROR: OnnxruntimePackage() is not registered in MainApplication.kt or PackageList.java!" >&2
  exit 1
fi

# 3. Configure local.properties & arm64-v8a release build properties
echo "sdk.dir=${ANDROID_HOME}" > "${MOBILE_DIR}/android/local.properties"

GRADLE_PROPS="${MOBILE_DIR}/android/gradle.properties"
if grep -q '^reactNativeArchitectures=' "${GRADLE_PROPS}"; then
  sed -i 's/^reactNativeArchitectures=.*/reactNativeArchitectures=arm64-v8a/' "${GRADLE_PROPS}"
else
  echo "reactNativeArchitectures=arm64-v8a" >> "${GRADLE_PROPS}"
fi

if grep -q '^org.gradle.jvmargs=' "${GRADLE_PROPS}"; then
  sed -i 's/^org.gradle.jvmargs=.*/org.gradle.jvmargs=-Xmx4096m -XX:MaxMetaspaceSize=1024m/' "${GRADLE_PROPS}"
else
  echo "org.gradle.jvmargs=-Xmx4096m -XX:MaxMetaspaceSize=1024m" >> "${GRADLE_PROPS}"
fi

# 4. Build standalone Release APK (JS Hermes bundle + native arm64 ORT + embedded 85 MB ONNX)
echo "[build-hybrid-apk] Running Gradle assembleRelease..."
(
  cd "${MOBILE_DIR}/android"
  ./gradlew assembleRelease --no-daemon
)

BUILT_APK="${MOBILE_DIR}/android/app/build/outputs/apk/release/app-release.apk"
if [[ ! -f "${BUILT_APK}" ]]; then
  echo "[build-hybrid-apk] ERROR: built APK not found at ${BUILT_APK}" >&2
  exit 1
fi

mkdir -p "${DIST_DIR}"
cp -f "${BUILT_APK}" "${OUT_APK}"

# 5. Verify every bundled .so has 16 KB (0x4000) ELF LOAD alignment for Android 15/16
echo "[build-hybrid-apk] Verifying 16 KB ELF LOAD alignment on all native .so libraries..."
python3 - "${OUT_APK}" <<'PY'
import os, subprocess, sys, tempfile, zipfile

apk_path = sys.argv[1]
bad = []
with zipfile.ZipFile(apk_path) as z:
    for name in sorted(z.namelist()):
        if not name.endswith('.so'):
            continue
        with tempfile.NamedTemporaryFile(delete=False) as tmp:
            tmp.write(z.read(name))
            tmp_path = tmp.name
        try:
            out = subprocess.check_output(['readelf', '-Wl', tmp_path], text=True)
        finally:
            os.unlink(tmp_path)
        aligns = sorted(set(line.strip().split()[-1] for line in out.splitlines() if 'LOAD' in line))
        print(f"  {name}: {aligns}")
        if any(a != '0x4000' and a != '0x10000' for a in aligns):
            bad.append((name, aligns))
if bad:
    print(f"[build-hybrid-apk] ERROR: unaligned native libraries found: {bad}", file=sys.stderr)
    sys.exit(1)
PY

echo "[build-hybrid-apk] SUCCESS: ${OUT_APK} ($(du -h "${OUT_APK}" | cut -f1))"
