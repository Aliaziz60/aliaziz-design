import { RetryButton } from "@/components/admin/retry-button";
import { requireAdmin } from "@/lib/admin-auth";
import { db } from "@/lib/db";
import { describe, leadshapeConfigured, type Attribution } from "@/lib/leadshape";

export const instant = false; // per-request (signed-in admin)
export const metadata = { title: "Enquiries" };

type Row = { id: number; created_at: string; name: string; email: string; company: string | null; type: string | null; message: string; emailed: number; attribution: string | null; channel: string | null; leadshape_status: string | null; leadshape_error: string | null };
const TYPE: Record<string, string> = { fulltime: "Full-time role", contract: "Contract role", project: "Project", sprint: "Design sprint", other: "Other" };
const CH: Record<string, string> = { website: "Website", google_ad: "Google Ads", linkedin: "LinkedIn", facebook: "Facebook", instagram: "Instagram", email: "Email", referral: "Referral" };

export default async function LeadsPage({ searchParams }: { searchParams: Promise<{ id?: string; type?: string; q?: string }> }) {
  await requireAdmin();
  const { id, type = "", q = "" } = await searchParams;
  const where: string[] = [];
  const args: unknown[] = [];
  if (type) {
    where.push("type = ?");
    args.push(type);
  }
  if (q) {
    where.push("(name LIKE ? OR email LIKE ? OR company LIKE ? OR message LIKE ?)");
    args.push(...Array(4).fill(`%${q}%`));
  }
  const rows = db.prepare(`SELECT * FROM messages ${where.length ? `WHERE ${where.join(" AND ")}` : ""} ORDER BY id DESC LIMIT 300`).all(...args) as Row[];
  const total = (db.prepare("SELECT count(*) n FROM messages").get() as { n: number }).n;
  const byChannel = db.prepare("SELECT coalesce(channel, 'website') c, count(*) n FROM messages GROUP BY c ORDER BY n DESC").all() as { c: string; n: number }[];
  const connected = leadshapeConfigured();

  return (
    <div className="max-w-6xl">
      <h1 className="text-2xl font-bold tracking-tight text-ink">Enquiries</h1>
      <p className="mt-1 text-sm text-muted">
        Every message from the contact form, with where the person came from. {connected ? "Each one is also sent to LeadShape, where you manage follow-ups." : "LeadShape isn't connected yet: see Settings."}
      </p>

      <div className="mt-5 flex flex-wrap gap-2 text-sm">
        <span className="rounded-full bg-ink px-3 py-1 font-medium text-white">{total} total</span>
        {byChannel.map((c) => (
          <span key={c.c} className="rounded-full border border-line bg-white px-3 py-1 text-text">{CH[c.c] ?? c.c} {c.n}</span>
        ))}
        {connected && (
          <a href="https://leadshape.app/leads" target="_blank" className="ml-auto rounded-full border border-line bg-white px-3 py-1 font-medium text-ink">Open LeadShape ↗</a>
        )}
      </div>

      <form className="mt-4 flex flex-wrap gap-2">
        <input name="q" defaultValue={q} placeholder="Search name, email, company, message" className="min-w-0 flex-1 rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink sm:max-w-sm" />
        <select name="type" defaultValue={type} className="rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink">
          <option value="">Any type</option>
          {Object.entries(TYPE).map(([k, v]) => (
            <option key={k} value={k}>{v}</option>
          ))}
        </select>
        <button className="rounded-lg bg-ink px-4 py-2 text-sm font-semibold text-white">Filter</button>
      </form>

      <ul className="mt-4 space-y-3">
        {rows.map((r) => {
          let a: Attribution | null = null;
          try {
            a = r.attribution ? JSON.parse(r.attribution) : null;
          } catch {}
          const how = describe(a);
          return (
            <li key={r.id} id={`m${r.id}`} className={`rounded-xl border bg-white p-4 ${String(r.id) === id ? "border-amber-400 ring-2 ring-amber-300" : "border-line"}`}>
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="font-semibold text-ink">{r.name}</span>
                {r.company && <span className="text-sm text-text">{r.company}</span>}
                <a href={`mailto:${r.email}`} className="text-sm text-muted underline underline-offset-2">{r.email}</a>
                <span className="ml-auto text-xs text-muted tabular-nums">{r.created_at.slice(0, 16)} UTC</span>
              </div>
              <div className="mt-1.5 flex flex-wrap gap-1.5 text-[11px]">
                <span className="rounded-full bg-ink/[0.06] px-2 py-0.5 font-medium text-text">{TYPE[r.type ?? ""] ?? r.type}</span>
                <span className="rounded-full bg-ink/[0.06] px-2 py-0.5 font-medium text-text">{CH[r.channel ?? "website"] ?? r.channel}</span>
                <span className={`rounded-full px-2 py-0.5 font-medium ${r.emailed ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400" : "bg-amber-500/10 text-amber-700"}`}>{r.emailed ? "Emailed" : "Not emailed"}</span>
                <span
                  className={`rounded-full px-2 py-0.5 font-medium ${r.leadshape_status === "sent" ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400" : r.leadshape_status === "failed" ? "bg-red-500/10 text-red-700" : "bg-ink/[0.06] text-muted"}`}
                  title={r.leadshape_error ?? ""}
                >
                  {r.leadshape_status === "sent" ? "In LeadShape" : r.leadshape_status === "failed" ? `LeadShape failed: ${r.leadshape_error}` : r.leadshape_status === "not-configured" ? "LeadShape not connected" : "Before LeadShape"}
                </span>
              </div>
              <p className="mt-2.5 text-sm whitespace-pre-wrap text-text">{r.message}</p>
              <div className="mt-2.5 flex flex-wrap items-end justify-between gap-2">
                <p className="text-xs text-muted">{how || "No source recorded (sent before tracking was added, or a direct visit)."}</p>
                {connected && r.leadshape_status !== "sent" && <RetryButton id={r.id} />}
              </div>
            </li>
          );
        })}
        {!rows.length && <li className="rounded-xl border border-dashed border-line p-8 text-center text-sm text-muted">No enquiries {q || type ? "match" : "yet"}.</li>}
      </ul>
    </div>
  );
}
