// Development-only proxy. The Vantaspec search API doesn't send CORS headers,
// so the browser can't call it directly from localhost. This forwards /api/*
// requests through the dev server instead.
// NOTE: this file is only used by `npm start`, never in production builds.
const { createProxyMiddleware } = require('http-proxy-middleware');

module.exports = function setupProxy(app) {
  app.use(
    '/api',
    createProxyMiddleware({
      target: 'https://vantaspec.com',
      changeOrigin: true,
      secure: true,
      logLevel: 'warn',
    })
  );
};
