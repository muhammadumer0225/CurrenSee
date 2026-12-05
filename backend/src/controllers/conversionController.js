const Conversion = require("../models/Conversion");
const {
  getHistoricalRates,
} = require("../services/currency/currencyService");

const getHistory = async (req, res, next) => {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(
      50,
      Math.max(1, Number.parseInt(req.query.limit, 10) || 10)
    );

    const filter = { user: req.user.userId };

    const [conversions, total] = await Promise.all([
      Conversion.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Conversion.countDocuments(filter),
    ]);

    res.status(200).json({
      success: true,
      data: conversions,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

const getHistoryRates = async (req, res, next) => {
  try {
    const { from, to, startDate, endDate } = req.query;

    const validCode = /^[A-Z]{3}$/;
    const validDate = /^\d{4}-\d{2}-\d{2}$/;

    if (
      typeof from !== "string" ||
      typeof to !== "string" ||
      !validCode.test(from) ||
      !validCode.test(to) ||
      typeof startDate !== "string" ||
      typeof endDate !== "string" ||
      !validDate.test(startDate) ||
      !validDate.test(endDate) ||
      startDate > endDate
    ) {
      return res.status(400).json({
        success: false,
        message: "Provide valid currencies and date range.",
      });
    }

    const start = new Date(`${startDate}T00:00:00.000Z`);
    const end = new Date(`${endDate}T00:00:00.000Z`);
    const today = new Date();
    today.setUTCHours(0, 0, 0, 0);

    if (
      Number.isNaN(start.getTime()) ||
      Number.isNaN(end.getTime()) ||
      end > today ||
      (end - start) / 86400000 > 3650
    ) {
      return res.status(400).json({
        success: false,
        message: "Date range must be valid, not future-dated, and within 10 years.",
      });
    }

    const rates = await getHistoricalRates({
      from,
      to,
      startDate,
      endDate,
    });

    res.status(200).json({
      success: true,
      data: {
        from,
        to,
        startDate,
        endDate,
        rates,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getHistory,
  getHistoryRates,
};
