const fs = require('fs');
const path = require('path');

function patchFile(relativePath, oldBlock, newBlock, label) {
  const file = path.join(__dirname, '..', relativePath);

  if (!fs.existsSync(file)) {
    console.log(`${label}: file not found, skipping.`);
    return;
  }

  let content = fs.readFileSync(file, 'utf8');

  if (content.includes(newBlock)) {
    console.log(`${label}: already fixed.`);
    return;
  }

  if (!content.includes(oldBlock)) {
    console.error(`${label}: expected block not found.`);
    process.exitCode = 1;
    return;
  }

  fs.writeFileSync(file, content.replace(oldBlock, newBlock));
  console.log(`${label}: fixed successfully.`);
}

patchFile(
  'node_modules/expo-modules-core/android/build.gradle',
  `def unpackExpoModulesV2Cpp = tasks.register("unpackExpoModulesV2Cpp", Sync) {
  it.from(project.provider { zipTree(configurations.expoModulesV2Cpp.singleFile) })
  it.into(expoModulesV2CppDir)
}`,
  `def unpackExpoModulesV2Cpp = tasks.register("unpackExpoModulesV2Cpp", Sync) {
  it.from(project.provider { zipTree(configurations.expoModulesV2Cpp.singleFile) })
  it.into(expoModulesV2CppDir)

  doLast {
    def cmakeFile = new File(expoModulesV2CppDir, "CMakeLists.txt")
    def content = cmakeFile.getText("UTF-8")
    def oldBlock = '''target_link_libraries(expo-modules-v2 PRIVATE
        kolibri-android::kolibri
        expo-jsi
        log
)'''
    def newBlock = '''target_link_libraries(expo-modules-v2 PRIVATE
        kolibri-android::kolibri
        expo-jsi
        log
        c++_shared
)'''

    if (content.contains(oldBlock)) {
      cmakeFile.write(content.replace(oldBlock, newBlock), "UTF-8")
      logger.lifecycle("Expo Modules Core: c++_shared linker fix applied.")
    } else if (!content.contains("        c++_shared")) {
      throw new GradleException("Expo Modules Core: expected CMake linker block not found.")
    }
  }
}`,
  'Expo Modules Core Gradle task'
);

patchFile(
  'node_modules/expo-modules-core/android/build/expo-modules-v2-cpp/CMakeLists.txt',
  `target_link_libraries(expo-modules-v2 PRIVATE
        kolibri-android::kolibri
        expo-jsi
        log
)`,
  `target_link_libraries(expo-modules-v2 PRIVATE
        kolibri-android::kolibri
        expo-jsi
        log
        c++_shared
)`,
  'Expo Modules Core generated CMake'
);

patchFile(
  'node_modules/react-native-screens/android/CMakeLists.txt',
  `target_link_libraries(rnscreens
    ReactAndroid::reactnative
    ReactAndroid::jsi
    fbjni::fbjni
    android
)`,
  `target_link_libraries(rnscreens
    ReactAndroid::reactnative
    ReactAndroid::jsi
    fbjni::fbjni
    android
    c++_shared
)`,
  'React Native Screens'
);

function patchLinkerRuntime(relativePath, targetName, label) {
  const file = path.join(__dirname, '..', relativePath);

  if (!fs.existsSync(file)) {
    console.log(`${label}: file not found, skipping.`);
    return;
  }

  let content = fs.readFileSync(file, 'utf8');

  if (content.includes('c++_shared')) {
    console.log(`${label}: already fixed.`);
    return;
  }

  const marker = `    \${LIB_TARGET_NAME}`;
  const index = content.indexOf('target_link_libraries(');

  if (index === -1) {
    console.error(`${label}: target_link_libraries not found.`);
    process.exitCode = 1;
    return;
  }

  const close = content.indexOf('\n  )', index);
  if (close === -1) {
    console.error(`${label}: linker block not found.`);
    process.exitCode = 1;
    return;
  }

  content = content.slice(0, close) + '\n    c++_shared' + content.slice(close);
  fs.writeFileSync(file, content);
  console.log(`${label}: fixed successfully.`);
}

patchLinkerRuntime(
  'node_modules/@react-native-picker/picker/android/src/main/jni/CMakeLists.txt',
  'react_codegen_rnpicker',
  'React Native Picker'
);

patchLinkerRuntime(
  'node_modules/react-native-safe-area-context/android/src/main/jni/CMakeLists.txt',
  'react_codegen_safeareacontext',
  'Safe Area Context'
);

patchFile(
  'node_modules/react-native-screens/android/build/generated/source/codegen/jni/CMakeLists.txt',
  `  reactnative
)`,
  `  reactnative
  c++_shared
)`,
  'React Native Screens generated CMake'
);
