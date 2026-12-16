# Tribunal

Running project of the course ASE27-1 (Agentic Software Engineering). A web app: the user submits a charge sheet, four advocates argue, three judges rule separately.

- Case spec: `docs/case/TRB-JS-001.md`
- Course notes and grading: `docs/course/notes.md`
- Reverse interview log: `docs/framing/interview.md`
- Project brief (input, not approved): `docs/framing/brief.md`
- Brief vs. course rules, open conflicts: `docs/framing/brief-review.md`

## Status

Framing stage (Module 6). No problem statement, stakeholder list, definition of done or out-of-scope list yet, and no code or stack decision.

## Decisions

- 2026-12-16, input scope: the Jon Snow case (TRB-JS-001) is the main, default option. The user can also submit any other case.
- 2026-12-16, spec tooling: OpenSpec 2.4.1, installed globally, initialized for Claude Code with project-scoped skills (`openspec/`, `.claude/skills/`, `.agents/skills/`). It needs Node 22.20+, so Node 26.15.0 was installed with Homebrew.
- 2026-12-16, API key: on the server only; users do not enter their own key (overrides the brief).
- 2026-12-16, failures: a limited number of retries and a cap on model calls, then a visible failure (overrides the brief's "never fail mid-run").
- 2026-12-16, layout: verdicts are shown first, all three together.
- 2026-12-16, repo: git with a public GitHub repo, as grading requires. `.env` and log files are not committed.

## Open questions

- Storage and call log: the student suggested a log file of all API traffic; depends on whether the app is deployed.
- Retry count and call cap numbers.
- Other cases: who the four advocates are, and where their profiles come from, is undecided.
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

## How we work

The student is graded on how they direct the agent, judged from the public repo. Record decisions and verification as they happen.
