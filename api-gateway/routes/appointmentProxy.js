const { createProxyMiddleware } = require("http-proxy-middleware");

module.exports = createProxyMiddleware({
  target: process.env.APPOINTMENT_SERVICE || "http://localhost:5004",
  changeOrigin: true,
  pathRewrite: (path) => `/api/appointments${path}`,
  proxyTimeout: Number(process.env.PROXY_TIMEOUT_MS || 30_000),
  onError: (err, req, res) => {
    res.status(502).json({
      message: "Appointment service unavailable",
      error: err.message,
    });
  },
});

