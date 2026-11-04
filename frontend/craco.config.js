// craco.config.js — adds the "@" import alias to Create React App.
const path = require("path");

module.exports = {
  eslint: {
    configure: {
      extends: ["plugin:react-hooks/recommended"],
      rules: {
        "react-hooks/rules-of-hooks": "error",
        "react-hooks/exhaustive-deps": "warn",
      },
    },
  },
  // The yarn.lock pins webpack-dev-server 5, which rejects CRA 5's old
  // before/after middleware options. Translate them to setupMiddlewares.
  devServer: (devServerConfig) => {
    const { onBeforeSetupMiddleware, onAfterSetupMiddleware } = devServerConfig;
    delete devServerConfig.onBeforeSetupMiddleware;
    delete devServerConfig.onAfterSetupMiddleware;
    if ("https" in devServerConfig) {
      if (devServerConfig.https) devServerConfig.server = "https";
      delete devServerConfig.https;
    }
    devServerConfig.setupMiddlewares = (middlewares, devServer) => {
      if (onBeforeSetupMiddleware) onBeforeSetupMiddleware(devServer);
      if (onAfterSetupMiddleware) onAfterSetupMiddleware(devServer);
      return middlewares;
    };
    return devServerConfig;
  },
  webpack: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
};
