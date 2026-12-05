const { z } = require("zod");

const updateProfileSchema = z.object({
  body: z.object({
    name: z
      .string()
      .trim()
      .min(2, "Name must be at least 2 characters")
      .max(50, "Name cannot exceed 50 characters")
      .optional(),

    email: z
      .string()
      .trim()
      .email("Please enter a valid email address")
      .toLowerCase()
      .optional(),
  }).refine(
    (data) => data.name !== undefined || data.email !== undefined,
    "At least one field (name or email) is required"
  ),
});

module.exports = {
  updateProfileSchema,
};