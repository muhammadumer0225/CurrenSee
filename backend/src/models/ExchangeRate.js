const mongoose = require("mongoose");

const exchangeRateSchema = new mongoose.Schema(
  {
    base: {
      type: String,
      required: true,
      unique: true,
      default: "USD",
    },
    rates: {
      type: Map,
      of: Number,
      required: true,
    },
    currencies: [
      {
        code: { type: String, required: true },
        name: { type: String, required: true },
      },
    ],
    providerDate: {
      type: String,
      required: true,
    },
    fetchedAt: {
      type: Date,
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("ExchangeRate", exchangeRateSchema);
