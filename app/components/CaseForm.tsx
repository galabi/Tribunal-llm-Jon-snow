"use client";
import { useState, type FormEvent } from "react";
import { PROFILE_FIELDS } from "../../lib/types.ts";

const SIDES = ["defense", "defense", "prosecution", "prosecution"] as const;

const lines = (value: string) => value.split("\n").map((l) => l.trim()).filter(Boolean);

export function CaseForm({ onSave }: { onSave: (input: unknown) => Promise<void> }) {
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const get = (name: string) => String(form.get(name) ?? "");
    setError("");
    try {
      await onSave({
        title: get("title"), sourceMaterial: get("sourceMaterial"), defendant: get("defendant"),
        subject: get("subject"), question: get("question"),
        agreedFacts: lines(get("agreedFacts")),
        openQuestions: lines(get("openQuestions")).map((question) => ({ question })),
        advocates: SIDES.map((side, i) => ({
          side,
          name: get(`${i}.name`),
          ...Object.fromEntries(PROFILE_FIELDS.map((f) => [f, get(`${i}.${f}`)])),
        })),
      });
    } catch (e) {
      setError((e as Error).message);
    }
  }

  const input = (name: string, label: string) => <label>{label}<input name={name} /></label>;
  const area = (name: string, label: string) => <label>{label}<textarea name={name} rows={3} /></label>;

  return (
    <form onSubmit={submit} className="case">
      <h2>New case</h2>
      {input("title", "Title")}
      {input("sourceMaterial", "Source material")}
      {input("defendant", "Defendant")}
      {input("subject", "Subject of the act")}
      {area("question", "Exact question")}
      {area("agreedFacts", "Agreed facts, one per line")}
      {area("openQuestions", "Open questions, one per line")}
      <div className="pairs">
        {SIDES.map((side, i) => (
          <fieldset key={i} className={side}>
            <legend>{side === "defense" ? "Defense" : "Prosecution"} {(i % 2) + 1}</legend>
            {input(`${i}.name`, "Name")}
            {area(`${i}.task`, "Task: what this advocate argues")}
            <details>
              <summary>More (optional)</summary>
              {PROFILE_FIELDS.filter((f) => f !== "task").map((f) => (
                <label key={f}>{f.replace(/[A-Z]/g, (c) => " " + c.toLowerCase())}<textarea name={`${i}.${f}`} rows={2} /></label>
              ))}
            </details>
          </fieldset>
        ))}
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      <p><button type="submit" className="primary">Save case</button></p>
    </form>
  );
}
