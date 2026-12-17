// Sends each enquiry to LeadShape (leadshape.app), signed as a server relay so LeadShape trusts the
// visitor's IP and page. Settings come from the environment on the VPS:
//   LEADSHAPE_KEY          the website key of the "Ali Aziz" company in LeadShape (required)
//   LEADSHAPE_RELAY_SECRET the relay key from the same screen (optional, recommended)
//   LEADSHAPE_URL          defaults to https://leadshape.app
import crypto from "node:crypto";
import { db } from "@/lib/db";

// Columns added for attribution and the LeadShape hand-off.
const cols = new Set((db.prepare("PRAGMA table_info(messages)").all() as { name: string }[]).map((c) => c.name));
for (const [c, def] of [["attribution", "TEXT"], ["page", "TEXT"], ["channel", "TEXT"], ["leadshape_status", "TEXT"], ["leadshape_error", "TEXT"], ["leadshape_at", "TEXT"]] as const) {
  if (!cols.has(c)) db.exec(`ALTER TABLE messages ADD COLUMN ${c} ${def}`);
}

export const leadshapeConfigured = () => !!process.env.LEADSHAPE_KEY;
export const leadshapeSigned = () => !!process.env.LEADSHAPE_RELAY_SECRET;
const base = () => (process.env.LEADSHAPE_URL ?? "https://leadshape.app").replace(/\/$/, "");

type Touch = Record<string, string | undefined>;
export type Attribution = { first?: Touch; last?: Touch; page?: string };

const TYPE_LABEL: Record<string, string> = { call: "Call booked", fulltime: "Full-time role", contract: "Contract role", project: "Project", sprint: "Design sprint", other: "Other" };

/** LeadShape's channel from where the visitor came from (last campaign touch, else first touch). */
export function channelOf(a: Attribution | null): string {
  const t = { ...(a?.first ?? {}), ...(a?.last ?? {}) };
  const src = `${t.utm_source ?? ""} ${t.utm_medium ?? ""}`.toLowerCase();
  const ref = (t.referrer ?? "").toLowerCase();
  if (t.gclid || t.gbraid || t.wbraid || (/google/.test(src) && /cpc|ppc|paid|ads?/.test(src))) return "google_ad";
  if (t.li_fat_id || /linkedin/.test(src) || /linkedin\.com|lnkd\.in/.test(ref)) return "linkedin";
  if (t.fbclid || /facebook|fb\b|meta/.test(src) || /facebook\.com/.test(ref)) return "facebook";
  if (/instagram|\big\b/.test(src) || /instagram\.com/.test(ref)) return "instagram";
  if (/email|newsletter/.test(src)) return "email";
  if (ref && !/google\.|bing\.|duckduckgo\.|chatgpt\.com|perplexity\.ai/.test(ref)) return "referral";
  return "website";
}

/** One readable line: "google / cpc · campaign X · landed /work/ · from linkedin.com". */
export function describe(a: Attribution | null): string {
  if (!a) return "";
  const t = { ...(a.first ?? {}), ...(a.last ?? {}) };
  return [
    t.utm_source && `${t.utm_source}${t.utm_medium ? ` / ${t.utm_medium}` : ""}`,
    t.utm_campaign && `campaign ${t.utm_campaign}`,
    t.utm_term && `term ${t.utm_term}`,
    t.gclid && "Google Ads click",
    t.li_fat_id && "LinkedIn Ads click",
    t.fbclid && "Meta click",
    t.referrer && `from ${t.referrer.replace(/^https?:\/\//, "").split("/")[0]}`,
    a.first?.landing && `landed ${a.first.landing}${a.first.at ? ` on ${a.first.at}` : ""}`,
    a.page && `sent from ${a.page}`,
  ]
    .filter(Boolean)
    .join(" · ");
}

type Row = { id: number; name: string; email: string; company: string | null; type: string | null; message: string; attribution: string | null; page: string | null };

/** Sends one stored message to LeadShape and records the result on the row. */
export async function sendToLeadShape(id: number, clientIp = ""): Promise<{ ok: boolean; error?: string }> {
  const row = db.prepare("SELECT id, name, email, company, type, message, attribution, page FROM messages WHERE id = ?").get(id) as Row | undefined;
  if (!row) return { ok: false, error: "Message not found." };
  const mark = (status: string, error = "") => db.prepare("UPDATE messages SET leadshape_status = ?, leadshape_error = ?, leadshape_at = datetime('now') WHERE id = ?").run(status, error.slice(0, 300), id);
  const key = process.env.LEADSHAPE_KEY;
  if (!key) {
    mark("not-configured");
    return { ok: false, error: "LeadShape isn't connected yet (no LEADSHAPE_KEY)." };
  }
  let a: Attribution | null = null;
  try {
    a = row.attribution ? JSON.parse(row.attribution) : null;
  } catch {}
  const how = describe(a);
  const body = JSON.stringify({
    name: row.name,
    email: row.email,
    company: row.company ?? "",
    service: TYPE_LABEL[row.type ?? ""] ?? row.type ?? "",
    channel: channelOf(a),
    source: `aliaziz.design${how ? ` · ${how}` : ""}`.slice(0, 300),
    message: row.message,
    kind: "contact",
  });
  const headers: Record<string, string> = { "Content-Type": "application/json", "X-LeadShape-Key": key, "User-Agent": "aliaziz.design" };
  const secret = process.env.LEADSHAPE_RELAY_SECRET;
  if (secret) {
    const t = Math.floor(Date.now() / 1000);
    headers["X-LeadShape-Signature"] = `t=${t},v1=${crypto.createHmac("sha256", secret).update(`${t}.${body}`).digest("hex")}`;
    if (clientIp) headers["X-LeadShape-Client-IP"] = clientIp;
    headers["X-LeadShape-Page"] = `aliaziz.design${row.page ?? a?.page ?? "/contact/"}`;
  }
  try {
    const r = await fetch(`${base()}/api/v1/leads`, { method: "POST", headers, body, signal: AbortSignal.timeout(10000) });
    const d = (await r.json().catch(() => ({}))) as { ok?: boolean; error?: string };
    if (r.ok && d.ok !== false) {
      mark("sent");
      return { ok: true };
    }
    const err = d.error ?? `HTTP ${r.status}`;
    mark("failed", err);
    return { ok: false, error: err };
  } catch (e) {
    mark("failed", (e as Error).message);
    return { ok: false, error: (e as Error).message };
  }
}
