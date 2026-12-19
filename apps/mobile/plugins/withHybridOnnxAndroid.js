const fs = require('fs');
const os = require('os');
const path = require('path');
const {
  withAndroidManifest,
  withAppBuildGradle,
  withMainApplication,
  withProjectBuildGradle,
  withDangerousMod,
  createRunOncePlugin,
} = require('@expo/config-plugins');

const MODEL_FILENAME = 'bioclip_vision_q8.onnx';
const DEFAULT_CACHE_PATH = path.join(os.homedir(), '.cache', 'app-sinhton-models', MODEL_FILENAME);

/**
 * Expo config plugin for Hybrid Tier-1 on-device BioCLIP ONNX inference:
 * 1. Prevents Android AAPT from compressing `.onnx` files (`noCompress += ["onnx"]`).
 * 2. Adds pickFirst for libc++_shared.so to avoid duplicate STL conflicts.
 * 3. Registers `OnnxruntimePackage()` in `MainApplication.kt` when `onnxruntime-react-native`
 *    ships `unimodule.json` (which hides it from Expo autolinking, microsoft/onnxruntime#29004).
 * 4. Enables 16 KB ELF page alignment flags for `libonnxruntimejsi.so` (Android 15/16).
 * 5. Allows HTTP LAN traffic (`usesCleartextTraffic="true"`) so Tier-2 verification can reach
 *    an optional local Wi-Fi PC Dual-Backbone server (`http://192.168.x.x:8765`).
 * 6. Copies the cached quantized BioCLIP ONNX model into `android/app/src/main/assets/models/`.
 */
function withHybridOnnxAndroid(config) {
  config = withAndroidManifest(config, (cfg) => {
    const mainApp = cfg.modResults.manifest.application?.[0];
    if (mainApp && mainApp.$) {
      mainApp.$['android:usesCleartextTraffic'] = 'true';
    }
    return cfg;
  });
  config = withAppBuildGradle(config, (cfg) => {
    let contents = cfg.modResults.contents;

    if (!contents.includes("noCompress += ['onnx']") && !contents.includes('noCompress "onnx"')) {
      const marker = /androidResources\s*\{/;
      if (marker.test(contents)) {
        contents = contents.replace(marker, (m) => `${m}\n        noCompress += ['onnx']`);
      } else {
        contents = contents.replace(
          /android\s*\{/,
          (m) => `${m}\n    androidResources {\n        noCompress += ['onnx']\n    }`,
        );
      }
    }

    if (!contents.includes("pickFirst '**/libc++_shared.so'")) {
      const packMarker = /packagingOptions\s*\{/;
      const packBlockMarker = /packaging\s*\{/;
      if (packMarker.test(contents)) {
        contents = contents.replace(
          packMarker,
          (m) => `${m}\n        pickFirst '**/libc++_shared.so'`,
        );
      } else if (packBlockMarker.test(contents)) {
        contents = contents.replace(
          packBlockMarker,
          (m) =>
            `${m}\n        jniLibs {\n            pickFirsts += ['**/libc++_shared.so']\n        }`,
        );
      } else {
        contents = contents.replace(
          /android\s*\{/,
          (m) =>
            `${m}\n    packaging {\n        jniLibs {\n            pickFirsts += ['**/libc++_shared.so']\n        }\n    }`,
        );
      }
    }

    cfg.modResults.contents = contents;
    return cfg;
  });

  config = withMainApplication(config, (cfg) => {
    let hasUnimoduleJson = false;
    try {
      const ortPkgPath = require.resolve('onnxruntime-react-native/package.json', {
        paths: [cfg.modRequest.projectRoot],
      });
      hasUnimoduleJson = fs.existsSync(path.join(path.dirname(ortPkgPath), 'unimodule.json'));
    } catch {
      hasUnimoduleJson = false;
    }

    if (hasUnimoduleJson) {
      let contents = cfg.modResults.contents;
      if (!contents.includes('ai.onnxruntime.reactnative.OnnxruntimePackage')) {
        contents = contents.replace(
          'import com.facebook.react.PackageList',
          'import com.facebook.react.PackageList\nimport ai.onnxruntime.reactnative.OnnxruntimePackage',
        );
      }
      if (!contents.includes('OnnxruntimePackage()')) {
        contents = contents.replace(
          'PackageList(this).packages.apply {',
          'PackageList(this).packages.apply {\n              add(OnnxruntimePackage())',
        );
      }
      cfg.modResults.contents = contents;
    }

    return cfg;
  });

  config = withProjectBuildGradle(config, (cfg) => {
    let contents = cfg.modResults.contents;
    if (!contents.includes('onnxruntime-16kb-page-align')) {
      contents += `
// onnxruntime-16kb-page-align
subprojects { subproject ->
  if (subproject.name == 'onnxruntime-react-native') {
    subproject.afterEvaluate {
      subproject.android.defaultConfig.externalNativeBuild.cmake.arguments "-DANDROID_SUPPORT_FLEXIBLE_PAGE_SIZES=ON", "-DCMAKE_SHARED_LINKER_FLAGS=-Wl,-z,max-page-size=16384"
    }
  }
}
`;
      cfg.modResults.contents = contents;
    }
    return cfg;
  });

  config = withDangerousMod(config, [
    'android',
    (cfg) => {
      const srcPath = process.env.BIOCLIP_ONNX_PATH || DEFAULT_CACHE_PATH;
      const destDir = path.join(
        cfg.modRequest.platformProjectRoot,
        'app',
        'src',
        'main',
        'assets',
        'models',
      );
      fs.mkdirSync(destDir, { recursive: true });
      const destPath = path.join(destDir, MODEL_FILENAME);

      if (fs.existsSync(srcPath)) {
        fs.copyFileSync(srcPath, destPath);
        console.log(`[withHybridOnnxAndroid] Bundled ${MODEL_FILENAME} (${fs.statSync(destPath).size} bytes)`);
      } else {
        console.warn(
          `[withHybridOnnxAndroid] Model not found at ${srcPath}. Run apps/mobile/scripts/download-bioclip-onnx.sh before building APK.`,
        );
      }
      return cfg;
    },
  ]);

  return config;
}

module.exports = createRunOncePlugin(withHybridOnnxAndroid, 'with-hybrid-onnx-android', '1.0.0');
