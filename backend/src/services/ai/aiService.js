
const Groq = require("groq-sdk");
const env = require("../../config/env");

let groqClient = null;

const getGroqClient = () => {
  if (!env.GROQ_API_KEY) {
    throw new Error("Groq API key is not configured.");
  }

  if (!groqClient) {
    groqClient = new Groq({
      apiKey: env.GROQ_API_KEY,
    });
  }

  return groqClient;
};

const chatWithAI = async (messages) => {
  const client = getGroqClient();

  const completion = await client.chat.completions.create({
    model: env.GROQ_MODEL,
    messages,
    temperature: 0.4,
    max_completion_tokens: 1000,
  });

  return completion.choices[0]?.message?.content || "";
};

module.exports = { chatWithAI };
