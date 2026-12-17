"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { readAttribution } from "./attribution";

type CallType = { slug: string; name: string; minutes: number; description: string };
type Data = { enabled: boolean; types: CallType[]; type?: string; hostTimezone?: string; slots: string[]; error?: string };
type Done = { token: string; start: string; end: string; typeName: string; meetUrl: string | null };

const field = "mt-1.5 w-full rounded-[10px] border border-line bg-white px-4 py-3 text-base outline-none sm:text-sm focus:border-brand focus:ring-2 focus:ring-brand/30";

function dayKey(iso: string, tz: string) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(iso));
}
const fmt = (iso: string, tz: string, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-GB", { timeZone: tz, ...o }).format(new Date(iso));
const time = (iso: string, tz: string) => fmt(iso, tz, { hour: "numeric", minute: "2-digit", hour12: true });

function zones(): string[] {
  try {
    return (Intl as unknown as { supportedValuesOf(k: string): string[] }).supportedValuesOf("timeZone");
  } catch {
    return ["UTC", "Europe/London", "America/New_York", "America/Los_Angeles", "Asia/Dubai", "Asia/Riyadh", "Asia/Karachi"];
  }
}

export function Booker({ initialType, reschedule }: { initialType?: string; reschedule?: string }) {
  const [type, setType] = useState(initialType ?? "");
  const [moving, setMoving] = useState<{ typeName: string; start: string; status: string } | null>(null);
  useEffect(() => {
    if (!reschedule) return;
    fetch(`/api/book/lookup/?token=${encodeURIComponent(reschedule)}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d && setMoving({ typeName: d.typeName, start: d.start, status: d.status }))
      .catch(() => {});
  }, [reschedule]);
  const [data, setData] = useState<Data | null>(null);
  const [loadedFor, setLoadedFor] = useState<string | null>(null);
  const [tz, setTz] = useState(() => {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
    } catch {
      return "UTC";
    }
  });
  const [day, setDay] = useState("");
  const [slot, setSlot] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState<Done | null>(null);
  const router = useRouter();

  const loading = loadedFor !== type;

  useEffect(() => {
    let live = true;
    fetch(`/api/book/slots/?type=${encodeURIComponent(type)}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((d: Data) => {
        if (!live) return;
        setData(d);
        setLoadedFor(d.type ?? type);
        if (d.type && d.type !== type) setType(d.type);
      })
      .catch(() => {
        if (!live) return;
        setData({ enabled: true, types: [], slots: [], error: "Couldn't load the calendar. Please refresh, or send me a message." });
        setLoadedFor(type);
      });
    return () => {
      live = false;
    };
  }, [type]);

  const byDay = useMemo(() => {
    const m = new Map<string, string[]>();
    for (const s of data?.slots ?? []) {
      const k = dayKey(s, tz);
      m.set(k, [...(m.get(k) ?? []), s]);
    }
    return m;
  }, [data, tz]);
  const days = [...byDay.keys()];
  const activeDay = byDay.has(day) ? day : days[0] ?? "";
  const current = data?.types.find((t) => t.slug === type);

  async function book(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget));
    setSending(true);
    setError("");
    try {
      const body = JSON.stringify({ ...f, type, start: slot, tz, attribution: readAttribution(), ...(reschedule && moving?.status === "confirmed" ? { reschedule } : {}) });
      const send = () => fetch("/api/book/", { method: "POST", headers: { "Content-Type": "application/json" }, body });
      let r: Response;
      try {
        r = await send();
      } catch {
        // Connection dropped. The server treats a repeat of the same booking as the same booking, so retrying is safe.
        await new Promise((ok) => setTimeout(ok, 1500));
        try {
          r = await send();
        } catch {
          throw new Error("The connection dropped. Check your email: if a confirmation arrived, you're booked. If not, please try again.");
        }
      }
      const d = await r.json().catch(() => ({}));
      if (!r.ok) {
        if (r.status === 409) {
          setSlot("");
          setData((x) => (x ? { ...x, slots: x.slots.filter((s) => s !== slot) } : x));
        }
        throw new Error(d.error ?? "Couldn't book that time.");
      }
      if (!d.token) {
        setDone(d); // honeypot answer: nothing was booked
        return;
      }
      try {
        sessionStorage.setItem("call-booked", d.token);
      } catch {}
      // Dedicated thank-you page (the ads conversion URL); it records the call_booked event.
      router.push(`/book/thanks/?t=${encodeURIComponent(d.token)}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't book that time.");
    } finally {
      setSending(false);
    }
  }

  if (done) {
    return (
      <div role="status" className="rounded-[var(--radius)] border border-line bg-surface-2 p-8">
        <p className="text-sm font-semibold tracking-wide text-muted uppercase">Booked</p>
        <h2 className="mt-2 text-2xl font-bold tracking-tight text-ink">You&apos;re booked for {done.typeName.toLowerCase()}.</h2>
        <p className="mt-3 text-lg text-text">
          {fmt(done.start, tz, { weekday: "long", day: "numeric", month: "long" })}, {time(done.start, tz)} – {time(done.end, tz)}
          <span className="text-muted"> ({tz.replace(/_/g, " ")})</span>
        </p>
        <p className="mt-4 text-text">
          {done.meetUrl ? (
            <>
              Join on Google Meet:{" "}
              <a href={done.meetUrl} className="font-medium text-ink underline underline-offset-2">
                {done.meetUrl.replace(/^https:\/\//, "")}
              </a>
              . The calendar invite and a confirmation email are on their way.
            </>
          ) : (
            <>A confirmation email with the calendar invite is on its way. I&apos;ll send the meeting link before the call.</>
          )}
        </p>
        <p className="mt-4 text-sm text-muted">Need another time? Use the link in the email to reschedule or cancel.</p>
      </div>
    );
  }

  if (data && !data.enabled) {
    return (
      <div className="rounded-[var(--radius)] border border-line p-8">
        <p className="text-lg font-semibold text-ink">Booking is paused right now.</p>
        <p className="mt-2 text-text">
          Send me a message on the{" "}
          <a href="/contact/" className="font-medium text-ink underline underline-offset-2">
            contact page
          </a>{" "}
          and I&apos;ll reply within one working day.
        </p>
      </div>
    );
  }

  return (
    <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-8">
      {moving && (
        <p role="status" className="rounded-[var(--radius)] border border-line bg-surface-2 p-4 text-sm text-text">
          {moving.status === "confirmed" ? (
            <>
              <strong className="text-ink">Moving your {moving.typeName}</strong> on {fmt(moving.start, tz, { weekday: "long", day: "numeric", month: "long" })}, {time(moving.start, tz)}. It stays booked until you confirm a new time below.
            </>
          ) : (
            <>Your earlier {moving.typeName} is already cancelled. Pick a time below to book a new one.</>
          )}
        </p>
      )}
      {/* 1. Call type */}
      <fieldset className="min-w-0">
        <legend className="text-sm font-semibold text-ink">1. Choose a call</legend>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {(data?.types ?? []).map((t) => (
            <label key={t.slug} className={`cursor-pointer rounded-[var(--radius)] border p-4 transition-colors ${t.slug === type ? "border-ink bg-surface-2" : "border-line hover:border-brand-200"}`}>
              <input type="radio" name="calltype" value={t.slug} checked={t.slug === type} onChange={() => {
                  setSlot("");
                  setType(t.slug);
                }} className="sr-only" />
              <span className="block text-sm font-semibold text-ink">{t.name}</span>
              <span className="mt-1 block text-sm leading-snug text-muted">{t.description}</span>
            </label>
          ))}
          {!data && <div className="h-24 animate-pulse rounded-[var(--radius)] bg-surface sm:col-span-3" />}
        </div>
      </fieldset>

      {/* 2. Day and time */}
      <fieldset className="min-w-0">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <legend className="text-sm font-semibold text-ink">2. Pick a time</legend>
          <label className="text-xs text-muted">
            Times shown in{" "}
            <select value={tz} onChange={(e) => setTz(e.target.value)} className="ml-1 max-w-[14rem] rounded-md border border-line bg-white px-2 py-1 text-xs text-ink">
              {[tz, ...zones().filter((z) => z !== tz)].map((z) => (
                <option key={z} value={z}>
                  {z.replace(/_/g, " ")}
                </option>
              ))}
            </select>
          </label>
        </div>
        {loading && <div className="mt-3 h-40 animate-pulse rounded-[var(--radius)] bg-surface" />}
        {!loading && data?.error && (
          <p role="alert" className="mt-3 rounded-[var(--radius)] border border-line p-4 text-sm text-text">
            {data.error}{" "}
            <a href="/contact/" className="font-medium text-ink underline underline-offset-2">
              Send a message
            </a>
          </p>
        )}
        {!loading && !data?.error && days.length === 0 && (
          <p className="mt-3 rounded-[var(--radius)] border border-line p-4 text-sm text-text">
            No free times in the next few weeks.{" "}
            <a href="/contact/" className="font-medium text-ink underline underline-offset-2">
              Send me a message
            </a>{" "}
            and we&apos;ll find one.
          </p>
        )}
        {!loading && days.length > 0 && (
          <>
            <div className="mt-3 -mx-1 flex gap-2 overflow-x-auto px-1 pb-2" role="listbox" aria-label="Day">
              {days.map((d) => {
                const first = byDay.get(d)![0];
                const on = d === activeDay;
                return (
                  <button
                    key={d}
                    type="button"
                    role="option"
                    aria-selected={on}
                    onClick={() => {
                      setDay(d);
                      setSlot("");
                    }}
                    className={`min-w-[4.75rem] shrink-0 rounded-[10px] border px-3 py-2.5 text-center transition-colors ${on ? "border-ink bg-ink text-white dark:text-[#0a0a0a]" : "border-line text-ink hover:border-brand-200"}`}
                  >
                    <span className="block text-xs opacity-75">{fmt(first, tz, { weekday: "short" })}</span>
                    <span className="block text-lg leading-tight font-semibold">{fmt(first, tz, { day: "numeric" })}</span>
                    <span className="block text-xs opacity-75">{fmt(first, tz, { month: "short" })}</span>
                  </button>
                );
              })}
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-5" role="listbox" aria-label="Time">
              {(byDay.get(activeDay) ?? []).map((s) => (
                <button
                  key={s}
                  type="button"
                  role="option"
                  aria-selected={s === slot}
                  onClick={() => setSlot(s)}
                  className={`min-h-11 rounded-[10px] border px-2 text-sm font-medium transition-colors ${s === slot ? "border-ink bg-ink text-white dark:text-[#0a0a0a]" : "border-line text-ink hover:border-brand-200"}`}
                >
                  {time(s, tz)}
                </button>
              ))}
            </div>
          </>
        )}
      </fieldset>

      {/* 3. Details */}
      {slot && (
        <form onSubmit={book} className="grid gap-5 rounded-[var(--radius)] border border-line p-5 sm:p-6">
          <p className="text-sm font-semibold text-ink">
            3. Your details
            <span className="mt-1 block font-normal text-muted">
              {current?.name} · {fmt(slot, tz, { weekday: "long", day: "numeric", month: "long" })}, {time(slot, tz)} ({tz.replace(/_/g, " ")})
            </span>
          </p>
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="text-sm font-medium text-ink">
              Name
              <input name="name" required maxLength={120} autoComplete="name" className={field} />
            </label>
            <label className="text-sm font-medium text-ink">
              Email
              <input name="email" type="email" required maxLength={200} autoComplete="email" className={field} />
            </label>
          </div>
          <label className="text-sm font-medium text-ink">
            Company <span className="text-muted">(optional)</span>
            <input name="company" maxLength={160} autoComplete="organization" className={field} />
          </label>
          <label className="text-sm font-medium text-ink">
            What would you like to talk about? <span className="text-muted">(optional)</span>
            <textarea name="notes" maxLength={2000} rows={3} className={field} placeholder="The role, the product, or a link to look at first." />
          </label>
          <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" aria-label="Leave this field empty" className="hidden" />
          <div className="flex flex-wrap items-center gap-4">
            <button type="submit" disabled={sending} className="min-h-12 w-full rounded-full bg-brand px-6 py-3 text-base font-semibold text-white hover:bg-brand-600 disabled:opacity-50 sm:w-auto sm:text-sm">
              {sending ? "Booking…" : "Confirm booking"}
            </button>
            {error && (
              <p role="alert" className="text-sm text-red-600">
                {error}
              </p>
            )}
          </div>
          <p className="text-xs text-muted">You&apos;ll get a calendar invite with a Google Meet link. Your details are only used for this call.</p>
        </form>
      )}
    </div>
  );
}

export function BookerIntro() {
  return (
    <div className="flex items-center gap-3">
      <Image src="/ali-headshot.webp" alt="" width={48} height={48} className="size-12 rounded-full object-cover" />
      <div>
        <p className="font-semibold text-ink">Ali Aziz</p>
        <p className="text-sm text-muted">Google Meet · invite sent by email</p>
      </div>
    </div>
  );
}
