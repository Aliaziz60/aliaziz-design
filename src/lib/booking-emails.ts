import { profile } from "@/content/profile";
import type { Booking } from "@/lib/booking";
import { button, C, esc, firstName, FONT, shell, SITE } from "@/lib/email-templates";

/** "Tuesday 6 January 2027, 7:00 pm – 7:15 pm (Asia/Dubai)" in the given time zone. */
export function whenText(b: Pick<Booking, "start_utc" | "end_utc">, tz: string) {
  let zone = tz;
  try {
    new Intl.DateTimeFormat("en", { timeZone: zone });
  } catch {
    zone = "UTC";
  }
  const day = new Intl.DateTimeFormat("en-GB", { timeZone: zone, weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date(b.start_utc));
  const t = (iso: string) => new Intl.DateTimeFormat("en-GB", { timeZone: zone, hour: "numeric", minute: "2-digit", hour12: true }).format(new Date(iso));
  return `${day}, ${t(b.start_utc)} – ${t(b.end_utc)} (${zone.replace(/_/g, " ")})`;
}

const stamp = (iso: string) => iso.replace(/[-:]/g, "").replace(/\.\d{3}/, "");
const icsText = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");

/** A calendar file for when Google Calendar isn't connected (Google sends its own invite when it is). */
export function ics(b: Booking, method: "REQUEST" | "CANCEL", location: string) {
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//aliaziz.design//Booking//EN",
    `METHOD:${method}`,
    "BEGIN:VEVENT",
    `UID:booking-${b.token}@aliaziz.design`,
    `DTSTAMP:${stamp(new Date().toISOString())}`,
    `DTSTART:${stamp(b.start_utc)}`,
    `DTEND:${stamp(b.end_utc)}`,
    `SUMMARY:${icsText(`${b.type_name} with ${profile.name}`)}`,
    `DESCRIPTION:${icsText(`${location ? `Join: ${location}\n` : ""}Manage or cancel: ${SITE}/book/manage/${b.token}/`)}`,
    location ? `LOCATION:${icsText(location)}` : "",
    `ORGANIZER;CN=${profile.name}:mailto:${profile.email}`,
    `ATTENDEE;CN=${icsText(b.name)};RSVP=TRUE:mailto:${b.email}`,
    `STATUS:${method === "CANCEL" ? "CANCELLED" : "CONFIRMED"}`,
    `SEQUENCE:${method === "CANCEL" ? 1 : 0}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ]
    .filter(Boolean)
    .join("\r\n");
}

const row = (k: string, v: string) =>
  `<tr><td style="padding:6px 0;width:96px;font:500 13px/1.5 ${FONT};color:${C.muted};vertical-align:top">${k}</td><td style="padding:6px 0;font:500 14px/1.5 ${FONT};color:${C.ink}">${v}</td></tr>`;

export function guestConfirmation(b: Booking, opts: { googleInvite: boolean }) {
  const when = whenText(b, b.visitor_tz || "UTC");
  const manage = `${SITE}/book/manage/${b.token}/`;
  const join = b.meet_url
    ? `<a href="${esc(b.meet_url)}" style="color:${C.blue}">${esc(b.meet_url)}</a>`
    : "I'll email you the meeting link before the call.";
  const subject = `Booked: ${b.type_name} with ${profile.name}`;
  const html = shell(
    `${when}. ${opts.googleInvite ? "A calendar invite is on its way." : "Add it to your calendar."}`,
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td style="padding:28px">
<table role="presentation" cellpadding="0" cellspacing="0"><tr>
<td style="padding-right:14px"><img src="${SITE}/email/ali-avatar.png" width="56" height="56" alt="Ali Aziz" style="display:block;border-radius:999px;border:0"></td>
<td><p style="margin:0;font:700 16px/1.3 ${FONT};color:${C.ink}">${profile.name}</p><p style="margin:2px 0 0;font:400 13px/1.4 ${FONT};color:${C.muted}">${profile.title}</p></td>
</tr></table>
<h1 style="margin:22px 0 8px;font:700 26px/1.25 ${FONT};letter-spacing:-0.5px;color:${C.ink}">You're booked, ${esc(firstName(b.name))}.</h1>
<p style="margin:0 0 18px;font:400 16px/1.6 ${FONT};color:#333">${opts.googleInvite ? "A Google Calendar invite with the Meet link is on its way to you as well." : "The calendar file is attached, so you can add it in one tap."}</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.soft};border-radius:14px"><tr><td style="padding:14px 20px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">
${row("Call", esc(b.type_name))}${row("When", esc(when))}${row("Join", join)}
</table></td></tr></table>
<p style="margin:18px 0 18px;font:400 14px/1.6 ${FONT};color:${C.muted}">Anything you'd like me to look at first? Just reply to this email.</p>
${button(manage, "Reschedule or cancel", false)}
<p style="margin:14px 0 0;font:400 13px/1.6 ${FONT};color:${C.muted}">You're getting this because you booked a call on aliaziz.design. It's a one-off, not a mailing list.</p>
</td></tr></table>`,
  );
  const text = `You're booked, ${firstName(b.name)}.

Call: ${b.type_name}
When: ${when}
Join: ${b.meet_url || "I'll email you the meeting link before the call."}

Reschedule or cancel: ${manage}

Anything you'd like me to look at first? Just reply to this email.

${profile.name}
${profile.title}
${SITE}`;
  return { subject, html, text };
}

