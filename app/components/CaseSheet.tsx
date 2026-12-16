import type { Advocate, Side, TrialCase } from "../../lib/types.ts";

const LABELS: Record<string, string> = {
  task: "Task", background: "Background", values: "Values", keyEvidence: "Key evidence to stress",
  howToArgue: "How to argue", mustAdmit: "Must admit", blindSpots: "Blind spots", tone: "Tone", mustNot: "Must not",
};
export const SIDE_NAMES: Record<Side, string> = { defense: "For the defense", prosecution: "For the prosecution" };

function Profile({ a }: { a: Advocate }) {
  return (
    <div className="brief">
      <h4>{a.name}</h4>
      {a.archetype && <div className="muted">{a.archetype}</div>}
      <details>
        <summary>Profile</summary>
        {Object.entries(LABELS).map(([field, label]) => {
          const value = a[field as keyof Advocate];
          return value ? <p key={field}><strong>{label}:</strong> {value}</p> : null;
        })}
      </details>
    </div>
  );
}

export function CaseSheet({ c }: { c: TrialCase }) {
  return (
    <section>
      <h2>{c.title}</h2>
      <p className="question">{c.question}</p>
      <dl className="parties">
        <div><dt>Defendant</dt><dd>{c.defendant}</dd></div>
        <div><dt>Subject of the act</dt><dd>{c.subject}</dd></div>
        <div><dt>Source</dt><dd>{c.sourceMaterial}</dd></div>
      </dl>
      <div className="sheet">
        <div>
          <h3>Agreed facts</h3>
          {c.whatHappened && <p>{c.whatHappened}</p>}
          <ol className="facts">{c.agreedFacts.map((f) => <li key={f}>{f}</li>)}</ol>
          <h3>Rules of evidence</h3>
          <ul>{[...c.evidenceRules, ...c.disallowedEvidence].map((r) => <li key={r}>{r}</li>)}</ul>
        </div>
        <div>
          <h3>Open questions</h3>
          <dl className="open">
            {c.openQuestions.map((q) => <div key={q.question}><dt>{q.category}</dt><dd>{q.question}</dd></div>)}
          </dl>
        </div>
      </div>
      <section className="sides">
        {(["defense", "prosecution"] as const).map((side) => (
          <div className={`side ${side}`} key={side}>
            <h3>{SIDE_NAMES[side]}</h3>
            {c.advocates.filter((a) => a.side === side).map((a) => <Profile key={a.name} a={a} />)}
          </div>
        ))}
      </section>
    </section>
  );
}
