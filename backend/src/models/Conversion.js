const mongoose = require("mongoose");

const conversionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    from: {
      type: String,
      required: true,
      uppercase: true,
    },
    to: {
      type: String,
      required: true,
      uppercase: true,
    },
    rate: {
      type: Number,
      required: true,
      min: 0,
    },
    result: {
      type: Number,
      required: true,
      min: 0,
    },
    providerDate: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

conversionSchema.index({ user: 1, createdAt: -1 });

module.exports = mongoose.model("Conversion", conversionSchema);
