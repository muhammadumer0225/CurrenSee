require("dns").setServers(["8.8.8.8"]);
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");
require("dotenv").config();
const env = require("./config/env");
const connectDB = require("./config/db");
const { startRateRefreshJob } = require("./services/currency/currencyService");
const mongoose = require("mongoose");
const apiV1Router = require("./routes/v1");
const swaggerUi = require("swagger-ui-express");
const swaggerSpec = require("./config/swagger");
const errorMiddleware = require("./middleware/errorMiddleware");
const notFoundMiddleware = require("./middleware/notFoundMiddleware");
const {
  startRateAlertMonitoringJob,
} = require("./services/currency/rateAlertService");

const app = express();

// Security middleware
app.use(helmet());
app.use(cors({
  origin: env.CLIENT_URL,
}));

// Request middleware
app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan("dev"));

// API rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  standardHeaders: "draft-8",
  legacyHeaders: false,
});

app.use("/api", limiter);


// Health check
app.get("/api/health", (req, res) => {
  const isDatabaseConnected = mongoose.connection.readyState === 1;

  res.status(isDatabaseConnected ? 200 : 503).json({
    success: isDatabaseConnected,
    message: "CurrenSee API is running!",
    database: isDatabaseConnected ? "Connected" : "Disconnected",
    timestamp: new Date().toISOString(),
  });
});

// API Version 1
app.use("/api/v1", apiV1Router);

// Swagger API Documentation
app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// 404 Not Found
app.use(notFoundMiddleware);

// Centralized Error Handling
app.use(errorMiddleware);

const PORT = env.PORT;

// Start server
const startServer = async () => {
  try {
    await connectDB();
    startRateRefreshJob();
    startRateAlertMonitoringJob();

    app.listen(PORT, () => {
      console.log(`CurrenSee API running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

if (require.main === module) {
  startServer();
}

module.exports = app;
