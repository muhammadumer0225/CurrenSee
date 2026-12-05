const express = require("express");
const authMiddleware = require("../../middleware/authMiddleware");
const roleMiddleware = require("../../middleware/roleMiddleware");

const {
  createFeedback,
  getFeedbacks,
} = require("../../controllers/feedbackController");

const router = express.Router();

router.use(authMiddleware);

router.post("/", createFeedback);
router.get("/", roleMiddleware("admin"), getFeedbacks);

module.exports = router;