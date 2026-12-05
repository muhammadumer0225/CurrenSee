require("dotenv").config({
  path: require("path").resolve(__dirname, "../../.env"),
});

const request = require("supertest");
const app = require("../src/server");

describe("Feedback API", () => {
  test("should reject feedback submission without token", async () => {
    const response = await request(app)
      .post("/api/v1/feedback")
      .send({
        rating: 5,
        category: "general",
        message: "Great application",
      });

    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
  });

  test("should reject feedback listing without token", async () => {
    const response = await request(app).get("/api/v1/feedback");

    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
  });
});

describe("Support Ticket API", () => {
  test("should reject ticket creation without token", async () => {
    const response = await request(app)
      .post("/api/v1/support")
      .send({
        subject: "Test issue",
        message: "Testing support",
      });

    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
  });

  test("should reject personal tickets without token", async () => {
    const response = await request(app).get("/api/v1/support/my");

    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
  });

  test("should reject admin ticket listing without token", async () => {
    const response = await request(app).get("/api/v1/support");

    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
  });

  test("should reject ticket updates without token", async () => {
    const response = await request(app)
      .patch("/api/v1/support/507f1f77bcf86cd799439011")
      .send({ status: "resolved" });

    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
  });
});