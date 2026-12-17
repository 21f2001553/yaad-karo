// Lets the website be served from a sub-path such as GitHub Pages
// (https://<user>.github.io/yaad-karo) by setting EXPO_BASE_URL at build time.
module.exports = ({ config }) => ({
  ...config,
  experiments: { ...config.experiments, baseUrl: process.env.EXPO_BASE_URL || '' },
});
