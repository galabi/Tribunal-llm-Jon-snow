# Framing (Module 6)

**Drafted by the agent, approved by the student as written on 2026-12-16** (interview question 11). The number of advocates and the Gemini models are still open (section 5).

Tags: **[D n]** the student decided it (question n in `interview.md`) · **[C Mn]** course rule, Module n · **[Case]** case pack · **[P]** agent's proposal, approved with the draft.

## 1. Problem statement

- [P] Asked whether an act was justified, a single AI answer tends to blend the sides and the moral frameworks into one view. The reader cannot see which arguments were made, which principle decided the matter, or where reasonable judgments differ.
- [P] Tribunal keeps them apart: each side is argued on its own, and each judge rules alone on the same record, so the disagreement stays visible.
- [D 1] The Jon Snow case is the main, default case. Other cases are also possible.

## 2. Stakeholders

| Who | What they need | Tag |
|---|---|---|
| The student, owner and accountable | A working app and a record of how it was directed | [P] |
| The lecturer | Evidence that can be opened and checked in the public repo | [C M1] |
| People given an access key | To run trials; clear verdicts and reasons; a failure that looks like a failure | [D 10], [P] |
| Visitors without a key | To be refused clearly | [P] |
| Whoever pays for, or owns the quota of, the API key | No runaway or abusive use | [P] |

## 3. Definition of done

| # | Done when | How to check | Tag |
|---|---|---|---|
| 1 | TRB-JS-001 runs end to end with four arguments and three rulings, in seven calls when nothing is retried | Call log | [Case], [C M9] |
| 2 | No advocate sees another's argument, and no judge sees another's ruling | Test on the assembled prompts | [Case], [C M9] |
| 3 | Each output has the required parts; each verdict is `JUSTIFIED` or `NOT JUSTIFIED` | Server-side validation tests | [Case] |
| 4 | A failed or malformed call is shown as a failure, never as a verdict | Test with a forced bad response | [C M8, M9] |
| 5 | Retries and total calls per deliberation are capped (numbers open) | Test that hits the cap | [D 4], [C M9] |
| 6 | The three verdicts appear first and together | Screen on the live site | [D 6], [C M8] |
| 7 | The API key and prompts stay on the server | Inspect the browser bundle and network traffic | [D 3], [C M7] |
| 8 | SQLite holds cases, opinions and each call's model, verdict, tokens, cost and time | Query after a run | [D 8], [C M7] |
| 9 | The call log can be exported to a file | Download and open it | [D 9] |
| 10 | The app is published online, and its data survives a restart | Restart, then reload a past trial | [D 7], [P] |
| 11 | A user can submit another case and run it | Run one second case | [D 1] |
| 12 | Setup and run steps are in the README | Follow them on a clean copy | [P] |
| 13 | The server generates a list of access keys, and no trial runs without one | Request a run with no key and with a wrong key | [D 10] |
| 14 | Access keys keep working after a restart | Restart, then use an earlier key | [P] |
| 15 | Every prompt is built by versioned code; user-written profiles go in only as data | Review the prompt code and its tests | [D 10], [P] |
| 16 | All model calls go to the Gemini API | Call log | [D 10] |

## 4. Out of scope

Decided:

- Users entering their own API key. [D 3]
- Retrying until a call succeeds. [D 4]
- An external database service. [D 8]
- Model providers other than Gemini. [D 10]

Also out of the first version [P]:

- User accounts and admin roles.
- A different model for each judge (brief, Option B).
- Creating custom judges; importing cases as JSON.
- Re-running a case to compare model modes.
- Evidence the case pack excludes: novels, interviews, fan theories, modern criminal law. [Case]

## 5. The agent's questions and assumptions

Open:

1. **Number of advocates** in other cases. The brief allows 2–6; the course case has four. It changes the call cap.
2. **Gemini models.** Which ones, and whether the free tier is enough, is not checked yet.

Answered [D 10]: the user writes the profiles, the system builds the prompts, Gemini only, access by server-generated keys. The textbook section and the deadline were skipped.

Assumptions:

- One trial is run at a time per visitor, and past trials can be reopened.
- The interface and the trial text are in English.
