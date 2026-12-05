const express = require("express");

const {
  getCurrencies,
  getRates,
  convert,
} = require("../../controllers/currencyController");

const {
  getHistory,
  getHistoryRates,
} = require("../../controllers/conversionController");

const authMiddleware = require("../../middleware/authMiddleware");
const optionalAuthMiddleware = require("../../middleware/optionalAuthMiddleware");

const router = express.Router();

router.get("/currencies", getCurrencies);
router.get("/rates", getRates);

router.get("/history/rates", getHistoryRates);
router.get("/history", authMiddleware, getHistory);

router.post("/convert", optionalAuthMiddleware, convert);

module.exports = router;