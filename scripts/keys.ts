// Operator commands: npm run keys, npm run keys -- revoke <id>
import { loadConfig } from "../lib/config.ts";
import { openDatabase } from "../lib/db.ts";
import { ensureKeys, listKeys, revokeKey } from "../lib/keys.ts";

const db = openDatabase(loadConfig().databasePath);
ensureKeys(db);
const [command, id] = process.argv.slice(2);
if (command === "revoke") {
  console.log(revokeKey(db, Number(id)) ? `Key ${id} revoked.` : `No active key with id ${id}.`);
} else {
  for (const k of listKeys(db)) console.log(`${k.id}\t${k.key}\t${k.revoked_at ? "revoked" : "active"}`);
}
