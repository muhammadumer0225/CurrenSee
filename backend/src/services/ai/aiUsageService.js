
const AIUsage = require("../../models/AIUsage");

const GUEST_LIMIT = 5;
const USER_LIMIT = 50;

const checkAndIncrementUsage = async (userId, ipAddress) => {
  const now = new Date();
  const dateKey = now.toISOString().slice(0, 10);

  const usageKey = userId
    ? `user:${userId}`
    : `guest:${ipAddress || "unknown"}`;

  const limit = userId ? USER_LIMIT : GUEST_LIMIT;

const expiresAt = new Date(now);
expiresAt.setUTCHours(24, 0, 0, 0);

  try {
    await AIUsage.updateOne(
      { usageKey, dateKey },
      {
        $setOnInsert: {
          usageKey,
          dateKey,
          requestCount: 0,
          expiresAt,
        },
      },
      { upsert: true }
    );
  } catch (error) {
    if (error.code !== 11000) throw error;
  }

  const usage = await AIUsage.findOneAndUpdate(
    {
      usageKey,
      dateKey,
      requestCount: { $lt: limit },
    },
    { $inc: { requestCount: 1 } },
    { returnDocument: "after" }
  );

  if (!usage) {
    const current = await AIUsage.findOne({ usageKey, dateKey });

    return {
      allowed: false,
      limit,
      used: current?.requestCount || limit,
      remaining: 0,
    };
  }

  return {
    allowed: true,
    limit,
    used: usage.requestCount,
    remaining: limit - usage.requestCount,
  };
};


const getUsageStatus = async (userId, ipAddress) => {
  const dateKey = new Date().toISOString().slice(0, 10);

  const usageKey = userId
    ? `user:${userId}`
    : `guest:${ipAddress || "unknown"}`;

  const limit = userId ? USER_LIMIT : GUEST_LIMIT;

  const current = await AIUsage.findOne({ usageKey, dateKey });

  const used = current?.requestCount || 0;

  return {
    limit,
    used,
    remaining: Math.max(0, limit - used),
  };
};

module.exports = { checkAndIncrementUsage, getUsageStatus };
