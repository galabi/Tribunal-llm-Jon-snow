import { randomBytes } from "node:crypto";
import type { Db } from "./db.ts";

export const KEY_COUNT = 5;

// Creates the list on first start only. Revoked keys count, so revoking never creates new ones.
export function ensureKeys(db: Db, count = KEY_COUNT): number {
  const { n } = db.prepare("SELECT COUNT(*) AS n FROM access_keys").get() as { n: number };
  if (n > 0) return 0;
  const insert = db.prepare("INSERT INTO access_keys (key, created_at) VALUES (?, ?)");
  for (let i = 0; i < count; i++) insert.run(`trb_${randomBytes(18).toString("base64url")}`, new Date().toISOString());
  return count;
}

export function listKeys(db: Db) {
  return db.prepare("SELECT id, key, created_at, revoked_at FROM access_keys ORDER BY id").all() as
    { id: number; key: string; created_at: string; revoked_at: string | null }[];
}

export function revokeKey(db: Db, id: number): boolean {
  return db.prepare("UPDATE access_keys SET revoked_at = ? WHERE id = ? AND revoked_at IS NULL")
    .run(new Date().toISOString(), id).changes > 0;
}

export function findKey(db: Db, key: string | null): number | null {
  if (!key) return null;
  const row = db.prepare("SELECT id FROM access_keys WHERE key = ? AND revoked_at IS NULL").get(key) as
    { id: number } | undefined;
  return row?.id ?? null;
}
