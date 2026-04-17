const { createProxyMiddleware } = require("http-proxy-middleware");

module.exports = createProxyMiddleware({
  target: process.env.AI_SERVICE || "http://localhost:5006",
  changeOrigin: true,
  pathRewrite: (path) => `/api/symptoms${path}`,
  proxyTimeout: Number(process.env.PROXY_TIMEOUT_MS || 30_000),
  onError: (err, req, res) => {
    res.status(502).json({
      message: "AI service unavailable",
      error: err.message,
    });
  },
});

