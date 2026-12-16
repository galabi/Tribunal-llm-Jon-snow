# Tasks

## 1. Setup

- [ ] 1.1 Scaffold Next.js with TypeScript and a test runner; verify build and an empty test pass
- [ ] 1.2 Add `.env.example` and configuration loading (Gemini key, model, database path, limits); verify a test that a missing key gives a clear error
- [ ] 1.3 Check which Gemini models and free-tier limits are currently offered and record them with the date in `docs/`; verify one manual call returns JSON

## 2. Data and cases

- [ ] 2.1 Create the SQLite schema and data access; verify tests that data survives reopening the file
- [ ] 2.2 Seed TRB-JS-001 from the case pack; verify a test for four advocates, two per side, and compare the text with the pack
- [ ] 2.3 Add case creation with server validation; verify tests for missing fields and unbalanced sides

## 3. Prompts and deliberation

- [ ] 3.1 Write versioned advocate and judge prompts, including the name-free judge questions; verify isolation tests on the assembled prompts
- [ ] 3.2 Validate advocate and judge outputs; verify tests for wrong counts, a 121-word closing and another verdict text
- [ ] 3.3 Build the orchestrator with retries, backoff, cap and failure states, using a fake client; verify every scenario in `specs/deliberation`
- [ ] 3.4 Log every attempt and export the log; verify tests for retried calls and no secrets in the file
- [ ] 3.5 Add the Gemini client; verify one real TRB-JS-001 run and record its seven log rows and a fact check of the outputs in `docs/`

## 4. Access

- [ ] 4.1 Generate, list and revoke access keys; verify keys persist across restarts
- [ ] 4.2 Require a key on the API, scope trials to it and allow one running trial; verify refusal tests make no model call

## 5. Interface

- [ ] 5.1 Build the key entry, case view and case form; verify in the browser
- [ ] 5.2 Build progress, verdicts-first results, past trials and log download; verify in the browser, including a forced failure
- [ ] 5.3 Write the README (setup, keys, export, limits); verify the steps on a clean copy

## 6. Release

- [ ] 6.1 Choose a host with a persistent disk (student's decision) and deploy; verify a trial on the live site, then restart and reopen it
- [ ] 6.2 Go through the definition of done in `docs/framing/framing.md` and record the evidence for each line
- [ ] 6.3 Inspect the live browser bundle and traffic; verify no Gemini key or prompt text appears
