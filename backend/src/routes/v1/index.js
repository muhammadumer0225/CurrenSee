const express = require("express");

const router = express.Router();
const authRouter = require("./authRoutes");
const profileRouter = require("./profileRoutes");
const emailVerificationRouter = require("./emailVerificationRoutes");
const currencyRouter = require("./currencyRoutes");
const rateAlertRouter = require("./rateAlertRoutes");
const notificationRouter = require("./notificationRoutes");
const newsRouter = require("./newsRoutes");
const feedbackRouter = require("./feedbackRoutes");
const supportTicketRouter = require("./supportTicketRoutes");
const aiRouter = require("./aiRoutes");
const aiMemoryRouter = require("./aiMemoryRoutes");
const forecastRouter = require("./forecastRoutes");


/**
 * @swagger
 * /health:
 *   get:
 *     summary: Check CurrenSee API health
 *     description: Checks whether the version 1 API is running.
 *     tags:
 *       - System
 *     responses:
 *       200:
 *         description: API is running successfully
 */

router.use("/auth", authRouter);

router.use("/profile", profileRouter);

router.use("/email-verification", emailVerificationRouter);
router.use("/currency", currencyRouter);
router.use("/alerts", rateAlertRouter);
router.use("/notifications", notificationRouter);
router.use("/news", newsRouter);
router.use("/feedback", feedbackRouter);
router.use("/support", supportTicketRouter);
router.use("/ai", aiRouter);
router.use("/ai/memory", aiMemoryRouter);
router.use("/forecast", forecastRouter);


// Version 1 API health check
router.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "CurrenSee API v1 is working!",
    version: "1.0.0",
    timestamp: new Date().toISOString(),
  });
});

module.exports = router;
