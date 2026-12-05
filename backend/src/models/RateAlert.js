const mongoose = require("mongoose");

const rateAlertSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    from: {
      type: String,
      required: true,
      uppercase: true,
      match: /^[A-Z]{3}$/,
    },
    to: {
      type: String,
      required: true,
      uppercase: true,
      match: /^[A-Z]{3}$/,
    },
    targetRate: {
      type: Number,
      required: true,
      min: 0,
    },
    condition: {
      type: String,
      enum: ["above", "below"],
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    isTriggered: {
      type: Boolean,
      default: false,
    },
    triggeredAt: {
      type: Date,
      default: null,
    },
    lastCheckedRate: {
      type: Number,
      default: null,
    },
  },
  { timestamps: true }
);

rateAlertSchema.index({ user: 1, createdAt: -1 });
rateAlertSchema.index({ isActive: 1, isTriggered: 1 });

module.exports = mongoose.model("RateAlert", rateAlertSchema);

