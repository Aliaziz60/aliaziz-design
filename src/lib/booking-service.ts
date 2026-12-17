// Creating and cancelling bookings: calendar event, emails, Enquiries row and LeadShape.
import { bookingByToken, bookingSettings, freeSlots, newToken, type Booking, type BookingSettings, type CallType } from "@/lib/booking";
import { cancelledEmail, guestConfirmation, hostNotification, ics } from "@/lib/booking-emails";
import { db } from "@/lib/db";
import { busyTimes, cancelEvent, createEvent, googleConnected } from "@/lib/google-calendar";
import { channelOf, describe, sendToLeadShape, type Attribution as Attr } from "@/lib/leadshape";
import { sendMail } from "@/lib/mailer";

export type SlotResult = { ok: true; slots: number[] } | { ok: false; error: string };

export async function slotsFor(s: BookingSettings, type: CallType, now = Date.now()): Promise<SlotResult> {
  let busy: { start: number; end: number }[] = [];
  if (googleConnected()) {
    try {
      busy = await busyTimes(new Date(now), new Date(now + (s.maxDaysAhead + 2) * 86400000));
    } catch (e) {
      console.error("free/busy failed", e);
      return { ok: false, error: "The calendar is briefly unavailable. Please try again in a minute, or send me a message instead." };
    }
  }
  return { ok: true, slots: freeSlots(s, type, busy, now) };
}

type Attribution = Attr | null;

export async function createBooking(input: {
  type: CallType;
  start: number;
  name: string;
  email: string;
  company: string;
  notes: string;
  tz: string;
  ipHash: string;
  ip: string;
  attribution: Attribution;
  /** The confirmed booking this one replaces. It is cancelled quietly only after the new one is saved. */
  replaces?: Booking;
}): Promise<{ ok: true; booking: Booking } | { ok: false; error: string; status: number }> {
  const s = bookingSettings();
  // Same person, same slot, within the last 15 minutes: a retry after a dropped connection. Return the booking they already have.
  const startIsoRetry = new Date(input.start).toISOString();
  const existing = db
    .prepare("SELECT token FROM bookings WHERE lower(email) = lower(?) AND start_utc = ? AND type = ? AND status = 'confirmed' AND created_at >= datetime('now', '-15 minutes') ORDER BY id DESC LIMIT 1")
    .get(input.email, startIsoRetry, input.type.slug) as { token: string } | undefined;
  if (existing) {
    const b = bookingByToken(existing.token);
    if (b) return { ok: true, booking: b };
  }
  const free = await slotsFor(s, input.type);
  if (!free.ok) return { ok: false, error: free.error, status: 503 };
  if (!free.slots.includes(input.start)) return { ok: false, error: "That time was just taken. Please pick another.", status: 409 };

  const startIso = new Date(input.start).toISOString();
  const endIso = new Date(input.start + input.type.minutes * 60000).toISOString();
  const token = newToken();
  const how = describe(input.attribution);
  const when = new Intl.DateTimeFormat("en-GB", { timeZone: s.timezone, dateStyle: "full", timeStyle: "short" }).format(new Date(input.start));

  // Also an enquiry, so it shows in Admin → Enquiries and goes to LeadShape like a form message.
  const msg = db
    .prepare("INSERT INTO messages (name, email, company, type, message, ip_hash, attribution, page, channel) VALUES (?, ?, ?, 'call', ?, ?, ?, ?, ?)")
    .run(
      input.name,
      input.email,
      input.company,
      `Booked a ${input.type.name} for ${when} (${s.timezone}).${input.notes ? `\n\n${input.notes}` : ""}`,
      input.ipHash,
      input.attribution ? JSON.stringify(input.attribution).slice(0, 4000) : null,
      input.attribution?.page ?? "/book/",
      channelOf(input.attribution),
    );
  const messageId = Number(msg.lastInsertRowid);

  const info = db
    .prepare("INSERT INTO bookings (token, type, type_name, minutes, start_utc, end_utc, name, email, company, notes, visitor_tz, message_id, ip_hash) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)")
    .run(token, input.type.slug, input.type.name, input.type.minutes, startIso, endIso, input.name, input.email, input.company, input.notes, input.tz, messageId, input.ipHash);
  const id = Number(info.lastInsertRowid);

  let googleInvite = false;
  if (googleConnected()) {
    try {
      const ev = await createEvent({
        summary: `${input.type.name}: ${input.name}${input.company ? ` (${input.company})` : ""} × Ali Aziz`,
        description: `${input.type.description}\n\n${input.notes ? `Notes from ${input.name}:\n${input.notes}\n\n` : ""}Booked on aliaziz.design. Reschedule or cancel: https://aliaziz.design/book/manage/${token}/`,
        start: startIso,
        end: endIso,
        guest: { email: input.email, name: input.name },
        requestId: token,
      });
      db.prepare("UPDATE bookings SET google_event_id = ?, meet_url = ? WHERE id = ?").run(ev.id, ev.meetUrl || null, id);
      googleInvite = true;
    } catch (e) {
      console.error("calendar event failed", e); // the booking stands; Ali sees it in the admin and email
    }
  }
  if (!googleInvite && s.fallbackMeetingUrl) db.prepare("UPDATE bookings SET meet_url = ? WHERE id = ?").run(s.fallbackMeetingUrl, id);
  const booking = bookingByToken(token)!;

  // Emails and the CRM sync run after the response, so the visitor isn't kept waiting (a slow SMTP or CRM call
  // used to hold the request open long enough for the browser to drop it, even though the booking was saved).
  let rescheduledFrom = "";
  if (input.replaces && input.replaces.status === "confirmed" && input.replaces.id !== booking.id) {
    rescheduledFrom = new Intl.DateTimeFormat("en-GB", { timeZone: s.timezone, dateStyle: "full", timeStyle: "short" }).format(new Date(input.replaces.start_utc));
    await cancelBooking(input.replaces, "guest", { rescheduled: true });
    db.prepare("UPDATE messages SET message = message || ? WHERE id = ?").run(`\n\nRescheduled from ${rescheduledFrom}.`, messageId);
  }
  void notifyAfterBooking(booking, messageId, googleInvite, how, input.ip, s.timezone, rescheduledFrom);
  return { ok: true, booking };
}

