/**
 * Expo config plugin: on Windows, native C++ builds (CMake + ninja) fail when object
 * paths exceed 260 characters, which happens quickly with a project under
 * C:\Users\<name>\Documents\... This moves every module's CMake staging directory
 * (".cxx") to a short root, C:\rncxx by default (override with the RN_CXX_ROOT env var).
 *
 * The hook lives in settings.gradle (gradle.beforeProject) so it runs before any
 * module reads its externalNativeBuild configuration.
 */
const { withSettingsGradle } = require('expo/config-plugins');

const MARKER = '// @generated short-cxx-path';

const SNIPPET = `
${MARKER}
// Windows only: keep CMake staging directories short (260-character path limit).
if (System.getProperty('os.name').toLowerCase().contains('windows')) {
  def cxxRoot = System.getenv('RN_CXX_ROOT') ?: 'C:/rncxx'
  gradle.beforeProject { sub ->
    ['com.android.library', 'com.android.application'].each { pluginId ->
      sub.plugins.withId(pluginId) {
        sub.android.externalNativeBuild.cmake.buildStagingDirectory = new File(cxxRoot, sub.name)
      }
    }
  }
}
`;

module.exports = function withShortCxxPath(config) {
  return withSettingsGradle(config, (mod) => {
    if (!mod.modResults.contents.includes(MARKER)) {
      mod.modResults.contents += SNIPPET;
    }
    return mod;
  });
};
