
const OpenAI = require("openai");

const client = new OpenAI({
  baseURL: "https://openrouter.ai/api/v1",
  apiKey: process.env.OPENROUTER_API_KEY,
});

async function askAI(prompt) {
  const models = ["meta/muse-ember-1.1:free", "google/gemma-4-26b-a4b-it:free"];

  for (const model of models) {
    try {
      console.log("Trying model:", model);

      const response = await client.chat.completions.create(
        {
          model: model,
          messages: [
            {
              role: "user",
              content: prompt,
            },
          ],
        },
        {
          timeout: 10000,
        },
      );

      return response.choices[0].message.content;
    } catch (error) {
      console.log(model, "failed. Trying next model...", error.message);
    }
  }

  throw new Error("All AI models are currently unavailable.");
}
module.exports= {askAI};