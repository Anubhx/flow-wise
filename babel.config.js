module.exports = function (api) {
  api.cache(true);
  return {
    // babel-preset-expo wires up the Reanimated/worklets plugin automatically
    presets: ['babel-preset-expo'],
  };
};
