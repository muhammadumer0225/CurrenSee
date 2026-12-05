
require("dotenv").config({
  path: require("path").resolve(__dirname, "../../.env"),
});

const request = require("supertest");
const app = require("../src/server");

describe("Profile API", () => {
  test("should reject profile access without token", async () => {
    const response = await request(app).get("/api/v1/profile");

    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
  });

  test("should reject profile update without token", async () => {
    const response = await request(app)
      .patch("/api/v1/profile")
      .send({ name: "Test User" });

    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
  });

  test("should reject password change without token", async () => {
    const response = await request(app)
      .patch("/api/v1/profile/change-password")
      .send({
        currentPassword: "OldPassword123",
        newPassword: "NewPassword123",
      });

    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
  });
});
