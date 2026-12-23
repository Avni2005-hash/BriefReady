import { GoogleGenAI } from "@google/genai";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { analysisSchema } from "./schema.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SYSTEM_PROMPT = readFileSync(
  path.join(__dirname, "../prompts/analyze.system.txt"),
  "utf8"
);

let client;
function getClient() {
  // Created on first use so a missing key gives a clear error, not a crash at startup
  if (!client) client = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  return client;
}

function httpError(status, message) {
  const err = new Error(message);
  err.status = status;
  err.expose = true; // safe to show to the user
  return err;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function analyzeRequest(text) {
  if (!process.env.GEMINI_API_KEY) {
    throw httpError(500, "The AI service is not configured on the server.");
  }
  if (!process.env.AI_MODEL) {
    throw httpError(500, "No AI model is set on the server.");
  }

  const model = process.env.AI_MODEL;
  // Stop pasted text from closing our <request> wrapper early
  const safeText = text.replace(/<\/request>/gi, "</ request>");
  const started = Date.now();

  let response;
  const maxAttempts = 3;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      response = await getClient().models.generateContent({
        model,
        contents: `<request>\n${safeText}\n</request>`,
        config: {
          systemInstruction: SYSTEM_PROMPT,
          responseMimeType: "application/json",
          responseJsonSchema: analysisSchema,
          temperature: 0,
          seed: 42,
          maxOutputTokens: 8192,
        },
      });
      break;
    } catch (err) {
      const status = err.status || err.code;
      console.error(`AI call failed (attempt ${attempt}):`, status, err.message);

      const temporary = status === 429 || status === 500 || status === 503;
      if (temporary && attempt < maxAttempts) {
        await sleep(1500 * attempt);
        continue;
      }
      if (status === 429) {
        throw httpError(503, "The AI service is busy right now. Please try again in a minute.");
      }
      if (status === 401 || status === 403) {
        throw httpError(500, "The AI service is not configured correctly.");
      }
      if (status === 400 || status === 404) {
        throw httpError(500, "The AI request was rejected. Check the server settings.");
      }
      throw httpError(502, "The AI service had a problem. Please try again.");
    }
  }

  const usage = response.usageMetadata || {};
  console.log(
    `analyze ok | model=${model} | ${Date.now() - started}ms | in=${usage.promptTokenCount} out=${usage.candidatesTokenCount}`
  );

  if (response.candidates?.[0]?.finishReason === "MAX_TOKENS") {
    throw httpError(502, "The analysis was too long to finish. Try a shorter request.");
  }

  try {
    const parsed = JSON.parse(response.text);
    if (!parsed || typeof parsed !== "object") throw new Error("not an object");
    return parsed;
  } catch {
    throw httpError(502, "The AI returned an unexpected answer. Please try again.");
  }
}
