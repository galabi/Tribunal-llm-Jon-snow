# ASE27-1 — Agentic Software Engineering (Mikael Gorsky)

Notes from the lecture decks uploaded so far (Modules 1–9).

## Which deck holds what

| File | Title inside | Date inside | Content |
|---|---|---|---|
| lesson 1 | Lesson 1 | 18.10.2026 | Course frame, grading, Module 1 |
| lesson 2 for group 2 | Lesson 3 | 03.11.2026 | Modules 2, 3 |
| lesson 3 | Lesson 3 | 01.11.2026 | Modules 4, 6 |
| lesson 4 (two identical copies) | Lesson 4 | 8.11.2026 | Modules 5, 7 |
| lesson 5 | Lesson 5 | 15.11.2026 | Modules 8, 9 |

Module 10 onward is not uploaded yet.

## Grading (lesson 1)

- The grade is for how well you direct the agent, not for the app shipped.
- Only what the lecturer can open and verify in your repo counts. The repo must be public.
- Three equal thirds: class engagement, the running project (Tribunal), your own project.
- In both projects, schedule and documentation count, not just the build.
- Suggested tools (equivalents work): Claude Code, GitHub, Netlify, Supabase, OpenRouter.

## Modules

1. **The discipline.** Equip the agent before it acts, verify after. Equipping: right problem, context, limits, specification, tools.
2. **Human role.** Skills erode, hold or compound. Defining success, accepting risk, ethics, release and accountability are not delegated.
3. **Mental model of the agent.** Context window is its world; it acts only through tools. Failures: hallucination, misalignment, ambiguity collapse, sycophancy.
4. **Workflow.** Intent, specification, context, plan, execution, verification, audit trail.
5. **Environments (ADEs).** Pillars, surface, blast radius, sandbox, record, context, model coupling.
6. **Idea to plan.** Find the problem first. Four deliverables: problem statement, stakeholder list, definition of done, out-of-scope list. Use the reverse interview, then ask the agent for its questions and assumptions.
7. **Web architecture.** Frontend, backend, database, deployment. Keys and prompts stay in the backend; the database keeps charge sheets, opinions and a log of each model call (model, verdict, tokens, cost, time).
8. **Interface and documentation.** Specify flow, hierarchy, interaction, feedback. Verdicts first and all three together. A failure never looks like a verdict. Document from the start.
9. **Cognified software.** Seven calls per deliberation; advocates in parallel, judges after. Treat prompts as code. Check output shape, retry or fail visibly, cap calls and spend. Cache the shared charge sheet. Match model to task.
