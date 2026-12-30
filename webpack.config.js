import HtmlWebpackPlugin from 'html-webpack-plugin';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROD_URL = 'https://serg-mo.github.io/workout/';

export default (env, argv) => ({
  entry: './src/index.js',
  output: {
    path: path.resolve(__dirname, 'docs'),
    publicPath: argv.mode === 'production' ? PROD_URL : '/',
    filename: 'bundle.js',
    clean: true,
  },
  module: {
    rules: [
      {
        test: /\.(js|jsx)$/,
        exclude: /node_modules/,
        use: {
          loader: 'babel-loader',
          options: {
            presets: ['@babel/preset-env', '@babel/preset-react'],
          },
        },
      },
      {
        test: /\.css$/,
        use: ['style-loader', 'css-loader', 'postcss-loader'],
      },
    ],
  },
  plugins: [new HtmlWebpackPlugin({ template: './public/index.html' })],
  resolve: {
    extensions: ['.js', '.jsx'],
  },
  devServer: {
    static: './public',
    open: true,
    hot: true,
  },
});
