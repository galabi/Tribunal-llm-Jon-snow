// The one database handle of the running server. Kept on globalThis so dev reloads reuse it.
import { loadConfig } from "./config.ts";
import { failInterruptedTrials, openDatabase, type Db } from "./db.ts";
import { geminiClient } from "./gemini.ts";
import { ensureKeys } from "./keys.ts";
import { createPacer, type Pacer } from "./pacer.ts";
import type { Deps } from "./api.ts";

const shared = globalThis as typeof globalThis & { tribunalDb?: Db; tribunalPacer?: Pacer };

export function deps(): Deps {
  if (!shared.tribunalDb) {
    const db = openDatabase(loadConfig().databasePath);
    failInterruptedTrials(db);
    const created = ensureKeys(db);
    // The keys themselves are never written to the server output.
    if (created) console.log(`Created ${created} access keys. List them with: npm run keys`);
    shared.tribunalDb = db;
  }
  shared.tribunalPacer ??= createPacer(loadConfig().requestsPerMinute);
  return { pace: shared.tribunalPacer, db: shared.tribunalDb, env: process.env, makeClient: geminiClient };
}
