const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);

config.resolver.blockList = [
  /node_modules\/.*\/@atproto\/api_tmp.*/,
  /@atproto\/api_tmp.*/,
];

module.exports = config;
