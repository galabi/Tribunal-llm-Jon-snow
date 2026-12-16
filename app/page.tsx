"use client";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import type { Trial, TrialCase } from "../lib/types.ts";
import { api } from "./client.ts";
import { CaseForm } from "./components/CaseForm.tsx";
import { CaseSheet } from "./components/CaseSheet.tsx";
import { TrialView } from "./components/TrialView.tsx";

type Summary = { id: string; createdAt: string; status: string; title: string };

export default function Home() {
  const [key, setKey] = useState("");
  const [cases, setCases] = useState<TrialCase[]>([]);
  const [caseId, setCaseId] = useState("TRB-JS-001");
  const [past, setPast] = useState<Summary[]>([]);
  const [trial, setTrial] = useState<Trial>();
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async (k: string) => {
    setCases(await api<TrialCase[]>("/api/cases", k));
    setPast(k ? await api<Summary[]>("/api/trials", k) : []);
  }, []);

  useEffect(() => {
    const saved = sessionStorage.getItem("accessKey") ?? "";
    setKey(saved);
    load(saved).catch((e) => {
      setError(e.message);
      setKey("");
      load("").catch(() => {});
    });
  }, [load]);

  // Poll while the open trial is running.
  useEffect(() => {
    if (trial?.status !== "running") return;
    const timer = setTimeout(async () => {
      try {
        const next = await api<Trial>(`/api/trials/${trial.id}`, key);
        setTrial(next);
        if (next.status !== "running") await load(key);
      } catch (e) {
        setError((e as Error).message);
        setTrial({ ...trial });
      }
    }, 1500);
    return () => clearTimeout(timer);
  }, [trial, key, load]);

  const attempt = async (action: () => Promise<void>) => {
    setError("");
    try {
      await action();
    } catch (e) {
      setError((e as Error).message);
    }
  };

  function enterKey(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = String(new FormData(event.currentTarget).get("key")).trim();
    attempt(async () => {
      await load(value);
      sessionStorage.setItem("accessKey", value);
      setKey(value);
    });
  }

  function forgetKey() {
    sessionStorage.removeItem("accessKey");
    setKey("");
    setTrial(undefined);
    setAdding(false);
    setCaseId("TRB-JS-001");
    attempt(() => load(""));
  }

  const open = (id: string) => attempt(async () => setTrial(await api<Trial>(`/api/trials/${id}`, key)));

  const start = () =>
    attempt(async () => {
      const { id } = await api<{ id: string }>("/api/trials", key, { caseId });
      setTrial(await api<Trial>(`/api/trials/${id}`, key));
      await load(key);
    });

  const download = () =>
    attempt(async () => {
      const response = await fetch("/api/log", { headers: { "x-access-key": key } });
      if (!response.ok) throw new Error("The log could not be downloaded.");
      const link = document.createElement("a");
      link.href = URL.createObjectURL(await response.blob());
      link.download = "tribunal-calls.jsonl";
      link.click();
      URL.revokeObjectURL(link.href);
    });

  const selected = cases.find((c) => c.id === caseId) ?? cases[0];

  return (
    <main>
      <header className="masthead">
        <div>
          <h1>Tribunal</h1>
          <p>Four advocates argue. Three judges rule, each alone.</p>
        </div>
        {key ? (
          <div className="row">
            <button onClick={download}>Download call log</button>
            <button onClick={forgetKey}>Forget key</button>
          </div>
        ) : (
          <form className="row" onSubmit={enterKey}>
            <input name="key" type="password" placeholder="Access key" aria-label="Access key" required />
            <button type="submit">Use key</button>
          </form>
        )}
      </header>

      <div className="row toolbar">
        <select
          aria-label="Case"
          value={selected?.id ?? ""}
          onChange={(e) => { setCaseId(e.target.value); setTrial(undefined); }}
        >
          {cases.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
        </select>
        <button className="primary" onClick={start} disabled={!key || !selected || trial?.status === "running"}>Start trial</button>
        {!key && <span className="hint">Enter an access key to run a trial.</span>}
        <span className="spacer" />
        {trial && <button onClick={() => setTrial(undefined)}>Back to charge sheet</button>}
        {key && <button onClick={() => { setAdding(!adding); setTrial(undefined); }}>{adding ? "Cancel" : "New case"}</button>}
      </div>

      {error && <p className="error" role="alert">{error}</p>}

      {past.length > 0 && (
        <details className="past">
          <summary>Past trials ({past.length})</summary>
          <ul>
            {past.map((p) => (
              <li key={p.id}>
                <button onClick={() => open(p.id)}>Open</button>
                <span>{p.title}</span>
                <span className="muted">{new Date(p.createdAt).toLocaleString()}, {p.status}</span>
              </li>
            ))}
          </ul>
        </details>
      )}

      {adding ? (
        <CaseForm
          onSave={async (input) => {
            const created = await api<TrialCase>("/api/cases", key, input);
            await load(key);
            setCaseId(created.id);
            setAdding(false);
          }}
        />
      ) : trial ? (
        <TrialView trial={trial} />
      ) : (
        selected && <CaseSheet c={selected} />
      )}
    </main>
  );
}
