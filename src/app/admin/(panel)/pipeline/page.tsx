import { requireAdmin } from "@/lib/admin-auth";
import {
  addDays, autoGhost, CADENCE, CHANNELS, dueItems, FOLLOW_UP_TIPS, funnel, KINDS, listItems, MAX_FOLLOW_UPS, STAGES, stageOf, targets, today, weekStart, weekStats, type Item,
} from "@/lib/pipeline";
import { addItem, followUp, gotReply, markSent, saveTargets, setStage, updateItem } from "./actions";

export const instant = false; // per-request (signed-in admin)
export const metadata = { title: "Pipeline" };

const field = "rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink";
const input = "w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink";
const btn = "rounded-lg border border-line bg-white px-2.5 py-1 text-xs font-semibold text-ink hover:border-ink/30";
const GROUP_LABEL = { todo: "To do", waiting: "Waiting for a reply", talking: "In conversation", closed: "Closed" } as const;

const fmt = (d: string | null) => (d ? new Date(`${d}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : "—");
const rel = (d: string, t: string) => {
  const n = Math.round((new Date(`${d}T12:00:00Z`).getTime() - new Date(`${t}T12:00:00Z`).getTime()) / 864e5);
  return n === 0 ? "today" : n < 0 ? `${-n}d overdue` : `in ${n}d`;
};

function Hidden({ id }: { id: number }) {
  return <input type="hidden" name="id" value={id} />;
}

function DueRow({ it, t }: { it: Item; t: string }) {
  const waiting = it.stage === "sent";
  const last = waiting && it.follow_ups >= MAX_FOLLOW_UPS;
  const tip = waiting && !last ? FOLLOW_UP_TIPS[it.kind]?.[it.follow_ups] : null;
  const over = (it.next_on ?? t) < t;
  return (
    <li className={`rounded-xl border bg-white p-3.5 ${over ? "border-amber-300" : "border-line"}`}>
      <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
        <span className="font-semibold text-ink">{it.company}</span>
        {it.role && <span className="text-sm text-text">{it.role}</span>}
        {it.contact && (it.contact_url ? <a href={it.contact_url.includes("@") && !it.contact_url.startsWith("http") ? `mailto:${it.contact_url}` : it.contact_url} target="_blank" className="text-sm text-muted underline underline-offset-2">{it.contact}</a> : <span className="text-sm text-muted">{it.contact}</span>)}
        <span className={`ml-auto text-xs font-semibold tabular-nums ${over ? "text-amber-700" : "text-muted"}`}>{rel(it.next_on ?? t, t)}</span>
      </div>
      <p className="mt-1 text-xs text-muted">
        {KINDS[it.kind]} · {it.channel} · {stageOf(it.stage).label}
        {waiting && ` · follow-ups ${it.follow_ups}/${MAX_FOLLOW_UPS} · sent ${fmt(it.sent_on)}`}
      </p>
      <p className="mt-1.5 text-sm text-text">
        {last ? "All follow-ups sent and no reply. It will be marked Ghosted automatically, or close it now." : tip ?? (it.stage === "replied" ? "They replied: answer and agree the next step." : it.stage === "planned" ? "Planned: apply or send the first message today." : "Next step due: check in or prepare.")}
      </p>
      <div className="mt-2.5 flex flex-wrap gap-1.5">
        {it.stage === "planned" && (
          <form action={markSent}><Hidden id={it.id} /><button className={btn}>Sent today</button></form>
        )}
        {!last && it.stage !== "planned" && (
          <form action={followUp}><Hidden id={it.id} /><button className={btn}>{waiting ? `Follow-up ${it.follow_ups + 1} sent` : "Followed up"}</button></form>
        )}
        {waiting && (
          <form action={gotReply}><Hidden id={it.id} /><button className={btn}>Got a reply</button></form>
        )}
        {waiting && (
          <form action={setStage}><Hidden id={it.id} /><input type="hidden" name="stage" value="ghosted" /><button className={btn}>Ghosted</button></form>
        )}
        <form action={setStage}><Hidden id={it.id} /><input type="hidden" name="stage" value={it.kind === "job" ? "rejected" : "lost"} /><button className={btn}>{it.kind === "job" ? "Rejected" : "Lost"}</button></form>
        {it.link && <a href={it.link} target="_blank" className={btn}>Open post ↗</a>}
      </div>
    </li>
  );
}

function Tile({ label, value, target, hint }: { label: string; value: number; target?: number; hint?: string }) {
  const pct = target ? Math.min(100, Math.round((value / target) * 100)) : 0;
  return (
    <div className="rounded-xl border border-line bg-white p-3.5">
      <p className="text-xs font-medium text-muted">{label}</p>
      <p className="mt-1 text-2xl font-bold text-ink tabular-nums">
        {value}
        {target ? <span className="text-sm font-medium text-muted"> / {target}</span> : null}
      </p>
      {target ? (
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-ink/[0.07]">
          <div className={`h-full rounded-full ${pct >= 100 ? "bg-emerald-500" : "bg-ink"}`} style={{ width: `${pct}%` }} />
        </div>
      ) : (
        hint && <p className="mt-1 text-[11px] text-muted">{hint}</p>
      )}
    </div>
  );
}

function Fields({ it }: { it?: Item }) {
  return (
    <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
      <label className="text-xs font-medium text-muted">Type
        <select name="kind" defaultValue={it?.kind ?? "job"} className={`${input} mt-1`}>
          {Object.entries(KINDS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </label>
      <label className="text-xs font-medium text-muted">Company *
        <input name="company" required defaultValue={it?.company} className={`${input} mt-1`} />
      </label>
      <label className="text-xs font-medium text-muted">Role / job title
        <input name="role" defaultValue={it?.role ?? ""} placeholder="Senior Product Designer" className={`${input} mt-1`} />
      </label>
      <label className="text-xs font-medium text-muted">Contact name
        <input name="contact" defaultValue={it?.contact ?? ""} placeholder="Hiring manager, recruiter, founder" className={`${input} mt-1`} />
      </label>
      <label className="text-xs font-medium text-muted">Contact link or email
        <input name="contact_url" defaultValue={it?.contact_url ?? ""} placeholder="https://linkedin.com/in/…" className={`${input} mt-1`} />
      </label>
      <label className="text-xs font-medium text-muted">Job post / company link
        <input name="link" defaultValue={it?.link ?? ""} placeholder="https://…" className={`${input} mt-1`} />
      </label>
      <label className="text-xs font-medium text-muted">Channel
        <select name="channel" defaultValue={it?.channel ?? "LinkedIn Jobs"} className={`${input} mt-1`}>
          {CHANNELS.map((c) => <option key={c}>{c}</option>)}
        </select>
      </label>
      <label className="text-xs font-medium text-muted">Priority
        <select name="priority" defaultValue={it?.priority ?? "B"} className={`${input} mt-1`}>
          <option value="A">A — dream fit</option>
          <option value="B">B — good fit</option>
          <option value="C">C — worth a try</option>
        </select>
      </label>
      <label className="text-xs font-medium text-muted">{it ? "Next follow-up / step" : "Do by (if not sent yet)"}
        <input type="date" name="next_on" defaultValue={it?.next_on ?? ""} className={`${input} mt-1`} />
      </label>
      <label className="text-xs font-medium text-muted sm:col-span-2 lg:col-span-3">Notes
        <textarea name="notes" rows={2} defaultValue={it?.notes ?? ""} placeholder="Why it fits, which case study you sent, what they said…" className={`${input} mt-1`} />
      </label>
    </div>
  );
}

export default async function PipelinePage({ searchParams }: { searchParams: Promise<{ week?: string; kind?: string; stage?: string; q?: string }> }) {
  await requireAdmin();
  const ghosted = autoGhost();
  const sp = await searchParams;
  const t = today();
  const week = /^\d{4}-\d{2}-\d{2}$/.test(sp.week ?? "") ? weekStart(sp.week as string) : weekStart(t);
  const ws = weekStats(week);
  const prev = weekStats(addDays(week, -7));
  const tg = targets();
  const due = dueItems();
  const f = funnel();
  const all = listItems();
  const q = (sp.q ?? "").toLowerCase();
  const rows = all.filter(
    (r) => (!sp.kind || r.kind === sp.kind) && (!sp.stage || r.stage === sp.stage) && (!q || [r.company, r.role, r.contact, r.notes].join(" ").toLowerCase().includes(q)),
  );
  const replyRate = f.sent ? Math.round((f.replied / f.sent) * 100) : 0;
  const thisWeek = week === weekStart(t);

  return (
    <div className="max-w-6xl">
      <h1 className="text-2xl font-bold tracking-tight text-ink">Pipeline</h1>
      <p className="mt-1 text-sm text-muted">
        Every job you apply to and every person you reach out to, with a standard follow-up schedule. Due follow-ups appear at the top; after the last follow-up with no reply, an item is marked Ghosted automatically.
        {ghosted > 0 && <strong className="text-ink"> {ghosted} item{ghosted > 1 ? "s" : ""} just moved to Ghosted.</strong>}
      </p>

      {/* Weekly metrics */}
      <section className="mt-6">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="font-semibold text-ink">{thisWeek ? "This week" : `Week of ${fmt(week)}`}</h2>
          <span className="text-xs text-muted">{fmt(week)} – {fmt(addDays(week, 6))}</span>
          <a href={`?week=${addDays(week, -7)}`} className={`${btn} ml-auto`}>← Previous</a>
          {!thisWeek && <a href="?" className={btn}>This week</a>}
          {!thisWeek && <a href={`?week=${addDays(week, 7)}`} className={btn}>Next →</a>}
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          <Tile label="Applications sent" value={ws.applications} target={tg.applications} />
          <Tile label="Outreach messages" value={ws.outreach} target={tg.outreach} />
          <Tile label="Follow-ups sent" value={ws.followUps} target={tg.followUps || undefined} hint="Send every one that's due" />
          <Tile label="Replies" value={ws.replies} target={tg.replies} />
          <Tile label="Calls / interviews" value={ws.interviews} target={tg.interviews} />
          <Tile label="Offers / wins" value={ws.offers} hint={`Last week: ${prev.offers}`} />
        </div>
        <p className="mt-2.5 text-xs text-muted">
          Last week: {prev.applications} applications · {prev.outreach} messages · {prev.followUps} follow-ups · {prev.replies} replies · {prev.interviews} calls. All time: {f.sent} sent → {f.replied} replies ({replyRate}%) → {f.interviewed} calls/interviews → {f.offers} offers.
        </p>
        <details className="mt-2">
          <summary className="cursor-pointer text-xs font-medium text-muted">Edit weekly targets</summary>
          <form action={saveTargets} className="mt-2 flex flex-wrap items-end gap-2">
            {([["applications", "Applications"], ["outreach", "Outreach messages"], ["followUps", "Follow-ups (0 = all due)"], ["replies", "Replies"], ["interviews", "Calls / interviews"]] as const).map(([k, l]) => (
              <label key={k} className="text-xs font-medium text-muted">{l}
                <input type="number" min={0} max={500} name={k} defaultValue={tg[k]} className={`${field} mt-1 block w-28`} />
              </label>
            ))}
            <button className="rounded-lg bg-ink px-4 py-2 text-sm font-semibold text-white">Save</button>
          </form>
        </details>
      </section>

      {/* Due today */}
      <section className="mt-8">
        <h2 className="font-semibold text-ink">Due today {due.length > 0 && <span className="ml-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-xs text-amber-800">{due.length}</span>}</h2>
        <ul className="mt-3 grid gap-2.5 lg:grid-cols-2">
          {due.map((it) => <DueRow key={it.id} it={it} t={t} />)}
          {!due.length && <li className="rounded-xl border border-dashed border-line p-6 text-center text-sm text-muted lg:col-span-2">Nothing due. Add today&apos;s applications and messages below.</li>}
        </ul>
      </section>

      {/* Add */}
      <details className="mt-8 rounded-xl border border-line bg-white p-4" open={!all.length}>
        <summary className="cursor-pointer font-semibold text-ink">+ Add an application or outreach</summary>
        <form action={addItem} className="mt-4 space-y-3">
          <Fields />
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 text-sm text-ink">
              <input type="checkbox" name="sent" defaultChecked className="size-4" /> Already sent — on
            </label>
            <input type="date" name="sent_on" defaultValue={t} className={`${field}`} />
            <button className="ml-auto rounded-lg bg-ink px-4 py-2 text-sm font-semibold text-white">Add</button>
          </div>
          <p className="text-xs text-muted">
            Follow-up schedule: job applications {CADENCE.job.gaps.join(" → ")} days; direct messages {CADENCE.hiring.gaps.join(" → ")} days; then {CADENCE.job.closeAfter} more days before Ghosted.
          </p>
        </form>
      </details>

      {/* All items */}
      <section className="mt-8">
        <form className="flex flex-wrap gap-2">
          <input name="q" defaultValue={sp.q ?? ""} placeholder="Search company, role, person, notes" className={`${input} min-w-0 flex-1 sm:max-w-xs`} />
          <select name="kind" defaultValue={sp.kind ?? ""} className={`${field}`}>
            <option value="">Any type</option>
            {Object.entries(KINDS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          <select name="stage" defaultValue={sp.stage ?? ""} className={`${field}`}>
            <option value="">Any stage</option>
            {STAGES.map((st) => <option key={st.key} value={st.key}>{st.label}</option>)}
          </select>
          <button className="rounded-lg bg-ink px-4 py-2 text-sm font-semibold text-white">Filter</button>
        </form>

        {(["todo", "waiting", "talking", "closed"] as const).map((g) => {
          const list = rows.filter((r) => stageOf(r.stage).group === g);
          if (!list.length) return null;
          return (
            <div key={g} className="mt-6">
              <h3 className="text-sm font-semibold text-ink">{GROUP_LABEL[g]} <span className="font-normal text-muted">{list.length}</span></h3>
              <ul className="mt-2 divide-y divide-line overflow-hidden rounded-xl border border-line bg-white">
                {list.map((it) => (
                  <li key={it.id} className="p-3.5">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                      <span className="rounded bg-ink/[0.06] px-1.5 text-[11px] font-bold text-text">{it.priority}</span>
                      <span className="font-semibold text-ink">{it.company}</span>
                      {it.role && <span className="text-sm text-text">{it.role}</span>}
                      {it.contact && <span className="text-sm text-muted">· {it.contact}</span>}
                      <span className="text-xs text-muted">{KINDS[it.kind]} · {it.channel}</span>
                      <span className="ml-auto text-xs text-muted tabular-nums">
                        {it.stage === "sent" && `FU ${it.follow_ups}/${MAX_FOLLOW_UPS} · `}
                        {it.next_on ? `next ${fmt(it.next_on)} (${rel(it.next_on, t)})` : it.sent_on ? `sent ${fmt(it.sent_on)}` : ""}
                      </span>
                      <form action={setStage} className="flex items-center gap-1">
                        <Hidden id={it.id} />
                        <select name="stage" defaultValue={it.stage} className="rounded-md border border-line bg-white px-2 py-1 text-xs text-ink" aria-label={`Stage for ${it.company}`}>
                          {STAGES.map((st) => <option key={st.key} value={st.key}>{st.label}</option>)}
                        </select>
                        <button className={btn}>Move</button>
                      </form>
                    </div>
                    {it.notes && <p className="mt-1.5 text-sm whitespace-pre-wrap text-text">{it.notes}</p>}
                    <details className="mt-1.5">
                      <summary className="cursor-pointer text-xs font-medium text-muted">Edit</summary>
                      <form action={updateItem} className="mt-3 space-y-3">
                        <Hidden id={it.id} />
                        <Fields it={it} />
                        <div className="flex flex-wrap items-center gap-3">
                          <label className="flex items-center gap-2 text-xs text-red-700">
                            <input type="checkbox" name="delete" className="size-3.5" /> Delete this item (can&apos;t be undone)
                          </label>
                          <button className="ml-auto rounded-lg bg-ink px-4 py-2 text-sm font-semibold text-white">Save</button>
                        </div>
                      </form>
                    </details>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
        {!rows.length && all.length > 0 && <p className="mt-6 text-center text-sm text-muted">Nothing matches.</p>}
      </section>
    </div>
  );
}
