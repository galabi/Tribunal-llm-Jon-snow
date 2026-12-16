// One real call, to check the key, the model name and JSON output. Prints no secrets.
import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.GEMINI_API_KEY?.trim();
const model = process.env.GEMINI_MODEL?.trim();
if (!apiKey || !model) {
  console.error("Set GEMINI_API_KEY and GEMINI_MODEL in .env (see .env.example).");
  process.exit(1);
}

const started = Date.now();
try {
  const response = await new GoogleGenAI({ apiKey, httpOptions: { timeout: 60_000 } }).models.generateContent({
    model,
    contents: "Answer with the verdict JUSTIFIED. This is a connection test.",
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: "OBJECT",
        properties: { verdict: { type: "STRING", enum: ["JUSTIFIED", "NOT JUSTIFIED"] } },
        required: ["verdict"],
      },
      maxOutputTokens: 4096,
    },
  });
  const { verdict } = JSON.parse(response.text ?? "");
  console.log({
    date: new Date().toISOString().slice(0, 10),
    requestedModel: model,
    servedModel: response.modelVersion,
    verdict,
    usage: response.usageMetadata,
  });
} catch (error) {
  console.error(`Check failed after ${Math.round((Date.now() - started) / 1000)}s: ${error?.status ?? error?.name ?? ""} ${String(error?.message ?? error).replaceAll(apiKey, "[key]")}`);
  process.exit(1);
}
