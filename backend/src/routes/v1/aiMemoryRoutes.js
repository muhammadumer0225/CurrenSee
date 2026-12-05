const express = require("express");
const router = express.Router();

const authMiddleware = require("../../middleware/authMiddleware");

const {
  getMyMemories,
  createMemory,
  editMemory,
  removeMemory,
  removeAllMemories,
  updateMemoryStatus,
} = require("../../controllers/aiMemoryController");

router.use(authMiddleware);

router.get("/", getMyMemories);
router.post("/", createMemory);
router.patch("/status", updateMemoryStatus);
router.delete("/all", removeAllMemories);
router.patch("/:memoryId", editMemory);
router.delete("/:memoryId", removeMemory);

module.exports = router;