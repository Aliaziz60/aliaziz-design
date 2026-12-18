// Job applications and outreach (hiring managers, recruiters, founders, partners) with a standard follow-up cadence.
// Private admin data: lives only in SQLite, never in the public repo.
import { db } from "@/lib/db";
import { getSetting } from "@/lib/settings";

db.exec(`
CREATE TABLE IF NOT EXISTS pipeline (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  kind TEXT NOT NULL,            -- job | hiring | client | partner
  company TEXT NOT NULL,
  role TEXT,                     -- job title, or the contact's role
  contact TEXT,                  -- person's name
  contact_url TEXT,              -- LinkedIn / email / profile
  link TEXT,                     -- job post or company page
  channel TEXT,
  priority TEXT NOT NULL DEFAULT 'B',
  stage TEXT NOT NULL DEFAULT 'planned',
  sent_on TEXT,                  -- first touch (YYYY-MM-DD, Pakistan date)
  last_touch TEXT,
  follow_ups INTEGER NOT NULL DEFAULT 0,
  next_on TEXT,                  -- next follow-up or next step
  notes TEXT
);
CREATE TABLE IF NOT EXISTS pipeline_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  item_id INTEGER NOT NULL,
  at TEXT NOT NULL DEFAULT (datetime('now')),
  day TEXT NOT NULL,             -- Pakistan date, for weekly metrics
  type TEXT NOT NULL,            -- created | sent | follow_up | reply | stage
  detail TEXT
);
CREATE INDEX IF NOT EXISTS pipeline_events_day ON pipeline_events(day);
`);

// Full detail of who we contacted and what we sent (added Dec 2026).
const EXTRA_COLS = ["contact_role", "contact_email", "company_url", "about", "message", "attachment"];
{
  const have = new Set((db.prepare("PRAGMA table_info(pipeline)").all() as { name: string }[]).map((c) => c.name));
  for (const c of EXTRA_COLS) if (!have.has(c)) db.exec(`ALTER TABLE pipeline ADD COLUMN ${c} TEXT`);
}

export const KINDS: Record<string, string> = { job: "Job application", hiring: "Hiring manager / recruiter", client: "Client / founder", partner: "Agency / partner" };
export const CHANNELS = ["LinkedIn Jobs", "LinkedIn DM", "Email", "Company careers page", "Wellfound", "Referral", "Upwork", "Contra", "Toptal", "X / Twitter", "Slack / community", "Other"];

/** Stages in order. "waiting" = sent, no reply yet (the follow-up cadence runs); "talking" = in conversation (next step date set by hand). */
export const STAGES: { key: string; label: string; group: "todo" | "waiting" | "talking" | "closed" }[] = [
  { key: "planned", label: "To apply / to contact", group: "todo" },
  { key: "sent", label: "Applied / sent", group: "waiting" },
  { key: "replied", label: "Replied", group: "talking" },
  { key: "screening", label: "Screening call", group: "talking" },
  { key: "interview", label: "Interviewing", group: "talking" },
  { key: "task", label: "Design task", group: "talking" },
  { key: "offer", label: "Offer / proposal", group: "talking" },
  { key: "won", label: "Won / hired", group: "closed" },
  { key: "rejected", label: "Rejected", group: "closed" },
  { key: "lost", label: "Lost", group: "closed" },
  { key: "ghosted", label: "Ghosted", group: "closed" },
  { key: "withdrawn", label: "Withdrawn", group: "closed" },
];
export const stageOf = (k: string) => STAGES.find((s) => s.key === k) ?? STAGES[0];

/**
 * Standard follow-up cadence (days after the previous touch). Three follow-ups, then a close-out window:
 * if still no reply when that passes, the item is marked Ghosted automatically.
 * Job applications: a week apart (hiring teams move slower). Direct outreach: 3, 5, 7 days (short, polite, the last one a "closing the loop" note).
 */
export const CADENCE: Record<string, { gaps: number[]; closeAfter: number }> = {
  job: { gaps: [7, 7, 7], closeAfter: 7 },
  hiring: { gaps: [3, 5, 7], closeAfter: 7 },
  client: { gaps: [3, 5, 7], closeAfter: 7 },
  partner: { gaps: [4, 7, 7], closeAfter: 7 },
};
export const MAX_FOLLOW_UPS = 3;

