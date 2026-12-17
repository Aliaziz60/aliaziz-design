// On-site call booking (replaces Calendly). Settings live in Admin → Bookings; bookings in SQLite.
// Busy times and Meet links come from Google Calendar when it is connected (lib/google-calendar.ts).
import crypto from "node:crypto";
import { db } from "@/lib/db";
import { getSetting, setSetting } from "@/lib/settings";

export type Day = "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun";
export const DAYS: Day[] = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];

export type CallType = { slug: string; name: string; minutes: number; description: string; enabled: boolean };
export type Window = { start: string; end: string }; // "HH:MM" in the booking time zone

export type BookingSettings = {
  enabled: boolean;
  timezone: string;
  hours: Record<Day, Window[]>;
  types: CallType[];
  /** Minutes kept free before and after every call. */
  bufferMinutes: number;
  /** Earliest a call can be booked from now. */
  minNoticeHours: number;
  maxDaysAhead: number;
  /** Start times are offered every N minutes. */
  stepMinutes: number;
  maxPerDay: number;
  /** YYYY-MM-DD dates with no calls (holidays, travel). */
  blockedDates: string[];
  /** Used only when Google Calendar is not connected. */
  fallbackMeetingUrl: string;
};

const W = (start: string, end: string): Window[] => [{ start, end }];

export const BOOKING_DEFAULTS: BookingSettings = {
  enabled: true,
  timezone: "Asia/Karachi",
  hours: { mon: W("14:00", "22:00"), tue: W("14:00", "22:00"), wed: W("14:00", "22:00"), thu: W("14:00", "22:00"), fri: W("14:00", "22:00"), sat: [], sun: [] },
  types: [
    { slug: "intro", name: "15-min intro call", minutes: 15, description: "A quick hello about a role, a contract or an AI product.", enabled: true },
    { slug: "role", name: "30-min role or project call", minutes: 30, description: "Go deeper on the role, the product and how I'd help.", enabled: true },
    { slug: "portfolio", name: "45-min portfolio walkthrough", minutes: 45, description: "I walk your team through two or three case studies, with time for questions.", enabled: true },
  ],
  bufferMinutes: 15,
  minNoticeHours: 12,
  maxDaysAhead: 21,
  stepMinutes: 30,
  maxPerDay: 4,
  blockedDates: [],
  fallbackMeetingUrl: "",
};

export function bookingSettings(): BookingSettings {
  const s = getSetting("booking", BOOKING_DEFAULTS);
  return { ...s, hours: { ...BOOKING_DEFAULTS.hours, ...(s.hours ?? {}) }, types: Array.isArray(s.types) && s.types.length ? s.types : BOOKING_DEFAULTS.types };
}

const hm = /^([01]\d|2[0-3]):[0-5]\d$/;
export function saveBookingSettings(raw: BookingSettings) {
  const int = (v: unknown, min: number, max: number, d: number) => {
    const n = Math.round(Number(v));
    return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : d;
  };
  let tz = String(raw.timezone || BOOKING_DEFAULTS.timezone);
  try {
    new Intl.DateTimeFormat("en", { timeZone: tz });
  } catch {
    tz = BOOKING_DEFAULTS.timezone;
  }
  const hours = {} as Record<Day, Window[]>;
  for (const d of DAYS) hours[d] = (raw.hours?.[d] ?? []).filter((w) => hm.test(w.start) && hm.test(w.end) && w.start < w.end).slice(0, 4);
  const types = (raw.types ?? [])
    .slice(0, 8)
    .map((t, i) => ({
      slug: String(t.slug || `call-${i + 1}`).toLowerCase().replace(/[^a-z0-9-]/g, "-").slice(0, 30),
      name: String(t.name ?? "").slice(0, 60) || "Call",
      minutes: int(t.minutes, 10, 180, 30),
      description: String(t.description ?? "").slice(0, 240),
      enabled: !!t.enabled,
    }));
  const url = String(raw.fallbackMeetingUrl ?? "").trim();
  setSetting("booking", {
    enabled: !!raw.enabled,
    timezone: tz,
    hours,
    types: types.length ? types : BOOKING_DEFAULTS.types,
    bufferMinutes: int(raw.bufferMinutes, 0, 120, 15),
    minNoticeHours: int(raw.minNoticeHours, 0, 336, 12),
    maxDaysAhead: int(raw.maxDaysAhead, 1, 90, 21),
    stepMinutes: int(raw.stepMinutes, 5, 120, 30),
    maxPerDay: int(raw.maxPerDay, 1, 20, 4),
    blockedDates: (raw.blockedDates ?? []).filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)).slice(0, 200),
    fallbackMeetingUrl: /^https:\/\/\S+$/.test(url) ? url.slice(0, 300) : "",
  } satisfies BookingSettings);
}

/* ───────── Time zones (no library: Intl gives the offset) ───────── */

function offsetMinutes(tz: string, at: Date): number {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" })
      .formatToParts(at)
      .map((x) => [x.type, x.value]),
  );
  const asUtc = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute, +p.second);
  return Math.round((asUtc - at.getTime()) / 60000);
}

/** A wall-clock date and time in `tz` → the real instant. */
export function zonedToUtc(date: string, time: string, tz: string): Date {
  const [y, m, d] = date.split("-").map(Number);
  const [h, min] = time.split(":").map(Number);
  const guess = Date.UTC(y, m - 1, d, h, min);
  let t = guess - offsetMinutes(tz, new Date(guess)) * 60000;
  t = guess - offsetMinutes(tz, new Date(t)) * 60000; // settle across DST changes
  return new Date(t);
}