export function hostNotification(b: Booking, hostTz: string, how: string, rescheduledFrom = "") {
  const subject = `[aliaziz.design] Call ${rescheduledFrom ? "rescheduled" : "booked"}: ${b.type_name} · ${b.name}${b.company ? ` (${b.company})` : ""}`;
  const html = shell(
    `${whenText(b, hostTz)}`,
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td style="padding:28px">
<h1 style="margin:0 0 14px;font:700 22px/1.3 ${FONT};color:${C.ink}">New call booked</h1>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">
${row("Call", esc(b.type_name))}${row("Your time", esc(whenText(b, hostTz)))}${row("Their time", esc(whenText(b, b.visitor_tz || "UTC")))}
${row("Name", esc(b.name))}${row("Email", `<a href="mailto:${esc(b.email)}" style="color:${C.blue}">${esc(b.email)}</a>`)}${b.company ? row("Company", esc(b.company)) : ""}
${row("Join", b.meet_url ? `<a href="${esc(b.meet_url)}" style="color:${C.blue}">${esc(b.meet_url)}</a>` : "No link yet: send one")}${rescheduledFrom ? row("Rescheduled from", esc(rescheduledFrom)) : ""}${how ? row("Came from", esc(how)) : ""}
</table>
${b.notes ? `<p style="margin:18px 0 8px;font:700 12px/1 ${FONT};letter-spacing:1px;text-transform:uppercase;color:${C.muted}">Their notes</p><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.soft};border-radius:14px"><tr><td style="padding:16px 20px;font:400 15px/1.6 ${FONT};color:${C.ink}">${esc(b.notes).replace(/\n/g, "<br>")}</td></tr></table>` : ""}
<div style="margin-top:20px">${button(`${SITE}/admin/bookings/`, "Open bookings")}</div>
</td></tr></table>`,
  );
  const text = `New call booked: ${b.type_name}
Your time: ${whenText(b, hostTz)}
Their time: ${whenText(b, b.visitor_tz || "UTC")}
Name: ${b.name}
Email: ${b.email}${b.company ? `\nCompany: ${b.company}` : ""}
Join: ${b.meet_url || "no link yet"}${how ? `\nCame from: ${how}` : ""}

${b.notes ?? ""}`;
  return { subject, html, text };
}

export function cancelledEmail(b: Booking, tz: string, toHost: boolean) {
  const when = whenText(b, tz);
  const subject = toHost ? `[aliaziz.design] Call cancelled: ${b.name} · ${when}` : `Cancelled: ${b.type_name} with ${profile.name}`;
  const body = toHost
    ? `${b.name} (${b.email}) cancelled the ${b.type_name} on ${when}.`
    : `Your ${b.type_name} on ${when} is cancelled. If you'd like another time, you can book again whenever suits you.`;
  const html = shell(
    body,
    `<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td style="padding:28px">
<h1 style="margin:0 0 10px;font:700 22px/1.3 ${FONT};color:${C.ink}">Call cancelled</h1>
<p style="margin:0 0 18px;font:400 15px/1.6 ${FONT};color:#333">${esc(body)}</p>
${toHost ? "" : button(`${SITE}/book/`, "Book another time")}
</td></tr></table>`,
  );
  return { subject, html, text: `${body}${toHost ? "" : `\n\nBook another time: ${SITE}/book/`}` };
}
