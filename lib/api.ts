// Request handlers, kept apart from the Next.js routes so tests can call them directly.
import { CaseError, createCase, getCase, listCases } from "./cases.ts";
import { ConfigError, loadConfig, requireGemini } from "./config.ts";
import type { Db } from "./db.ts";
import { findKey } from "./keys.ts";
import type { ModelClient } from "./model.ts";
import type { Pacer } from "./pacer.ts";
import { createTrial, runTrial, TrialRunning } from "./orchestrator.ts";
import { exportLog, getTrial, listTrials } from "./trials.ts";

export type Deps = {
  db: Db;
  env: Record<string, string | undefined>;
  makeClient: (apiKey: string, timeoutMs: number) => ModelClient;
  pace?: Pacer;
};

const fail = (status: number, error: string) => Response.json({ error }, { status });
const keyOf = (deps: Deps, request: Request) => findKey(deps.db, request.headers.get("x-access-key"));
const NO_KEY = () => fail(401, "A valid access key is required.");

async function body(request: Request): Promise<any> {
  const raw = await request.text();
  if (raw.length > 100_000) throw new CaseError("The request is too large.");
  try {
    return JSON.parse(raw);
  } catch {
    throw new CaseError("The request is not valid JSON.");
  }
}

// Without a key only the built-in case is returned.
export function getCases(deps: Deps, request: Request) {
  const keyId = keyOf(deps, request);
  if (request.headers.get("x-access-key") && keyId === null) return NO_KEY();
  return Response.json(listCases(deps.db, keyId));
}

export async function postCase(deps: Deps, request: Request) {
  const keyId = keyOf(deps, request);
  if (keyId === null) return NO_KEY();
  try {
    return Response.json(createCase(deps.db, keyId, await body(request)), { status: 201 });
  } catch (error) {
    if (error instanceof CaseError) return fail(400, error.message);
    throw error;
  }
}

export async function postTrial(deps: Deps, request: Request) {
  const keyId = keyOf(deps, request);
  if (keyId === null) return NO_KEY();
  try {
    const { caseId } = (await body(request)) ?? {};
    const trialCase = getCase(deps.db, keyId, caseId);
    if (!trialCase) return fail(404, "Case not found.");
    const config = loadConfig(deps.env);
    const gemini = requireGemini(deps.env);
    const client = deps.makeClient(gemini.apiKey, config.requestTimeoutMs);
    const id = createTrial(deps.db, keyId, trialCase, gemini.model);
    const secrets = [gemini.apiKey, request.headers.get("x-access-key")!];
    // Runs on after the response; the browser polls the trial.
    void runTrial({ db: deps.db, client, model: gemini.model, limits: config, secrets, pace: deps.pace }, id).catch((error) => {
      console.error("Trial crashed:", error?.name);
      deps.db.prepare("UPDATE outputs SET status = 'failed', error = 'Internal error.' WHERE trial_id = ? AND status NOT IN ('done','failed')").run(id);
      deps.db.prepare("UPDATE trials SET status = 'failed' WHERE id = ?").run(id);
    });
    return Response.json({ id }, { status: 202 });
  } catch (error) {
    if (error instanceof CaseError) return fail(400, error.message);
    if (error instanceof ConfigError) return fail(503, error.message);
    if (error instanceof TrialRunning) return fail(409, error.message);
    throw error;
  }
}

export function getTrials(deps: Deps, request: Request) {
  const keyId = keyOf(deps, request);
  return keyId === null ? NO_KEY() : Response.json(listTrials(deps.db, keyId));
}

export function getOneTrial(deps: Deps, request: Request, id: string) {
  const keyId = keyOf(deps, request);
  if (keyId === null) return NO_KEY();
  const trial = getTrial(deps.db, keyId, id);
  return trial ? Response.json(trial) : fail(404, "Trial not found.");
}

export function getLog(deps: Deps, request: Request) {
  const keyId = keyOf(deps, request);
  if (keyId === null) return NO_KEY();
  return new Response(exportLog(deps.db, keyId), {
    headers: {
      "content-type": "application/x-ndjson",
      "content-disposition": 'attachment; filename="tribunal-calls.jsonl"',
    },
  });
}
