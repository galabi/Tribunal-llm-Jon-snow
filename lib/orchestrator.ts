import { randomUUID } from "node:crypto";
import type { Db } from "./db.ts";
import type { Pacer } from "./pacer.ts";
import { RateLimited, type ModelClient, type ModelReply } from "./model.ts";
import { advocatePrompt, judgePrompt, judgeProfiles, type Prompt } from "./prompts.ts";
import type { Argument, Ruling, Status, TrialCase } from "./types.ts";
import { MalformedOutput, parseArgument, parseRuling } from "./validate.ts";

export type Limits = {
  maxAttemptsPerRole: number;
  maxCallsPerTrial: number;
  maxOutputTokens: number;
  advocateConcurrency: number;
  priceInputPerMillion: number;
  priceOutputPerMillion: number;
};

export type Runtime = {
  db: Db;
  client: ModelClient;
  model: string;
  limits: Limits;
  secrets: string[];
  pace?: Pacer;
  sleep?: (ms: number) => Promise<void>;
};

export class TrialRunning extends Error {}

// Writes the trial and its seven queued roles. The database allows one running trial per key.
export function createTrial(db: Db, keyId: number, c: TrialCase, model: string): string {
  const id = randomUUID();
  try {
    db.prepare("INSERT INTO trials VALUES (?, ?, ?, 'running', ?, ?)")
      .run(id, keyId, new Date().toISOString(), model, JSON.stringify(c));
  } catch (error: any) {
    if (String(error?.message).includes("UNIQUE")) {
      throw new TrialRunning("This key already has a trial running.");
    }
    throw error;
  }
  const insert = db.prepare(
    "INSERT INTO outputs (trial_id, role, position, kind, name, side, status) VALUES (?, ?, ?, ?, ?, ?, 'queued')",
  );
  c.advocates.forEach((a, i) => insert.run(id, `advocate-${i + 1}`, i, "advocate", a.name, a.side));
  judgeProfiles().forEach((j, i) => insert.run(id, j.id, 4 + i, "judge", `${j.name} (${j.basedOn})`, null));
  return id;
}

export function redact(message: string, secrets: string[]) {
  return secrets
    .filter(Boolean)
    .reduce((text, secret) => text.replaceAll(secret, "[redacted]"), message)
    .slice(0, 500);
}

const LONGEST_WAIT_MS = 120_000;
const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export async function runTrial(runtime: Runtime, trialId: string): Promise<void> {
  const { db, client, model, limits, secrets, pace, sleep = wait } = runtime;
  const row = db.prepare("SELECT case_data FROM trials WHERE id = ?").get(trialId) as { case_data: string };
  const c: TrialCase = JSON.parse(row.case_data);
  let calls = 0;

  const setStatus = (role: string, status: Status, data?: object, error?: string) =>
    db.prepare("UPDATE outputs SET status = ?, data = ?, error = ? WHERE trial_id = ? AND role = ?")
      .run(status, data ? JSON.stringify(data) : null, error ?? null, trialId, role);

  async function runRole<T extends Argument | Ruling>(
    role: string,
    buildPrompt: () => Prompt,
    parse: (raw: string) => T,
  ): Promise<T | undefined> {
    let lastError = "";
    try {
      const prompt = buildPrompt();
      for (let attempt = 1; attempt <= limits.maxAttemptsPerRole; attempt++) {
        if (calls >= limits.maxCallsPerTrial) {
          lastError = [`The trial reached its limit of ${limits.maxCallsPerTrial} model calls.`, lastError]
            .filter(Boolean).join(" ");
          break;
        }
        calls++;
        await pace?.(() => setStatus(role, "waiting"));
        setStatus(role, "running");
        const startedAt = new Date();
        let reply: ModelReply | undefined;
        let output: T | undefined;
        let outcome = "ok";
        let backoffMs = 0;
        let rejected = false;
        try {
          reply = await client.generate(prompt, { model, maxOutputTokens: limits.maxOutputTokens });
          output = parse(reply.text);
        } catch (error: any) {
          outcome = error instanceof MalformedOutput ? "malformed"
            : error instanceof RateLimited ? "rate_limited" : "error";
          lastError = redact(String(error?.message ?? error), secrets);
          // A long delay means the daily quota is used up, so another attempt cannot succeed.
          const exhausted = error instanceof RateLimited && (error.retryAfterMs ?? 0) > LONGEST_WAIT_MS;
          if (exhausted) lastError = `The model's free daily quota is used up. ${lastError}`.slice(0, 500);
          // Says why an answer was cut off, for example MAX_TOKENS.
          if (outcome === "malformed" && reply?.finishReason && reply.finishReason !== "STOP") {
            lastError += ` The model stopped early: ${reply.finishReason}.`;
          }
          // A refused request (bad key, unknown model) is refused again, so it is not retried.
          rejected = [400, 401, 403, 404].includes(error?.status);
          // Never retry at once: the provider may report a delay of zero while the limit still applies.
          if (error instanceof RateLimited) backoffMs = Math.max(error.retryAfterMs ?? 0, 15_000 * attempt);
          else if (outcome === "error") backoffMs = 5_000 * attempt;
        }
        const cost =
          ((reply?.inputTokens ?? 0) * limits.priceInputPerMillion +
            (reply?.outputTokens ?? 0) * limits.priceOutputPerMillion) / 1e6;
        db.prepare(
          `INSERT INTO calls (trial_id, role, attempt, model, prompt_version, outcome, verdict,
             input_tokens, output_tokens, cost, started_at, duration_ms, error)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        ).run(
          trialId, role, attempt, reply?.model ?? model, prompt.version, outcome,
          output && "verdict" in output ? output.verdict : null,
          reply?.inputTokens ?? 0, reply?.outputTokens ?? 0, cost,
          startedAt.toISOString(), Date.now() - startedAt.getTime(),
          outcome === "ok" ? null : lastError,
        );
        if (output) {
          setStatus(role, "done", output);
          return output;
        }
        if (rejected) break;
        if (outcome === "rate_limited" && backoffMs > LONGEST_WAIT_MS) break;
        if (backoffMs && attempt < limits.maxAttemptsPerRole && calls < limits.maxCallsPerTrial) {
          setStatus(role, "waiting");
          await sleep(Math.min(backoffMs, LONGEST_WAIT_MS));
        }
      }
    } catch (error: any) {
      lastError = redact(String(error?.message ?? error), secrets);
    }
    setStatus(role, "failed", undefined, lastError);
    return undefined;
  }

  const results: (Argument | undefined)[] = [];
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(limits.advocateConcurrency, c.advocates.length) }, async () => {
      while (next < c.advocates.length) {
        const i = next++;
        results[i] = await runRole(`advocate-${i + 1}`, () => advocatePrompt(c, c.advocates[i]), parseArgument);
      }
    }),
  );

  const judges = judgeProfiles();
  let failed = results.some((r) => !r);
  if (failed) {
    for (const j of judges) setStatus(j.id, "failed", undefined, "Not called: an advocate failed.");
  } else {
    const made = c.advocates.map((a, i) => ({ name: a.name, side: a.side, argument: results[i]! }));
    const rulings = await Promise.all(
      judges.map((j) => runRole(j.id, () => judgePrompt(c, j.id, made), parseRuling)),
    );
    failed = rulings.some((r) => !r);
  }
  db.prepare("UPDATE trials SET status = ? WHERE id = ?").run(failed ? "failed" : "done", trialId);
}
