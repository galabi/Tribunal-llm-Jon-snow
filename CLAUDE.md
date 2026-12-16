# Tribunal

Running project of the course ASE27-1 (Agentic Software Engineering). A web app: the user submits a charge sheet, four advocates argue, three judges rule separately.

- Case spec: `docs/case/TRB-JS-001.md`
- Course notes and grading: `docs/course/notes.md`
- Framing (approved): `docs/framing/framing.md`
- First version plan (OpenSpec, approved): `openspec/changes/add-tribunal-first-version/`
- Reverse interview log: `docs/framing/interview.md`
- Project brief (input, not approved): `docs/framing/brief.md`
- Brief vs. course rules, open conflicts: `docs/framing/brief-review.md`

## Status

Framing stage (Module 6). The problem statement, stakeholder list, definition of done and out-of-scope list were approved on 2026-12-16. The OpenSpec change `add-tribunal-first-version` was approved on 2026-12-16. Tasks 1.x–5.x are done (`docs/verification.md`); the first full real trial ran on 2026-12-16 (`docs/runs/`). Still open: 6.x (hosting and release).

## Decisions

- 2026-12-16, input scope: the Jon Snow case (TRB-JS-001) is the main, default option. The user can also submit any other case.
- 2026-12-16, spec tooling: OpenSpec 2.4.1, installed globally, initialized for Claude Code with project-scoped skills (`openspec/`, `.claude/skills/`, `.agents/skills/`). It needs Node 22.20+, so Node 26.15.0 was installed with Homebrew.
- 2026-12-16, API key: on the server only; users do not enter their own key (overrides the brief).
- 2026-12-16, failures: a limited number of retries and a cap on model calls, then a visible failure (overrides the brief's "never fail mid-run").
- 2026-12-16, layout: verdicts are shown first, all three together.
- 2026-12-16, repo: git with a public GitHub repo, as grading requires. `.env` and log files are not committed.
- 2026-12-16, deployment: the app will be published online.
- 2026-12-16, storage: standalone, with no external database service. A SQLite file on the app's own server holds cases, opinions and the model call log (replaces the earlier Supabase choice). The call log can be exported to a file.
- 2026-12-16, model provider: Gemini API only.
- 2026-12-16, access: running a trial needs a key from a list the server generates; keys are handed to chosen people.
- 2026-12-16, other cases: the user writes the profiles; the system's code builds every prompt.
- 2026-12-16, advocates: every case has exactly four, two for the defense and two for the prosecution (overrides the brief's 2–6).
- 2026-12-16, stack: Next.js with TypeScript, SQLite through `node:sqlite`, `@google/genai`, one model for all roles.
- 2026-12-16, limits: 3 attempts per role, 14 calls per trial, a maximum output length per call, one running trial per key.
- 2026-12-16, deferred: caching the charge sheet across calls (departs from Module 9).
- 2026-12-16, hosting: Render (`render.yaml`, `docs/hosting.md`).
- 2026-12-16, look: the courtroom design (`docs/design/option-c-courtroom.html`, chosen over two others). Verdict and principle are always visible; the rest of each ruling opens on click.

## Open questions

- Which Gemini model: `gemini-3.8-flash` allows only 20 free calls a day (`docs/models.md`).
- The case pack cites the course textbook, section "The running project", which has not been provided.

## Rules from the course materials

- Run the four advocates separately, on the same charge sheet. They may run in parallel.
- Each judge gets the charge sheet, all four arguments and the verdict format, and never another judge's ruling.
- Verdicts are `JUSTIFIED` or `NOT JUSTIFIED`, kept separate and never merged.
- Evidence: only the agreed facts and the HBO series; no hindsight, novels, interviews, fan theories or modern criminal law. Label guesses.
- API keys and prompts live on the server only.
- A failed or malformed model call is shown as a failure, never as a verdict.
- Treat prompts as code: versioned and reviewed.
- Cap model calls and spend per deliberation.

## Commands

`npm test`, `npm run typecheck`, `npm run build`. See `README.md`.

## How we work

The student is graded on how they direct the agent, judged from the public repo. Record decisions and verification as they happen.
