"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdminAction } from "@/lib/admin-auth";
import { audit } from "@/lib/audit";
import { db } from "@/lib/db";
import { CHANNELS, getItem, KINDS, logEvent, MAX_FOLLOW_UPS, nextDue, STAGES, stageOf, today, type Targets, DEFAULT_TARGETS, addDays } from "@/lib/pipeline";
import { setSetting } from "@/lib/settings";

const s = (f: FormData, k: string, max = 500) => String(f.get(k) ?? "").trim().slice(0, max) || null;
const isDay = (v: string | null) => (v && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : null);
const done = (f?: FormData) => {
  revalidatePath("/admin/pipeline/");
  const back = String(f?.get("back") ?? "");
  if (back.startsWith("/admin/pipeline/")) redirect(back);
};

/** The detail fields: person's title and email, company site, research, the message sent, the file attached. */
const extra = (f: FormData) =>
  [s(f, "contact_role", 160), s(f, "contact_email", 200), s(f, "company_url", 400), s(f, "about", 4000), s(f, "message", 12000), s(f, "attachment", 200)] as const;

export async function addItem(f: FormData) {
  await requireAdminAction();
  const kind = KINDS[s(f, "kind") ?? ""] ? (s(f, "kind") as string) : "job";
  const company = s(f, "company", 160);
  if (!company) return;
  const sentNow = f.get("sent") === "on";
  const day = isDay(s(f, "sent_on")) ?? today();
  const channel = CHANNELS.includes(s(f, "channel") ?? "") ? s(f, "channel") : "Other";
  const priority = ["A", "B", "C"].includes(s(f, "priority") ?? "") ? s(f, "priority") : "B";
  const r = db
    .prepare(
      `INSERT INTO pipeline (kind, company, role, contact, contact_url, link, channel, priority, stage, sent_on, last_touch, next_on, notes,
         contact_role, contact_email, company_url, about, message, attachment)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(kind, company, s(f, "role", 160), s(f, "contact", 120), s(f, "contact_url", 400), s(f, "link", 400), channel, priority,
      sentNow ? "sent" : "planned", sentNow ? day : null, sentNow ? day : null, sentNow ? nextDue(kind, 0, day) : isDay(s(f, "next_on")), s(f, "notes", 4000),
      ...extra(f));
  const id = Number(r.lastInsertRowid);
  logEvent(id, "created");
  if (sentNow) logEvent(id, "sent", "", day);
  audit("pipeline-add", `${KINDS[kind]}: ${company}`);
  done(f);
}

export async function markSent(f: FormData) {
  await requireAdminAction();
  const it = getItem(Number(f.get("id")));
  if (!it) return;
  const day = today();
  db.prepare("UPDATE pipeline SET stage='sent', sent_on=?, last_touch=?, follow_ups=0, next_on=?, updated_at=datetime('now') WHERE id=?").run(day, day, nextDue(it.kind, 0, day), it.id);
  logEvent(it.id, "sent");
  done();
}

export async function followUp(f: FormData) {
  await requireAdminAction();
  const it = getItem(Number(f.get("id")));
  if (!it) return;
  const day = today();
  if (it.stage === "sent") {
    const n = Math.min(it.follow_ups + 1, MAX_FOLLOW_UPS);
    db.prepare("UPDATE pipeline SET follow_ups=?, last_touch=?, next_on=?, updated_at=datetime('now') WHERE id=?").run(n, day, nextDue(it.kind, n, day), it.id);
    logEvent(it.id, "follow_up", `#${n}`);
  } else {
    // In conversation: a nudge or next-step message; check again in 3 days.
    db.prepare("UPDATE pipeline SET last_touch=?, next_on=?, updated_at=datetime('now') WHERE id=?").run(day, addDays(day, 3), it.id);
    logEvent(it.id, "follow_up", it.stage);
  }
  done();
}

export async function gotReply(f: FormData) {
  await requireAdminAction();
  const it = getItem(Number(f.get("id")));
  if (!it) return;
  const day = today();
  db.prepare("UPDATE pipeline SET stage='replied', last_touch=?, next_on=?, updated_at=datetime('now') WHERE id=?").run(day, day, it.id);
  logEvent(it.id, "reply");
  done();
}

export async function setStage(f: FormData) {
  await requireAdminAction();
  const it = getItem(Number(f.get("id")));
  const stage = s(f, "stage");
  if (!it || !stage || !STAGES.some((x) => x.key === stage) || stage === it.stage) return;
  const g = stageOf(stage).group;
  const day = today();
  const next = g === "closed" ? null : g === "talking" ? (it.next_on && it.next_on > day ? it.next_on : addDays(day, 3)) : g === "waiting" ? nextDue(it.kind, it.follow_ups, it.last_touch ?? day) : it.next_on;
  db.prepare("UPDATE pipeline SET stage=?, next_on=?, sent_on=coalesce(sent_on, ?), updated_at=datetime('now') WHERE id=?").run(stage, next, g === "todo" ? null : day, it.id);
  if (it.stage === "planned" && g !== "todo") logEvent(it.id, "sent");
  if (stage === "replied" && stageOf(it.stage).group === "waiting") logEvent(it.id, "reply");
  else logEvent(it.id, "stage", stage);
  done();
}

export async function updateItem(f: FormData) {
  await requireAdminAction();
  const it = getItem(Number(f.get("id")));
  if (!it) return;
  if (f.get("delete") === "on") {
    db.prepare("DELETE FROM pipeline WHERE id=?").run(it.id);
    db.prepare("DELETE FROM pipeline_events WHERE item_id=?").run(it.id);
    audit("pipeline-delete", `${KINDS[it.kind] ?? it.kind}: ${it.company}`);
    return done(f);
  }
  const kind = KINDS[s(f, "kind") ?? ""] ? (s(f, "kind") as string) : it.kind;
  db.prepare(
    `UPDATE pipeline SET kind=?, company=?, role=?, contact=?, contact_url=?, link=?, channel=?, priority=?, next_on=?, notes=?,
     contact_role=?, contact_email=?, company_url=?, about=?, message=?, attachment=?, updated_at=datetime('now') WHERE id=?`,
  ).run(kind, s(f, "company", 160) ?? it.company, s(f, "role", 160), s(f, "contact", 120), s(f, "contact_url", 400), s(f, "link", 400),
    CHANNELS.includes(s(f, "channel") ?? "") ? s(f, "channel") : it.channel, ["A", "B", "C"].includes(s(f, "priority") ?? "") ? s(f, "priority") : it.priority,
    isDay(s(f, "next_on")), s(f, "notes", 4000), ...extra(f), it.id);
  done();
}

export async function saveTargets(f: FormData) {
  await requireAdminAction();
  const t = { ...DEFAULT_TARGETS } as Targets;
  for (const k of Object.keys(t) as (keyof Targets)[]) {
    const v = Number(f.get(k));
    if (Number.isFinite(v) && v >= 0 && v <= 500) t[k] = Math.round(v);
  }
  setSetting("pipeline_targets", t);
  audit("pipeline-targets", "Weekly targets", JSON.stringify(t));
  done();
}