/** The calendar date (YYYY-MM-DD) and weekday of an instant in `tz`. */
export function zonedDay(at: Date, tz: string): { date: string; day: Day } {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", weekday: "short" }).formatToParts(at).map((x) => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, day: String(p.weekday).toLowerCase().slice(0, 3) as Day };
}

/* ───────── Bookings table ───────── */

db.exec(`CREATE TABLE IF NOT EXISTS bookings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  token TEXT NOT NULL UNIQUE,
  type TEXT NOT NULL, type_name TEXT NOT NULL, minutes INTEGER NOT NULL,
  start_utc TEXT NOT NULL, end_utc TEXT NOT NULL,
  name TEXT NOT NULL, email TEXT NOT NULL, company TEXT, notes TEXT, visitor_tz TEXT,
  status TEXT NOT NULL DEFAULT 'confirmed',
  google_event_id TEXT, meet_url TEXT, message_id INTEGER, ip_hash TEXT, cancelled_at TEXT
);
CREATE INDEX IF NOT EXISTS bookings_start ON bookings(start_utc);`);

export type Booking = {
  id: number;
  created_at: string;
  token: string;
  type: string;
  type_name: string;
  minutes: number;
  start_utc: string;
  end_utc: string;
  name: string;
  email: string;
  company: string | null;
  notes: string | null;
  visitor_tz: string | null;
  status: "confirmed" | "cancelled";
  google_event_id: string | null;
  meet_url: string | null;
  message_id: number | null;
  cancelled_at: string | null;
};

export const newToken = () => crypto.randomBytes(18).toString("base64url");

export function bookingsBetween(from: Date, to: Date): Booking[] {
  return db.prepare("SELECT * FROM bookings WHERE status = 'confirmed' AND end_utc > ? AND start_utc < ? ORDER BY start_utc").all(from.toISOString(), to.toISOString()) as Booking[];
}
export const bookingByToken = (token: string) => db.prepare("SELECT * FROM bookings WHERE token = ?").get(token) as Booking | undefined;
export const bookingById = (id: number) => db.prepare("SELECT * FROM bookings WHERE id = ?").get(id) as Booking | undefined;
export function upcomingBookings(limit = 50): Booking[] {
  return db.prepare("SELECT * FROM bookings WHERE end_utc > ? ORDER BY start_utc LIMIT ?").all(new Date().toISOString(), limit) as Booking[];
}
export function recentBookings(limit = 30): Booking[] {
  return db.prepare("SELECT * FROM bookings WHERE end_utc <= ? ORDER BY start_utc DESC LIMIT ?").all(new Date().toISOString(), limit) as Booking[];
}

export function bookingStats() {
  const now = new Date();
  const iso = (ms: number) => new Date(now.getTime() + ms).toISOString();
  const day = 86400000;
  const one = (sql: string, ...a: unknown[]) => (db.prepare(sql).get(...a) as { n: number }).n;
  return {
    upcoming: one("SELECT COUNT(*) n FROM bookings WHERE status = 'confirmed' AND end_utc > ?", now.toISOString()),
    next7: one("SELECT COUNT(*) n FROM bookings WHERE status = 'confirmed' AND start_utc > ? AND start_utc < ?", now.toISOString(), iso(7 * day)),
    booked30: one("SELECT COUNT(*) n FROM bookings WHERE created_at > ?", iso(-30 * day).replace("T", " ").slice(0, 19)),
    cancelled30: one("SELECT COUNT(*) n FROM bookings WHERE status = 'cancelled' AND cancelled_at > ?", iso(-30 * day).replace("T", " ").slice(0, 19)),
  };
}

/* ───────── Free slots ───────── */

export type Busy = { start: number; end: number };

/** Every bookable start time (UTC ms) for a call type, given the busy blocks from the calendar and the site. */
export function freeSlots(s: BookingSettings, type: CallType, busy: Busy[], now = Date.now()): number[] {
  const out: number[] = [];
  const len = type.minutes * 60000;
  const buf = s.bufferMinutes * 60000;
  const earliest = now + s.minNoticeHours * 3600000;
  const local = bookingsBetween(new Date(now), new Date(now + (s.maxDaysAhead + 2) * 86400000));
  const perDay = new Map<string, number>();
  for (const b of local) {
    const k = zonedDay(new Date(b.start_utc), s.timezone).date;
    perDay.set(k, (perDay.get(k) ?? 0) + 1);
  }
  const blocks = [...busy, ...local.map((b) => ({ start: Date.parse(b.start_utc), end: Date.parse(b.end_utc) }))];
  const seen = new Set<string>();
  for (let i = 0; i <= s.maxDaysAhead; i++) {
    const { date, day } = zonedDay(new Date(now + i * 86400000), s.timezone);
    if (seen.has(date)) continue;
    seen.add(date);
    if (s.blockedDates.includes(date) || (perDay.get(date) ?? 0) >= s.maxPerDay) continue;
    for (const w of s.hours[day] ?? []) {
      const winEnd = zonedToUtc(date, w.end, s.timezone).getTime();
      for (let t = zonedToUtc(date, w.start, s.timezone).getTime(); t + len <= winEnd; t += s.stepMinutes * 60000) {
        if (t < earliest) continue;
        if (blocks.some((b) => t - buf < b.end && t + len + buf > b.start)) continue;
        out.push(t);
      }
    }
  }
  return out;
}
