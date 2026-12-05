const mongoose = require("mongoose");

const aiUsageSchema = new mongoose.Schema(
  {
    usageKey: {
      type: String,
      required: true,
    },
    dateKey: {
      type: String,
      required: true,
    },
    requestCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
  },
  { timestamps: true }
);

aiUsageSchema.index(
  { usageKey: 1, dateKey: 1 },
  { unique: true }
);

aiUsageSchema.index(
  { expiresAt: 1 },
  { expireAfterSeconds: 0 }
);

module.exports = mongoose.model("AIUsage", aiUsageSchema);