/** What to say at each follow-up (no rates, no invented claims: point at real work on the site). */
export const FOLLOW_UP_TIPS: Record<string, string[]> = {
  job: [
    "Follow-up 1: short note to the recruiter or hiring manager on LinkedIn: you applied, one line on why you fit, link the closest case study.",
    "Follow-up 2: add something new: a relevant case study, or a 2–3 line idea about their product.",
    "Follow-up 3 (last): close the loop politely: still interested, happy to share more, thanks for their time.",
  ],
  hiring: [
    "Follow-up 1: bump with one line of value: the case study that matches their product.",
    "Follow-up 2: share something useful (a short teardown idea, a relevant post) — no ask beyond a short call.",
    "Follow-up 3 (last): 'closing the loop' note; leave the door open.",
  ],
  client: [
    "Follow-up 1: one line + the closest case study and its result.",
    "Follow-up 2: a concrete idea for their product, or offer a 15-min intro call (aliaziz.design/book/).",
    "Follow-up 3 (last): 'closing the loop' — happy to help later; no pressure.",
  ],
  partner: [
    "Follow-up 1: one line on how you complement their team (AI product design + front-end build).",
    "Follow-up 2: share a relevant case study or capacity window.",
    "Follow-up 3 (last): close the loop; keep the door open.",
  ],
};

export type Item = {
  id: number; created_at: string; updated_at: string; kind: string; company: string; role: string | null; contact: string | null;
  contact_url: string | null; link: string | null; channel: string | null; priority: string; stage: string; sent_on: string | null;
  last_touch: string | null; follow_ups: number; next_on: string | null; notes: string | null;
  /** The person's title, their email, the company website. */
  contact_role: string | null; contact_email: string | null; company_url: string | null;
  /** Research: who they are, what the company does, why it fits. */
  about: string | null;
  /** The exact message or cover note sent (first line "Subject: …" for emails). */
  message: string | null;
  /** CV or file sent with it. */
  attachment: string | null;
};

