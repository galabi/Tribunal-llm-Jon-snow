import { randomUUID } from "node:crypto";
import type { Db } from "./db.ts";
import { PROFILE_FIELDS, type Advocate, type TrialCase } from "./types.ts";

export const BUILT_IN_ID = "TRB-JS-001";
const MAX_TEXT = 4000;
const MAX_ITEMS = 30;

export class CaseError extends Error {}

function text(value: unknown, field: string): string {
  const result = typeof value === "string" ? value.trim() : "";
  if (!result) throw new CaseError(`Missing required field: ${field}.`);
  if (result.length > MAX_TEXT) throw new CaseError(`${field} is longer than ${MAX_TEXT} characters.`);
  return result;
}

function list(value: unknown, field: string): unknown[] {
  if (!Array.isArray(value) || value.length === 0) throw new CaseError(`Missing required field: ${field}.`);
  if (value.length > MAX_ITEMS) throw new CaseError(`${field} has more than ${MAX_ITEMS} items.`);
  return value;
}

function advocate(value: any, index: number): Advocate {
  const label = `advocate ${index + 1}`;
  const side = value?.side;
  if (side !== "defense" && side !== "prosecution") {
    throw new CaseError(`Missing required field: ${label} side.`);
  }
  const result: Advocate = {
    name: text(value.name, `${label} name`),
    side,
    task: text(value.task, `${label} task`),
  };
  for (const field of PROFILE_FIELDS) {
    if (field !== "task" && typeof value[field] === "string" && value[field].trim()) {
      result[field] = text(value[field], `${label} ${field}`);
    }
  }
  return result;
}

export function parseCase(input: any): Omit<TrialCase, "id"> {
  const advocates = list(input?.advocates, "advocates").map(advocate);
  const defense = advocates.filter((a) => a.side === "defense").length;
  if (advocates.length !== 4 || defense !== 2) {
    throw new CaseError("A case needs exactly four advocates: two for the defense and two for the prosecution.");
  }
  const source = text(input.sourceMaterial, "source material");
  return {
    title: text(input.title, "title"),
    sourceMaterial: source,
    defendant: text(input.defendant, "defendant"),
    subject: text(input.subject, "subject of the act"),
    question: text(input.question, "exact question"),
    agreedFacts: list(input.agreedFacts, "agreed facts").map((f) => text(f, "agreed fact")),
    openQuestions: list(input.openQuestions, "open questions").map((q: any) => ({
      category: typeof q?.category === "string" && q.category.trim() ? text(q.category, "category") : "Open",
      question: text(q?.question, "open question"),
    })),
    // Fixed by the system: the user supplies the source, never the rules.
    evidenceRules: [
      `Use only the agreed facts and the source material: ${source}.`,
      "Judge the act by what could reasonably be known at that moment, not by what happened afterwards.",
      "Keep what people actually did apart from guesses about what they would do, and label guesses.",
      "An advocate's claim counts as evidence only when the agreed facts or the source support it.",
    ],
    disallowedEvidence: ["Events outside the source material, and modern criminal law."],
    advocates,
  };
}

export function createCase(db: Db, keyId: number, input: unknown): TrialCase {
  const result: TrialCase = { id: `CASE-${randomUUID().slice(0, 8)}`, ...parseCase(input) };
  db.prepare("INSERT INTO cases (id, key_id, data) VALUES (?, ?, ?)").run(result.id, keyId, JSON.stringify(result));
  return result;
}

// A key sees the built-in case and its own cases.
export function listCases(db: Db, keyId: number | null): TrialCase[] {
  return db
    .prepare("SELECT data FROM cases WHERE key_id IS NULL OR key_id = ? ORDER BY key_id IS NOT NULL, rowid")
    .all(keyId)
    .map((row: any) => JSON.parse(row.data));
}

export function getCase(db: Db, keyId: number, id: string): TrialCase | undefined {
  return listCases(db, keyId).find((c) => c.id === id);
}
