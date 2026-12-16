// The response schema is a request, not a guarantee, so every answer is checked again here.
import { VERDICTS, type Argument, type Ruling } from "./types.ts";

export class MalformedOutput extends Error {}

function parse(raw: string): any {
  try {
    const value = JSON.parse(raw);
    if (value && typeof value === "object") return value;
  } catch {}
  throw new MalformedOutput("The model did not return a JSON object.");
}

function text(value: any, field: string): string {
  if (typeof value !== "string" || !value.trim()) throw new MalformedOutput(`Missing ${field}.`);
  return value.trim();
}

function texts(value: any, field: string): string[] {
  if (!Array.isArray(value)) throw new MalformedOutput(`Missing ${field}.`);
  return value.map((item) => text(item, field));
}

export const MAX_CLOSING_WORDS = 120;

export function parseArgument(raw: string): Argument {
  const v = parse(raw);
  const points = texts(v.points, "points");
  if (points.length !== 3) throw new MalformedOutput(`Expected exactly 3 points, got ${points.length}.`);
  const closing = text(v.closing, "closing");
  const words = closing.split(/\s+/).length;
  if (words > MAX_CLOSING_WORDS) {
    throw new MalformedOutput(`Closing has ${words} words; the limit is ${MAX_CLOSING_WORDS}.`);
  }
  return {
    position: text(v.position, "position"), points, objection: text(v.objection, "objection"),
    answer: text(v.answer, "answer"), doubt: text(v.doubt, "doubt"), closing,
  };
}

export function parseRuling(raw: string): Ruling {
  const v = parse(raw);
  if (!VERDICTS.includes(v.verdict)) throw new MalformedOutput("The verdict is not JUSTIFIED or NOT JUSTIFIED.");
  const reasons = texts(v.reasons, "reasons");
  if (reasons.length < 2) throw new MalformedOutput("Expected at least 2 reasons.");
  return {
    verdict: v.verdict, principle: text(v.principle, "principle"), reasons,
    objection: text(v.objection, "objection"), answer: text(v.answer, "answer"), doubt: text(v.doubt, "doubt"),
  };
}
