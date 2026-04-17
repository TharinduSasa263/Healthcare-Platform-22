const { createProxyMiddleware } = require("http-proxy-middleware");

module.exports = createProxyMiddleware({
  target: process.env.PATIENT_SERVICE || "http://localhost:5001",
  changeOrigin: true,
  pathRewrite: (path) => `/api/auth${path}`,
  proxyTimeout: Number(process.env.PROXY_TIMEOUT_MS || 30_000),
  onError: (err, req, res) => {
    res.status(502).json({
      message: "Patient service unavailable",
      error: err.message,
    });
  },
});