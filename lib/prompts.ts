import { readFileSync } from "node:fs";
import { join } from "node:path";
import { BUILT_IN_ID } from "./cases.ts";
import { VERDICTS, type Advocate, type Argument, type TrialCase } from "./types.ts";

export type Prompt = { system: string; user: string; version: string; schema: object };

function readPrompt(file: string) {
  const [header, ...body] = readFileSync(join(process.cwd(), "prompts", file), "utf8").split("\n---\n");
  return { version: header.replace("version:", "").trim(), system: body.join("\n---\n").trim() };
}

type JudgeProfile = {
  id: string; name: string; basedOn: string; mainFocus: string;
  books: { book: string; takeaway: string }[]; questions: string[];
  whatMattersMost: string; limits: string; ruling: string;
  generic: { mainFocus: string; questions: string[] };
};

export function judgeProfiles(): JudgeProfile[] {
  return JSON.parse(readFileSync(join(process.cwd(), "prompts", "judges.json"), "utf8"));
}

// Case and profile text is data. Escaping "<" stops it from closing the tag around it.
function material(label: string, value: unknown) {
  return `<material name="${label}">\n${JSON.stringify(value, null, 1).replaceAll("<", "\\u003c")}\n</material>`;
}

function chargeSheet(c: TrialCase) {
  const { advocates, id, ...sheet } = c;
  return material("charge sheet and evidence rules", sheet);
}

const string = { type: "STRING" };
const strings = (minItems: number, maxItems?: number) => ({
  type: "ARRAY", items: string, minItems, ...(maxItems ? { maxItems } : {}),
});
const object = (properties: Record<string, object>) => ({
  type: "OBJECT", properties, required: Object.keys(properties),
});

export function advocatePrompt(c: TrialCase, advocate: Advocate): Prompt {
  const { system, version } = readPrompt("advocate.md");
  return {
    system,
    version,
    user: [chargeSheet(c), material("your profile", advocate), "Argue your side."].join("\n\n"),
    schema: object({
      position: string, points: strings(3, 3), objection: string,
      answer: string, doubt: string, closing: string,
    }),
  };
}

export function judgePrompt(
  c: TrialCase,
  judgeId: string,
  argumentsMade: { name: string; side: string; argument: Argument }[],
): Prompt {
  const { system, version } = readPrompt("judge.md");
  const judge = judgeProfiles().find((j) => j.id === judgeId);
  if (!judge) throw new Error(`Unknown judge: ${judgeId}`);
  const { generic, ...own } = judge;
  // The case pack's wording names the people in TRB-JS-001, so other cases get the name-free version.
  const profile = c.id === BUILT_IN_ID ? own : { ...own, ...generic };
  return {
    system,
    version,
    user: [
      chargeSheet(c),
      material("the four arguments", argumentsMade),
      material("your judge profile", profile),
      "Give your ruling.",
    ].join("\n\n"),
    schema: object({
      verdict: { type: "STRING", enum: [...VERDICTS] }, principle: string, reasons: strings(2),
      objection: string, answer: string, doubt: string,
    }),
  };
}
