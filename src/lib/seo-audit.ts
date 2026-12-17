// SEO · AEO · GEO health. Crawls the site's own pages (every URL in the sitemap) the way Google and
// AI crawlers see them, checks each page, then checks the site-wide signals answer engines rely on.
// Each run is stored so the dashboard can show the trend. Ported from the Shield Agro CMS audits.
import { db } from "@/lib/db";
import { allPosts, caseStudies, profile } from "@/lib/site";
import { getSetting } from "@/lib/settings";

db.exec(`CREATE TABLE IF NOT EXISTS seo_runs (
  id INTEGER PRIMARY KEY AUTOINCREMENT, at TEXT NOT NULL DEFAULT (datetime('now')),
  seo INTEGER NOT NULL, aeo INTEGER NOT NULL, geo INTEGER NOT NULL, data TEXT NOT NULL
);`);

export type PageRow = { url: string; status: number; ms: number; title: string; desc: string; words: number; schema: string[]; issues: string[]; warnings: string[]; editHref: string };
export type Check = { ok: boolean; label: string; detail: string; fix?: string; href?: string };
export type Run = { id: number; at: string; seo: number; aeo: number; geo: number; pages: PageRow[]; aeoChecks: Check[]; geoChecks: Check[]; schema: Record<string, number> };

import { AI_BOTS } from "@/lib/ai-bots";
export { AI_BOTS };

const decode = (s: string) => s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)));
const meta = (html: string, attr: string, name: string) => decode(html.match(new RegExp(`<meta[^>]+${attr}="${name}"[^>]+content="([^"]*)"`))?.[1] ?? html.match(new RegExp(`<meta[^>]+content="([^"]*)"[^>]+${attr}="${name}"`))?.[1] ?? "");

/** Which admin screen edits the copy behind a URL. */
function editorFor(path: string): string {
  const [a, b] = path.split("/").filter(Boolean);
  if (a === "work" && b) {
    const i = caseStudies.findIndex((c) => c.slug === b);
    return i >= 0 ? `/admin/content/caseStudies/${i}/` : "/admin/content/caseStudies/";
  }
  if (a === "blog" && b) {
    const i = allPosts.findIndex((p) => p.slug === b);
    return i >= 0 ? `/admin/content/posts/${i}/` : "/admin/content/posts/";
  }
  if (a === "hire") return "/admin/content/services/";
  if (a === "work") return "/admin/content/clientGroups/";
  return "/admin/content/profile/";
}

