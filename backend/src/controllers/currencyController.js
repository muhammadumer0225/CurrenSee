const {
  getLatestRates,
  convertCurrency,
} = require("../services/currency/currencyService");
const Conversion = require("../models/Conversion");

const getRatesData = async () => {
  const cached = await getLatestRates();

  return {
    base: cached.base,
    rates: Object.fromEntries(cached.rates),
    providerDate: cached.providerDate,
    fetchedAt: cached.fetchedAt,
    currencies: cached.currencies,
  };
};

const getCurrencies = async (req, res, next) => {
  try {
    const data = await getRatesData();

    res.status(200).json({
      success: true,
      count: data.currencies.length,
      data: data.currencies,
    });
  } catch (error) {
    next(error);
  }
};

const getRates = async (req, res, next) => {
  try {
    const data = await getRatesData();

    res.status(200).json({
      success: true,
      data: {
        base: data.base,
        rates: data.rates,
        providerDate: data.providerDate,
        fetchedAt: data.fetchedAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

const convert = async (req, res, next) => {
  try {
    const { amount, from, to } = req.body;

    if (
      typeof amount !== "number" ||
      !Number.isFinite(amount) ||
      amount <= 0 ||
      typeof from !== "string" ||
      typeof to !== "string" ||
      !/^[A-Za-z]{3}$/.test(from) ||
      !/^[A-Za-z]{3}$/.test(to)
    ) {
      return res.status(400).json({
        success: false,
        message: "Provide a positive amount and valid currency codes.",
      });
    }

    const source = from.toUpperCase();
    const target = to.toUpperCase();
    const data = await getRatesData();

    const result = convertCurrency(
      amount,
      source,
      target,
      data.rates
    );

    if (req.user) {
  await Conversion.create({
    user: req.user.userId,
    amount,
    from: source,
    to: target,
    rate: data.rates[target] / data.rates[source],
    result: Number(result.toFixed(6)),
    providerDate: data.providerDate,
  });
}

    res.status(200).json({
      success: true,
      data: {
        amount,
        from: source,
        to: target,
        rate: data.rates[target] / data.rates[source],
        result: Number(result.toFixed(6)),
        providerDate: data.providerDate,
      },
    });
  } catch (error) {
    if (error.message.includes("Exchange rate unavailable")) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    next(error);
  }
};

module.exports = {
  getCurrencies,
  getRates,
  convert,
};
