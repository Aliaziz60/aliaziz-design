// The index behind ⌘K: admin screens, every content document, list item and text field,
// media files and enquiries. Each hit links to the exact editor (and field, via ?focus=).
import { CONTENT_KEYS, content, REGISTRY } from "@/lib/content";
import { db } from "@/lib/db";
import { listMedia } from "@/lib/media";

export type Hit = { title: string; sub?: string; href: string; group: string };

const SCREENS: Hit[] = [
  ["Dashboard", "/admin/"], ["Pages & content", "/admin/content/"], ["Media", "/admin/media/"], ["Tracking", "/admin/tracking/"],
  ["SEO & AI search", "/admin/seo/"], ["Pipeline (applications & outreach)", "/admin/pipeline/"], ["Enquiries", "/admin/leads/"], ["AI chat & costs", "/admin/chat/"], ["History", "/admin/history/"], ["Settings", "/admin/settings/"],
].map(([title, href]) => ({ title, href, group: "Screens" }));

const strip = (s: string) => s.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

/** Every text value with its path, e.g. ["approach.2", "Ran user interviews…"]. */
function texts(v: unknown, path = ""): [string, string][] {
  if (typeof v === "string") return [[path, v]];
  if (Array.isArray(v)) return v.flatMap((x, i) => texts(x, path ? `${path}.${i}` : String(i)));
  if (v && typeof v === "object") return Object.entries(v).flatMap(([k, x]) => texts(x, path ? `${path}.${k}` : k));
  return [];
}

export function search(q: string): Hit[] {
  const needle = q.trim().toLowerCase();
  if (!needle) return SCREENS;
  const hits: (Hit & { score: number })[] = [];
  const add = (h: Hit, hay: string, boost = 0) => {
    const i = hay.toLowerCase().indexOf(needle);
    if (i >= 0) hits.push({ ...h, score: boost + (i === 0 ? 3 : 0) - Math.min(hay.length, 400) / 400 });
  };
  for (const s of SCREENS) add(s, s.title, 5);
  const c = content();
  for (const key of CONTENT_KEYS) {
    const meta = REGISTRY[key];
    add({ title: meta.label, sub: meta.help, href: `/admin/content/${key}/`, group: "Content" }, `${meta.label} ${meta.help}`, 4);
    const v = c[key] as unknown;
    if (Array.isArray(v) && (meta.itemKey || meta.itemTitle)) {
      v.forEach((it, i) => {
        const o = (it ?? {}) as Record<string, unknown>;
        const title = String(o[meta.itemTitle ?? meta.itemKey ?? ""] ?? `Item ${i + 1}`);
        add({ title, sub: meta.label, href: `/admin/content/${key}/${i}/`, group: meta.label }, title, 3);
        for (const [p, t] of texts(o)) {
          const plain = strip(t);
          const at = plain.toLowerCase().indexOf(needle);
          if (at >= 0 && plain !== title) hits.push({ title: `${title} · ${p.split(".")[0]}`, sub: `…${plain.slice(Math.max(0, at - 30), at + 70)}…`, href: `/admin/content/${key}/${i}/?focus=${encodeURIComponent(p)}`, group: "Text", score: 0.5 });
        }
      });
    } else {
      for (const [p, t] of texts(v)) {
        const plain = strip(t);
        const at = plain.toLowerCase().indexOf(needle);
        if (at >= 0) hits.push({ title: `${meta.label} · ${p.split(".")[0]}`, sub: plain.slice(Math.max(0, at - 30), at + 80), href: `/admin/content/${key}/?focus=${encodeURIComponent(p)}`, group: "Text", score: 1 });
      }
    }
  }
  for (const m of listMedia()) add({ title: m.name, sub: m.path, href: `/admin/media/?q=${encodeURIComponent(m.name)}`, group: "Media" }, m.path, 0.5);
  const leads = db.prepare("SELECT id, name, email, company, created_at FROM messages WHERE name LIKE ? OR email LIKE ? OR company LIKE ? OR message LIKE ? ORDER BY id DESC LIMIT 8").all(...Array(4).fill(`%${q.trim()}%`)) as { id: number; name: string; email: string; company: string | null; created_at: string }[];
  for (const l of leads) hits.push({ title: `${l.name}${l.company ? ` · ${l.company}` : ""}`, sub: `${l.email} · ${l.created_at.slice(0, 10)}`, href: `/admin/leads/?id=${l.id}`, group: "Enquiries", score: 2 });
  const order = ["Screens", "Content", "Enquiries"];
  return hits
    .sort((a, b) => b.score - a.score)
    .slice(0, 40)
    .sort((a, b) => (order.indexOf(a.group) + 1 || 9) - (order.indexOf(b.group) + 1 || 9))
    .map((h) => ({ title: h.title, sub: h.sub, href: h.href, group: h.group }));
}
