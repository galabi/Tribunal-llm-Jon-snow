import type { Prompt } from "./prompts.ts";

export type ModelReply = { text: string; model: string; inputTokens: number; outputTokens: number; finishReason?: string };

export interface ModelClient {
  generate(prompt: Prompt, options: { model: string; maxOutputTokens: number }): Promise<ModelReply>;
}

export class RateLimited extends Error {
  retryAfterMs?: number;
  constructor(message: string, retryAfterMs?: number) {
    super(message);
    this.retryAfterMs = retryAfterMs;
  }
}
