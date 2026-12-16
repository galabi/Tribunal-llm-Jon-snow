import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, test } from "vitest";
import { createCase, listCases, parseCase } from "../lib/cases.ts";
import { openDatabase } from "../lib/db.ts";
import { ensureKeys, listKeys } from "../lib/keys.ts";
import { userCase } from "./helpers.ts";

const pack = readFileSync("docs/case/TRB-JS-001.md", "utf8");
const file = () => join(mkdtempSync(join(tmpdir(), "tribunal-")), "t.db");

describe("database", () => {
  test("data and access keys survive reopening the file", () => {
    const path = file();
    const first = openDatabase(path);
    ensureKeys(first);
    const keys = listKeys(first);
    const created = createCase(first, keys[0].id, userCase());
    first.close();

    const second = openDatabase(path);
    expect(ensureKeys(second)).toBe(0);
    expect(listKeys(second)).toEqual(keys);
    expect(listCases(second, keys[0].id).map((c) => c.id)).toEqual(["TRB-JS-001", created.id]);
  });
});

describe("built-in case", () => {
  const [seed] = listCases(openDatabase(":memory:"), null);

  test("has two advocates per side", () => {
    expect(seed.advocates.map((a) => [a.name, a.side])).toEqual([
      ["Jon Snow", "defense"], ["Tyrion Lannister", "defense"],
      ["Daenerys Targaryen", "prosecution"], ["Grey Worm", "prosecution"],
    ]);
  });

  test("keeps the case pack's wording", () => {
    const texts = [
      seed.question, ...seed.agreedFacts, ...seed.openQuestions.map((q) => q.question),
      ...seed.evidenceRules, ...seed.disallowedEvidence,
      ...seed.advocates.flatMap(({ side, name, archetype, ...profile }) => Object.values(profile)),
    ];
    for (const text of texts) expect(pack).toContain(text);
    expect(seed.agreedFacts).toHaveLength(pack.split("### Agreed factual record")[1].split("##")[0].match(/^- /gm)!.length);
  });
});

describe("case entry", () => {
  test("names a missing field", () => {
    expect(() => parseCase({ ...userCase(), question: " " })).toThrow("Missing required field: exact question.");
  });

  test("rejects unbalanced sides and other advocate counts", () => {
    const input = userCase();
    input.advocates[2].side = "defense";
    expect(() => parseCase(input)).toThrow(/two for the defense and two for the prosecution/);
    expect(() => parseCase({ ...userCase(), advocates: userCase().advocates.slice(0, 3) })).toThrow(/exactly four/);
  });
});
