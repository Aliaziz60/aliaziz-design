// Extra answers for the site AI, added from real visitor questions (daily review; facts come only from approved sources).
// Server only. Rows are written straight to SQLite, so the chat route checks stamp() to know when to rebuild its knowledge.
import { db } from "@/lib/db";

db.exec(`
  CREATE TABLE IF NOT EXISTS assistant_notes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    topic TEXT NOT NULL,
    answer TEXT NOT NULL,
    source TEXT,
    active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

/** Changes whenever a note is added, edited or switched off. */
export function notesStamp(): string {
  const r = db.prepare("SELECT COUNT(*) AS n, MAX(updated_at) AS at FROM assistant_notes").get() as { n: number; at: string | null };
  return `${r.n}|${r.at ?? ""}`;
}

export function activeNotes(): { topic: string; answer: string }[] {
  return db.prepare("SELECT topic, answer FROM assistant_notes WHERE active = 1 ORDER BY id").all() as { topic: string; answer: string }[];
}
