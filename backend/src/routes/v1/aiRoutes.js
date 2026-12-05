const express = require("express");
const router = express.Router();

const optionalAuthMiddleware = require("../../middleware/optionalAuthMiddleware");
const { chat, getUsage } = require("../../controllers/aiController");

router.get("/usage", optionalAuthMiddleware, getUsage);
router.post("/chat", optionalAuthMiddleware, chat);

module.exports = router;