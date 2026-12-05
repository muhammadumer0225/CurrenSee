require("dotenv").config({
  path: require("path").resolve(__dirname, "../../.env"),
});

jest.mock("../src/models/ExchangeRate");

const request = require("supertest");
const ExchangeRate = require("../src/models/ExchangeRate");
const app = require("../src/server");

const cachedRates = {
  base: "USD",
  rates: new Map([
    ["USD", 1],
    ["PKR", 277.2],
    ["EUR", 0.85],
  ]),
  currencies: [
    { code: "USD", name: "United States Dollar" },
    { code: "PKR", name: "Pakistani Rupee" },
    { code: "EUR", name: "Euro" },
  ],
  providerDate: "2026-12-01",
  fetchedAt: new Date(),
};

beforeEach(() => {
  jest.clearAllMocks();
  ExchangeRate.findOne.mockResolvedValue(cachedRates);
});

describe("Currency API", () => {
  test("GET /currencies returns supported currencies", async () => {
    const response = await request(app)
      .get("/api/v1/currency/currencies");

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data).toEqual(cachedRates.currencies);
  });

  test("GET /rates returns USD-based exchange rates", async () => {
    const response = await request(app)
      .get("/api/v1/currency/rates");

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.base).toBe("USD");
    expect(response.body.data.rates.PKR).toBe(277.2);
  });

  test("POST /convert converts USD to PKR", async () => {
    const response = await request(app)
      .post("/api/v1/currency/convert")
      .send({ amount: 100, from: "USD", to: "PKR" });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.result).toBe(27720);
  });

  test("POST /convert supports cross-currency conversion", async () => {
    const response = await request(app)
      .post("/api/v1/currency/convert")
      .send({ amount: 100, from: "EUR", to: "PKR" });

    expect(response.status).toBe(200);
    expect(response.body.data.result).toBe(32611.764706);
  });

  test("POST /convert rejects unsupported currencies", async () => {
    const response = await request(app)
      .post("/api/v1/currency/convert")
      .send({ amount: 100, from: "USD", to: "XXX" });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
  });

  test("POST /convert rejects invalid amounts", async () => {
    const response = await request(app)
      .post("/api/v1/currency/convert")
      .send({ amount: -100, from: "USD", to: "PKR" });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
  });
});
