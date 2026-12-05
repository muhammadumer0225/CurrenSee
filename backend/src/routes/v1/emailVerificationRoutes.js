const express = require("express");
const rateLimit = require("express-rate-limit");
const router = express.Router();

const {
  sendVerificationEmail,
  verifyEmail,
} = require("../../controllers/emailVerificationController");

const authMiddleware = require("../../middleware/authMiddleware");
const validateMiddleware = require("../../middleware/validateMiddleware");

const {
  verifyEmailSchema,
} = require("../../validators/emailVerificationValidator");

// Limit verification email requests to prevent spam
const verificationEmailLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 3,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many verification email requests. Please try again after 15 minutes.",
  },
});

// Send verification email (authenticated)
router.post(
  "/send",
  authMiddleware,
  verificationEmailLimiter,
  sendVerificationEmail
);

// Verify email using token (public)
router.post(
  "/verify",
  validateMiddleware(verifyEmailSchema),
  verifyEmail
);

module.exports = router;