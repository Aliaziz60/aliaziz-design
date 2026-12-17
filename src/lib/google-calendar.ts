// Google Calendar for bookings: busy times (free/busy) and one event per booking with its own Meet link.
// Ali pastes his OAuth client ID and secret in Admin → Bookings and clicks Connect; the refresh token stays in SQLite.
import { getSetting, setSetting } from "@/lib/settings";

type GoogleConn = { clientId: string; clientSecret: string; refreshToken: string; email: string; calendarId: string; extraCalendars: string[]; connectedAt: string; lastError: string };
const DEFAULTS: GoogleConn = { clientId: "", clientSecret: "", refreshToken: "", email: "", calendarId: "primary", extraCalendars: [], connectedAt: "", lastError: "" };

export const SCOPES = ["openid", "email", "https://www.googleapis.com/auth/calendar.events", "https://www.googleapis.com/auth/calendar.freebusy"];
export const REDIRECT_PATH = "/api/admin/google/callback/";

export function googleConn(): GoogleConn {
  const g = getSetting("google", DEFAULTS);
  return { ...g, clientId: g.clientId || process.env.GOOGLE_CLIENT_ID || "", clientSecret: g.clientSecret || process.env.GOOGLE_CLIENT_SECRET || "" };
}
export const googleConnected = () => !!googleConn().refreshToken;

/** What the admin can see (never the secret or token). */
export function googleStatus() {
  const g = googleConn();
  return { hasClient: !!(g.clientId && g.clientSecret), clientId: g.clientId, connected: !!g.refreshToken, email: g.email, connectedAt: g.connectedAt, lastError: g.lastError, extraCalendars: Array.isArray(g.extraCalendars) ? g.extraCalendars : [] };
}

export function saveGoogleClient(clientId: string, clientSecret: string) {
  const g = getSetting("google", DEFAULTS);
  setSetting("google", { ...g, clientId: clientId.trim(), clientSecret: clientSecret.trim() || g.clientSecret });
}
export function saveExtraCalendars(ids: string[]) {
  const g = getSetting("google", DEFAULTS);
  setSetting("google", { ...g, extraCalendars: ids.map((x) => x.trim()).filter((x) => /^[^\s@]+@[^\s@]+$/.test(x)).slice(0, 5) });
  busyCache = null;
}

/** Whether each extra calendar is readable (shared with the connected account). */
export async function checkExtraCalendars(): Promise<{ id: string; ok: boolean; error?: string }[]> {
  const g = googleConn();
  const ids = Array.isArray(g.extraCalendars) ? g.extraCalendars : [];
  if (!ids.length || !g.refreshToken) return [];
  const now = new Date();
  const d = await api<{ calendars?: Record<string, { errors?: { reason: string }[] }> }>("/freeBusy", {
    method: "POST",
    body: JSON.stringify({ timeMin: now.toISOString(), timeMax: new Date(now.getTime() + 86400000).toISOString(), items: ids.map((id) => ({ id })) }),
  });
  return ids.map((id) => {
    const e = d.calendars?.[id]?.errors?.[0]?.reason;
    return { id, ok: !e, error: e === "notFound" ? "not shared with the connected account yet" : e };
  });
}

export function disconnectGoogle() {
  const g = getSetting("google", DEFAULTS);
  setSetting("google", { ...g, refreshToken: "", email: "", connectedAt: "", lastError: "" });
  cache = null;
}
function noteError(e: string) {
  const g = getSetting("google", DEFAULTS);
  setSetting("google", { ...g, lastError: e ? `${new Date().toISOString().slice(0, 16)} · ${e}`.slice(0, 300) : "" });
}

