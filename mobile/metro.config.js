const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Nepieciešams expo-sqlite WebAssembly failiem
if (!config.resolver.assetExts.includes('wasm')) {
  config.resolver.assetExts.push('wasm');
}

// Nepieciešams SharedArrayBuffer izmantošanai expo-sqlite web versijā
config.server.enhanceMiddleware = (middleware) => {
  return (req, res, next) => {
    res.setHeader(
      'Cross-Origin-Embedder-Policy',
      'credentialless',
    );

    res.setHeader(
      'Cross-Origin-Opener-Policy',
      'same-origin',
    );

    middleware(req, res, next);
  };
};

module.exports = config;