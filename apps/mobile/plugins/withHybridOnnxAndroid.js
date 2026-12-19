const fs = require('fs');
const os = require('os');
const path = require('path');
const { withAppBuildGradle, withDangerousMod, createRunOncePlugin } = require('@expo/config-plugins');

const MODEL_FILENAME = 'bioclip_vision_q8.onnx';
const DEFAULT_CACHE_PATH = path.join(os.homedir(), '.cache', 'app-sinhton-models', MODEL_FILENAME);

/**
 * Expo config plugin for Hybrid Tier-1 on-device BioCLIP ONNX inference:
 * 1. Prevents Android AAPT from compressing `.onnx` files (`noCompress += ["onnx"]`).
 * 2. Adds pickFirst for libc++_shared.so to avoid duplicate STL conflicts.
 * 3. Copies the cached quantized BioCLIP ONNX model into `android/app/src/main/assets/models/`.
 */
function withHybridOnnxAndroid(config) {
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
