const mongoose = require("mongoose");

const newsCacheSchema = new mongoose.Schema(
  {
    cacheKey: {
      type: String,
      required: true,
      unique: true,
      default: "financial_news",
    },
    articles: {
      type: [mongoose.Schema.Types.Mixed],
      default: [],
    },
    fetchedAt: {
      type: Date,
      default: Date.now,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
  },
  { timestamps: true }
);

newsCacheSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model("NewsCache", newsCacheSchema);
