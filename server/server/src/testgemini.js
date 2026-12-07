import "dotenv/config";
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

async function test() {
  try {
    const response = await ai.models.generateContent({
      model: process.env.GEMINI_MODEL,
      contents: "Say Hello World",
    });

    console.log("SUCCESS:", response.text);
  } catch (error) {
    console.error("STATUS:", error.status);
    console.error("MESSAGE:", error.message);
  }
}

test();