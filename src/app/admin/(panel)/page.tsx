import Link from "next/link";
import { Icon } from "@/components/admin/icons";
import { RunAuditButton } from "@/components/admin/seo-buttons";
import { requireAdmin } from "@/lib/admin-auth";
import { auditRows } from "@/lib/audit";
import { editedKeys, REGISTRY } from "@/lib/content";
import { db } from "@/lib/db";
import { leadshapeConfigured } from "@/lib/leadshape";
import { listMedia } from "@/lib/media";
import { getSetting } from "@/lib/settings";
import { autoGhost, dueItems } from "@/lib/pipeline";
import { lastRun } from "@/lib/seo-audit";
import { allPosts, caseStudies, profile } from "@/lib/site";
import { activeTags, tracking } from "@/lib/tracking";

export const instant = false; // per-request (signed-in admin)
export const metadata = { title: "Dashboard" };

const NAMES: Record<string, string> = { gtm: "Tag Manager", ga4: "GA4", pixel: "Meta Pixel", clarity: "Clarity", linkedin: "LinkedIn" };

const daysSince = (iso: string) => Math.round((new Date().getTime() - new Date(iso).getTime()) / 864e5);

function Box({ title, icon, action, children }: { title: string; icon: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-line bg-white p-5">
      <div className="flex items-center gap-2">
        <Icon name={icon} className="size-4 text-muted" />
        <h2 className="font-semibold text-ink">{title}</h2>
        <span className="ml-auto">{action}</span>
      </div>
      <div className="mt-3 text-sm text-text">{children}</div>
    </section>
  );
}

