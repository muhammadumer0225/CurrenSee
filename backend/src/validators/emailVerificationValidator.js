const { z } = require("zod");

const verifyEmailSchema = z.object({
  body: z.object({
    token: z.string().min(1, "Verification token is required"),
  }),
});

module.exports = {
  verifyEmailSchema,
};