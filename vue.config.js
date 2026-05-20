let path = require('path')
const webpack = require('webpack')

module.exports = {
  // 增加这一项：告诉 Babel 强制编译 node_modules 里的这几个现代语法的包
  transpileDependencies: [
    'devexpress-reporting',
    '@devexpress/analytics-core',
    'devextreme',
    'vue-router',
    'jspdf',       // <-- 新增 jspdf
    'fast-png',
    'iobuffer'
  ],
  //静态图片不转base64格式
  chainWebpack: config => {
    config.module
      .rule('images')
      .use('url-loader')
      .loader('url-loader')
      .tap(options => Object.assign(options, { limit: 1 }))
    if (process.env.NODE_ENV === 'production') {
      // 对js文件进行hash命名
      config.output.filename('assets/js/[name].[contenthash:8].js').end();
      config.output.chunkFilename('assets/js/[name].[contenthash:8].js').end();
      // 对css文件进行hash命名
      config.plugin('extract-css').tap(() => [{
        filename: 'assets/css/[name].[contenthash:8].css',
        chunkFilename: 'assets/css/[name].[contenthash:8].css'
      }]);
    }

  },
  // 应用部署的基本路径
  publicPath: '/',
  // 构建时的输出目录
  outputDir: 'dist',
  // 放置静态资源的目录
  assetsDir: 'assets',
  // html的输出路径
  indexPath: 'index.html',
  // 文件名哈希
  filenameHashing: false,
  // 页
  pages: {
    index: {
      entry: 'src/main.js',
      template: 'public/index.html',
      filename: 'index.html',
    },
  },
  // lint检查
  lintOnSave: false,
  // 是否使用带有浏览器内编译器的完整构建版本
  runtimeCompiler: true,
  // 如果你不需要生产环境的 source map，可以将其设置为 false 以加速生产环境构建
  productionSourceMap: process.env.NODE_ENV !== 'production',
  // 在生成的 HTML 中的 <link rel="stylesheet"> 和 <script> 标签上启用 Subresource Integrity (SRI)
  integrity: false,
  // css相关配置
  css: {
    // 是否将组件中的 CSS 提取至一个独立的 CSS 文件中
    extract: process.env.NODE_ENV === 'production',
    // 是否开启 CSS source maps
    sourceMap: false,
    // 向 CSS 相关的 loader 传递选项
    loaderOptions: {},
    // 为所有的 CSS 及其预处理文件开启 CSS Modules
    requireModuleExtension: true,
  },
  // 开发环境配置
  devServer: {
    open: false,
    host: '0.0.0.0',
    port: 8080,
    https: false,
    // 跨域设置
    // proxy: {
    //     '/':{
    //         target:'http://139.196.165.121:8802',
    //         changeOrigin:true,
    //         pathRewrite:{
    //             '/':''
    //         }
    //     }
    // },
  },
  // webpack
  configureWebpack: {
    module: {
      rules: [
        {
          test: /\.mjs$/,
          include: /node_modules/,
          type: "javascript/auto"
        },
      ]
    },
    devtool: 'source-map',
    plugins: [
      new webpack.ProvidePlugin({
        $: 'jquery',

        jQuery: 'jquery',
        jquery: 'jquery',
        'windows.jQuery': 'jquery',
        Popper: ['popper.js', 'default'],
      }),
    ],
    resolve: {
      alias: {
        'jquery$': path.resolve(__dirname, "./src/assets/plugins/hiprint/plugins/jq-3.31.js"),
        'rgbcolor$': path.resolve(__dirname, "./src/assets/plugins/hiprint/plugins/jspdf/rgbcolor.js"),
        'stackblur-canvas$': path.resolve(__dirname, "./src/assets/plugins/hiprint/plugins/jspdf/stackblur-canvas.js"),
      },
      extensions: ['*', '.js', '.vue', '.json']
    },
    performance: { hints: false },
  }
}
