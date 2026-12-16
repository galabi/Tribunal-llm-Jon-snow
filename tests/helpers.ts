import type { ModelClient, ModelReply } from "../lib/model.ts";
import type { Prompt } from "../lib/prompts.ts";

export const userCase = () => ({
  title: "The broken bridge",
  sourceMaterial: "A short story",
  defendant: "Ada",
  subject: "The town bridge",
  question: "Was Ada justified in closing the bridge?",
  agreedFacts: ["The bridge was cracked."],
  openQuestions: [{ category: "Urgency", question: "Was collapse close?" }],
  advocates: ["defense", "defense", "prosecution", "prosecution"].map((side, i) => ({
    name: `Speaker ${i + 1}`,
    side: side as string,
    task: `Task number ${i + 1}`,
  })),
});

export const argument = (marker: string) =>
  JSON.stringify({
    position: `Position ${marker}`, points: ["one", "two", "three"], objection: "o",
    answer: "a", doubt: "d", closing: "c",
  });

export const ruling = (marker: string, verdict = "JUSTIFIED") =>
  JSON.stringify({
    verdict, principle: `Principle ${marker}`, reasons: ["r1", "r2"], objection: "o", answer: "a", doubt: "d",
  });

export const roleOf = (prompt: Prompt) =>
  prompt.version.startsWith("advocate")
    ? /"name": "([^"]+)"/.exec(prompt.user.split('name="your profile"')[1])![1]
    : /"id": "(\w+)"/.exec(prompt.user.split('name="your judge profile"')[1])![1];

export function fakeClient(answer?: (role: string, prompt: Prompt) => string | Error) {
  const prompts: { role: string; prompt: Prompt; maxOutputTokens: number }[] = [];
  const client: ModelClient = {
    async generate(prompt, { model, maxOutputTokens }): Promise<ModelReply> {
      const role = roleOf(prompt);
      prompts.push({ role, prompt, maxOutputTokens });
      const reply = answer?.(role, prompt) ?? (prompt.version.startsWith("advocate") ? argument(role) : ruling(role));
      if (reply instanceof Error) throw reply;
      return { text: reply, model, inputTokens: 100, outputTokens: 50 };
    },
  };
  return { client, prompts };
}
