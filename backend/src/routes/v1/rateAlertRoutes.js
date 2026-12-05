const express = require("express");
const authMiddleware = require("../../middleware/authMiddleware");

const {
  createAlert,
  getAlerts,
  updateAlert,
  deleteAlert,
} = require("../../controllers/rateAlertController");

const router = express.Router();

router.use(authMiddleware);

router.post("/", createAlert);
router.get("/", getAlerts);
router.patch("/:id", updateAlert);
router.delete("/:id", deleteAlert);

module.exports = router;