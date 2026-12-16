// Operator export of every logged call: npm run export-log > calls.jsonl
import { loadConfig } from "../lib/config.ts";
import { openDatabase } from "../lib/db.ts";
import { exportLog } from "../lib/trials.ts";

process.stdout.write(exportLog(openDatabase(loadConfig().databasePath), null));
