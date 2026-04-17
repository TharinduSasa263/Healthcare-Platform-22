const { createProxyMiddleware } = require("http-proxy-middleware");

module.exports = createProxyMiddleware({
  target: process.env.PAYMENT_SERVICE || "http://localhost:5009",
  changeOrigin: true,
  pathRewrite: (path) => `/api/payments${path}`,
  proxyTimeout: Number(process.env.PROXY_TIMEOUT_MS || 30_000),
  onError: (err, req, res) => {
    res.status(502).json({
      message: "Payment service unavailable",
      error: err.message,
    });
  },
});

