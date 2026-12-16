import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { DatabaseSync } from "node:sqlite";
import seed from "../seed/trb-js-001.json" with { type: "json" };

export type Db = DatabaseSync;

const SCHEMA = `
CREATE TABLE IF NOT EXISTS access_keys (
  id INTEGER PRIMARY KEY, key TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL, revoked_at TEXT);
CREATE TABLE IF NOT EXISTS cases (
  id TEXT PRIMARY KEY, key_id INTEGER REFERENCES access_keys(id), data TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS trials (
  id TEXT PRIMARY KEY, key_id INTEGER NOT NULL, created_at TEXT NOT NULL,
  status TEXT NOT NULL, model TEXT NOT NULL, case_data TEXT NOT NULL);
CREATE UNIQUE INDEX IF NOT EXISTS one_running_trial ON trials(key_id) WHERE status = 'running';
CREATE TABLE IF NOT EXISTS outputs (
  trial_id TEXT NOT NULL REFERENCES trials(id), role TEXT NOT NULL, position INTEGER NOT NULL,
  kind TEXT NOT NULL, name TEXT NOT NULL, side TEXT, status TEXT NOT NULL,
  data TEXT, error TEXT, PRIMARY KEY (trial_id, role));
CREATE TABLE IF NOT EXISTS calls (
  id INTEGER PRIMARY KEY, trial_id TEXT NOT NULL, role TEXT NOT NULL, attempt INTEGER NOT NULL,
  model TEXT NOT NULL, prompt_version TEXT NOT NULL, outcome TEXT NOT NULL, verdict TEXT,
  input_tokens INTEGER NOT NULL, output_tokens INTEGER NOT NULL, cost REAL NOT NULL,
  started_at TEXT NOT NULL, duration_ms INTEGER NOT NULL, error TEXT);
`;

export function openDatabase(path: string): Db {
  if (path !== ":memory:") mkdirSync(dirname(path), { recursive: true });
  const db = new DatabaseSync(path);
  db.exec("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;");
  db.exec(SCHEMA);
  // The built-in case has no owner and is rewritten from the seed file, so it cannot drift.
  db.prepare(
    "INSERT INTO cases (id, key_id, data) VALUES (?, NULL, ?) ON CONFLICT(id) DO UPDATE SET data = excluded.data",
  ).run(seed.id, JSON.stringify(seed));
  return db;
}

// Called once when the server starts. A trial still "running" then was cut off by a restart.
export function failInterruptedTrials(db: Db) {
  db.prepare(
    `UPDATE outputs SET status = 'failed', error = 'The server restarted during the trial.'
     WHERE status NOT IN ('done', 'failed') AND trial_id IN (SELECT id FROM trials WHERE status = 'running')`,
  ).run();
  db.prepare("UPDATE trials SET status = 'failed' WHERE status = 'running'").run();
}
