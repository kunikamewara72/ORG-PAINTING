module.exports = {
  devServer: (config) => ({
    ...config,
    historyApiFallback: { index: "/index.html", disableDotRule: true },
  }),
  webpack: {
    configure: (webpackConfig) => {
      webpackConfig.resolve.alias = {
        ...webpackConfig.resolve.alias,
        "@": __dirname + "/src",
      };
      return webpackConfig;
    },
  },
  babel: {
    // Babel configuration (optional)
  },
};
