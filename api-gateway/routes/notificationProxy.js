const { createProxyMiddleware } = require("http-proxy-middleware");

module.exports = createProxyMiddleware({
  target: process.env.NOTIFICATION_SERVICE || "http://localhost:5008",
  changeOrigin: true,
  pathRewrite: (path) => `/api/notifications${path}`,
  proxyTimeout: Number(process.env.PROXY_TIMEOUT_MS || 30_000),
  onError: (err, req, res) => {
    res.status(502).json({
      message: "Notification service unavailable",
      error: err.message,
    });
  },
});

