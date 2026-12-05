const { z } = require("zod");

const changePasswordSchema = z.object({
  body: z.object({
    currentPassword: z
      .string()
      .min(1, "Current password is required"),

    newPassword: z
      .string()
      .min(8, "New password must be at least 8 characters")
      .max(128, "New password cannot exceed 128 characters")
      .refine(
        (value) => /\S/.test(value),
        "New password cannot be empty"
      ),
  }).refine(
    (data) => data.currentPassword !== data.newPassword,
    {
      message: "New password must be different from current password",
      path: ["newPassword"],
    }
  ),
});

module.exports = {
  changePasswordSchema,
};