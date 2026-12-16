import { describe, expect, test, vi } from "vitest";
import { getCases, getLog, getOneTrial, getTrials, postCase, postTrial, type Deps } from "../lib/api.ts";
import { openDatabase } from "../lib/db.ts";
import { ensureKeys, listKeys, revokeKey } from "../lib/keys.ts";
import { fakeClient, userCase } from "./helpers.ts";

function setup(env: Record<string, string> = { GEMINI_API_KEY: "SECRET-GEMINI", GEMINI_MODEL: "test-model" }) {
  const db = openDatabase(":memory:");
  ensureKeys(db);
  const [a, b] = listKeys(db).map((k) => k.key);
  const fake = fakeClient();
  const deps: Deps = { db, env, makeClient: () => fake.client };
  const request = (key?: string, payload?: unknown) =>
    new Request("http://localhost/api", {
      method: payload ? "POST" : "GET",
      headers: key ? { "x-access-key": key } : {},
      body: payload ? JSON.stringify(payload) : undefined,
    });
  const finished = (id: string) =>
    vi.waitFor(() => expect((db.prepare("SELECT status FROM trials WHERE id = ?").get(id) as any).status).not.toBe("running"));
  return { db, deps, request, a, b, fake, finished };
}

const builtIn = { caseId: "TRB-JS-001" };

describe("access", () => {
  test("without a key only the built-in case can be read", async () => {
    const { deps, request, fake } = setup();
    expect((await getCases(deps, request()).json()).map((c: any) => c.id)).toEqual(["TRB-JS-001"]);
    for (const key of [undefined, "trb_wrong"]) {
      expect((await postTrial(deps, request(key, builtIn))).status).toBe(401);
      expect((await postCase(deps, request(key, userCase()))).status).toBe(401);
      expect(getTrials(deps, request(key)).status).toBe(401);
      expect(getLog(deps, request(key)).status).toBe(401);
      expect(getOneTrial(deps, request(key), "x").status).toBe(401);
    }
    expect(fake.prompts).toHaveLength(0);
  });

  test("a revoked key is refused", async () => {
    const { db, deps, request, a } = setup();
    revokeKey(db, 1);
    expect((await postTrial(deps, request(a, builtIn))).status).toBe(401);
    expect(ensureKeys(db)).toBe(0);
  });

  test("trials, cases and logs belong to one key", async () => {
    const { deps, request, a, b, finished } = setup();
    const created = await (await postCase(deps, request(a, userCase()))).json();
    const { id } = await (await postTrial(deps, request(a, { caseId: created.id }))).json();
    await finished(id);
    expect(getOneTrial(deps, request(b), id).status).toBe(404);
    expect(await getTrials(deps, request(b)).json()).toEqual([]);
    expect(await getLog(deps, request(b)).text()).toBe("");
    expect((await getCases(deps, request(b)).json())).toHaveLength(1);
    expect((await postTrial(deps, request(b, { caseId: created.id }))).status).toBe(404);
    expect((await getLog(deps, request(a)).text()).trim().split("\n")).toHaveLength(7);
  });

  test("a second trial while one runs is refused without a model call", async () => {
    const { deps, request, a, fake, finished } = setup();
    const first = postTrial(deps, request(a, builtIn));
    const second = await postTrial(deps, request(a, builtIn));
    const { id } = await (await first).json();
    expect([(await first).status, second.status].sort()).toEqual([202, 409]);
    await finished(id);
    expect(fake.prompts).toHaveLength(7);
  });

  test("a missing Gemini key gives a clear message", async () => {
    const { deps, request, a, fake } = setup({ GEMINI_MODEL: "test-model" });
    const response = await postTrial(deps, request(a, builtIn));
    expect(response.status).toBe(503);
    expect((await response.json()).error).toContain("GEMINI_API_KEY not set");
    expect(fake.prompts).toHaveLength(0);
  });

  test("the trial sent to the browser holds no prompt or key", async () => {
    const { deps, request, a, fake, finished } = setup();
    const { id } = await (await postTrial(deps, request(a, builtIn))).json();
    await finished(id);
    const sent = await getOneTrial(deps, request(a), id).text();
    expect(sent).not.toContain("SECRET-GEMINI");
    expect(sent).not.toContain(a);
    for (const { prompt } of fake.prompts) expect(sent).not.toContain(prompt.system.slice(0, 60));
    expect(sent).not.toContain("<material");
  });
});
