# Brief review against the course rules (2026-12-16)

The agent's comparison of `brief.md` with `CLAUDE.md`, `docs/course/notes.md` and the case pack. The status column says what the student has decided; everything else is open.

## Conflicts

| # | Brief | Course rule | Status |
|---|---|---|---|
| 1 | The user's API key may be kept in browser local storage | Keys and prompts live on the server only (Module 7) | Decided 2026-12-16: server only |
| 2 | Retries so that "trials never fail mid-run" | A failed or malformed call is shown as a failure, never as a verdict; retry or fail visibly | Decided 2026-12-16: limited retries and a call cap, then a visible failure |
| 3 | No limit on calls or spend | Cap calls and spend per deliberation; the case is seven calls (Module 9). Retries and 2–6 advocates change the count | Decided 2026-12-16: there is a call cap; the number is open |
| 4 | Storage is "LocalStorage / SQLite / Supabase" | The database keeps charge sheets, opinions and a log of each call: model, verdict, tokens, cost, time (Module 7) | Decided 2026-12-16: SQLite on the app's own server |
| 5 | Verdicts sit in the third tab, unlocked later | Verdicts first and all three together (Module 8) | Decided 2026-12-16: verdicts first, all three together |

## Gaps

- `responseSchema` alone may not enforce "exactly 3 points" or "120 words or fewer". The server would need to check the output and show a failure when it does not fit.
- Prompts are treated as code (versioned, reviewed), but the wizard lets users write advocate and judge profiles. Which prompts are which is undefined.
- "Users/admins" are mentioned; there is no sign-in or role definition.
- The model names and free-tier limits are unverified. Check Google's current list before choosing.
- The brief proposes Gemini, Next.js and storage options. None is a recorded decision yet.

## What the brief adds

- Interview question 2, partly: users define advocates in a wizard or by JSON import; judges are reusable or custom.
- Two model modes for the judges (same model, or one each), export, and re-running a case to compare.

## Student's answer on storage (2026-12-16)

> Maybe we can use any file like logs that will save any trafic of api? what do uthink about this?

Agent's view: a file of one JSON line per model call is a good call log and easy to show as evidence. It covers the log only, not custom cases and opinions, and it is lost on hosts without a persistent disk, such as Netlify functions. Recommendation: a log file if the app only runs locally; a database (Supabase) if it is deployed. Keys and request headers are never written to the log. The student then confirmed the app will be deployed, so Supabase applies.

Later the same day the student replaced this with a standalone setup: SQLite on the app's own server (interview question 8).