function checkPage(path: string, status: number, ms: number, html: string): PageRow {
  const issues: string[] = [];
  const warnings: string[] = [];
  const title = decode((html.match(/<title[^>]*>([\s\S]*?)<\/title>/)?.[1] ?? "").trim());
  const desc = meta(html, "name", "description");
  if (status !== 200) issues.push(`HTTP ${status}`);
  if (!title) issues.push("Missing title");
  else if (title.length > 65) warnings.push(`Title long (${title.length}/65)`);
  else if (title.length < 25) warnings.push(`Title short (${title.length})`);
  if (!desc) issues.push("Missing meta description");
  else if (desc.length > 160) warnings.push(`Description long (${desc.length}/160)`);
  else if (desc.length < 70) warnings.push(`Description short (${desc.length})`);
  const h1 = (html.match(/<h1[\s>]/g) ?? []).length;
  if (h1 !== 1) issues.push(h1 === 0 ? "No H1" : `${h1} H1s`);
  if (!/<link[^>]+rel="canonical"/.test(html)) issues.push("No canonical");
  if (!/property="og:image"/.test(html)) issues.push("No share image");
  if (!/<html[^>]+lang=/.test(html)) warnings.push("No lang attribute");
  const imgs = html.match(/<img\b[^>]*>/g) ?? [];
  const noAlt = imgs.filter((i) => !/\salt=/.test(i)).length;
  if (noAlt) issues.push(`${noAlt} image${noAlt > 1 ? "s" : ""} without alt`);
  const body = html.match(/<main[\s\S]*<\/main>/)?.[0] ?? html;
  const words = body.replace(/<(script|style|svg)[\s\S]*?<\/\1>/g, " ").replace(/<[^>]+>/g, " ").split(/\s+/).filter((w) => /\w/.test(w)).length;
  if (words < 250 && !/^\/(contact|thank-you)\//.test(path)) warnings.push(`Thin content (${words} words)`);
  const schema = [...new Set([...html.matchAll(/"@type":"([A-Za-z]+)"/g)].map((m) => m[1]))];
  const deep = /^\/(work|blog)\/[^/]+\/$/.test(path);
  if (deep && !schema.includes("BreadcrumbList")) warnings.push("No breadcrumb schema");
  if (/^\/blog\/[^/]+\/$/.test(path) && !schema.some((t) => /BlogPosting|Article/.test(t))) issues.push("No BlogPosting schema");
  if (/^\/work\/[^/]+\/$/.test(path) && !schema.some((t) => /Article|CreativeWork/.test(t))) warnings.push("No Article schema");
  if (ms > 1500) warnings.push(`Slow response (${ms} ms)`);
  return { url: path, status, ms, title, desc, words, schema, issues, warnings, editHref: editorFor(path) };
}

async function get(origin: string, path: string) {
  const t = Date.now();
  try {
    const r = await fetch(origin + path, { headers: { "User-Agent": "aliaziz-health-check" }, redirect: "manual", cache: "no-store", signal: AbortSignal.timeout(15000) });
    return { status: r.status, text: await r.text(), ms: Date.now() - t };
  } catch {
    return { status: 0, text: "", ms: Date.now() - t };
  }
}

export async function runAudit(origin: string): Promise<Run> {
  const site = profile.site.replace(/\/$/, "");
  const sm = await get(origin, "/sitemap.xml");
  const urls = [...sm.text.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1].replace(site, "") || "/");
  const pages: PageRow[] = [];
  const schema: Record<string, number> = {};
  const htmlOf: Record<string, string> = {};
  for (let i = 0; i < urls.length; i += 4) {
    const batch = await Promise.all(urls.slice(i, i + 4).map(async (u) => ({ u, r: await get(origin, u) })));
    for (const { u, r } of batch) {
      if (/name="robots" content="[^"]*noindex/.test(r.text)) continue;
      htmlOf[u] = r.text;
      const row = checkPage(u, r.status, r.ms, r.text);
      row.schema.forEach((t) => (schema[t] = (schema[t] ?? 0) + 1));
      pages.push(row);
    }
  }
  const home = htmlOf["/"] ?? "";
  const [robots, llms, llmsFull, feed] = await Promise.all([get(origin, "/robots.txt"), get(origin, "/llms.txt"), get(origin, "/llms-full.txt"), get(origin, "/feed.xml")]);
  const indexNow = getSetting("indexnow", { key: "" }).key;
  const keyFile = indexNow ? await get(origin, "/indexnow-key.txt") : null;

  // AEO: can answer engines find and parse everything?
  const missingBots = AI_BOTS.filter((b) => !new RegExp(`User-agent:\\s*${b}\\b`, "i").test(robots.text));
  const blocksAll = /User-agent:\s*\*\s*\n(?:Allow:[^\n]*\n)*Disallow:\s*\/\s*\n/i.test(robots.text);
  const aeoChecks: Check[] = [
    { ok: llms.status === 200 && llms.text.length > 1500, label: "llms.txt: AI-readable site map", detail: llms.status === 200 ? `${Math.round(llms.text.length / 1024)} KB, ${(llms.text.match(/^## /gm) ?? []).length} sections` : `HTTP ${llms.status}`, href: "/llms.txt" },
    { ok: llmsFull.status === 200 && llmsFull.text.length > 10000, label: "llms-full.txt: every case study and post in one file", detail: llmsFull.status === 200 ? `${Math.round(llmsFull.text.length / 1024)} KB` : "Not published", href: "/llms-full.txt" },
    { ok: robots.status === 200 && !blocksAll, label: "robots.txt lets search and AI crawlers in", detail: blocksAll ? "Everything is blocked" : "Site open; /admin and /api closed", href: "/robots.txt" },
    { ok: urls.length > 0 && /<lastmod>/.test(sm.text), label: "XML sitemap with dates", detail: `${urls.length} URLs${/<lastmod>/.test(sm.text) ? ", with lastmod" : ", no lastmod"}`, href: "/sitemap.xml" },
    (() => {
      // Google rejects lastmod values with a time but no time zone, and ignores dates in the future.
      const mods = [...sm.text.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map((m) => m[1].trim());
      const bad = mods.filter((d) => !/^\d{4}-\d\d-\d\d(T\d\d:\d\d(:\d\d(\.\d+)?)?([zZ]|[+-]\d\d:\d\d))?$/.test(d) || new Date(d).getTime() > Date.now() + 864e5);
      return { ok: mods.length > 0 && bad.length === 0, label: "Sitemap dates valid for Google (time zone, not in the future)", detail: bad.length ? `${bad.length} invalid, e.g. ${bad[0]}` : `${mods.length} dates OK`, href: "/sitemap.xml" };
    })(),
    { ok: feed.status === 200 && /<item>|<entry>/.test(feed.text), label: "RSS feed for the blog", detail: feed.status === 200 ? `${(feed.text.match(/<item>|<entry>/g) ?? []).length} items` : "Not published", href: "/feed.xml" },
    { ok: pages.every((p) => p.schema.length > 0), label: "Structured data (JSON-LD) on every page", detail: `${pages.filter((p) => p.schema.length).length}/${pages.length} pages` },
    { ok: (schema.BlogPosting ?? 0) >= allPosts.length && allPosts.length > 0, label: "BlogPosting schema on every article", detail: `${schema.BlogPosting ?? 0} of ${allPosts.length} posts` },
    { ok: (schema.BreadcrumbList ?? 0) >= caseStudies.length, label: "Breadcrumbs on case studies and posts", detail: `${schema.BreadcrumbList ?? 0} pages` },
  ];

  // GEO: will ChatGPT, Perplexity, Gemini and Copilot trust and cite you?
  const ld = [...home.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => m[1]).join(" ");
  const sameAs = Object.values(profile.socials).filter(Boolean).length;
  const nameEverywhere = pages.filter((p) => htmlOf[p.url]?.includes(profile.name)).length;
  const emailEverywhere = pages.filter((p) => htmlOf[p.url]?.includes(profile.email)).length;
  const dated = allPosts.filter((p) => p.modified || p.date).length;
  const withCover = allPosts.filter((p) => p.cover).length;
  const newest = allPosts.map((p) => p.modified || p.date).sort().pop() ?? "";
  const daysSince = newest ? Math.round((Date.now() - new Date(newest).getTime()) / 864e5) : 999;
  const takeaways = allPosts.filter((p) => /key[- ]takeaways|tl;?dr/i.test(p.html.slice(0, 3000))).length;
  const geoChecks: Check[] = [
    { ok: missingBots.length === 0, label: "AI crawlers named and allowed in robots.txt", detail: missingBots.length ? `Not named: ${missingBots.join(", ")}` : `${AI_BOTS.length} AI crawlers explicitly allowed`, href: "/robots.txt" },
    { ok: sameAs >= 3 && /"sameAs"/.test(ld), label: "Entity links (sameAs): LinkedIn, Clutch, GitHub…", detail: `${sameAs} profile links`, fix: "Profile & contact → socials", href: "/admin/content/profile/?focus=socials" },
    { ok: /"jobTitle"/.test(ld) && /"knowsAbout"/.test(ld) && /"alumniOf"/.test(ld), label: "Person schema: job title, expertise, education", detail: ["jobTitle", "knowsAbout", "alumniOf", "worksFor"].filter((k) => ld.includes(`"${k}"`)).join(", ") || "Missing" },
    { ok: nameEverywhere === pages.length && emailEverywhere >= pages.length - 1, label: "Same name and email on every page", detail: `Name on ${nameEverywhere}/${pages.length} · email on ${emailEverywhere}/${pages.length}` },
    { ok: (schema.FAQPage ?? 0) >= 1, label: "Question-and-answer content with FAQ schema", detail: `${schema.FAQPage ?? 0} pages with FAQPage`, fix: "Add an FAQ to Hire me (rates, availability, how you work)" },
    { ok: takeaways === allPosts.length && allPosts.length > 0, label: "Articles open with an answer-first summary", detail: `${takeaways} of ${allPosts.length} posts start with Key takeaways / TL;DR`, href: "/admin/content/posts/" },
    { ok: dated === allPosts.length && withCover === allPosts.length, label: "Articles carry a date, author and cover image", detail: `${dated}/${allPosts.length} dated · ${withCover}/${allPosts.length} with cover` },
    { ok: daysSince <= 90, label: "Fresh content (something updated in the last 90 days)", detail: newest ? `Newest post ${newest} (${daysSince} days ago)` : "No posts", href: "/admin/content/posts/" },
    { ok: !!indexNow && keyFile?.status === 200 && keyFile.text.trim() === indexNow, label: "IndexNow key published (instant indexing on Bing, Copilot, DuckDuckGo)", detail: indexNow ? (keyFile?.status === 200 ? "Key file live" : "Key set, file not reachable") : "No key yet", fix: "Settings → IndexNow", href: "/admin/settings/" },
    { ok: caseStudies.every((c) => !!c.tagline), label: "Every case study states its outcome in one line", detail: `${caseStudies.filter((c) => c.tagline).length}/${caseStudies.length} with a tagline` },
  ];

  const pct = (n: number, d: number) => (d ? Math.round((n / d) * 100) : 100);
  // SEO score: pages with no blocking issues, minus a little for warnings
  const seo = Math.max(0, pct(pages.filter((p) => !p.issues.length).length, pages.length) - Math.min(15, Math.round(pages.reduce((n, p) => n + p.warnings.length, 0) / Math.max(1, pages.length) * 5)));
  const aeo = pct(aeoChecks.filter((c) => c.ok).length, aeoChecks.length);
  const geo = pct(geoChecks.filter((c) => c.ok).length, geoChecks.length);
  const data = { pages, aeoChecks, geoChecks, schema };
  const info = db.prepare("INSERT INTO seo_runs (seo, aeo, geo, data) VALUES (?, ?, ?, ?)").run(seo, aeo, geo, JSON.stringify(data));
  db.prepare("DELETE FROM seo_runs WHERE id NOT IN (SELECT id FROM seo_runs ORDER BY id DESC LIMIT 30)").run();
  return { id: Number(info.lastInsertRowid), at: new Date().toISOString().slice(0, 19).replace("T", " "), seo, aeo, geo, ...data };
}

