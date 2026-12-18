import Link from "next/link";
import { Icon } from "@/components/admin/icons";
import { requireAdmin } from "@/lib/admin-auth";
import {
  addDays, autoGhost, CADENCE, CHANNELS, eventsFor, followUpPlan, FOLLOW_UP_TIPS, funnel, getItem, KINDS, listItems, MAX_FOLLOW_UPS, STAGES, stageOf, targets, today, weekStart, weekStats,
  type Item,
} from "@/lib/pipeline";
import { addItem, followUp, gotReply, markSent, saveTargets, setStage, updateItem } from "./actions";

export const instant = false; // per-request (signed-in admin)
export const metadata = { title: "Pipeline" };

type SP = { view?: string; week?: string; kind?: string; q?: string; item?: string; new?: string; targets?: string };

/* ---------- small helpers ---------- */
const field = "w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink placeholder:text-muted/70 focus:border-ink/40 focus:outline-none";
const label = "block text-[12px] font-medium text-muted";
const chip = "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold";
const ghostBtn = "inline-flex items-center gap-1.5 rounded-lg border border-line bg-white px-3 py-1.5 text-[13px] font-semibold text-ink hover:border-ink/30";
const solidBtn = "inline-flex items-center gap-1.5 rounded-lg bg-ink px-3.5 py-1.5 text-[13px] font-semibold text-white hover:opacity-90";

