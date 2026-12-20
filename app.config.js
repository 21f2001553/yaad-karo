// Dynamic parts of the app config. Static settings live in app.json.
//
// - EXPO_BASE_URL lets the website be served from a sub-path such as GitHub
//   Pages (https://<user>.github.io/yaad-karo).
// - EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID turns on Google sign-in in the iPhone app.
//   Android needs no plugin: its OAuth client is matched by package name and
//   signing certificate in Google Cloud.
// - ANDROID_VERSION_CODE lets CI give every Android build a higher number,
//   which the Play Store requires.
function reversedClientId(id) {
  return id ? `com.googleusercontent.apps.${id.replace(/\.apps\.googleusercontent\.com$/, '')}` : '';
}

module.exports = ({ config }) => {
  const iosScheme = reversedClientId(process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID);
  const versionCode = Number(process.env.ANDROID_VERSION_CODE) || config.android?.versionCode;
  return {
    ...config,
    android: { ...config.android, versionCode },
    plugins: [
      ...(config.plugins ?? []),
      ...(iosScheme ? [['@react-native-google-signin/google-signin', { iosUrlScheme: iosScheme }]] : []),
    ],
    experiments: { ...config.experiments, baseUrl: process.env.EXPO_BASE_URL || '' },
  };
};