async function notifyAfterBooking(booking: Booking, messageId: number, googleInvite: boolean, how: ReturnType<typeof describe>, ip: string, timezone: string, rescheduledFrom: string): Promise<void> {
  const toCrm = sendToLeadShape(messageId, ip === "unknown" ? "" : ip).catch((err) => console.error("leadshape failed", err));
  try {
    const sent = await sendMail({ ...hostNotification(booking, timezone, how, rescheduledFrom), replyTo: booking.email });
    if (sent) db.prepare("UPDATE messages SET emailed = 1 WHERE id = ?").run(messageId);
  } catch (err) {
    console.error("booking mail to Ali failed", err);
  }
  try {
    await sendMail({
      ...guestConfirmation(booking, { googleInvite }),
      to: booking.email,
      replyTo: process.env.MAIL_TO ?? "hello@aliaziz.design",
      icalEvent: googleInvite ? undefined : { method: "REQUEST", filename: "invite.ics", content: ics(booking, "REQUEST", booking.meet_url ?? "") },
    });
  } catch (err) {
    console.error("booking confirmation failed", err);
  }
  await toCrm;
}

export async function cancelBooking(b: Booking, by: "guest" | "host", opts: { rescheduled?: boolean } = {}): Promise<void> {
  if (b.status !== "confirmed") return;
  db.prepare("UPDATE bookings SET status = 'cancelled', cancelled_at = datetime('now') WHERE id = ?").run(b.id);
  const s = bookingSettings();
  if (b.google_event_id) {
    try {
      // A reschedule sends the new invite instead, so remove the old event without a "cancelled" email.
      await cancelEvent(b.google_event_id, !opts.rescheduled); // otherwise Google emails the guest
    } catch (e) {
      console.error("calendar cancel failed", e);
    }
  }
  if (opts.rescheduled) return; // the new booking's emails say it was rescheduled
  try {
    await sendMail({ ...cancelledEmail(b, s.timezone, true), replyTo: b.email });
  } catch {}
  if (by === "guest" || !b.google_event_id) {
    try {
      await sendMail({
        ...cancelledEmail(b, b.visitor_tz || "UTC", false),
        to: b.email,
        replyTo: process.env.MAIL_TO ?? "hello@aliaziz.design",
        icalEvent: b.google_event_id ? undefined : { method: "CANCEL", filename: "cancel.ics", content: ics(b, "CANCEL", b.meet_url ?? "") },
      });
    } catch {}
  }
}
