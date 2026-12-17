import { requireAdmin } from "@/lib/admin-auth";
import { auditActions, auditCount, auditRows, verifyAudit } from "@/lib/audit";

export const instant = false; // per-request (signed-in admin)
export const metadata = { title: "History" };

const TONE: Record<string, string> = {
  login: "bg-blue-500/10 text-blue-700 dark:text-blue-300",
  "login-failed": "bg-red-500/10 text-red-700 dark:text-red-300",
  delete: "bg-red-500/10 text-red-700 dark:text-red-300",
  remove: "bg-red-500/10 text-red-700 dark:text-red-300",
};

export default async function HistoryPage({ searchParams }: { searchParams: Promise<{ q?: string; action?: string }> }) {
  await requireAdmin();
  const { q = "", action = "" } = await searchParams;
  const rows = auditRows({ q, action, limit: 200 });
  const broken = verifyAudit();
  const total = auditCount();
  return (
    <div className="max-w-6xl">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">History</h1>
          <p className="mt-1 text-sm text-muted">Everything done in the admin: when, what and from where. Entries can&apos;t be edited or removed.</p>
        </div>
        <a href={`/api/admin/history?q=${encodeURIComponent(q)}&action=${encodeURIComponent(action)}`} className="rounded-full border border-line bg-white px-4 py-2 text-sm font-medium text-ink">
          Download CSV
        </a>
      </div>
      <p className={`mt-5 rounded-xl px-4 py-2.5 text-sm ${broken ? "bg-red-500/10 text-red-700" : "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"}`}>
        {broken ? `Log check failed at entry #${broken}: something changed it outside the admin.` : `Log checked: all ${total.toLocaleString()} entries are intact.`}
      </p>
      <form className="mt-4 flex flex-wrap gap-2">
        <input name="q" defaultValue={q} placeholder="Search what changed…" className="min-w-0 flex-1 rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink sm:max-w-sm" />
        <select name="action" defaultValue={action} className="rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink">
          <option value="">Any action</option>
          {auditActions().map((a) => (
            <option key={a}>{a}</option>
          ))}
        </select>
        <button className="rounded-lg bg-ink px-4 py-2 text-sm font-semibold text-white">Filter</button>
      </form>
      <div className="mt-4 overflow-x-auto rounded-xl border border-line bg-white">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line text-xs text-muted">
            <tr>
              <th className="px-4 py-2.5 font-medium">When</th>
              <th className="px-4 py-2.5 font-medium">Action</th>
              <th className="px-4 py-2.5 font-medium">What</th>
              <th className="px-4 py-2.5 font-medium">Detail</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((r) => (
              <tr key={r.id}>
                <td className="px-4 py-2.5 whitespace-nowrap text-muted tabular-nums">{r.at.slice(0, 16)} UTC</td>
                <td className="px-4 py-2.5">
                  <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${TONE[r.action] ?? "bg-ink/[0.06] text-text"}`}>{r.action}</span>
                </td>
                <td className="px-4 py-2.5 text-ink">{r.target}</td>
                <td className="px-4 py-2.5 text-muted">{[r.detail, r.ip].filter(Boolean).join(" · ")}</td>
              </tr>
            ))}
            {!rows.length && (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-muted">Nothing here yet.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
