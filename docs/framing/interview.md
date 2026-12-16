# Reverse interview (Module 6)

One question at a time. Answers are the student's, in their own words.

## 1. Is the app for the Jon Snow case only, or for any case? (2026-12-16)

> בוא נעשה את התיק של גון סנו כאופציה עיקרית ונעשה שיהיה אופציה לעשות את הכל תיק אחר

Decision: Jon Snow is the main option; any other case is also possible.

## 2. In any other case, who are the advocates and the judges?

Partly answered by the pasted brief (`brief.md`, 2026-12-16), not by the student in their own words: the user adds 2–6 advocates and picks or creates judges, through a wizard or JSON import. Still to confirm.

## 3. Where is the Gemini API key kept: server only, or also the user's own key in the browser? (2026-12-16)

Asked with multiple-choice options.

Picked: "רק בשרת (Recommended)"

## 4. What happens when a model call fails: limited retries, or wait until it succeeds? (2026-12-16)

Asked with multiple-choice options.

Picked: "ניסיונות מוגבלים (Recommended)"

## 5. Where are cases, opinions and the model call log stored? (2026-12-16)

Asked with multiple-choice options.

> Maybe we can use any file like logs that will save any trafic of api? what do uthink about this?

Decided after question 7: Supabase.

## 6. Where do the verdicts appear: first, or in the third tab? (2026-12-16)

Asked with multiple-choice options.

Picked: "פסקי דין ראשונים (Recommended)"

## 7. Will the app be published online? (2026-12-16)

> כן, תעלה

Decision: the app is deployed. Under the agent's recommendation, storage is Supabase.

## 8. Change of storage (2026-12-16)

Raised by the student, not asked.

> I want it to be standaloen without any sqlserver on the internet, maybe use sqlite inside server or logs on server

Decision: SQLite on the app's own server, replacing Supabase (questions 5 and 7). The agent picked SQLite over plain log files because it also holds custom cases and opinions.

## 9. SQLite or log files only? (2026-12-16)

The student asked whether logs would be better for a standalone app. The agent compared the two and recommended SQLite with an export of the call log.

> Ok so do it

Decision: SQLite, with the call log exportable to a file.

## 10. Answers to the open questions in `framing.md` (2026-12-16)

The questions: (1) who writes the advocate profiles in other cases, and how many are there; (2) which prompts are code and which are user data; (3) which model provider; (4) who may run a trial on the published site; (5) the missing textbook section; (6) the deadline.

> 1. The user himself
> 2. Every thing will be coded and prompted by the system
> 3. Gemini api only
> 4. need to be in the server list of keys that generated when u server up the system that we can give to ppl we want to let them run the app
> 5. skip it
> 6. skip it

Decisions, as the agent reads them: the user writes the profiles; the system's own code builds every prompt; Gemini is the only provider; running a trial needs an access key from a list the server generates. The number of advocates was not answered. Questions 5 and 6 were skipped.

## 11. Approve `framing.md` as it is and push to GitHub? (2026-12-16)

> כן, לאשר ולדחוף

Decision: the framing is approved, including the agent's proposals. The number of advocates, suggested afterwards in chat as fixed at four, was not part of the draft and stays open.

## 12. Four advocates in every case, two for the defense and two for the prosecution? (2026-12-16)

> כן, ארבעה

Decision: every case has exactly four advocates, two on each side (overrides the brief's 2–6).

## 13. Approve the OpenSpec plan, including the agent's proposals, and push to GitHub? (2026-12-16)

The proposals listed: Next.js with TypeScript; SQLite through `node:sqlite`; one Gemini model for all roles; 3 attempts per role, 14 calls per trial and a maximum output length; trials visible only to the key that ran them; one running trial per key; name-free judge questions for other cases; the built-in case viewable without a key; caching the charge sheet deferred (departs from Module 9).

> כן, לאשר ולדחוף

Decision: the plan is approved with these proposals.

## 14. Which of three designs should the site use? (2026-12-16)

The agent made three HTML mockups in `docs/design/` and noted that the third hides reasons, objection and doubt until clicked.

> i want c

Decision: the courtroom design.
