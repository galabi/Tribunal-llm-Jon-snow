import type { TrialCase } from "../../lib/types.ts";

const LABELS: Record<string, string> = {
  task: "Task", background: "Background", values: "Values", keyEvidence: "Key evidence to stress",
  howToArgue: "How to argue", mustAdmit: "Must admit", blindSpots: "Blind spots", tone: "Tone", mustNot: "Must not",
};

export function CaseSheet({ c }: { c: TrialCase }) {
  return (
    <section>
      <h2>Charge sheet: {c.title}</h2>
      <p><strong>{c.question}</strong></p>
      <p className="muted">Defendant: {c.defendant} · Subject: {c.subject}<br />Source: {c.sourceMaterial}</p>
      {c.whatHappened && <p>{c.whatHappened}</p>}
      <h3>Agreed facts</h3>
      <ul>{c.agreedFacts.map((f) => <li key={f}>{f}</li>)}</ul>
      <h3>Open questions</h3>
      <ul>{c.openQuestions.map((q) => <li key={q.question}><strong>{q.category}:</strong> {q.question}</li>)}</ul>
      <h3>Rules of evidence</h3>
      <ul>{[...c.evidenceRules, ...c.disallowedEvidence].map((r) => <li key={r}>{r}</li>)}</ul>
      <h3>Advocates</h3>
      <div className="grid">
        {c.advocates.map((a) => (
          <div className="card" key={a.name}>
            <h3>{a.name}</h3>
            <div className="muted">{a.side === "defense" ? "Defense" : "Prosecution"}{a.archetype && ` · ${a.archetype}`}</div>
            <details>
              <summary>Profile</summary>
              {Object.entries(LABELS).map(([field, label]) => {
                const value = a[field as keyof typeof a];
                return value ? <p key={field}><strong>{label}:</strong> {value}</p> : null;
              })}
            </details>
          </div>
        ))}
      </div>
    </section>
  );
}
