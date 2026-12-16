import type { Db } from "./db.ts";
import type { Trial } from "./types.ts";

export function getTrial(db: Db, keyId: number, id: string): Trial | undefined {
  const t = db.prepare("SELECT * FROM trials WHERE id = ? AND key_id = ?").get(id, keyId) as any;
  if (!t) return undefined;
  const roles = db.prepare("SELECT * FROM outputs WHERE trial_id = ? ORDER BY position").all(id) as any[];
  return {
    id: t.id,
    createdAt: t.created_at,
    status: t.status,
    model: t.model,
    case: JSON.parse(t.case_data),
    roles: roles.map((r) => ({
      role: r.role, kind: r.kind, name: r.name, side: r.side ?? undefined, status: r.status,
      output: r.data ? JSON.parse(r.data) : undefined, error: r.error ?? undefined,
    })),
  };
}

export function listTrials(db: Db, keyId: number) {
  return (db.prepare("SELECT id, created_at, status, case_data FROM trials WHERE key_id = ? ORDER BY created_at DESC")
    .all(keyId) as any[])
    .map((t) => ({ id: t.id, createdAt: t.created_at, status: t.status, title: JSON.parse(t.case_data).title }));
}

// One JSON record per attempt. keyId null means everything (operator only).
export function exportLog(db: Db, keyId: number | null): string {
  const sql = keyId === null
    ? "SELECT calls.* FROM calls ORDER BY calls.id"
    : "SELECT calls.* FROM calls JOIN trials ON trials.id = calls.trial_id WHERE trials.key_id = ? ORDER BY calls.id";
  const statement = db.prepare(sql);
  const rows = keyId === null ? statement.all() : statement.all(keyId);
  return rows.map(({ id, ...row }: any) => JSON.stringify(row) + "\n").join("");
}