const fmt = (d: string | null) => (d ? new Date(`${d}T12:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : "—");
const diff = (d: string, t: string) => Math.round((new Date(`${d}T12:00:00Z`).getTime() - new Date(`${t}T12:00:00Z`).getTime()) / 864e5);
const rel = (d: string, t: string) => {
  const n = diff(d, t);
  return n === 0 ? "Today" : n === 1 ? "Tomorrow" : n === -1 ? "Yesterday" : n < 0 ? `${-n} days late` : `In ${n} days`;
};
const KIND_SHORT: Record<string, string> = { job: "Application", hiring: "Hiring manager", client: "Founder / client", partner: "Partner" };
const KIND_TONE: Record<string, string> = {
  job: "bg-sky-500/10 text-sky-700 dark:text-sky-300",
  hiring: "bg-violet-500/10 text-violet-700 dark:text-violet-300",
  client: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  partner: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
};
const STAGE_TONE: Record<string, string> = {
  todo: "bg-ink/[0.06] text-text",
  waiting: "bg-sky-500/10 text-sky-700 dark:text-sky-300",
  talking: "bg-violet-500/10 text-violet-700 dark:text-violet-300",
  closed: "bg-ink/[0.06] text-muted",
};

/** Board columns (stages grouped the way you'd think about them). */
const COLUMNS: { key: string; title: string; stages: string[]; hint: string }[] = [
  { key: "todo", title: "To do", stages: ["planned"], hint: "Found, not sent yet" },
  { key: "waiting", title: "Waiting for reply", stages: ["sent"], hint: "Follow-ups run here" },
  { key: "talking", title: "In conversation", stages: ["replied", "screening"], hint: "Replied or screening" },
  { key: "interviews", title: "Interviews", stages: ["interview", "task"], hint: "Interviews and tasks" },
  { key: "offer", title: "Offer", stages: ["offer", "won"], hint: "Offers and wins" },
  { key: "closed", title: "Closed", stages: ["rejected", "lost", "ghosted", "withdrawn"], hint: "Rejected, lost, ghosted" },
];

function qs(sp: SP, patch: Partial<Record<keyof SP, string | undefined>>) {
  const p = new URLSearchParams();
  const merged = { ...sp, ...patch } as Record<string, string | undefined>;
  for (const [k, v] of Object.entries(merged)) if (v) p.set(k, v);
  const s = p.toString();
  return `/admin/pipeline/${s ? `?${s}` : ""}`;
}

function Hidden({ id, back }: { id: number; back?: string }) {
  return (
    <>
      <input type="hidden" name="id" value={id} />
      {back && <input type="hidden" name="back" value={back} />}
    </>
  );
}

/* ---------- pieces ---------- */
function Dots({ it }: { it: Item }) {
  if (it.stage !== "sent") return null;
  return (
    <span className="inline-flex items-center gap-1" title={`${it.follow_ups} of ${MAX_FOLLOW_UPS} follow-ups sent`}>
      {Array.from({ length: MAX_FOLLOW_UPS }, (_, i) => (
        <span key={i} className={`size-1.5 rounded-full ${i < it.follow_ups ? "bg-ink" : "bg-ink/15"}`} />
      ))}
    </span>
  );
}

function DueChip({ it, t }: { it: Item; t: string }) {
  if (!it.next_on) return null;
  const n = diff(it.next_on, t);
  const tone = n < 0 ? "bg-red-500/10 text-red-700 dark:text-red-300" : n === 0 ? "bg-amber-500/15 text-amber-800 dark:text-amber-300" : "bg-ink/[0.06] text-muted";
  return <span className={`${chip} ${tone}`}>{rel(it.next_on, t)}</span>;
}

function Card({ it, t, sp }: { it: Item; t: string; sp: SP }) {
  return (
    <Link
      href={qs(sp, { item: String(it.id), new: undefined })}
      scroll={false}
      className="block rounded-xl border border-line bg-white p-3 shadow-[0_1px_2px_rgb(0_0_0/0.04)] transition hover:border-ink/25 hover:shadow-[0_6px_20px_-12px_rgb(0_0_0/0.35)]"
    >
      <div className="flex items-start gap-2">
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[14px] font-semibold text-ink">{it.company}</span>
          <span className="block truncate text-[12.5px] text-text">{it.role || "—"}</span>
        </span>
        {it.priority === "A" && <span className={`${chip} bg-ink text-white`} title="Priority A">A</span>}
      </div>
      {it.contact && <p className="mt-1.5 truncate text-[12px] text-muted">{it.contact}{it.contact_role ? ` · ${it.contact_role}` : ""}</p>}
      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
        <span className={`${chip} ${KIND_TONE[it.kind]}`}>{KIND_SHORT[it.kind]}</span>
        <Dots it={it} />
        <span className="ml-auto"><DueChip it={it} t={t} /></span>
      </div>
    </Link>
  );
}

function QuickActions({ it, back, size = "sm" }: { it: Item; back?: string; size?: "sm" | "md" }) {
  const b = size === "md" ? ghostBtn : "inline-flex items-center rounded-md border border-line bg-white px-2 py-1 text-[12px] font-semibold text-ink hover:border-ink/30";
  const p = size === "md" ? solidBtn : "inline-flex items-center rounded-md bg-ink px-2 py-1 text-[12px] font-semibold text-white hover:opacity-90";
  const waiting = it.stage === "sent";
  const last = waiting && it.follow_ups >= MAX_FOLLOW_UPS;
  const closed = stageOf(it.stage).group === "closed";
  if (closed) return null;
  return (
    <div className="flex flex-wrap gap-1.5">
      {it.stage === "planned" && (
        <form action={markSent}><Hidden id={it.id} back={back} /><button className={p}>Mark as sent</button></form>
      )}
      {waiting && !last && (
        <form action={followUp}><Hidden id={it.id} back={back} /><button className={p}>Follow-up {it.follow_ups + 1} sent</button></form>
      )}
      {!waiting && it.stage !== "planned" && (
        <form action={followUp}><Hidden id={it.id} back={back} /><button className={p}>{it.stage === "replied" ? "Replied to them" : "Checked in"}</button></form>
      )}
      {waiting && (
        <form action={gotReply}><Hidden id={it.id} back={back} /><button className={b}>Got a reply</button></form>
      )}
      {waiting && (
        <form action={setStage}><Hidden id={it.id} back={back} /><input type="hidden" name="stage" value="ghosted" /><button className={b}>Ghosted</button></form>
      )}
      {!waiting && it.stage !== "planned" && (
        <form action={setStage}><Hidden id={it.id} back={back} /><input type="hidden" name="stage" value={it.stage === "replied" ? "screening" : it.stage === "screening" ? "interview" : it.stage === "interview" ? "offer" : it.stage === "task" ? "interview" : "won"} /><button className={b}>Next stage →</button></form>
      )}
      <form action={setStage}><Hidden id={it.id} back={back} /><input type="hidden" name="stage" value={it.kind === "job" ? "rejected" : "lost"} /><button className={b}>{it.kind === "job" ? "Rejected" : "Lost"}</button></form>
    </div>
  );
}

function tipFor(it: Item) {
  if (it.stage === "planned") return "Apply or send the first message, then mark it as sent.";
  if (it.stage === "sent") return it.follow_ups >= MAX_FOLLOW_UPS ? "Every follow-up is sent. If they don't reply, it closes as Ghosted on its own." : FOLLOW_UP_TIPS[it.kind]?.[it.follow_ups];
  if (it.stage === "replied") return "They replied: answer today and propose a 15-minute call.";
  if (it.stage === "screening" || it.stage === "interview") return "Prepare: pick the two closest case studies and send a thank-you the same day.";
  if (it.stage === "task") return "Agree the scope and deadline of the task in writing.";
  if (it.stage === "offer") return "Review the offer and reply with questions or next steps.";
  return null;
}

function Fields({ it }: { it?: Item }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <label className={label}>Type
        <select name="kind" defaultValue={it?.kind ?? "job"} className={`${field} mt-1`}>
          {Object.entries(KINDS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </label>
      <label className={label}>Priority
        <select name="priority" defaultValue={it?.priority ?? "B"} className={`${field} mt-1`}>
          <option value="A">A · dream fit</option>
          <option value="B">B · good fit</option>
          <option value="C">C · worth a try</option>
        </select>
      </label>
      <label className={label}>Company *
        <input name="company" required defaultValue={it?.company} placeholder="Company name" className={`${field} mt-1`} />
      </label>
      <label className={label}>Role / job title
        <input name="role" defaultValue={it?.role ?? ""} placeholder="Senior Product Designer" className={`${field} mt-1`} />
      </label>
      <label className={label}>Person
        <input name="contact" defaultValue={it?.contact ?? ""} placeholder="Full name" className={`${field} mt-1`} />
      </label>
      <label className={label}>Their title
        <input name="contact_role" defaultValue={it?.contact_role ?? ""} placeholder="Founder & CEO" className={`${field} mt-1`} />
      </label>
      <label className={label}>Their LinkedIn / profile
        <input name="contact_url" defaultValue={it?.contact_url ?? ""} placeholder="https://linkedin.com/in/…" className={`${field} mt-1`} />
      </label>
      <label className={label}>Their email
        <input name="contact_email" type="email" defaultValue={it?.contact_email ?? ""} placeholder="name@company.com" className={`${field} mt-1`} />
      </label>
      <label className={label}>Job post link
        <input name="link" defaultValue={it?.link ?? ""} placeholder="https://…" className={`${field} mt-1`} />
      </label>
      <label className={label}>Company website
        <input name="company_url" defaultValue={it?.company_url ?? ""} placeholder="https://…" className={`${field} mt-1`} />
      </label>
      <label className={label}>CV / file sent
        <input name="attachment" defaultValue={it?.attachment ?? ""} placeholder="Ali-Aziz-CV-AI-Product.pdf" className={`${field} mt-1`} />
      </label>
      <label className={label}>Channel
        <select name="channel" defaultValue={it?.channel ?? "LinkedIn Jobs"} className={`${field} mt-1`}>
          {CHANNELS.map((c) => <option key={c}>{c}</option>)}
        </select>
      </label>
      {it && (
        <label className={label}>Next follow-up / step
          <input type="date" name="next_on" defaultValue={it.next_on ?? ""} className={`${field} mt-1`} />
        </label>
      )}
      <label className={`${label} sm:col-span-2`}>Who they are / why it fits
        <textarea name="about" rows={3} defaultValue={it?.about ?? ""} placeholder="What the company does, who the person is, why Ali fits…" className={`${field} mt-1`} />
      </label>
      <label className={`${label} sm:col-span-2`}>Message sent (exact text; start emails with "Subject: …")
        <textarea name="message" rows={6} defaultValue={it?.message ?? ""} placeholder="Subject: …" className={`${field} mt-1 font-mono text-[12.5px]`} />
      </label>
      <label className={`${label} sm:col-span-2`}>Notes
        <textarea name="notes" rows={3} defaultValue={it?.notes ?? ""} placeholder="Why it fits, which case study you sent, what they said…" className={`${field} mt-1`} />
      </label>
    </div>
  );
}

/* ---------- overlays ---------- */
function Overlay({ close, children, side = "right" }: { close: string; children: React.ReactNode; side?: "right" | "center" }) {
  return (
    <div className="fixed inset-0 z-50">
      <Link href={close} scroll={false} aria-label="Close" className="absolute inset-0 bg-black/30 backdrop-blur-[2px]" />
      <div
        role="dialog"
        aria-modal="true"
        className={
          side === "right"
            ? "absolute inset-y-0 right-0 flex w-full max-w-[640px] flex-col overflow-y-auto border-l border-line bg-bg shadow-2xl"
            : "absolute top-[6vh] left-1/2 max-h-[88vh] w-[min(640px,94vw)] -translate-x-1/2 overflow-y-auto rounded-2xl border border-line bg-bg shadow-2xl"
        }
      >
        {children}
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-line bg-surface/60 p-4">
      <h3 className="text-[12px] font-semibold tracking-wide text-muted uppercase">{title}</h3>
      <div className="mt-3 space-y-2.5">{children}</div>
    </section>
  );
}

/** One label/value line; hidden when there's no value. */
function Row({ k, v }: { k: string; v: React.ReactNode }) {
  if (v == null || v === "") return null;
  return (
    <div className="grid grid-cols-[84px_minmax(0,1fr)] gap-3 text-sm">
      <span className="text-muted">{k}</span>
      <span className="min-w-0 text-ink">{v}</span>
    </div>
  );
}

const short = (u: string) => u.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

/** "Subject: …" on the first line becomes the subject; the rest is the body. */
function splitMessage(m: string | null) {
  if (!m) return { subject: null, body: null };
  const match = m.match(/^Subject:\s*(.+)\n+([\s\S]*)$/i);
  return match ? { subject: match[1].trim(), body: match[2].trim() } : { subject: null, body: m.trim() };
}

function ItemPanel({ it, sp, t }: { it: Item; sp: SP; t: string }) {
  const close = qs(sp, { item: undefined });
  const back = qs(sp, {});
  const st = stageOf(it.stage);
  const plan = it.stage === "sent" ? followUpPlan(it) : null;
  const events = eventsFor(it.id);
  const tip = tipFor(it);
  const legacyEmail = it.contact_url && it.contact_url.includes("@") && !it.contact_url.startsWith("http") ? it.contact_url : null;
  if (legacyEmail && !it.contact_email) it = { ...it, contact_email: legacyEmail };
  const profileHref = it.contact_url && !legacyEmail ? it.contact_url : null;
  const postLink = it.link && it.link !== it.company_url ? it.link : null;
  const links = [
    postLink && { label: it.kind === "job" ? "Job post" : "Source", href: postLink },
    profileHref && { label: it.contact ? `${it.contact.split(" ")[0]}'s profile` : "Profile", href: profileHref },
    it.contact_email && { label: "Email", href: `mailto:${it.contact_email}` },
    it.company_url && { label: "Website", href: it.company_url },
  ].filter(Boolean) as { label: string; href: string }[];
  const msg = splitMessage(it.message);
  const EV: Record<string, string> = { created: "Added", sent: it.kind === "job" ? "Applied" : "First message sent", follow_up: "Follow-up sent", reply: "They replied", stage: "Stage changed" };
  return (
    <Overlay close={close}>
      <div className="sticky top-0 z-10 flex items-center gap-2 border-b border-line bg-bg/95 px-6 py-3 backdrop-blur">
        <span className={`${chip} ${STAGE_TONE[st.group]}`}>{st.label}</span>
        <span className={`${chip} ${KIND_TONE[it.kind]}`}>{KINDS[it.kind]}</span>
        <Link href={close} scroll={false} className="ml-auto rounded-md px-2 py-1 text-sm text-muted hover:bg-ink/[0.06] hover:text-ink">Close ✕</Link>
      </div>
      <div className="space-y-5 px-6 py-5">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-ink">{it.company}</h2>
          <p className="mt-0.5 text-[15px] text-text">{it.role || "—"}</p>
          <p className="mt-2 text-[13px] text-muted">
            {it.channel ?? "—"} · Priority {it.priority} · {it.sent_on ? `Sent ${fmt(it.sent_on)}` : "Not sent yet"}
            {it.last_touch && it.last_touch !== it.sent_on ? ` · Last touch ${fmt(it.last_touch)}` : ""}
          </p>
          {links.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {links.map((l) => (
                <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer" className={ghostBtn}>{l.label} ↗</a>
              ))}
            </div>
          )}
        </div>

        <Section title="Who">
          <Row k="Person" v={it.contact ? <>{it.contact}{it.contact_role && <span className="text-muted"> · {it.contact_role}</span>}</> : null} />
          <Row k="Email" v={it.contact_email ? <a href={`mailto:${it.contact_email}`} className="underline underline-offset-2">{it.contact_email}</a> : null} />
          <Row k="Profile" v={profileHref ? <a href={profileHref} target="_blank" rel="noopener noreferrer" className="break-all underline underline-offset-2">{short(profileHref)}</a> : null} />
          <Row k={it.kind === "job" ? "Job post" : "Source"} v={postLink ? <a href={postLink} target="_blank" rel="noopener noreferrer" className="break-all underline underline-offset-2">{short(postLink)}</a> : null} />
          <Row k="Website" v={it.company_url ? <a href={it.company_url} target="_blank" rel="noopener noreferrer" className="break-all underline underline-offset-2">{short(it.company_url)}</a> : null} />
          {it.about && <p className="border-t border-line pt-3 text-sm leading-relaxed whitespace-pre-wrap text-text">{it.about}</p>}
        </Section>

        {(it.message || it.attachment) && (
          <Section title={it.kind === "job" ? "What we sent with the application" : "What we sent"}>
            {msg.subject && <Row k="Subject" v={<span className="font-semibold">{msg.subject}</span>} />}
            <Row k="Attached" v={it.attachment} />
            {msg.body && (
              <div className="max-h-80 overflow-y-auto rounded-lg border border-line bg-white px-4 py-3 text-[13.5px] leading-relaxed whitespace-pre-wrap text-ink dark:bg-surface">
                {msg.body}
              </div>
            )}
          </Section>
        )}

        {tip && (
          <div className="rounded-xl border border-line bg-surface p-4">
            <p className="text-[12px] font-semibold tracking-wide text-muted uppercase">Next step {it.next_on && `· ${rel(it.next_on, t)}`}</p>
            <p className="mt-1 text-sm text-ink">{tip}</p>
            <div className="mt-3"><QuickActions it={it} back={back} size="md" /></div>
          </div>
        )}

        {plan && (
          <div>
            <p className="text-[12px] font-semibold tracking-wide text-muted uppercase">Follow-up schedule</p>
            <ol className="mt-3 space-y-0">
              {plan.map((s, i) => (
                <li key={i} className="relative flex gap-3 pb-4 last:pb-0">
                  {i < plan.length - 1 && <span className="absolute top-5 left-[9px] h-[calc(100%-12px)] w-px bg-line" />}
                  <span className={`relative mt-0.5 grid size-[19px] shrink-0 place-items-center rounded-full border-2 ${s.done ? "border-ink bg-ink text-white" : s.current ? "border-amber-500 bg-white" : "border-line bg-white"}`}>
                    {s.done && <Icon name="check" className="size-3" />}
                  </span>
                  <span className="flex flex-1 items-baseline justify-between gap-3">
                    <span className={`text-sm ${s.current ? "font-semibold text-ink" : s.done ? "text-text" : "text-muted"}`}>{s.label}</span>
                    <span className="text-xs text-muted tabular-nums">{fmt(s.day)}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        )}


        {it.notes && (
          <div>
            <p className="text-[12px] font-semibold tracking-wide text-muted uppercase">Notes</p>
            <p className="mt-1.5 text-sm whitespace-pre-wrap text-text">{it.notes}</p>
          </div>
        )}

        <div>
          <p className="text-[12px] font-semibold tracking-wide text-muted uppercase">Move to stage</p>
          <form action={setStage} className="mt-2 flex gap-2">
            <Hidden id={it.id} back={back} />
            <select name="stage" defaultValue={it.stage} className={field}>
              {STAGES.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
            </select>
            <button className={solidBtn}>Move</button>
          </form>
        </div>

        <div>
          <p className="text-[12px] font-semibold tracking-wide text-muted uppercase">Activity</p>
          <ul className="mt-2 space-y-1.5">
            {events.map((e) => (
              <li key={e.id} className="flex items-baseline justify-between gap-3 text-sm">
                <span className="text-text">
                  {EV[e.type] ?? e.type}
                  {e.type === "follow_up" && e.detail?.startsWith("#") ? ` ${e.detail}` : e.type === "stage" && e.detail ? `: ${stageOf(e.detail.split(" ")[0]).label}` : ""}
                </span>
                <span className="text-xs text-muted tabular-nums">{fmt(e.day)}</span>
              </li>
            ))}
          </ul>
        </div>

        <details className="rounded-xl border border-line p-4">
          <summary className="cursor-pointer text-sm font-semibold text-ink">Edit details</summary>
          <form action={updateItem} className="mt-4 space-y-4">
            <Hidden id={it.id} back={back} />
            <Fields it={it} />
            <div className="flex flex-wrap items-center gap-3 border-t border-line pt-4">
              <label className="flex items-center gap-2 text-[12px] text-red-700 dark:text-red-400">
                <input type="checkbox" name="delete" className="size-3.5" /> Delete this item for good
              </label>
              <button className={`${solidBtn} ml-auto`}>Save</button>
            </div>
          </form>
        </details>
      </div>
    </Overlay>
  );
}

function AddDialog({ sp, t }: { sp: SP; t: string }) {
  const close = qs(sp, { new: undefined });
  return (
    <Overlay close={close} side="center">
      <form action={addItem} className="p-6">
        <input type="hidden" name="back" value={close} />
        <div className="flex items-center">
          <h2 className="text-lg font-bold text-ink">Add to pipeline</h2>
          <Link href={close} scroll={false} className="ml-auto rounded-md px-2 py-1 text-sm text-muted hover:bg-ink/[0.06]">✕</Link>
        </div>
        <p className="mt-1 text-sm text-muted">A job you applied to, or a person you reached out to. Follow-ups are scheduled for you.</p>
        <div className="mt-5"><Fields /></div>
        <div className="mt-5 flex flex-wrap items-center gap-3 rounded-xl bg-surface p-3">
          <label className="flex items-center gap-2 text-sm font-medium text-ink">
            <input type="checkbox" name="sent" defaultChecked className="size-4" /> Already sent on
          </label>
          <input type="date" name="sent_on" defaultValue={t} className="rounded-lg border border-line bg-white px-2.5 py-1.5 text-sm text-ink" />
          <span className="text-[12px] text-muted">Untick to save it under To do.</span>
        </div>
        <p className="mt-3 text-[12px] text-muted">
          Follow-ups: applications after {CADENCE.job.gaps.join(", ")} days · messages after {CADENCE.hiring.gaps.join(", ")} days · Ghosted {CADENCE.job.closeAfter} days after the last one.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <Link href={close} scroll={false} className={ghostBtn}>Cancel</Link>
          <button className={solidBtn}>Add</button>
        </div>
      </form>
    </Overlay>
  );
}

/* ---------- page ---------- */
export default async function PipelinePage({ searchParams }: { searchParams: Promise<SP> }) {
  await requireAdmin();
  const ghosted = autoGhost();
  const sp = await searchParams;
  const view = sp.view === "board" || sp.view === "list" ? sp.view : "today";
  const t = today();
  const week = /^\d{4}-\d{2}-\d{2}$/.test(sp.week ?? "") ? weekStart(sp.week as string) : weekStart(t);
  const thisWeek = week === weekStart(t);
  const ws = weekStats(week);
  const prev = weekStats(addDays(week, -7));
  const tg = targets();
  const f = funnel();
  const all = listItems();
  const q = (sp.q ?? "").toLowerCase();
  const rows = all.filter((r) => (!sp.kind || r.kind === sp.kind) && (!q || [r.company, r.role, r.contact, r.notes].join(" ").toLowerCase().includes(q)));
  const open = rows.filter((r) => stageOf(r.stage).group !== "closed");
  const late = open.filter((r) => r.next_on && r.next_on < t);
  const dueToday = open.filter((r) => r.next_on === t);
  const soon = open.filter((r) => r.next_on && r.next_on > t && r.next_on <= addDays(t, 7));
  const panel = sp.item ? getItem(Number(sp.item)) : undefined;
  const replyRate = f.sent ? Math.round((f.replied / f.sent) * 100) : 0;

  const metrics = [
    { label: "Applications", value: ws.applications, target: tg.applications, prev: prev.applications },
    { label: "Outreach messages", value: ws.outreach, target: tg.outreach, prev: prev.outreach },
    { label: "Follow-ups", value: ws.followUps, target: tg.followUps, prev: prev.followUps },
    { label: "Replies", value: ws.replies, target: tg.replies, prev: prev.replies },
    { label: "Calls & interviews", value: ws.interviews, target: tg.interviews, prev: prev.interviews },
  ];

  const tabs = [
    { key: "today", label: "Today", count: late.length + dueToday.length },
    { key: "board", label: "Board", count: open.length },
    { key: "list", label: "All", count: rows.length },
  ];

  return (
    <div className="max-w-[1400px]">
      {/* Header */}
      <div className="flex flex-wrap items-end gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">Pipeline</h1>
          <p className="mt-1 text-sm text-muted">Applications and outreach, with follow-ups scheduled for you.</p>
        </div>
        <Link href={qs(sp, { new: "1", item: undefined })} scroll={false} className={`${solidBtn} ml-auto px-4 py-2 text-sm`}>
          <Icon name="plus" className="size-4" /> Add
        </Link>
      </div>
      {ghosted > 0 && (
        <p className="mt-3 rounded-lg bg-surface px-3 py-2 text-sm text-text">{ghosted} item{ghosted > 1 ? "s" : ""} had no reply after the last follow-up and moved to Ghosted.</p>
      )}

      {/* Week */}
      <section className="mt-5 rounded-2xl border border-line bg-white p-5">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-[15px] font-semibold text-ink">{thisWeek ? "This week" : "Week"}</h2>
          <span className="text-sm text-muted">{fmt(week)} – {fmt(addDays(week, 6))}</span>
          <span className="ml-auto flex items-center gap-1">
            <Link href={qs(sp, { week: addDays(week, -7) })} className="rounded-md px-2 py-1 text-sm text-muted hover:bg-ink/[0.06] hover:text-ink" aria-label="Previous week">←</Link>
            {!thisWeek && <Link href={qs(sp, { week: undefined })} className="rounded-md px-2 py-1 text-xs font-semibold text-muted hover:bg-ink/[0.06]">Today</Link>}
            <Link href={qs(sp, { week: addDays(week, 7) })} className="rounded-md px-2 py-1 text-sm text-muted hover:bg-ink/[0.06] hover:text-ink" aria-label="Next week">→</Link>
          </span>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-3 lg:grid-cols-5">
          {metrics.map((m) => {
            const pct = m.target ? Math.min(100, Math.round((m.value / m.target) * 100)) : 0;
            return (
              <div key={m.label}>
                <p className="text-[12.5px] font-medium text-muted">{m.label}</p>
                <p className="mt-1 text-[26px] leading-none font-bold text-ink tabular-nums">
                  {m.value}
                  {m.target > 0 && <span className="text-[15px] font-medium text-muted"> / {m.target}</span>}
                </p>
                <div className="mt-2.5 h-1 overflow-hidden rounded-full bg-ink/[0.07]">
                  <div className={`h-full rounded-full ${m.target && pct >= 100 ? "bg-emerald-500" : "bg-ink"}`} style={{ width: `${m.target ? pct : m.value ? 100 : 0}%` }} />
                </div>
                <p className="mt-1.5 text-[11.5px] text-muted">{m.target ? `${pct}% of target` : "Every one that's due"} · last week {m.prev}</p>
              </div>
            );
          })}
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-1 border-t border-line pt-4 text-[13px] text-text">
          <span className="font-semibold text-ink">All time</span>
          <span>{f.sent} sent</span><span className="text-muted">→</span>
          <span>{f.replied} replies <span className="text-muted">({replyRate}%)</span></span><span className="text-muted">→</span>
          <span>{f.interviewed} calls & interviews</span><span className="text-muted">→</span>
          <span>{f.offers} offers</span>
          <Link href={qs(sp, { targets: sp.targets ? undefined : "1" })} scroll={false} className="ml-auto text-[12px] font-medium text-muted underline underline-offset-2 hover:text-ink">Weekly targets</Link>
        </div>
        {sp.targets && (
          <form action={saveTargets} className="mt-3 flex flex-wrap items-end gap-3 rounded-xl bg-surface p-3">
            {([["applications", "Applications"], ["outreach", "Messages"], ["followUps", "Follow-ups (0 = all due)"], ["replies", "Replies"], ["interviews", "Calls & interviews"]] as const).map(([k, l]) => (
              <label key={k} className={label}>{l}
                <input type="number" min={0} max={500} name={k} defaultValue={tg[k]} className="mt-1 block w-24 rounded-lg border border-line bg-white px-2.5 py-1.5 text-sm text-ink" />
              </label>
            ))}
            <button className={solidBtn}>Save targets</button>
          </form>
        )}
      </section>

      {/* Tabs + filters */}
      <div className="mt-6 flex flex-wrap items-center gap-3 border-b border-line">
        <nav className="-mb-px flex gap-1" aria-label="Pipeline views">
          {tabs.map((tb) => (
            <Link
              key={tb.key}
              href={qs(sp, { view: tb.key === "today" ? undefined : tb.key, item: undefined })}
              className={`flex items-center gap-2 border-b-2 px-3 pb-2.5 text-sm font-semibold ${view === tb.key ? "border-ink text-ink" : "border-transparent text-muted hover:text-ink"}`}
            >
              {tb.label}
              <span className={`rounded-full px-1.5 text-[11px] ${view === tb.key ? "bg-ink text-white" : "bg-ink/[0.07] text-muted"}`}>{tb.count}</span>
            </Link>
          ))}
        </nav>
        <form className="mb-2 ml-auto flex flex-wrap gap-2">
          {view !== "today" && <input type="hidden" name="view" value={view} />}
          <input name="q" defaultValue={sp.q ?? ""} placeholder="Search…" className="w-44 rounded-lg border border-line bg-white px-3 py-1.5 text-sm text-ink" />
          <select name="kind" defaultValue={sp.kind ?? ""} className="rounded-lg border border-line bg-white px-2.5 py-1.5 text-sm text-ink">
            <option value="">All types</option>
            {Object.entries(KINDS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          <button className={ghostBtn}>Filter</button>
        </form>
      </div>

      {/* Today */}
      {view === "today" && (
        <div className="mt-6 space-y-8">
          {[
            { title: "Late", items: late, tone: "text-red-700 dark:text-red-300", empty: null },
            { title: "Due today", items: dueToday, tone: "text-ink", empty: "Nothing else due today." },
            { title: "Coming up this week", items: soon, tone: "text-muted", empty: null },
          ].map((g) =>
            !g.items.length && !g.empty ? null : (
              <section key={g.title}>
                <h3 className={`text-[13px] font-semibold tracking-wide uppercase ${g.tone}`}>{g.title} <span className="font-normal text-muted">{g.items.length}</span></h3>
                {g.items.length ? (
                  <ul className="mt-3 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
                    {g.items.map((it) => (
                      <li key={it.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
                        <Link href={qs(sp, { item: String(it.id) })} scroll={false} className="min-w-0 flex-1">
                          <span className="flex flex-wrap items-center gap-2">
                            <span className="font-semibold text-ink">{it.company}</span>
                            <span className="text-sm text-text">{it.role}</span>
                            <span className={`${chip} ${KIND_TONE[it.kind]}`}>{KIND_SHORT[it.kind]}</span>
                            <Dots it={it} />
                          </span>
                          <span className="mt-1 block text-[13px] text-muted">{tipFor(it)}</span>
                        </Link>
                        <span className="flex shrink-0 items-center gap-3">
                          <DueChip it={it} t={t} />
                          <QuickActions it={it} />
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-3 rounded-2xl border border-dashed border-line p-6 text-center text-sm text-muted">{g.empty}</p>
                )}
              </section>
            ),
          )}
          {!all.length && (
            <div className="rounded-2xl border border-dashed border-line p-10 text-center">
              <p className="font-semibold text-ink">Your pipeline is empty</p>
              <p className="mt-1 text-sm text-muted">Add each job you apply to and each person you message. Follow-ups will show up here on the right day.</p>
              <Link href={qs(sp, { new: "1" })} scroll={false} className={`${solidBtn} mt-4`}>Add the first one</Link>
            </div>
          )}
        </div>
      )}

      {/* Board */}
      {view === "board" && (
        <div className="mt-5 -mx-4 overflow-x-auto px-4 pb-4 sm:-mx-8 sm:px-8">
          <div className="grid min-w-[1100px] grid-cols-6 gap-3">
            {COLUMNS.map((c) => {
              const list = rows.filter((r) => c.stages.includes(r.stage));
              const shown = c.key === "closed" ? list.slice(0, 8) : list;
              return (
                <div key={c.key} className="flex min-h-[200px] flex-col rounded-2xl bg-surface p-2.5">
                  <div className="flex items-center gap-2 px-1.5 pt-1 pb-2.5">
                    <span className="text-[13px] font-semibold text-ink">{c.title}</span>
                    <span className="rounded-full bg-ink/[0.07] px-1.5 text-[11px] font-semibold text-muted">{list.length}</span>
                  </div>
                  <div className="flex flex-1 flex-col gap-2">
                    {shown.map((it) => <Card key={it.id} it={it} t={t} sp={sp} />)}
                    {!list.length && <p className="px-1.5 text-[12px] text-muted">{c.hint}</p>}
                    {list.length > shown.length && (
                      <Link href={qs(sp, { view: "list" })} className="px-1.5 text-[12px] font-medium text-muted underline">+{list.length - shown.length} more</Link>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* List */}
      {view === "list" && (
        <div className="mt-5 overflow-x-auto rounded-2xl border border-line bg-white">
          <table className="w-full min-w-[860px] text-sm">
            <thead>
              <tr className="border-b border-line text-left text-[12px] text-muted">
                {["Company", "Role", "Type", "Channel", "Stage", "Follow-ups", "Sent", "Next"].map((h) => (
                  <th key={h} className="px-4 py-2.5 font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((it) => {
                const st = stageOf(it.stage);
                return (
                  <tr key={it.id} className="hover:bg-surface">
                    <td className="px-4 py-2.5">
                      <Link href={qs(sp, { item: String(it.id) })} scroll={false} className="font-semibold text-ink hover:underline">{it.company}</Link>
                      {it.priority === "A" && <span className={`${chip} ml-2 bg-ink text-white`}>A</span>}
                    </td>
                    <td className="px-4 py-2.5 text-text">{it.role || "—"}</td>
                    <td className="px-4 py-2.5"><span className={`${chip} ${KIND_TONE[it.kind]}`}>{KIND_SHORT[it.kind]}</span></td>
                    <td className="px-4 py-2.5 text-text">{it.channel}</td>
                    <td className="px-4 py-2.5"><span className={`${chip} ${STAGE_TONE[st.group]}`}>{st.label}</span></td>
                    <td className="px-4 py-2.5">{it.stage === "sent" ? <Dots it={it} /> : <span className="text-muted">—</span>}</td>
                    <td className="px-4 py-2.5 text-text tabular-nums">{fmt(it.sent_on)}</td>
                    <td className="px-4 py-2.5">{st.group === "closed" ? <span className="text-muted">—</span> : <DueChip it={it} t={t} />}</td>
                  </tr>
                );
              })}
              {!rows.length && (
                <tr><td colSpan={8} className="px-4 py-10 text-center text-muted">Nothing here yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {panel && <ItemPanel it={panel} sp={sp} t={t} />}
      {sp.new && <AddDialog sp={sp} t={t} />}
    </div>
  );
}
