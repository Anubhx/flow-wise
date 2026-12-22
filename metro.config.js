const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const config = getDefaultConfig(__dirname);

// Web showcase build: swap native-only / backend-bound modules for in-browser
// demo versions (see /demo). Native iOS/Android builds are untouched.
const WEB_SHIMS = {
  '@clerk/clerk-expo': path.resolve(__dirname, 'demo/clerk-expo.tsx'),
  'expo-sqlite': path.resolve(__dirname, 'demo/expo-sqlite.tsx'),
  'expo-notifications': path.resolve(__dirname, 'demo/expo-notifications.ts'),
};

const upstream = config.resolver.resolveRequest;
config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (platform === 'web' && WEB_SHIMS[moduleName]) {
    return { type: 'sourceFile', filePath: WEB_SHIMS[moduleName] };
  }
  // Solar only exposes its one-file-per-icon paths through package exports, which are
  // off for everything else (see below).
  if (moduleName.startsWith('@solar-icons/')) {
    return context.resolveRequest({ ...context, unstable_enablePackageExports: true }, moduleName, platform);
  }
  return (upstream ?? context.resolveRequest)(context, moduleName, platform);
};

// zustand's ESM build uses import.meta, which the non-module web bundle can't parse;
// resolving through the CJS entry points avoids it.
config.resolver.unstable_enablePackageExports = false;

module.exports = config;
