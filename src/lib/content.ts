// Live site content: code defaults (lib/content-registry.ts) with the edits saved in /admin on top.
// Server only (it reads SQLite). Pages are still prerendered; saving in the admin revalidates them.
import { db } from "@/lib/db";
import { CONTENT_KEYS, DEFAULTS, REGISTRY, type Content, type ContentKey } from "@/lib/content-registry";

db.exec(`
  CREATE TABLE IF NOT EXISTS content_docs (
    key TEXT PRIMARY KEY, json TEXT NOT NULL, updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS content_revisions (
    id INTEGER PRIMARY KEY AUTOINCREMENT, key TEXT NOT NULL, json TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now')), note TEXT
  );
  CREATE INDEX IF NOT EXISTS content_revisions_key ON content_revisions(key, id);
`);

type Json = unknown;
const isObj = (v: Json): v is Record<string, Json> => !!v && typeof v === "object" && !Array.isArray(v);

/** Saved edit over the code default: objects merge by key; lists of records merge item by item on their key. */
function merge(key: ContentKey, def: Json, saved: Json): Json {
  const itemKey = REGISTRY[key].itemKey;
  if (Array.isArray(def) && Array.isArray(saved) && itemKey) {
    const byKey = new Map(def.filter(isObj).map((d) => [d[itemKey], d]));
    return saved.map((s) => (isObj(s) && isObj(byKey.get(s[itemKey])) ? { ...(byKey.get(s[itemKey]) as object), ...s } : s));
  }
  if (isObj(def) && isObj(saved)) {
    const out: Record<string, Json> = { ...def };
    for (const [k, v] of Object.entries(saved)) out[k] = isObj(def[k]) && isObj(v) ? merge(key, def[k], v) : v;
    return out;
  }
  return saved;
}

const g = globalThis as unknown as { __content?: { version: number; data: Content; defaults: unknown }; __contentVersion?: number };
g.__contentVersion ??= 1;

/** The whole live content (cached in memory until the next save). */
export function content(): Content {
  // Also rebuilt when the code defaults change (dev reloads keep globalThis alive).
  if (g.__content && g.__content.version === g.__contentVersion && g.__content.defaults === DEFAULTS) return g.__content.data;
  const rows = db.prepare("SELECT key, json FROM content_docs").all() as { key: string; json: string }[];
  const data = { ...DEFAULTS } as Record<string, Json>;
  for (const r of rows) {
    if (!(r.key in REGISTRY)) continue;
    try {
      data[r.key] = merge(r.key as ContentKey, (DEFAULTS as Record<string, Json>)[r.key], JSON.parse(r.json));
    } catch {}
  }
  g.__content = { version: g.__contentVersion!, data: data as Content, defaults: DEFAULTS };
  return g.__content.data;
}

/** Changes whenever content is saved (the AI rebuilds its knowledge when this moves). */
export const contentVersion = () => g.__contentVersion!;

export function isEdited(key: ContentKey) {
  return !!db.prepare("SELECT 1 FROM content_docs WHERE key = ?").get(key);
}

export function editedKeys(): { key: ContentKey; updated_at: string }[] {
  return db.prepare("SELECT key, updated_at FROM content_docs ORDER BY updated_at DESC").all() as { key: ContentKey; updated_at: string }[];
}

/** Save a document. The value it replaces goes into the history first, so any save can be undone. */
export function saveContent(key: ContentKey, value: Json, note = "") {
  const tx = db.transaction(() => {
    const before = JSON.stringify(content()[key]);
    db.prepare("INSERT INTO content_revisions (key, json, note) VALUES (?, ?, ?)").run(key, before, note || "Before edit");
    db.prepare(
      "INSERT INTO content_docs (key, json, updated_at) VALUES (?, ?, datetime('now')) ON CONFLICT(key) DO UPDATE SET json = excluded.json, updated_at = excluded.updated_at",
    ).run(key, JSON.stringify(value));
    // keep the last 50 versions of each document
    db.prepare("DELETE FROM content_revisions WHERE key = ? AND id NOT IN (SELECT id FROM content_revisions WHERE key = ? ORDER BY id DESC LIMIT 50)").run(key, key);
  });
  tx();
  g.__contentVersion!++;
}

/** Go back to the code default (the current value is kept in the history). */
export function resetContent(key: ContentKey) {
  const before = JSON.stringify(content()[key]);
  db.prepare("INSERT INTO content_revisions (key, json, note) VALUES (?, ?, 'Before reset to default')").run(key, before);
  db.prepare("DELETE FROM content_docs WHERE key = ?").run(key);
  g.__contentVersion!++;
}

export function revisions(key: ContentKey) {
  return db.prepare("SELECT id, created_at, note, length(json) AS size FROM content_revisions WHERE key = ? ORDER BY id DESC LIMIT 50").all(key) as {
    id: number; created_at: string; note: string; size: number;
  }[];
}

export function restoreRevision(key: ContentKey, id: number) {
  const r = db.prepare("SELECT json FROM content_revisions WHERE key = ? AND id = ?").get(key, id) as { json: string } | undefined;
  if (!r) return false;
  saveContent(key, JSON.parse(r.json), `Before restoring version #${id}`);
  return true;
}

export { CONTENT_KEYS, DEFAULTS, REGISTRY };
export const isContentKeyServer = (k: string): k is ContentKey => Object.prototype.hasOwnProperty.call(REGISTRY, k);
export type { Content, ContentKey };

/** Newest admin edit to any content document (ISO, UTC), or "" if none. */
export function lastContentEdit(): string {
  const r = db.prepare("SELECT MAX(updated_at) AS at FROM content_docs").get() as { at: string | null } | undefined;
  return r?.at ? new Date(r.at.replace(" ", "T") + "Z").toISOString() : "";
}
