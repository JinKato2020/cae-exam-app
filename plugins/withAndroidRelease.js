const { withAndroidStyles, withAppBuildGradle } = require('expo/config-plugins');

module.exports = function withAndroidRelease(config) {
  config = withAndroidStyles(config, (mod) => {
    const theme = mod.modResults.resources.style.find((style) => style.$.name === 'AppTheme');
    // On older Android versions the theme supplies bar colors at window creation.
    // Android 15+ supplies them itself. Keep the rest of Expo's AppTheme intact.
    theme.$.parent = 'CaeSystemBars';
    theme.item = theme.item.filter((item) => item.$.name !== 'android:statusBarColor');
    return mod;
  });

  return withAppBuildGradle(config, (mod) => {
    const gradle = mod.modResults;
    gradle.contents = gradle.contents.replace(
      /getDefaultProguardFile\((["'])proguard-android\.txt\1\)/,
      'getDefaultProguardFile("proguard-android-optimize.txt")',
    );
    if (!gradle.contents.includes('proguard-android-optimize.txt')) {
      throw new Error('Could not enable the optimized R8 configuration in android/app/build.gradle');
    }
    const resources = 'android.sourceSets.main.res.srcDir(rootProject.file("../plugins/android/res"))';
    if (!gradle.contents.includes(resources)) gradle.contents += '\n' + resources + '\n';
    return mod;
  });
};
