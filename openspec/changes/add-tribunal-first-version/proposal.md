# Proposal

## Why

A single AI answer to "was this act justified?" blends the sides and the moral frameworks into one view. Tribunal keeps them apart so the reader sees each argument, each principle and where the judges disagree (`docs/framing/framing.md`, approved 2026-12-16). No code exists yet.

## What Changes

- A published web app that runs a deliberation: four advocates argue separately, then three judges rule separately, using the Gemini API.
- The Jon Snow case (TRB-JS-001) is built in and is the default. A user can also enter another case with two defense and two prosecution advocate profiles.
- Running a trial needs an access key from a list the server generates.
- Failed or malformed model calls are retried within a cap, then shown as failures.
- The three verdicts are shown first and together.
- Cases, outputs, access keys and a log of every model call are kept in a SQLite file on the app's server. The log can be exported.
- Out of scope: user accounts and admin roles, a model per judge, custom judges, JSON case import, re-run and compare, users' own API keys, other model providers, an external database.

## Capabilities

### New Capabilities

- `case-management`: the built-in case, and entering other cases with their advocate profiles.
- `deliberation`: the isolated advocate and judge runs, output validation, retries, caps and failures.
- `access-control`: server-generated access keys and keeping secrets on the server.
- `model-call-log`: the record of each model call and its export.
- `courtroom-ui`: what the user sees during and after a trial.

### Modified Capabilities

None. `openspec/specs/` is empty.

## Impact

- New application code, tests, prompt files and README. Nothing existing changes.
- New dependency on the Gemini API; its key is a server environment variable.
- Hosting must offer a persistent disk. The provider is not chosen.
