# Project brief (as received)

Pasted by the student on 2026-12-16, with no accompanying instructions. It is input to the framing stage, not an approved specification; see `brief-review.md`. The wording is unchanged, including the trailing `[cite: 1]` marker.

---

# Project Brief: "TRIBUNAL" — Multi-Agent AI Mock Trial Web Application

## 1. Project Overview
Build an interactive web application called **TRIBUNAL** that simulates moral and political trials using isolated AI sub-agents powered by the **Google Gemini API (Free Tier)**. In each trial, multiple Advocate sub-agents argue a case based strictly on a defined Charge Sheet, followed by multiple Judge sub-agents—each grounded in distinct philosophical frameworks—who issue completely independent verdicts without seeing each other's rulings.

The system must launch pre-loaded with a default flagship case (**Case TRB-JS-001: The Killing of Daenerys Targaryen by Jon Snow**) and include a modular architecture allowing users/admins to create, import, and run **new custom trials** with different charge sheets, advocates, and judges.

---

## 2. Sub-Agent Architecture & Gemini Free Tier Model Configuration
Each Judge (as well as each Advocate) must operate as an **autonomous, isolated Sub-Agent** with its own system instructions, context window, and structured output schema.

### User-Selectable Model Strategy (UI Toggle / Dropdown)
Before starting a trial, the user must be able to choose between two execution modes within the **Google Gemini API Free Tier**:

1. **Option A — Unified Model Mode (Same Model for All Judge Sub-Agents):**
   - All Judge sub-agents run on the exact same Gemini model (e.g., `gemini-2.5-flash` or user-selected single free-tier model).
   - *Purpose:* Isolates purely the philosophical prompt differences across judges while keeping the underlying reasoning engine constant.

2. **Option B — Diverse Model Mode (Different Model per Judge Sub-Agent):**
   - Each Judge sub-agent is assigned a distinct free-tier Gemini model from the available Google AI Studio Free Tier lineup (e.g., Judge A uses `gemini-2.5-pro`, Judge B uses `gemini-2.5-flash`, Judge C uses `gemini-2.5-flash-lite` or `gemini-2.0-flash`, dynamically mapped to whichever models are currently active in the Gemini Free Tier).
   - *Purpose:* Combines philosophical diversity with model-level reasoning diversity, displaying a clear badge on each Judge's bench card indicating which Gemini model powered that sub-agent.

### Free Tier Rate-Limit & Execution Guardrails
- **Queue / Concurrency Control:** Because the Gemini Free Tier enforces strict Requests Per Minute (RPM) and Tokens Per Minute (TPM) limits, implement an execution orchestrator with configurable rate-limiting (e.g., staggered execution or automatic exponential backoff/retry on HTTP `429 Too Many Requests`) so trials never fail mid-run.
- **API Key Management:** Support loading `GEMINI_API_KEY` via environment variables or allowing users to input their own free Google AI Studio API key safely in browser local storage.

---

## 3. Core Simulation Workflow & Strict Isolation Rules
The application must enforce a strict two-stage sequential pipeline:

### Stage 1: Advocate Sub-Agents (Isolated Runs)
- **Input per Advocate Sub-Agent:** Only the shared `Charge Sheet` + that specific `Advocate's System Prompt/Profile`.
- **Rule:** Advocate sub-agents NEVER see what other advocates wrote.
- **Required Structured Output (JSON Schema via Gemini `responseSchema`):**
  1. **Position:** One single sentence stating whether the act was justified and why.
  2. **Argument:** Exactly 3 points, each backed strictly by facts from the Charge Sheet.
  3. **Strongest Point Against You:** Fairly state the counterargument, then rebut it.
  4. **Doubt:** Name one unclear fact or "what if" that could change the outcome.
  5. **Closing:** 120 words or fewer arguing their side.

### Stage 2: Judge Sub-Agents (Isolated Runs after Stage 1 Completes)
- **Input per Judge Sub-Agent:** The shared `Charge Sheet` + `All Advocate Outputs` from Stage 1 + that specific `Judge's Philosophical Profile`.
- **Rule:** Each Judge sub-agent runs in a completely isolated Gemini API call. **Never pass one judge’s ruling into another judge’s context.** Verdicts are never merged into a single consensus.
- **Required Structured Output (JSON Schema via Gemini `responseSchema`):**
  1. **Verdict:** Strictly one of the case's allowed verdicts (e.g., `JUSTIFIED` or `NOT JUSTIFIED`).
  2. **Main Principle:** The core principle from their philosophical profile driving the decision.
  3. **Reasons:** At least two distinct reasons grounded in the agreed facts.
  4. **Strongest Objection:** State the strongest counter-argument, then answer it.
  5. **Doubt:** Name the key factual assumption that would flip the verdict if proven wrong.

