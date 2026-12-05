const express = require("express");
const router = express.Router();

const {
  getProfile,
  updateProfile,
  changePassword,
} = require("../../controllers/profileController");

const {
  changePasswordSchema,
} = require("../../validators/passwordValidator");
const authMiddleware = require("../../middleware/authMiddleware");
const validateMiddleware = require("../../middleware/validateMiddleware");

const {
  updateProfileSchema,
} = require("../../validators/profileValidator");

// Get logged-in user's profile
router.get("/", authMiddleware, getProfile);

// Update logged-in user's profile
router.patch(
  "/",
  authMiddleware,
  validateMiddleware(updateProfileSchema),
  updateProfile
);

// Change logged-in user's password
router.patch(
  "/change-password",
  authMiddleware,
  validateMiddleware(changePasswordSchema),
  changePassword
);

module.exports = router;