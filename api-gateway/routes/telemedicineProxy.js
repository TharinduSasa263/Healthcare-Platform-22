const { createProxyMiddleware } = require("http-proxy-middleware");

module.exports = createProxyMiddleware({
  target: process.env.TELEMEDICINE_SERVICE || "http://localhost:5003",
  changeOrigin: true,
  pathRewrite: (path) => `/api/telemedicine${path}`,
  proxyTimeout: Number(process.env.PROXY_TIMEOUT_MS || 30_000),
  onError: (err, req, res) => {
    res.status(502).json({
      message: "Telemedicine service unavailable",
      error: err.message,
    });
  },
});