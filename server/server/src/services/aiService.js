import { GoogleGenAI } from "@google/genai";
import { HttpError } from "../middleware/errorHandler.js";

let  gemini;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const isBusy = (err) => /\b(503|429|500)\b|overloaded|high demand|quota/i.test(err.message || "");


function provider() {
  return (process.env.AI_PROVIDER || "gemini").toLowerCase();
}

/**
 * messages: [{ role: "system" | "user" | "assistant", content }]
 * options.json: ask the model for a JSON object response
 * Returns the model's text.
 */
export async function generate(messages, { json = false } = {}) {
  try {
    return provider() === "openai" ? await viaOpenAI(messages, json) : await viaGemini(messages, json);
  } catch (err) {
    if (err instanceof HttpError) throw err;
    console.error("AI provider error:", err.message);
    const detail = process.env.NODE_ENV === "production" ? "" : ` [${provider()}: ${String(err.message).replace(/key=[^&\s]+/g, "key=***").slice(0, 300)}]`;
    throw new HttpError(502, `The AI service failed to respond.${detail}`);
  }
}



// Replace the entire viaGemini function
async function viaGemini(messages, json) {
  if (!process.env.GEMINI_API_KEY) {
    throw new HttpError(500, "GEMINI_API_KEY is not set on the server.");
  }

  // New SDK initialization method
  gemini ??= new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

  const system = messages
    .filter((m) => m.role === "system")
    .map((m) => m.content)
    .join("\n");

  const contents = messages
    .filter((m) => m.role !== "system")
    .map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }));

  // Model list remains unchanged
  const list = (process.env.GEMINI_MODELS || process.env.GEMINI_MODEL || "gemini-3.8-flash,gemini-3.7-flash,gemini-3.6-flash,gemini-3.5-flash,gemini-3.5-flash-lite")
    .split(",").map((m) => m.trim()).filter(Boolean);

  let lastErr;
  for (const name of [...new Set(list)]) {
    // New SDK uses config to pass systemInstruction and responseMimeType
    const config = {
      ...(system && { systemInstruction: system }),
      ...(json && { responseMimeType: "application/json" }),
    };

    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        // New SDK calling method: ai.models.generateContent
        const response = await gemini.models.generateContent({
          model: name,
          contents,
          config,
        });
        // Note: new SDK .text is a property, not a method
        return response.text;
      } catch (err) {
        lastErr = err;
        if (/\b404\b|not found|no longer available/i.test(err.message)) {
          console.warn(`Gemini ${name} unavailable, trying next model`);
          break;
        }
        if (!isBusy(err)) throw err;
        console.warn(`Gemini ${name} busy (attempt ${attempt + 1}), retrying...`);
        const jitter = Math.random() * 500;
        await sleep(1000 * 2 ** attempt + jitter);

      }
    }
  }
  throw lastErr;
}

export function parseJson(text) {
  const clean = text.replace(/```json|```/g, "").trim();
  try {
    return JSON.parse(clean);
  } catch {
    throw new HttpError(502, "The AI returned an unreadable answer. Try again.");
  }
}
