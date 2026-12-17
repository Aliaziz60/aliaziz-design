// History: who did what in the admin and when (sign-ins, saves, uploads, deletes, settings).
// Append-only from the app's side; each row carries a hash of the previous one so tampering shows.
import crypto from "node:crypto";
import { db } from "@/lib/db";

db.exec(`CREATE TABLE IF NOT EXISTS audit_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  at TEXT NOT NULL DEFAULT (datetime('now')),
  action TEXT NOT NULL, target TEXT NOT NULL DEFAULT '', detail TEXT NOT NULL DEFAULT '',
  ip TEXT NOT NULL DEFAULT '', hash TEXT NOT NULL DEFAULT ''
);`);

export type AuditRow = { id: number; at: string; action: string; target: string; detail: string; ip: string; hash: string };

const rowHash = (prev: string, r: Omit<AuditRow, "id" | "hash">) =>
  crypto.createHash("sha256").update([prev, r.at, r.action, r.target, r.detail, r.ip].join("|")).digest("hex").slice(0, 24);

export function audit(action: string, target = "", detail = "", ip = "") {
  try {
    const prev = (db.prepare("SELECT hash FROM audit_log ORDER BY id DESC LIMIT 1").get() as { hash: string } | undefined)?.hash ?? "";
    const at = new Date().toISOString().slice(0, 19).replace("T", " ");
    db.prepare("INSERT INTO audit_log (at, action, target, detail, ip, hash) VALUES (?, ?, ?, ?, ?, ?)").run(
      at, action, target.slice(0, 200), detail.slice(0, 500), ip, rowHash(prev, { at, action, target, detail: detail.slice(0, 500), ip }),
    );
  } catch {}
}

export function auditRows(opts: { q?: string; action?: string; limit?: number } = {}) {
  const where: string[] = [];
  const args: unknown[] = [];
  if (opts.q) { where.push("(target LIKE ? OR detail LIKE ?)"); args.push(`%${opts.q}%`, `%${opts.q}%`); }
  if (opts.action) { where.push("action = ?"); args.push(opts.action); }
  const sql = `SELECT * FROM audit_log ${where.length ? `WHERE ${where.join(" AND ")}` : ""} ORDER BY id DESC LIMIT ?`;
  return db.prepare(sql).all(...args, opts.limit ?? 200) as AuditRow[];
}

export const auditCount = () => (db.prepare("SELECT count(*) AS n FROM audit_log").get() as { n: number }).n;
export const auditActions = () => (db.prepare("SELECT DISTINCT action FROM audit_log ORDER BY action").all() as { action: string }[]).map((r) => r.action);

/** Re-checks the hash chain; returns the first broken row id, or 0 when intact. */
export function verifyAudit(): number {
  let prev = "";
  for (const r of db.prepare("SELECT * FROM audit_log ORDER BY id").iterate() as Iterable<AuditRow>) {
    if (rowHash(prev, r) !== r.hash) return r.id;
    prev = r.hash;
  }
  return 0;
}
