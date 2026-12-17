import { bookingByToken } from "@/lib/booking";
import { clientIp, rateLimit } from "@/lib/rate-limit";

// Public, by secret token: what the guest needs to see on their manage page.
export async function GET(req: Request) {
  if (!rateLimit(`book-lookup:${clientIp(req)}`, 30, 10 * 60 * 1000).ok) return Response.json({ error: "Too many requests." }, { status: 429 });
  const token = new URL(req.url).searchParams.get("token") ?? "";
  const b = token.length >= 10 ? bookingByToken(token) : undefined;
  if (!b) return Response.json({ error: "Booking not found." }, { status: 404, headers: { "Cache-Control": "no-store" } });
  return Response.json(
    { type: b.type, typeName: b.type_name, start: b.start_utc, end: b.end_utc, status: b.status, meetUrl: b.meet_url, name: b.name.split(" ")[0], tz: b.visitor_tz, invited: !!b.google_event_id },
    { headers: { "Cache-Control": "no-store" } },
  );
}
