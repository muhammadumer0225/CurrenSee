
const { z } = require("zod");
const { forecastCurrency } = require("../services/forecastService");

const forecastSchema = z.object({
  from: z.string().length(3).transform((value) => value.toUpperCase()),
  to: z.string().length(3).transform((value) => value.toUpperCase()),
  horizons: z.preprocess(
    (value) => {
      if (value === undefined) return [1, 7, 30];
      return (Array.isArray(value) ? value : [value]).map(Number);
    },
    z.array(z.union([
      z.literal(1),
      z.literal(7),
      z.literal(30),
    ])).default([1, 7, 30])
  ),
});

const getForecast = async (req, res, next) => {
  try {
    const validation = forecastSchema.safeParse(req.query);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid forecast parameters",
        errors: validation.error.issues,
      });
    }

    const result = await forecastCurrency(validation.data);

    return res.status(200).json(result);
  } catch (error) {
    next(error);
  }
};

module.exports = { getForecast };
