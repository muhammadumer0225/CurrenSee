
const { getHistoricalRates } = require("./currency/currencyService");

const FORECASTING_URL =
  process.env.FORECASTING_SERVICE_URL || "http://127.0.0.1:8000";

const forecastCurrency = async ({
  from,
  to,
  horizons = [1, 7, 30],
}) => {
  from = from.toUpperCase();
  to = to.toUpperCase();

  if (!/^[A-Z]{3}$/.test(from) || !/^[A-Z]{3}$/.test(to)) {
    throw new Error("Invalid currency code");
  }

  const endDate = new Date();
  const startDate = new Date(endDate);
  startDate.setUTCDate(startDate.getUTCDate() - 365);

  const formatDate = (date) => date.toISOString().slice(0, 10);

  const rates = await getHistoricalRates({
    from,
    to,
    startDate: formatDate(startDate),
    endDate: formatDate(endDate),
  });

  if (rates.length < 30) {
    throw new Error("Insufficient historical data for forecasting");
  }

  const response = await fetch(`${FORECASTING_URL}/forecast`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from_currency: from,
      to_currency: to,
      rates,
      horizons,
    }),
    signal: AbortSignal.timeout(120000),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      result.detail || "Forecasting service failed"
    );
  }

  return result;
};

module.exports = { forecastCurrency };
