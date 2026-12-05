const express = require("express");
const authMiddleware = require("../../middleware/authMiddleware");
const roleMiddleware = require("../../middleware/roleMiddleware");

const {
  createTicket,
  getMyTickets,
  getAllTickets,
  updateTicket,
} = require("../../controllers/supportTicketController");

const router = express.Router();

router.use(authMiddleware);

router.post("/", createTicket);
router.get("/my", getMyTickets);

router.get("/", roleMiddleware("admin"), getAllTickets);
router.patch("/:id", roleMiddleware("admin"), updateTicket);

module.exports = router;