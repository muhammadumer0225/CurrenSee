const express = require("express");
const router = express.Router();

const { signup, login, refresh, logout, forgotPassword, resetPassword  } = require("../../controllers/authController");
const {
  signupSchema,
  loginSchema,
  refreshSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} = require("../../validators/authValidator");
const validateMiddleware = require("../../middleware/validateMiddleware");
const rateLimit = require("express-rate-limit");
const authMiddleware = require("../../middleware/authMiddleware");
const { googleLogin } = require("../../controllers/googleAuthController");

const passwordResetLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  limit: 5,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many password reset attempts. Please try again after 15 minutes.",
  },
});

// Register a new user
router.post("/signup", validateMiddleware(signupSchema), signup);

// Login an existing user
router.post("/login", validateMiddleware(loginSchema), login);

// Refresh access and refresh tokens
router.post("/refresh", validateMiddleware(refreshSchema), refresh);

// Logout user
router.post("/logout", validateMiddleware(refreshSchema), logout);

// Request a password reset link
router.post(
  "/forgot-password",
  passwordResetLimiter,
  validateMiddleware(forgotPasswordSchema),
  forgotPassword
);

// Reset password using the email token
router.post(
  "/reset-password",
  passwordResetLimiter,
  validateMiddleware(resetPasswordSchema),
  resetPassword
);

router.post("/google", googleLogin);

// Get currently authenticated user
router.get("/me", authMiddleware, (req, res) => {
  res.status(200).json({
    success: true,
    message: "Authentication successful",
    user: req.user,
  });
});


module.exports = router;