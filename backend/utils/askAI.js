
const OpenAI = require("openai");

const client = new OpenAI({
  baseURL: "https://openrouter.ai/api/v1",
  apiKey: process.env.OPENROUTER_API_KEY,
});

async function askAI(prompt) {
  // 1TS IS VERY FAST MOSTLY AS COMAPRED TO OTHERS 
  const models = [
    "nvidia/nemotron-3.5-lightning:free",
    "meta/muse-ember-1.1:free",
    "google/gemma-4-26b-a4b-it:free",
    "nvidia/nemotron-3-ultra-550b-a55b:free",
    "recursive/flint-v1.1:free",
    "z-ai/glm-5.3:free"
  ];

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