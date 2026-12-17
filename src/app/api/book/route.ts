import { z } from "zod";
import { bookingByToken, bookingSettings } from "@/lib/booking";
import { createBooking } from "@/lib/booking-service";
import { clientIp, hashIp, rateLimit } from "@/lib/rate-limit";

const Body = z.object({
  type: z.string().max(40),
  start: z.string().datetime(),
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().email().max(200),
  company: z.string().trim().max(160).optional().default(""),
  notes: z.string().trim().max(2000).optional().default(""),
  tz: z.string().max(60).optional().default("UTC"),
  website: z.string().optional(), // honeypot
  reschedule: z.string().min(10).max(60).optional(), // token of the booking this replaces
  attribution: z
    .object({ first: z.record(z.string(), z.string().max(240)).optional(), last: z.record(z.string(), z.string().max(240)).optional(), page: z.string().max(200).optional() })
    .optional()
    .catch(undefined),
});

export async function POST(req: Request) {
  const ip = clientIp(req);
  if (!rateLimit(`book:${ip}`, 5, 60 * 60 * 1000).ok) return Response.json({ error: "Too many bookings from here. Please send me a message instead." }, { status: 429 });
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Please check your name, email and the time." }, { status: 400 });
  const b = parsed.data;
  if (b.website) return Response.json({ ok: true, token: "" }); // bot: pretend success
  const s = bookingSettings();
  const type = s.types.find((t) => t.enabled && t.slug === b.type);
  if (!s.enabled || !type) return Response.json({ error: "That call type isn't available." }, { status: 400 });
  let tz = b.tz;
  try {
    new Intl.DateTimeFormat("en", { timeZone: tz });
  } catch {
    tz = "UTC";
  }
  let replaces;
  if (b.reschedule) {
    replaces = bookingByToken(b.reschedule);
    // Already cancelled (e.g. a retry after the first attempt went through): just book the new time.
    if (replaces && replaces.status !== "confirmed") replaces = undefined;
    if (replaces && Date.parse(replaces.start_utc) < Date.now()) return Response.json({ error: "Your original call has already started, so it can't be moved." }, { status: 400 });
  }
  const r = await createBooking({ type, start: Date.parse(b.start), name: b.name, email: b.email, company: b.company, notes: b.notes, tz, ipHash: hashIp(ip), ip, attribution: b.attribution ?? null, replaces });
  if (!r.ok) return Response.json({ error: r.error }, { status: r.status });
  return Response.json({ ok: true, token: r.booking.token, start: r.booking.start_utc, end: r.booking.end_utc, typeName: r.booking.type_name, meetUrl: r.booking.meet_url });
}
