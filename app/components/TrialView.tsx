import type { Argument, RoleResult, Ruling, Trial } from "../../lib/types.ts";
import { CaseSheet } from "./CaseSheet.tsx";

const STATUS = { queued: "Queued", running: "Running", waiting: "Waiting (rate limit)", done: "Done", failed: "Failed" };

function Failure({ r }: { r: RoleResult }) {
  return (
    <div className="card failed">
      <h3>{r.name}</h3>
      <p><strong>Failed. There is no {r.kind === "judge" ? "verdict" : "argument"} here.</strong></p>
      <p className="muted">{r.error}</p>
    </div>
  );
}

function RulingCard({ r, model }: { r: RoleResult; model: string }) {
  if (r.status === "failed") return <Failure r={r} />;
  const o = r.output as Ruling;
  return (
    <div className="card">
      <h3>{r.name}</h3>
      <div className="muted">Model: {model}</div>
      <p><span className="verdict">{o.verdict}</span></p>
      <p><strong>Main principle:</strong> {o.principle}</p>
      <strong>Reasons</strong>
      <ol>{o.reasons.map((x, i) => <li key={i}>{x}</li>)}</ol>
      <p><strong>Strongest objection:</strong> {o.objection}</p>
      <p><strong>Answer:</strong> {o.answer}</p>
      <p><strong>Doubt:</strong> {o.doubt}</p>
    </div>
  );
}

function ArgumentCard({ r }: { r: RoleResult }) {
  if (r.status === "failed") return <Failure r={r} />;
  const o = r.output as Argument | undefined;
  return (
    <div className="card">
      <h3>{r.name}</h3>
      <div className="muted">{r.side === "defense" ? "Defense" : "Prosecution"}</div>
      {!o ? <p className="muted">{STATUS[r.status]}…</p> : (
        <>
          <p><strong>{o.position}</strong></p>
          <ol>{o.points.map((x, i) => <li key={i}>{x}</li>)}</ol>
          <p><strong>Strongest point against:</strong> {o.objection}</p>
          <p><strong>Answer:</strong> {o.answer}</p>
          <p><strong>Doubt:</strong> {o.doubt}</p>
          <p><em>{o.closing}</em></p>
        </>
      )}
    </div>
  );
}

export function TrialView({ trial }: { trial: Trial }) {
  const judges = trial.roles.filter((r) => r.kind === "judge");
  const advocates = trial.roles.filter((r) => r.kind === "advocate");
  // Verdicts appear together: nothing until all three judges have finished or failed.
  const ready = judges.every((r) => r.status === "done" || r.status === "failed");
  return (
    <>
      <section>
        <h2>{ready ? "Verdicts" : "The bench"}</h2>
        {ready ? (
          <div className="grid">{judges.map((r) => <RulingCard key={r.role} r={r} model={trial.model} />)}</div>
        ) : (
          <ul aria-live="polite">
            {trial.roles.map((r) => (
              <li key={r.role} className={r.status === "failed" ? "failed" : ""}>{r.name}: {STATUS[r.status]}</li>
            ))}
          </ul>
        )}
      </section>
      <section>
        <h2>Arguments</h2>
        <div className="grid">{advocates.map((r) => <ArgumentCard key={r.role} r={r} />)}</div>
      </section>
      <CaseSheet c={trial.case} />
    </>
  );
}