export function lastRun(): Run | null {
  const r = db.prepare("SELECT * FROM seo_runs ORDER BY id DESC LIMIT 1").get() as { id: number; at: string; seo: number; aeo: number; geo: number; data: string } | undefined;
  return r ? { id: r.id, at: r.at, seo: r.seo, aeo: r.aeo, geo: r.geo, ...JSON.parse(r.data) } : null;
}

export const runHistory = () => db.prepare("SELECT id, at, seo, aeo, geo FROM seo_runs ORDER BY id DESC LIMIT 12").all() as { id: number; at: string; seo: number; aeo: number; geo: number }[];

/** Push every sitemap URL to IndexNow (Bing, Copilot, Yandex, Seznam…). */
export async function submitIndexNow(origin: string): Promise<{ ok: boolean; message: string }> {
  const key = getSetting("indexnow", { key: "" }).key;
  if (!key) return { ok: false, message: "Create an IndexNow key in Settings first." };
  const sm = await get(origin, "/sitemap.xml");
  const urlList = [...sm.text.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
  if (!urlList.length) return { ok: false, message: "The sitemap is empty." };
  const host = new URL(urlList[0]).host;
  if (/localhost|127\.0\.0\.1/.test(host)) return { ok: false, message: "The sitemap points at localhost; this works on the live site." };
  try {
    const r = await fetch("https://api.indexnow.org/indexnow", { method: "POST", headers: { "Content-Type": "application/json; charset=utf-8" }, body: JSON.stringify({ host, key, keyLocation: `https://${host}/indexnow-key.txt`, urlList }) });
    return r.ok ? { ok: true, message: `IndexNow accepted ${urlList.length} URLs (HTTP ${r.status}).` } : { ok: false, message: `IndexNow replied HTTP ${r.status}. Is https://${host}/indexnow-key.txt live?` };
  } catch (e) {
    return { ok: false, message: (e as Error).message };
  }
}
