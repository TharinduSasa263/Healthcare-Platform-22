const { createProxyMiddleware } = require("http-proxy-middleware");

module.exports = createProxyMiddleware({
  target: process.env.DOCTOR_SERVICE || "http://localhost:5002",
  changeOrigin: true,
  pathRewrite: (path) => `/api/doctors${path}`,
  proxyTimeout: Number(process.env.PROXY_TIMEOUT_MS || 30_000),
  onError: (err, req, res) => {
    res.status(502).json({
      message: "Doctor service unavailable",
      error: err.message,
    });
  },
});