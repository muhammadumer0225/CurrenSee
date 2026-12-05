
require("dotenv").config({
  path: require("path").resolve(__dirname, "../../.env"),
});

const request = require("supertest");
const app = require("../src/server");

describe("API Health Check", () => {
  test("should return 200 when API v1 is working", async () => {
    const response = await request(app).get("/api/v1/health");

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.version).toBe("1.0.0");
  });
});
