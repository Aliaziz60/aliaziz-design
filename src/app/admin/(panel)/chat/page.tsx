import { requireAdmin } from "@/lib/admin-auth";
import { db } from "@/lib/db";

export const instant = false; // per-request (signed-in admin)
export const metadata = { title: "AI chat & costs" };

type Log = { id: number; created_at: string; question: string; answer: string | null; input_tokens: number | null; output_tokens: number | null; cache_read_tokens: number | null; stop_reason: string | null };

export default async function ChatPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  await requireAdmin();
  const { q = "" } = await searchParams;
  const cap = Number(process.env.CHAT_DAILY_CAP_USD ?? 2);
  const days = db.prepare("SELECT day, cost_usd, requests FROM usage_daily ORDER BY day DESC LIMIT 30").all() as { day: string; cost_usd: number; requests: number }[];
  const month = new Date().toISOString().slice(0, 7);
  const m = db.prepare("SELECT coalesce(sum(cost_usd),0) c, coalesce(sum(requests),0) n FROM usage_daily WHERE day LIKE ?").get(`${month}%`) as { c: number; n: number };
  const cache = db.prepare("SELECT count(*) n, coalesce(sum(hits),0) h FROM answer_cache").get() as { n: number; h: number };
  const logs = (q
    ? db.prepare("SELECT * FROM chat_log WHERE question LIKE ? OR answer LIKE ? ORDER BY id DESC LIMIT 100").all(`%${q}%`, `%${q}%`)
    : db.prepare("SELECT * FROM chat_log ORDER BY id DESC LIMIT 100").all()) as Log[];
  const top = db.prepare("SELECT lower(trim(question)) q, count(*) n FROM chat_log WHERE created_at > datetime('now','-30 days') GROUP BY q ORDER BY n DESC LIMIT 10").all() as { q: string; n: number }[];
  const max = Math.max(cap, ...days.map((d) => d.cost_usd));
  const usd = (n: number) => `$${n.toFixed(n < 1 ? 3 : 2)}`;

  return (
    <div className="max-w-6xl">
      <h1 className="text-2xl font-bold tracking-tight text-ink">AI chat &amp; costs</h1>
      <p className="mt-1 text-sm text-muted">What visitors ask the assistant, what it answered, and what it costs. Questions are stored without names or IPs. The daily cap is {usd(cap)} (CHAT_DAILY_CAP_USD); after that the chat pauses until tomorrow.</p>

      <div className="mt-5 grid gap-3 sm:grid-cols-4">
        {[
          ["Today", usd(days[0]?.day === new Date().toISOString().slice(0, 10) ? days[0].cost_usd : 0), `of ${usd(cap)} cap`],
          ["This month", usd(m.c), `${m.n} answers`],
          ["Cached answers", String(cache.n), `${cache.h} free repeats`],
          ["Logged questions", String((db.prepare("SELECT count(*) n FROM chat_log").get() as { n: number }).n), "all time"],
        ].map(([k, v, s]) => (
          <div key={k} className="rounded-xl border border-line bg-white p-4">
            <p className="text-2xl font-bold text-ink tabular-nums">{v}</p>
            <p className="text-sm font-medium text-ink">{k}</p>
            <p className="text-xs text-muted">{s}</p>
          </div>
        ))}
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <section className="rounded-xl border border-line bg-white p-5">
          <h2 className="font-semibold text-ink">Daily spend (last 30 days)</h2>
          <ul className="mt-3 space-y-1">
            {days.map((d) => (
              <li key={d.day} className="flex items-center gap-2 text-xs tabular-nums">
                <span className="w-20 text-muted">{d.day.slice(5)}</span>
                <span className="h-2 flex-1 rounded-full bg-ink/[0.06]">
                  <span className={`block h-2 rounded-full ${d.cost_usd >= cap ? "bg-red-500" : "bg-ink/70"}`} style={{ width: `${Math.max(2, (d.cost_usd / max) * 100)}%` }} />
                </span>
                <span className="w-16 text-right text-ink">{usd(d.cost_usd)}</span>
                <span className="w-14 text-right text-muted">{d.requests} req</span>
              </li>
            ))}
            {!days.length && <li className="text-sm text-muted">No usage yet.</li>}
          </ul>
        </section>
        <section className="rounded-xl border border-line bg-white p-5">
          <h2 className="font-semibold text-ink">Most asked (30 days)</h2>
          <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm text-text">
            {top.map((t) => (
              <li key={t.q}>
                {t.q} <span className="text-xs text-muted">×{t.n}</span>
              </li>
            ))}
          </ol>
          {!top.length && <p className="mt-3 text-sm text-muted">Nothing yet.</p>}
          <p className="mt-3 text-xs text-muted">If people keep asking something the site doesn&apos;t answer, add it to the content (and it becomes part of the assistant&apos;s knowledge).</p>
        </section>
      </div>

      <section className="mt-4 rounded-xl border border-line bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-semibold text-ink">Recent conversations</h2>
          <form>
            <input name="q" defaultValue={q} placeholder="Search questions and answers" className="rounded-lg border border-line px-3 py-1.5 text-sm text-ink" />
          </form>
        </div>
        <ul className="mt-3 divide-y divide-line">
          {logs.map((l) => (
            <li key={l.id} className="py-3">
              <details>
                <summary className="flex cursor-pointer list-none items-baseline gap-3">
                  <span className="min-w-0 flex-1 truncate text-sm font-medium text-ink">{l.question}</span>
                  <span className="shrink-0 text-[11px] text-muted tabular-nums">
                    {l.created_at.slice(5, 16)} · {(l.input_tokens ?? 0) + (l.output_tokens ?? 0)} tok{l.stop_reason && l.stop_reason !== "end_turn" ? ` · ${l.stop_reason}` : ""}
                  </span>
                </summary>
                <p className="mt-2 text-sm whitespace-pre-wrap text-text">{l.answer ?? "(no answer)"}</p>
              </details>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
