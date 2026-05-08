const { GoogleGenerativeAI } = require('@google/generative-ai');
require('dotenv').config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function run() {
  try {
    // In @google/generative-ai, listModels is available on the genAI instance or through REST.
    // wait, the standard JS SDK might not expose listModels directly. Let's do a direct REST call using fetch.
    const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${process.env.GEMINI_API_KEY}`;
    const response = await fetch(url);
    const data = await response.json();
    console.log("Available models:");
    data.models.forEach(model => {
      console.log(`- ${model.name} (Methods: ${model.supportedGenerationMethods.join(', ')})`);
    });
  } catch (error) {
    console.error("Error fetching models:", error);
  }
}
run();
