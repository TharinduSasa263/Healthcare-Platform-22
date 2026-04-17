require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const compression = require("compression");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");

const telemedicineProxy = require("./routes/telemedicineProxy");
const patientProxy = require("./routes/patientProxy");
const doctorProxy = require("./routes/doctorProxy");
const appointmentProxy = require("./routes/appointmentProxy");
const paymentProxy = require("./routes/paymentProxy");
const aiProxy = require("./routes/aiProxy");
const notificationProxy = require("./routes/notificationProxy");

const app = express();

app.disable("x-powered-by");
app.set("trust proxy", 1);

app.use(
  cors({
    origin: process.env.CORS_ORIGIN ? process.env.CORS_ORIGIN.split(",") : true,
    credentials: true,
  })
);
app.use(express.json());
app.use(helmet());
app.use(compression());
app.use(morgan(process.env.LOG_FORMAT || "dev"));

app.use(
  rateLimit({
    windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS || 15 * 60 * 1000),
    limit: Number(process.env.RATE_LIMIT_MAX || 300),
    standardHeaders: "draft-7",
    legacyHeaders: false,
  })
);

// Routes
app.use("/api/auth", patientProxy);
app.use("/api/doctors", doctorProxy);
app.use("/api/telemedicine", telemedicineProxy);
app.use("/api/appointments", appointmentProxy);
app.use("/api/payments", paymentProxy);
app.use("/api/symptoms", aiProxy);
app.use("/api/notifications", notificationProxy);

app.get("/", (req, res) => {
  res.json({
    name: "Healthcare Platform API Gateway",
    status: "ok",
  });
});

const PORT = process.env.PORT || 5000;

// Basic error handler (including proxy errors surfaced as next(err))
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  const status = err.statusCode || err.status || 500;
  res.status(status).json({
    message: err.message || "Internal server error",
  });
});

app.listen(PORT, () => console.log(`API Gateway running on port ${PORT}`));