export default async function Dashboard() {
  await requireAdmin();
  const hour = Number(new Date().toLocaleString("en-GB", { timeZone: "Asia/Karachi", hour: "numeric", hour12: false }));
  const greet = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const leads = db.prepare("SELECT id, created_at, name, company, type, channel, leadshape_status FROM messages ORDER BY id DESC LIMIT 5").all() as { id: number; created_at: string; name: string; company: string | null; type: string | null; channel: string | null; leadshape_status: string | null }[];
  const week = (db.prepare("SELECT count(*) n FROM messages WHERE created_at > datetime('now','-7 days')").get() as { n: number }).n;
  const month = (db.prepare("SELECT count(*) n FROM messages WHERE created_at > datetime('now','-30 days')").get() as { n: number }).n;
  const failed = (db.prepare("SELECT count(*) n FROM messages WHERE leadshape_status = 'failed'").get() as { n: number }).n;
  const chatToday = db.prepare("SELECT cost_usd, requests FROM usage_daily WHERE day = ?").get(new Date().toISOString().slice(0, 10)) as { cost_usd: number; requests: number } | undefined;
  const run = lastRun();
  const tags = Object.entries(activeTags(tracking())).filter(([, v]) => v);
  const edited = editedKeys();
  const recent = auditRows({ limit: 6 }).filter((r) => r.action !== "login");
  const noAlt = listMedia().filter((m) => /\.(png|jpe?g|webp|avif|gif|svg)$/i.test(m.path) && m.uploaded && !m.alt).length;
  const newest = allPosts.map((p) => p.modified || p.date).sort().pop() ?? "";
  const stale = newest ? daysSince(newest) : 0;

  autoGhost();
  const due = dueItems().length;
  const attention = [
    due > 0 && { text: `${due} follow-up${due > 1 ? "s" : ""} due in your pipeline`, href: "/admin/pipeline/" },
    !leadshapeConfigured() && { text: "Connect LeadShape so enquiries land in your CRM", href: "/admin/settings/" },
    failed > 0 && { text: `${failed} enquir${failed > 1 ? "ies" : "y"} didn't reach LeadShape`, href: "/admin/leads/" },
    !run && { text: "Run the first SEO & AI search check", href: "/admin/seo/" },
    run && run.pages.some((p) => p.issues.length) && { text: `${run.pages.filter((p) => p.issues.length).length} pages have SEO issues`, href: "/admin/seo/" },
    !tags.length && { text: "No analytics yet: add GA4 or Clarity in Tracking", href: "/admin/tracking/" },
    !getSetting("indexnow", { key: "" }).key && { text: "Create an IndexNow key for faster indexing", href: "/admin/settings/" },
    noAlt > 0 && { text: `${noAlt} uploaded image${noAlt > 1 ? "s" : ""} without alt text`, href: "/admin/media/" },
    stale > 60 && { text: `No new writing in ${stale} days: fresh posts get cited more`, href: "/admin/content/posts/new/" },
  ].filter(Boolean) as { text: string; href: string }[];

  return (
    <div className="max-w-6xl">
      <h1 className="text-2xl font-bold tracking-tight text-ink">{greet}, {profile.name.split(" ")[0]}</h1>
      <p className="mt-1 text-sm text-muted">What needs you today, and how the site is doing.</p>

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        {[
          ["Enquiries", `${week}`, `this week · ${month} in 30 days`, "/admin/leads/", "Open enquiries"],
          ["Case studies", `${caseStudies.length}`, `${allPosts.length} blog posts`, "/admin/content/caseStudies/", "Manage work"],
          ["AI chat today", chatToday ? `$${chatToday.cost_usd.toFixed(3)}` : "$0", `${chatToday?.requests ?? 0} answers`, "/admin/chat/", "See questions"],
        ].map(([k, v, s, href, cta]) => (
          <Link key={k} href={href} className="rounded-xl border border-line bg-white p-5 transition-colors hover:border-ink/25">
            <p className="text-3xl font-bold text-ink tabular-nums">{v}</p>
            <p className="mt-1 text-sm font-medium text-ink">{k}</p>
            <p className="text-xs text-muted">{s}</p>
            <p className="mt-3 text-sm font-medium text-ink">{cta} →</p>
          </Link>
        ))}
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1fr_340px]">
        <div className="space-y-4">
          <Box title="Needs attention" icon="alert">
            {attention.length ? (
              <ul className="space-y-2">
                {attention.map((a) => (
                  <li key={a.text}>
                    <Link href={a.href} className="flex items-center gap-2 hover:underline">
                      <span className="size-1.5 shrink-0 rounded-full bg-amber-500" /> {a.text}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400"><Icon name="check" /> All good. Nothing needs you.</p>
            )}
          </Box>
          <Box title="Latest enquiries" icon="leads" action={<Link href="/admin/leads/" className="text-xs font-medium text-ink">All →</Link>}>
            {leads.length ? (
              <ul className="divide-y divide-line">
                {leads.map((l) => (
                  <li key={l.id}>
                    <Link href={`/admin/leads/?id=${l.id}#m${l.id}`} className="flex items-baseline gap-3 py-2 hover:underline">
                      <span className="font-medium text-ink">{l.name}</span>
                      <span className="truncate text-xs text-muted">{[l.company, l.type, l.channel].filter(Boolean).join(" · ")}</span>
                      <span className="ml-auto shrink-0 text-xs text-muted tabular-nums">{l.created_at.slice(5, 10)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted">No enquiries yet.</p>
            )}
          </Box>
          <Box title="Recent changes" icon="history" action={<Link href="/admin/history/" className="text-xs font-medium text-ink">History →</Link>}>
            {recent.length ? (
              <ul className="space-y-1.5">
                {recent.map((r) => (
                  <li key={r.id} className="flex gap-3 text-xs">
                    <span className="w-24 shrink-0 text-muted tabular-nums">{r.at.slice(5, 16)}</span>
                    <span className="text-ink">{r.action}</span>
                    <span className="truncate text-muted">{[r.target, r.detail].filter(Boolean).join(" · ")}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-muted">Nothing changed yet.</p>
            )}
            {edited.length > 0 && <p className="mt-3 text-xs text-muted">Edited in the admin: {edited.map((e) => REGISTRY[e.key as keyof typeof REGISTRY]?.label ?? e.key).join(", ")}.</p>}
          </Box>
        </div>
        <div className="space-y-4">
          <Box title="Search health" icon="seo" action={<Link href="/admin/seo/" className="text-xs font-medium text-ink">Details →</Link>}>
            {run ? (
              <>
                <div className="flex gap-5">
                  {(["seo", "aeo", "geo"] as const).map((k) => (
                    <p key={k}>
                      <span className={`text-2xl font-bold tabular-nums ${run[k] >= 90 ? "text-emerald-600" : run[k] >= 70 ? "text-amber-600" : "text-red-600"}`}>{run[k]}</span>
                      <span className="block text-xs text-muted uppercase">{k}</span>
                    </p>
                  ))}
                </div>
                <p className="mt-2 text-xs text-muted">Checked {run.at.slice(0, 16)} UTC · {run.pages.length} pages</p>
              </>
            ) : (
              <>
                <p className="mb-3 text-muted">Not checked yet.</p>
                <RunAuditButton label="Run first check" />
              </>
            )}
          </Box>
          <Box title="Tracking" icon="tracking" action={<Link href="/admin/tracking/" className="text-xs font-medium text-ink">Edit →</Link>}>
            {tags.length ? <p>Loading: {tags.map(([k]) => NAMES[k]).join(", ")}</p> : <p className="text-muted">No tags yet.</p>}
            <p className="mt-1 flex items-center gap-2 text-xs">
              <span className={`size-2 rounded-full ${leadshapeConfigured() ? "bg-emerald-500" : "bg-amber-500"}`} /> LeadShape {leadshapeConfigured() ? "connected" : "not connected"}
            </p>
          </Box>
          <Box title="Quick links" icon="pages">
            <div className="flex flex-wrap gap-2">
              {[
                ["New case study", "/admin/content/caseStudies/new/"],
                ["New post", "/admin/content/posts/new/"],
                ["Profile", "/admin/content/profile/"],
                ["Media", "/admin/media/"],
              ].map(([l, h]) => (
                <Link key={h} href={h} className="rounded-full border border-line px-3 py-1.5 text-xs font-medium text-ink hover:bg-ink/[0.04]">{l}</Link>
              ))}
            </div>
          </Box>
        </div>
      </div>
      <p className="mt-6 text-xs text-muted">Every save keeps a backup, so nothing is lost. Changes go live on the site as soon as you save.</p>
    </div>
  );
}