/** Today in Pakistan, YYYY-MM-DD. */
export const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Karachi" });
export const addDays = (day: string, n: number) => {
  const d = new Date(`${day}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};
/** Monday of the week containing `day`. */
export const weekStart = (day: string) => {
  const d = new Date(`${day}T12:00:00Z`);
  return addDays(day, -((d.getUTCDay() + 6) % 7));
};

/** Next follow-up date after `done` follow-ups, counted from `from`; after the last one, the close-out date. */
export function nextDue(kind: string, done: number, from: string) {
  const c = CADENCE[kind] ?? CADENCE.hiring;
  return addDays(from, done < c.gaps.length ? c.gaps[done] : c.closeAfter);
}

export function logEvent(itemId: number, type: string, detail = "", day = today()) {
  db.prepare("INSERT INTO pipeline_events (item_id, day, type, detail) VALUES (?, ?, ?, ?)").run(itemId, day, type, detail);
}

/** Close items that had every follow-up and the close-out window passed with no reply. Returns how many. */
export function autoGhost(): number {
  const rows = db.prepare("SELECT id FROM pipeline WHERE stage = 'sent' AND follow_ups >= ? AND next_on IS NOT NULL AND next_on < ?").all(MAX_FOLLOW_UPS, today()) as { id: number }[];
  for (const r of rows) {
    db.prepare("UPDATE pipeline SET stage = 'ghosted', next_on = NULL, updated_at = datetime('now') WHERE id = ?").run(r.id);
    logEvent(r.id, "stage", "ghosted (no reply after the last follow-up)");
  }
  return rows.length;
}

export const listItems = () => db.prepare("SELECT * FROM pipeline ORDER BY coalesce(next_on, '9999') ASC, id DESC").all() as Item[];
export const getItem = (id: number) => db.prepare("SELECT * FROM pipeline WHERE id = ?").get(id) as Item | undefined;

/** Items whose follow-up or next step is due today or overdue (open items only). */
export function dueItems() {
  return db.prepare("SELECT * FROM pipeline WHERE next_on IS NOT NULL AND next_on <= ? AND stage NOT IN ('won','rejected','lost','ghosted','withdrawn') ORDER BY next_on, priority").all(today()) as Item[];
}

export type Targets = { applications: number; outreach: number; followUps: number; replies: number; interviews: number };
export const DEFAULT_TARGETS: Targets = { applications: 10, outreach: 25, followUps: 0, replies: 4, interviews: 1 };
export const targets = () => getSetting<Targets>("pipeline_targets", DEFAULT_TARGETS);

/** Activity counts for the week starting `from` (Monday, Pakistan dates). */
export function weekStats(from: string) {
  const to = addDays(from, 7);
  const q = (sql: string) => (db.prepare(sql).get(from, to) as { n: number }).n;
  const sentBy = (kinds: string) =>
    q(`SELECT count(*) n FROM pipeline_events e JOIN pipeline p ON p.id = e.item_id WHERE e.type = 'sent' AND e.day >= ? AND e.day < ? AND p.kind IN (${kinds})`);
  return {
    applications: sentBy("'job'"),
    outreach: sentBy("'hiring','client','partner'"),
    followUps: q("SELECT count(*) n FROM pipeline_events WHERE type = 'follow_up' AND day >= ? AND day < ?"),
    replies: q("SELECT count(*) n FROM pipeline_events WHERE type = 'reply' AND day >= ? AND day < ?"),
    interviews: q("SELECT count(DISTINCT item_id) n FROM pipeline_events WHERE type = 'stage' AND (detail LIKE 'screening%' OR detail LIKE 'interview%' OR detail LIKE 'task%') AND day >= ? AND day < ?"),
    offers: q("SELECT count(*) n FROM pipeline_events WHERE type = 'stage' AND (detail LIKE 'offer%' OR detail LIKE 'won%') AND day >= ? AND day < ?"),
  };
}

/** All-time funnel: of everything sent, how many got a reply, an interview, an offer. */
export function funnel() {
  const n = (sql: string) => (db.prepare(sql).get() as { n: number }).n;
  const sent = n("SELECT count(*) n FROM pipeline WHERE stage != 'planned'");
  const replied = n("SELECT count(DISTINCT item_id) n FROM pipeline_events WHERE type = 'reply'");
  const interviewed = n("SELECT count(DISTINCT item_id) n FROM pipeline_events WHERE type = 'stage' AND (detail LIKE 'screening%' OR detail LIKE 'interview%' OR detail LIKE 'task%' OR detail LIKE 'offer%' OR detail LIKE 'won%')");
  const offers = n("SELECT count(DISTINCT item_id) n FROM pipeline_events WHERE type = 'stage' AND (detail LIKE 'offer%' OR detail LIKE 'won%')");
  return { sent, replied, interviewed, offers };
}

export type Event = { id: number; item_id: number; at: string; day: string; type: string; detail: string | null };
export const eventsFor = (id: number) => db.prepare("SELECT * FROM pipeline_events WHERE item_id = ? ORDER BY id DESC").all(id) as Event[];

/** The follow-up plan for a waiting item: each step with its date and whether it's done. */
export function followUpPlan(it: Item): { label: string; day: string | null; done: boolean; current: boolean }[] {
  const c = CADENCE[it.kind] ?? CADENCE.hiring;
  const ev = (db.prepare("SELECT day FROM pipeline_events WHERE item_id = ? AND type = 'follow_up' AND detail LIKE '#%' ORDER BY id").all(it.id) as { day: string }[]).map((e) => e.day);
  const steps: { label: string; day: string | null; done: boolean; current: boolean }[] = [{ label: it.kind === "job" ? "Applied" : "First message", day: it.sent_on, done: !!it.sent_on, current: false }];
  let from = it.follow_ups > 0 ? (ev[it.follow_ups - 1] ?? it.last_touch) : it.sent_on;
  for (let i = 0; i < c.gaps.length; i++) {
    if (i < it.follow_ups) steps.push({ label: `Follow-up ${i + 1}`, day: ev[i] ?? null, done: true, current: false });
    else {
      const d = from ? addDays(from, c.gaps[i]) : null;
      steps.push({ label: `Follow-up ${i + 1}${i === c.gaps.length - 1 ? " (last)" : ""}`, day: i === it.follow_ups ? it.next_on ?? d : d, done: false, current: i === it.follow_ups });
      from = d;
    }
  }
  steps.push({ label: "Close out → Ghosted", day: it.follow_ups >= c.gaps.length ? it.next_on : from ? addDays(from, c.closeAfter) : null, done: false, current: it.follow_ups >= c.gaps.length });
  return steps;
}
