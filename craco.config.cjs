const path = require('path');

module.exports = {
  entry: {
    app: ["./src/index.tsx"]
  },
  devServer: (devServerConfig, { env, paths, proxy, allowedHost }) => {
    devServerConfig.watchFiles = {
      // options: {
      //   awaitWriteFinish: {
      //     stabilityThreshold: 2000
      //   }
      // },
      paths:[
        'src/**/*',
      ],
    };
    devServerConfig.static.watch = false;
    // console.log('=== devServerConfig ===', devServerConfig);
    return devServerConfig;
  },
  webpack: {
    configure: {
      watchOptions: {
        aggregateTimeout: 500,
        ignored: [
          path.resolve(__dirname, 'public'),
          path.resolve(__dirname, 'gen-scripts'),
          path.resolve(__dirname, 'tiled'),
        ],
      },
    },
  },
};