---

## 4. Data Model (Multi-Case Architecture)
Design a clean JSON/relational schema so new cases can be easily added via UI or JSON upload:

- **Case (`TrialCase`):**
  - `id`, `title`, `subtitle`, `sourceMaterial`, `defendant`, `deceasedOrSubject`, `centralQuestion`
  - `allowedVerdicts`: Array of strings (default: `["JUSTIFIED", "NOT JUSTIFIED"]`)
  - `agreedFacts`: Array of strings
  - `openQuestions`: Array of objects (`{ category, question }`)
  - `evidenceRules`: Array of strings + `disallowedEvidence`: Array of strings
- **Advocate (`AdvocateProfile`):**
  - `id`, `caseId`, `name`, `side` (Defense / Prosecution), `archetype`
  - `task`, `background`, `values`, `keyEvidence`, `howToArgue`, `mustAdmit`, `blindSpots`, `tone`, `mustNot`
- **Judge (`JudgeProfile`):**
  - `id` (reusable across multiple cases), `name`, `philosophicalTradition`
  - `assignedModel` (dynamically set by Option A or Option B)
  - `mainFocus`, `coreTexts` (3 foundational works + key takeaways), `guidingQuestions`, `whatMattersMost`, `limits`

---

## 5. Seed Data: Default Case (TRB-JS-001)
Pre-populate the app with the complete Jon Snow case:
- **Charge Sheet:** Was Jon Snow justified in killing Daenerys Targaryen in the Red Keep throne room based on what he knew at that moment (Game of Thrones up to S8E6)?
- **4 Advocate Sub-Agents:**
  1. *Jon Snow* (Defense — The reluctant protector)
  2. *Tyrion Lannister* (Defense — The strategist who weighs outcomes)
  3. *Daenerys Targaryen* (Prosecution — The betrayed queen)
  4. *Grey Worm* (Prosecution — The soldier who demands justice)
- **3 Reusable Philosophical Judge Sub-Agents:**
  1. *Judge A — Duty and Right (Kant):* Groundwork of the Metaphysics of Morals, The Metaphysics of Morals, Perpetual Peace.
  2. *Judge B — Harm and Liberty (Mill):* Utilitarianism, On Liberty, Considerations on Representative Government.
  3. *Judge C — Power and Responsibility (Arendt):* The Human Condition, On Violence, Eichmann in Jerusalem.

---

## 6. UI / UX & Key Features
1. **Model Strategy Selector Bar (Pre-Trial Control Panel):**
   - Clear toggle between **Unified Model (Same Gemini Model)** and **Diverse Models (Different Gemini Model per Judge)**, showing each Judge sub-agent's assigned model badge before execution.
2. **Case Library & Case Creator (Multi-Trial Support):**
   - Home screen listing available trials (starting with `TRB-JS-001`).
   - **"Create New Trial" Wizard / JSON Importer:** Allows users to define a new Charge Sheet, add 2–6 custom Advocates, and select existing Judges or create custom Judges.
3. **Courtroom Workspace:**
   - **Tab 1 — Charge Sheet & Rules:** Clean legal-style brief displaying agreed facts, open questions, and evidence boundaries.
   - **Tab 2 — Advocate Sub-Agents & Arguments:** Cards showing each advocate's persona/constraints, real-time execution status (Queued / Running / Rate-Limit Waiting / Done), and side-by-side structured arguments.
   - **Tab 3 — The Bench (Independent Sub-Agent Verdicts):** Unlocked after advocates finish. Displays separate, unmerged verdict cards for each Judge sub-agent showing their **Model Badge**, final verdict badge (`JUSTIFIED` / `NOT JUSTIFIED`), core principle, reasoning, objection rebuttal, and pivotal doubt.
4. **Aesthetic Direction:**
   - Editorial, solemn, modern judicial aesthetic (dark slate/charcoal, parchment off-white, muted gold/crimson accents, crisp serif headings paired with clean sans-serif UI).
5. **Export & Replay:**
   - Export the full trial transcript, model configuration, and separate verdicts as Markdown or JSON, or re-run the same case under the other model strategy to compare outcomes.

---

## 7. Tech Stack Suggestions
- **Frontend:** Next.js (App Router) or React + TypeScript + Tailwind CSS + Shadcn UI.
- **AI Integration:** `@google/genai` SDK using `responseMimeType: "application/json"` and `responseSchema` for guaranteed structured outputs from each sub-agent, plus a rate-limit queue manager tailored for Gemini Free Tier RPM/TPM limits.
- **Storage:** LocalStorage / SQLite / Supabase for persisting custom cases, API key settings, and saved trial runs[cite: 1].
