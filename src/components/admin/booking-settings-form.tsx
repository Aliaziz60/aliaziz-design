"use client";

import { useMemo, useState, useTransition } from "react";
import { CopyText } from "@/components/admin/copy-text";
import { saveBookingSettingsAction } from "@/app/admin/(panel)/bookings/actions";
import type { BookingSettings, Day } from "@/lib/booking";

const DAYS: [Day, string][] = [["mon", "Mon"], ["tue", "Tue"], ["wed", "Wed"], ["thu", "Thu"], ["fri", "Fri"], ["sat", "Sat"], ["sun", "Sun"]];
const input = "rounded-lg border border-line bg-white px-2.5 py-1.5 text-sm text-ink";

function Switch({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${on ? "bg-emerald-600" : "bg-line"}`}
    >
      <span className={`inline-block size-5 rounded-full bg-white shadow transition-transform ${on ? "translate-x-5" : "translate-x-0.5"}`} />
    </button>
  );
}

const mins = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));

export function BookingSettingsForm({ initial, zones, origin }: { initial: BookingSettings; zones: string[]; origin: string }) {
  const [s, setS] = useState(initial);
  const [saved, setSaved] = useState(JSON.stringify(initial));
  const dirty = useMemo(() => JSON.stringify(s) !== saved, [s, saved]);
  const weekly = DAYS.reduce((n, [d]) => n + (s.hours[d] ?? []).reduce((m, w) => m + Math.max(0, mins(w.end) - mins(w.start)), 0), 0);
  const [msg, setMsg] = useState<{ ok: boolean; message: string } | null>(null);
  const [pending, start] = useTransition();
  const set = <K extends keyof BookingSettings>(k: K, v: BookingSettings[K]) => setS((x) => ({ ...x, [k]: v }));
  const num = (k: "bufferMinutes" | "minNoticeHours" | "maxDaysAhead" | "stepMinutes" | "maxPerDay", label: string, hint: string) => (
    <label className="text-xs text-muted">
      <span className="block font-medium text-ink">{label}</span>
      <input type="number" min={0} value={s[k]} onChange={(e) => set(k, Number(e.target.value))} className={`${input} mt-1 w-24 tabular-nums`} />
      <span className="mt-1 block">{hint}</span>
    </label>
  );

  return (
    <form
      className="space-y-6 pb-24"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const r = await saveBookingSettingsAction(JSON.stringify(s));
          setMsg(r);
          if (r.ok) setSaved(JSON.stringify(s));
        });
      }}
    >
      <section className="rounded-xl border border-line bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-semibold text-ink">Booking page</p>
            <p className="mt-1 text-sm text-muted">Every &quot;Book a call&quot; button on the site goes to aliaziz.design/book/. When paused, the page asks people to email instead.</p>
          </div>
          <span className="flex items-center gap-3 text-sm font-medium text-ink">
            {s.enabled ? "Taking bookings" : "Paused"}
            <Switch on={s.enabled} onChange={(v) => set("enabled", v)} label="Taking bookings" />
          </span>
        </div>
      </section>

      <section className="rounded-xl border border-line bg-white p-5">
        <p className="font-semibold text-ink">Call types</p>
        <p className="mt-1 text-sm text-muted">Link to one directly with /book/?type=the-slug.</p>
        <div className="mt-4 space-y-3">
          {s.types.map((t, i) => {
            const put = (v: Partial<typeof t>) => set("types", s.types.map((x, j) => (j === i ? { ...x, ...v } : x)));
            const link = `${origin}/book/?type=${t.slug}`;
            return (
              <div key={i} className={`rounded-lg border border-line p-4 ${t.enabled ? "bg-white" : "bg-surface/50"}`}>
                <div className="flex items-start gap-3">
                  <div className="pt-1">
                    <Switch on={t.enabled} onChange={(v) => put({ enabled: v })} label={`Offer ${t.name}`} />
                  </div>
                  <div className="min-w-0 flex-1 space-y-2">
                    <div className="flex flex-wrap gap-2">
                      <input value={t.name} onChange={(e) => put({ name: e.target.value })} className={`${input} min-w-0 flex-1 font-medium`} placeholder="Name" aria-label="Name" />
                      <select value={[15, 20, 30, 45, 60, 90].includes(t.minutes) ? t.minutes : 30} onChange={(e) => put({ minutes: Number(e.target.value) })} className={input} aria-label="Length">
                        {[15, 20, 30, 45, 60, 90].map((m) => (
                          <option key={m} value={m}>
                            {m} min
                          </option>
                        ))}
                      </select>
                    </div>
                    <input value={t.description} onChange={(e) => put({ description: e.target.value })} className={`${input} w-full`} placeholder="One line shown under the name" aria-label="Description" />
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                      <span className="inline-flex items-center gap-1">
                        /book/?type=
                        <input value={t.slug} onChange={(e) => put({ slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "") })} className="w-28 rounded border border-line bg-white px-1.5 py-0.5 font-mono text-xs text-ink" aria-label="Slug" />
                      </span>
                      <CopyText text={link} label="Copy direct link" />
                      <button type="button" onClick={() => confirm(`Remove "${t.name}"?`) && set("types", s.types.filter((_, j) => j !== i))} className="ml-auto font-medium text-red-600 hover:underline">
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
          <button type="button" onClick={() => set("types", [...s.types, { slug: `call-${s.types.length + 1}`, name: "New call", minutes: 30, description: "", enabled: false }])} className="text-sm font-medium text-ink underline underline-offset-2">
            Add a call type
          </button>
        </div>
      </section>

      <section className="rounded-xl border border-line bg-white p-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="font-semibold text-ink">Weekly hours</p>
            <p className="mt-1 text-sm text-muted">When calls can happen, in your time zone. Busy times on your Google Calendar are always skipped. {Math.round(weekly / 6) / 10} hours a week open.</p>
          </div>
          <label className="text-xs text-muted">
            Your time zone
            <select value={s.timezone} onChange={(e) => set("timezone", e.target.value)} className={`${input} ml-2`}>
              {zones.map((z) => (
                <option key={z}>{z}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="mt-4 space-y-2">
          {DAYS.map(([d, label]) => {
            const ws = s.hours[d] ?? [];
            const put = (v: typeof ws) => set("hours", { ...s.hours, [d]: v });
            return (
              <div key={d} className="flex flex-wrap items-center gap-2 rounded-lg px-2 py-1.5 text-sm odd:bg-surface/40">
                <Switch on={ws.length > 0} onChange={(v) => put(v ? [{ start: "14:00", end: "22:00" }] : [])} label={`Calls on ${label}`} />
                <span className="w-10 font-medium text-ink">{label}</span>
                {ws.length === 0 && <span className="text-muted">Unavailable</span>}
                {ws.map((w, i) => (
                  <span key={i} className="flex items-center gap-1">
                    <input type="time" value={w.start} onChange={(e) => put(ws.map((x, j) => (j === i ? { ...x, start: e.target.value } : x)))} className={input} />
                    –
                    <input type="time" value={w.end} onChange={(e) => put(ws.map((x, j) => (j === i ? { ...x, end: e.target.value } : x)))} className={input} />
                    <button type="button" aria-label="Remove hours" onClick={() => put(ws.filter((_, j) => j !== i))} className="px-1 text-muted hover:text-red-600">
                      ×
                    </button>
                  </span>
                ))}
                {ws.length > 0 && (
                  <button type="button" onClick={() => put([...ws, { start: ws.at(-1)!.end, end: ws.at(-1)!.end < "23:00" ? `${String(Math.min(23, Number(ws.at(-1)!.end.slice(0, 2)) + 2)).padStart(2, "0")}:00` : "23:59" }])} className="text-xs font-medium text-muted underline underline-offset-2 hover:text-ink">
                    + Split
                  </button>
                )}
                {d === "mon" && ws.length > 0 && (
                  <button type="button" onClick={() => set("hours", { ...s.hours, tue: ws, wed: ws, thu: ws, fri: ws })} className="ml-auto text-xs font-medium text-muted underline underline-offset-2 hover:text-ink">
                    Copy to Tue–Fri
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <section className="rounded-xl border border-line bg-white p-5">
        <p className="font-semibold text-ink">Rules</p>
        <div className="mt-4 flex flex-wrap gap-6">
          {num("bufferMinutes", "Buffer (min)", "Free before and after each call")}
          {num("minNoticeHours", "Notice (hours)", "Earliest booking from now")}
          {num("maxDaysAhead", "Days ahead", "How far ahead people can book")}
          {num("stepMinutes", "Start every (min)", "e.g. 30 → 2:00, 2:30…")}
          {num("maxPerDay", "Max calls a day", "Bookings made here")}
        </div>
        <label className="mt-5 block text-xs text-muted">
          <span className="block font-medium text-ink">Days off</span>
          <textarea
            value={s.blockedDates.join("\n")}
            onChange={(e) => set("blockedDates", e.target.value.split(/[\s,]+/).filter(Boolean))}
            rows={2}
            placeholder="2026-12-25"
            className={`${input} mt-1 w-full max-w-md font-mono`}
          />
          <span className="mt-1 block">One date per line (YYYY-MM-DD). Or just add an all-day busy event in Google Calendar.</span>
        </label>
        <label className="mt-5 block text-xs text-muted">
          <span className="block font-medium text-ink">Meeting link if Google isn&apos;t connected</span>
          <input value={s.fallbackMeetingUrl} onChange={(e) => set("fallbackMeetingUrl", e.target.value)} placeholder="https://meet.google.com/xxx-xxxx-xxx" className={`${input} mt-1 w-full max-w-md`} />
          <span className="mt-1 block">With Google connected, every booking gets its own new Meet link instead.</span>
        </label>
      </section>

      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t border-line bg-bg/95 px-4 py-3 backdrop-blur sm:px-8 md:left-60">
        <div className="flex flex-1 items-center gap-4">
          <button type="submit" disabled={pending || !dirty} className="rounded-full bg-ink px-5 py-2 text-sm font-semibold text-white disabled:opacity-40">
            {pending ? "Saving…" : "Save changes"}
          </button>
          {dirty ? (
            <>
              <p className="text-sm text-amber-700">Unsaved changes</p>
              <button type="button" onClick={() => setS(JSON.parse(saved))} className="text-sm text-muted underline underline-offset-2 hover:text-ink">
                Discard
              </button>
            </>
          ) : (
            msg && <p className={`text-sm ${msg.ok ? "text-emerald-700" : "text-red-600"}`}>{msg.message}</p>
          )}
        </div>
      </div>
    </form>
  );
}
