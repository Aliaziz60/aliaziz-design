import Link from "next/link";
import { BookingCancelButton } from "@/components/admin/booking-cancel-button";
import { BookingSettingsForm } from "@/components/admin/booking-settings-form";
import { CopyText } from "@/components/admin/copy-text";
import { GoogleConnect } from "@/components/admin/google-connect";
import { requireAdmin } from "@/lib/admin-auth";
import { bookingSettings, bookingStats, recentBookings, upcomingBookings, type Booking } from "@/lib/booking";
import { googleStatus, REDIRECT_PATH } from "@/lib/google-calendar";
import { selfOrigin } from "@/lib/self-origin";

export const instant = false; // per-request (signed-in admin)
export const metadata = { title: "Bookings" };

type Tab = "calls" | "availability" | "calendar";

function zones() {
  try {
    return (Intl as unknown as { supportedValuesOf(k: string): string[] }).supportedValuesOf("timeZone");
  } catch {
    return ["Asia/Karachi", "UTC"];
  }
}

const fmt = (iso: string, tz: string, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-GB", { timeZone: tz, ...o }).format(new Date(iso));
const time = (iso: string, tz: string) => fmt(iso, tz, { hour: "numeric", minute: "2-digit", hour12: true });
const dayKey = (iso: string, tz: string) => fmt(iso, tz, { year: "numeric", month: "2-digit", day: "2-digit" });

function relDay(iso: string, tz: string) {
  const k = dayKey(iso, tz);
  const now = Date.now();
  if (k === dayKey(new Date(now).toISOString(), tz)) return "Today";
  if (k === dayKey(new Date(now + 86400000).toISOString(), tz)) return "Tomorrow";
  return fmt(iso, tz, { weekday: "long" });
}

function until(iso: string) {
  const m = Math.round((new Date(iso).getTime() - Date.now()) / 60000);
  if (m <= 0) return "now";
  if (m < 60) return `in ${m} min`;
  if (m < 48 * 60) return `in ${Math.round(m / 60)} h`;
  return `in ${Math.round(m / 1440)} days`;
}

function CallRow({ b, tz, actions }: { b: Booking; tz: string; actions: boolean }) {
  const off = b.status === "cancelled";
  const guestTz = b.visitor_tz && b.visitor_tz !== tz ? `${time(b.start_utc, b.visitor_tz)} for them (${b.visitor_tz.replace(/_/g, " ")})` : "";
  return (
    <li className={`grid gap-3 px-5 py-4 sm:grid-cols-[7.5rem_minmax(0,1fr)_auto] sm:items-start ${off ? "opacity-55" : ""}`}>
      <div className="text-sm">
        <p className={`font-semibold text-ink tabular-nums ${off ? "line-through" : ""}`}>{time(b.start_utc, tz)}</p>
        <p className="text-xs text-muted">{b.minutes} min{off ? " · cancelled" : actions ? ` · ${until(b.start_utc)}` : ""}</p>
      </div>
      <div className="min-w-0">
        <p className="font-medium text-ink">
          {b.name}
          {b.company ? <span className="font-normal text-muted"> · {b.company}</span> : null}
        </p>
        <p className="text-sm text-muted">{b.type_name}</p>
        <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
          <a href={`mailto:${b.email}`} className="text-ink underline underline-offset-2">
            {b.email}
          </a>
          <CopyText text={b.email} label="Copy" />
          {guestTz && <span>{guestTz}</span>}
        </p>
        {b.notes && <p className="mt-2 max-w-xl rounded-lg bg-surface/70 px-3 py-2 text-sm whitespace-pre-line text-text">{b.notes}</p>}
      </div>
      {actions && !off && (
        <div className="flex items-center gap-3 sm:justify-end">
          {b.meet_url && (
            <a href={b.meet_url} target="_blank" rel="noreferrer" className="rounded-full bg-ink px-4 py-1.5 text-sm font-semibold text-white">
              Join Meet
            </a>
          )}
          <BookingCancelButton id={b.id} />
        </div>
      )}
    </li>
  );
}

function Grouped({ list, tz, actions, empty }: { list: Booking[]; tz: string; actions: boolean; empty: React.ReactNode }) {
  if (!list.length) return <div className="px-5 py-10 text-center text-sm text-muted">{empty}</div>;
  const groups: { key: string; first: string; items: Booking[] }[] = [];
  for (const b of list) {
    const k = dayKey(b.start_utc, tz);
    const g = groups.at(-1);
    if (g && g.key === k) g.items.push(b);
    else groups.push({ key: k, first: b.start_utc, items: [b] });
  }
  return (
    <div className="divide-y divide-line">
      {groups.map((g) => (
        <div key={g.key}>
          <p className="sticky top-0 z-10 bg-surface/90 px-5 py-2 text-xs font-semibold tracking-wide text-muted uppercase backdrop-blur">
            {actions ? `${relDay(g.first, tz)} · ` : ""}
            {fmt(g.first, tz, { weekday: actions ? undefined : "short", day: "numeric", month: "long", year: "numeric" })}
          </p>
          <ul className="divide-y divide-line">
            {g.items.map((b) => (
              <CallRow key={b.id} b={b} tz={tz} actions={actions} />
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

function Stat({ label, value, hint }: { label: string; value: number | string; hint?: string }) {
  return (
    <div className="rounded-xl border border-line bg-white px-4 py-3">
      <p className="text-xs text-muted">{label}</p>
      <p className="mt-1 text-2xl font-bold tracking-tight text-ink tabular-nums">{value}</p>
      {hint && <p className="text-xs text-muted">{hint}</p>}
    </div>
  );
}

export default async function BookingsPage({ searchParams }: { searchParams: Promise<{ google?: string; tab?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  const s = bookingSettings();
  const all = upcomingBookings();
  const up = all.filter((b) => b.status === "confirmed");
  const hiddenCancelled = all.length - up.length;
  const past = recentBookings(30);
  const stats = bookingStats();
  const g = googleStatus();
  const origin = await selfOrigin();
  const notice = sp.google ?? "";
  const tab: Tab = notice ? "calendar" : sp.tab === "availability" || sp.tab === "calendar" ? sp.tab : "calls";
  const next = up.find((b) => b.status === "confirmed");
  const pageUrl = `${origin}/book/`;
  const tabs: [Tab, string, string?][] = [
    ["calls", "Calls", stats.upcoming ? String(stats.upcoming) : undefined],
    ["availability", "Availability & call types"],
    ["calendar", "Google Calendar", g.connected ? undefined : "!"],
  ];

  return (
    <div className="max-w-5xl space-y-6">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">Bookings</h1>
          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
            <span className="inline-flex items-center gap-1.5">
              <span aria-hidden className={`size-2 rounded-full ${s.enabled ? "bg-emerald-500" : "bg-amber-500"}`} />
              {s.enabled ? "Taking bookings" : "Paused: the page shows a message instead of times"}
            </span>
            <span aria-hidden>·</span>
            <span className="inline-flex items-center gap-1.5">
              <span aria-hidden className={`size-2 rounded-full ${g.connected ? (g.lastError ? "bg-amber-500" : "bg-emerald-500") : "bg-red-500"}`} />
              {g.connected ? `Google Calendar: ${g.email}` : "Google Calendar not connected"}
            </span>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <CopyText text={pageUrl} label="Copy link" className="rounded-full border border-line px-4 py-2 text-sm font-medium text-ink" />
          <a href="/book/" target="_blank" rel="noreferrer" className="rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white">
            Open booking page ↗
          </a>
        </div>
      </header>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Next call" value={next ? time(next.start_utc, s.timezone) : "None"} hint={next ? `${relDay(next.start_utc, s.timezone)} · ${next.name}` : "Nothing booked yet"} />
        <Stat label="Next 7 days" value={stats.next7} hint="confirmed calls" />
        <Stat label="Booked, last 30 days" value={stats.booked30} />
        <Stat label="Cancelled, last 30 days" value={stats.cancelled30} />
      </div>

      <nav aria-label="Bookings sections" className="flex gap-1 overflow-x-auto border-b border-line [scrollbar-width:none]">
        {tabs.map(([k, label, badge]) => (
          <Link
            key={k}
            href={k === "calls" ? "/admin/bookings/" : `/admin/bookings/?tab=${k}`}
            aria-current={tab === k ? "page" : undefined}
            className={`-mb-px flex items-center gap-2 border-b-2 px-3 py-2.5 text-sm font-medium whitespace-nowrap ${tab === k ? "border-ink text-ink" : "border-transparent text-muted hover:text-ink"}`}
          >
            {label}
            {badge && <span className={`rounded-full px-1.5 text-[11px] font-semibold ${badge === "!" ? "bg-red-100 text-red-700" : "bg-surface text-ink"}`}>{badge}</span>}
          </Link>
        ))}
      </nav>

      {tab === "calls" && (
        <>
          <section className="overflow-hidden rounded-xl border border-line bg-white">
            <p className="border-b border-line px-5 py-3 font-semibold text-ink">Upcoming</p>
            <Grouped
              list={up}
              tz={s.timezone}
              actions
              empty={
                <>
                  No calls booked yet. Share <span className="font-medium text-ink">aliaziz.design/book/</span> or a direct link like /book/?type=intro.
                </>
              }
            />
          </section>
          <details className="overflow-hidden rounded-xl border border-line bg-white">
            <summary className="cursor-pointer px-5 py-3 font-semibold text-ink">Past calls ({past.length})</summary>
            <div className="border-t border-line">
              <Grouped list={past} tz={s.timezone} actions={false} empty="No past calls yet." />
            </div>
          </details>
          <p className="text-xs text-muted">
            {hiddenCancelled ? `${hiddenCancelled} cancelled upcoming ${hiddenCancelled === 1 ? "call is" : "calls are"} hidden. ` : ""}Times are in {s.timezone.replace(/_/g, " ")}. Each booking also shows in Enquiries, goes to LeadShape, and counts as a &quot;Call booked&quot; conversion in Tracking.
          </p>
        </>
      )}

      {tab === "availability" && <BookingSettingsForm initial={s} zones={zones()} origin={origin} />}

      {tab === "calendar" && <GoogleConnect status={g} redirectUri={origin + REDIRECT_PATH} notice={notice} />}
    </div>
  );
}
