import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";

// One SQLite file for contact messages and anonymous chat logs.
// On the VPS set DATA_DIR to a folder outside the deploy directory so deploys don't wipe it.
const dir = process.env.DATA_DIR ?? path.join(process.cwd(), "data");
fs.mkdirSync(dir, { recursive: true });

const g = globalThis as unknown as { __db?: Database.Database };
export const db =
  g.__db ??
  (() => {
    const d = new Database(path.join(dir, "site.db"));
    d.pragma("journal_mode = WAL");
    d.exec(`
      CREATE TABLE IF NOT EXISTS messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        name TEXT NOT NULL, email TEXT NOT NULL, company TEXT, type TEXT, message TEXT NOT NULL,
        ip_hash TEXT, emailed INTEGER NOT NULL DEFAULT 0
      );
      CREATE TABLE IF NOT EXISTS chat_log (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        question TEXT NOT NULL, answer TEXT, input_tokens INTEGER, output_tokens INTEGER,
        cache_read_tokens INTEGER, stop_reason TEXT
      );
      CREATE TABLE IF NOT EXISTS usage_daily (
        day TEXT PRIMARY KEY, cost_usd REAL NOT NULL DEFAULT 0, requests INTEGER NOT NULL DEFAULT 0
      );
    `);
    return d;
  })();
g.__db = db;
// Tables added later: created here too, so a long-running process picks them up.
db.exec(`CREATE TABLE IF NOT EXISTS answer_cache (
  key TEXT PRIMARY KEY, answer TEXT NOT NULL, created_at INTEGER NOT NULL, hits INTEGER NOT NULL DEFAULT 0
);`);
