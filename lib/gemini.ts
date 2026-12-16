import { GoogleGenAI } from "@google/genai";
import { RateLimited, type ModelClient } from "./model.ts";

export function geminiClient(apiKey: string, timeoutMs: number): ModelClient {
  const ai = new GoogleGenAI({ apiKey, httpOptions: { timeout: timeoutMs } });
  return {
    async generate(prompt, { model, maxOutputTokens }) {
      try {
        const response = await ai.models.generateContent({
          model,
          contents: prompt.user,
          config: {
            systemInstruction: prompt.system,
            responseMimeType: "application/json",
            responseSchema: prompt.schema,
            maxOutputTokens,
          },
        });
        const usage = response.usageMetadata;
        return {
          text: response.text ?? "",
          model: response.modelVersion ?? model,
          finishReason: response.candidates?.[0]?.finishReason,
          inputTokens: usage?.promptTokenCount ?? 0,
          // Thinking tokens are billed as output.
          outputTokens: (usage?.candidatesTokenCount ?? 0) + (usage?.thoughtsTokenCount ?? 0),
        };
      } catch (error: any) {
        const message = String(error?.message ?? error);
        if (error?.status === 429) {
          const seconds = /retryDelay[^0-9]*([0-9.]+)s/.exec(message)?.[1];
          throw new RateLimited(message, seconds ? Math.ceil(Number(seconds) * 1000) : undefined);
        }
        throw error;
      }
    },
  };
}
