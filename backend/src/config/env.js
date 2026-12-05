require("dotenv").config({
  path: require("path").resolve(__dirname, "../../../.env"),
});
const { z } = require("zod");

const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(5000),

  CLIENT_URL: z.string().url().default("http://localhost:5173"),

  MONGODB_URI: z.string().min(1, "MONGODB_URI is required"),

  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),

    JWT_ACCESS_SECRET: z.string().min(64, "JWT_ACCESS_SECRET is required"),
    JWT_REFRESH_SECRET: z.string().min(64, "JWT_REFRESH_SECRET is required"),
    EMAIL_USER: z.string().email("A valid email address is required"),
EMAIL_PASS: z.string().min(1, "EMAIL_PASS is required"),
GOOGLE_CLIENT_ID: z.string().optional(),
GOOGLE_CLIENT_SECRET: z.string().optional(),
GROQ_API_KEY: z.string().optional(),
GROQ_MODEL: z.string().default("openai/gpt-oss-20b"),
});




const result = envSchema.safeParse(process.env);

if (!result.success) {
  console.error("Invalid environment configuration:");

  console.error(
    result.error.issues.map((issue) => issue.message)
  );

  process.exit(1);
}

module.exports = result.data;
