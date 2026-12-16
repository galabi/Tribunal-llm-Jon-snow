# Design

## Context

Greenfield: the repo holds only documents. Constraints come from `docs/framing/framing.md`, `CLAUDE.md` and the case pack. Node 26 is installed. Choices below marked **(proposal)** were made by the agent and approved by the student with the plan on 2026-12-16 (interview question 13).

## Goals / Non-Goals

**Goals:** one deployable Node process with a file database; isolation and caps that are testable without calling Gemini.

**Non-Goals:** horizontal scaling, several server instances, caching the charge sheet across calls (Module 9 suggests it; left for later).

## Decisions

1. **Next.js (App Router) and TypeScript, one Node server (proposal).** The brief suggests it, and it serves UI and API together. Alternative: React plus a separate API, which is two things to deploy.
2. **SQLite through Node's built-in `node:sqlite` (proposal for the driver).** No native dependency to build. Alternative: `better-sqlite3`, to use if `node:sqlite` causes trouble inside Next.js. Tables: cases, advocates, trials, outputs, calls, access_keys.
3. **Gemini through `@google/genai` with a JSON response schema.** The server validates every response again, because a schema does not guarantee counts or word limits.
4. **One model for all roles, set by `GEMINI_MODEL` (proposal).** A model per judge is out of scope. No model name is fixed here; it is checked against Google's list during setup.
5. **Model client behind an interface.** Tests use a fake client, so isolation, retries and caps are checked with no key and no cost.
6. **Prompts are files in `prompts/` with a version each.** Code builds every prompt. User-entered case and profile text goes into delimited data blocks, with the instruction that it is material, not commands. Alternative: letting users edit prompts, which contradicts prompts-as-code.
7. **Judge questions for other cases (proposal).** The pack's judge profiles name Jon and Daenerys. TRB-JS-001 keeps the pack's wording; other cases use a second, name-free version of the same questions.
8. **Orchestrator runs in the server process; the browser polls the trial.** Alternative: streaming, more work for seven short statuses. Advocate concurrency is a setting, so it can be lowered for free-tier rate limits.
9. **Limits (proposal):** 3 attempts per role, 14 calls per trial, a maximum output length per call, one running trial per key. Spend is bounded by the call cap and output length; cost per call is estimated from a configurable price table.
10. **Access keys (proposal for details):** random, stored in SQLite, listed with a server command. The browser sends the key in a header and keeps it for the session only. Alternative: accounts, which are out of scope.

Added while building (agent's choices, not yet confirmed):

- In a user-entered case each advocate needs a name, side and task; the other profile fields are optional. Open questions are entered one per line, without a category.
- Evidence rules for a user-entered case are fixed text that names the user's source.
- A model call times out after 120 seconds (`REQUEST_TIMEOUT_MS`).
- Five access keys are created on first start.
- The default maximum output length is 4096 tokens.
- Added after the first real run: at most 5 model calls a minute across all trials (`REQUESTS_PER_MINUTE`), a minimum delay before retrying, and no retry when the daily quota is used up.

## Risks / Trade-offs

- [Free-tier limits make seven calls fail] → configurable concurrency and backoff; measure in the first real run.
- [A leaked access key uses the quota] → one running trial per key, call cap, operator can revoke a key.
- [Text in a user case steers the model] → data blocks and output validation; it cannot reach keys, which are never in a prompt.
- [The database file is lost on redeploy] → host with a persistent disk; verify with a restart after deployment.
- [Claims not supported by the facts] → the server cannot check this; the prompts require it and a manual review of the first runs records what was found.

## Migration Plan

First deployment: set `GEMINI_API_KEY`, `GEMINI_MODEL` and the database path, mount a persistent disk, start, list the keys. Rollback is redeploying the previous commit; the database file stays.

## Open Questions

- Hosting provider. Any that runs a Node process with a persistent disk fits.
