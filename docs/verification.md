# Verification log

All entries are 2026-12-16, run by the agent. "Fake model" means a test double or `tests/fake-gemini.mjs`: it shows nothing about the real Gemini API.

| Task | Check | Result |
|---|---|---|
| 1.1, 1.2 | `npm test`, `npm run typecheck`, `npm run build` | Pass |
| 1.3 | `npm run check:model` | Pass, see `models.md` |
| 2.1–2.3 | `tests/data.test.ts`: reopen the database file, seed against the case pack, case validation | Pass |
| 3.1–3.4 | `tests/deliberation.test.ts` (fake model): isolation, output checks, retries, cap, failures, restart, log, secrets | Pass |
| 3.5 | One real TRB-JS-001 run and a fact check | Pass on the third run, with `gemini-3.6-flash`; see `runs/2026-12-16-review.md` |
| 4.1, 4.2 | `tests/access.test.ts`: refusals make no model call, per-key scope, revoke, one running trial | Pass |
| 5.1, 5.2 | Browser, fake server: enter key, full trial, new case, one judge forced to fail, log, past trials after a restart, 375 px width, no console errors | Pass |
| 5.3 | README steps on a clean copy (`npm ci`, test, typecheck, build, start, keys, export) | Pass |
| Early look at 6.3 | Search of `.next/static` for the key's variable name and prompt text | None found. The live-site check is still to do |

Total: 34 tests pass.

## Found on the way

- The fake server crashed on a page visit (test code). The app showed those trials as failed, with no verdicts. Fixed.
- `npm ci` skips the install script of `protobufjs` (a dependency of `@google/genai`). The real calls worked without it.

## Courtroom design (2026-12-16)

Checked in the browser with `next dev` and the fake server: verdicts, one judge forced to fail, arguments, seats while running, new case form, no horizontal scroll at 375 px, no console errors. `npm test` (35) and `npm run typecheck` pass. A production build with the new styles has not been run.
- 2026-12-16: the production build of the courtroom design passes on a clean copy.
