import type { Argument, RoleResult, Ruling, Status, Trial } from "../../lib/types.ts";
import { CaseSheet, SIDE_NAMES } from "./CaseSheet.tsx";
import { judgeTitle } from "./judge.ts";

const STATUS: Record<Status, string> = {
  queued: "Queued", running: "Running", waiting: "Waiting for the model", done: "Done", failed: "Failed",
};

function Ruled({ r, model }: { r: RoleResult; model: string }) {
  const { title, byline } = judgeTitle(r.name);
  if (r.status === "failed") {
    return (
      <article className="void">
        <h3>{title}</h3>
        <div className="judge-of">{byline}</div>
        <strong>Failed. There is no verdict here.</strong>
        <p className="muted">{r.error}</p>
      </article>
    );
  }
  const o = r.output as Ruling;
  return (
    <article className="seat-ruling">
      <h3>{title}</h3>
      <div className="judge-of">{byline}</div>
      <div className={`verdict ${o.verdict === "JUSTIFIED" ? "yes" : "no"}`}>{o.verdict}</div>
      <p>{o.principle}</p>
      <details>
        <summary>Read the ruling</summary>
        <h4>Reasons</h4>
        <ol>{o.reasons.map((x, i) => <li key={i}>{x}</li>)}</ol>
        <h4>Strongest objection</h4>
        <p>{o.objection}</p>
        <h4>Answer</h4>
        <p>{o.answer}</p>
        <h4>What would change this verdict</h4>
        <p>{o.doubt}</p>
      </details>
      <footer>Model: {model}</footer>
    </article>
  );
}

function ArgumentBrief({ r }: { r: RoleResult }) {
  const o = r.output as Argument | undefined;
  if (r.status === "failed") {
    return (
      <article className="void">
        <h3>{r.name}</h3>
        <strong>Failed. There is no argument here.</strong>
        <p className="muted">{r.error}</p>
      </article>
    );
  }
  return (
    <article className="brief">
      <h4>{r.name}</h4>
      {!o ? <div className={`state ${r.status}`}>{STATUS[r.status]}</div> : (
        <>
          <p className="position">{o.position}</p>
          <details>
            <summary>Full argument</summary>
            <ol>{o.points.map((x, i) => <li key={i}>{x}</li>)}</ol>
            <p><strong>Strongest point against:</strong> {o.objection}</p>
            <p><strong>Answer:</strong> {o.answer}</p>
            <p><strong>Doubt:</strong> {o.doubt}</p>
            <blockquote>{o.closing}</blockquote>
          </details>
        </>
      )}
    </article>
  );
}

function Seat({ r }: { r: RoleResult }) {
  const judge = r.kind === "judge";
  return (
    <div className={`seat ${judge ? "judge" : r.side}`}>
      <h4>{judge ? judgeTitle(r.name).title : r.name}</h4>
      <div className={`state ${r.status}`}>{STATUS[r.status]}</div>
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
        <h2>{ready ? "Verdicts" : "The court is sitting"}</h2>
        <p className="question">{trial.case.question}</p>
        {ready ? (
          <div className="dais">
            <div className="bench">{judges.map((r) => <Ruled key={r.role} r={r} model={trial.model} />)}</div>
          </div>
        ) : (
          <div className="seats" aria-live="polite">
            {[...judges, ...advocates].map((r) => <Seat key={r.role} r={r} />)}
          </div>
        )}
      </section>
      <section>
        <h2>Arguments</h2>
        <div className="sides">
          {(["defense", "prosecution"] as const).map((side) => (
            <div className={`side ${side}`} key={side}>
              <h3>{SIDE_NAMES[side]}</h3>
              {advocates.filter((r) => r.side === side).map((r) => <ArgumentBrief key={r.role} r={r} />)}
            </div>
          ))}
        </div>
      </section>
      <CaseSheet c={trial.case} />
    </>
  );
}
