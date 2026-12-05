const ExchangeRate = require("../../models/ExchangeRate");

const API_URL = "https://api.frankfurter.dev/v2";
const CACHE_INTERVAL = 5 * 60 * 1000;

let refreshPromise = null;
let refreshTimer = null;

const isValidRate = (rate) =>
  typeof rate === "number" && Number.isFinite(rate) && rate > 0;

const fetchJSON = async (url) => {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(15000),
  });

  if (!response.ok) {
    throw new Error(`Frankfurter API error: ${response.status}`);
  }

  return response.json();
};

const fetchLatestRates = async () => {
  const [rateData, currencyData] = await Promise.all([
    fetchJSON(`${API_URL}/rates?base=USD`),
    fetchJSON(`${API_URL}/currencies`),
  ]);

  if (!Array.isArray(rateData) || !Array.isArray(currencyData)) {
    throw new Error("Invalid currency provider response");
  }

  const currencies = currencyData
    .filter((item) => /^[A-Z]{3}$/.test(item.iso_code) && typeof item.name === "string")
    .map((item) => ({
      code: item.iso_code,
      name: item.name,
    }));

  const supportedCodes = new Set(currencies.map((item) => item.code));
  const rates = { USD: 1 };
  const dates = [];

  for (const item of rateData) {
    if (
      item.base === "USD" &&
      supportedCodes.has(item.quote) &&
      isValidRate(item.rate)
    ) {
      rates[item.quote] = item.rate;
      dates.push(item.date);
    }
  }

  if (Object.keys(rates).length < 2) {
    throw new Error("No valid exchange rates received");
  }

  return {
    base: "USD",
    rates,
    currencies: [
      { code: "USD", name: "United States Dollar" },
      ...currencies.filter((item) => rates[item.code] !== undefined),
    ],
    providerDate: dates.sort().at(-1),
    fetchedAt: new Date(),
  };
};

const refreshRates = async () => {
  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    try {
      const latest = await fetchLatestRates();

      return await ExchangeRate.findOneAndUpdate(
        { base: "USD" },
        { $set: latest },
        { upsert: true, returnDocument: 'after', runValidators: true }
      );
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
};

const getLatestRates = async () => {
  let cached = await ExchangeRate.findOne({ base: "USD" });

  const cacheExpired =
    !cached ||
    Date.now() - cached.fetchedAt.getTime() >= CACHE_INTERVAL;

  if (cacheExpired) {
    try {
      cached = await refreshRates();
    } catch (error) {
      console.error("Currency refresh failed:", error.message);

      if (!cached) {
        throw new Error("Currency rates are currently unavailable");
      }
    }
  }

  return cached;
};

const convertCurrency = (amount, from, to, rates) => {
  const fromRate = rates[from];
  const toRate = rates[to];

  if (!isValidRate(fromRate) || !isValidRate(toRate)) {
    throw new Error("Exchange rate unavailable for selected currency");
  }

  return (amount / fromRate) * toRate;
};

const startRateRefreshJob = () => {
  if (refreshTimer) return;

  refreshRates().catch((error) => {
    console.error("Initial currency refresh failed:", error.message);
  });

  refreshTimer = setInterval(() => {
    refreshRates().catch((error) => {
      console.error("Scheduled currency refresh failed:", error.message);
    });
  }, CACHE_INTERVAL);

  refreshTimer.unref();
};


const getHistoricalRates = async ({
  from,
  to,
  startDate,
  endDate,
}) => {
  const url = new URL(`${API_URL}/rates`);

  url.searchParams.set("from", startDate);
  url.searchParams.set("to", endDate);
  url.searchParams.set("base", from);
  url.searchParams.set("quotes", to);

  const data = await fetchJSON(url.toString());

  return data
    .filter(
      (item) =>
        item.base === from &&
        item.quote === to &&
        Number.isFinite(item.rate) &&
        item.rate > 0
    )
    .map((item) => ({
      date: item.date,
      rate: item.rate,
    }))
    .sort((a, b) => a.date.localeCompare(b.date));
};

module.exports = {
  startRateRefreshJob,
  getLatestRates,
  refreshRates,
  convertCurrency,
  getHistoricalRates,
};