export function authUrl(origin: string, state: string) {
  const g = googleConn();
  const q = new URLSearchParams({
    client_id: g.clientId,
    redirect_uri: origin + REDIRECT_PATH,
    response_type: "code",
    scope: SCOPES.join(" "),
    access_type: "offline",
    prompt: "consent",
    include_granted_scopes: "true",
    state,
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${q}`;
}

export async function exchangeCode(origin: string, code: string): Promise<{ ok: boolean; error?: string }> {
  const g = googleConn();
  const r = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ code, client_id: g.clientId, client_secret: g.clientSecret, redirect_uri: origin + REDIRECT_PATH, grant_type: "authorization_code" }),
    signal: AbortSignal.timeout(15000),
  });
  const d = (await r.json().catch(() => ({}))) as { refresh_token?: string; id_token?: string; error_description?: string; error?: string };
  if (!r.ok || !d.refresh_token) return { ok: false, error: d.error_description ?? d.error ?? `Google answered ${r.status}` };
  let email = "";
  try {
    email = JSON.parse(Buffer.from(String(d.id_token).split(".")[1], "base64url").toString()).email ?? "";
  } catch {}
  const saved = getSetting("google", DEFAULTS);
  setSetting("google", { ...saved, refreshToken: d.refresh_token, email, connectedAt: new Date().toISOString(), lastError: "" });
  cache = null;
  return { ok: true };
}

let cache: { token: string; exp: number } | null = null;
async function accessToken(): Promise<string> {
  if (cache && cache.exp > Date.now() + 60000) return cache.token;
  const g = googleConn();
  if (!g.refreshToken) throw new Error("Google Calendar isn't connected");
  const r = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ client_id: g.clientId, client_secret: g.clientSecret, refresh_token: g.refreshToken, grant_type: "refresh_token" }),
    signal: AbortSignal.timeout(10000),
  });
  const d = (await r.json().catch(() => ({}))) as { access_token?: string; expires_in?: number; error?: string; error_description?: string };
  if (!r.ok || !d.access_token) {
    const e = d.error === "invalid_grant" ? "Google access was revoked or expired. Connect again." : (d.error_description ?? `Google answered ${r.status}`);
    noteError(e);
    throw new Error(e);
  }
  cache = { token: d.access_token, exp: Date.now() + (d.expires_in ?? 3600) * 1000 };
  return cache.token;
}

async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  const r = await fetch(`https://www.googleapis.com/calendar/v3${path}`, {
    ...init,
    headers: { Authorization: `Bearer ${await accessToken()}`, "Content-Type": "application/json", ...(init.headers ?? {}) },
    signal: AbortSignal.timeout(15000),
  });
  if (r.status === 204) return {} as T;
  const d = (await r.json().catch(() => ({}))) as T & { error?: { message?: string } };
  if (!r.ok) {
    const e = d.error?.message ?? `Google Calendar answered ${r.status}`;
    noteError(e);
    throw new Error(e);
  }
  if (googleConn().lastError) noteError(""); // working again: clear the old problem
  return d;
}

let busyCache: { key: string; at: number; data: { start: number; end: number }[] } | null = null;
/** Busy blocks on the connected calendar (cached for a minute). */
export async function busyTimes(from: Date, to: Date): Promise<{ start: number; end: number }[]> {
  const key = `${from.toISOString().slice(0, 13)}|${to.toISOString().slice(0, 10)}`;
  if (busyCache && busyCache.key === key && Date.now() - busyCache.at < 60000) return busyCache.data;
  const g = googleConn();
  const ids = [g.calendarId || "primary", ...(Array.isArray(g.extraCalendars) ? g.extraCalendars : [])];
  const d = await api<{ calendars?: Record<string, { busy?: { start: string; end: string }[] }> }>("/freeBusy", {
    method: "POST",
    body: JSON.stringify({ timeMin: from.toISOString(), timeMax: to.toISOString(), items: ids.map((id) => ({ id })) }),
  });
  const data = Object.values(d.calendars ?? {}).flatMap((c) => (c.busy ?? []).map((b) => ({ start: Date.parse(b.start), end: Date.parse(b.end) })));
  busyCache = { key, at: Date.now(), data };
  return data;
}
export const clearBusyCache = () => {
  busyCache = null;
};

/** Creates the event, invites the guest (Google emails them) and adds a Google Meet link. */
export async function createEvent(e: { summary: string; description: string; start: string; end: string; guest: { email: string; name: string }; requestId: string }) {
  const cal = encodeURIComponent(googleConn().calendarId || "primary");
  const d = await api<{ id: string; hangoutLink?: string; conferenceData?: { entryPoints?: { entryPointType: string; uri: string }[] } }>(`/calendars/${cal}/events?conferenceDataVersion=1&sendUpdates=all`, {
    method: "POST",
    body: JSON.stringify({
      summary: e.summary,
      description: e.description,
      start: { dateTime: e.start },
      end: { dateTime: e.end },
      attendees: [{ email: e.guest.email, displayName: e.guest.name }],
      conferenceData: { createRequest: { requestId: e.requestId, conferenceSolutionKey: { type: "hangoutsMeet" } } },
      reminders: { useDefault: true },
      guestsCanModify: false,
    }),
  });
  clearBusyCache();
  const meet = d.hangoutLink ?? d.conferenceData?.entryPoints?.find((x) => x.entryPointType === "video")?.uri ?? "";
  return { id: d.id, meetUrl: meet };
}

export async function cancelEvent(id: string, notify = true) {
  const cal = encodeURIComponent(googleConn().calendarId || "primary");
  await api(`/calendars/${cal}/events/${encodeURIComponent(id)}?sendUpdates=${notify ? "all" : "none"}`, { method: "DELETE" });
  clearBusyCache();
}
