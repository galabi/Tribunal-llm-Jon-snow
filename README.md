# Tribunal

Four advocates argue a charge sheet. Three judges, profiled on Kant, Mill and Arendt, each rule alone. Running project of the course ASE27-1.

## Run it

Needs Node 22.20 or newer.

```bash
npm ci
cp -n .env.example .env   # then fill in GEMINI_API_KEY and GEMINI_MODEL
npm run build
npm start                 # http://localhost:3000
```

`npm run check:model` makes one real call to test the key and model name.

## Access keys

The server creates five keys on first start and keeps them in the database. Running a trial needs one.

```bash
npm run keys                  # list
npm run keys -- revoke 2      # revoke key number 2
```

## Data and call log

Everything is in one SQLite file, `data/tribunal.db` (set `DATABASE_PATH` to move it). The host needs a persistent disk.

A key holder can download the log of their own trials in the app. The operator can export all calls:

```bash
npm run -s export-log > calls.jsonl
```

## Limits

Defaults: 5 model calls a minute across all trials (the free-tier limit of `gemini-3.8-flash`, so a trial takes at least a minute; that model also allows only 20 calls a day), 3 attempts per role, 14 model calls per trial, 4096 output tokens per call, one running trial per key. All except the last are settings in `.env.example`.

## Develop

```bash
npm run dev
npm test          # uses a fake model; no key and no cost
npm run typecheck
```

Prompts are in `prompts/` and carry a version. Plan and decisions: `openspec/`, `CLAUDE.md`, `docs/`.
