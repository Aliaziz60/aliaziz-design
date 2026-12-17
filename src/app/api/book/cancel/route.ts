import { z } from "zod";
import { bookingByToken } from "@/lib/booking";
import { cancelBooking } from "@/lib/booking-service";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export async function POST(req: Request) {
  if (!rateLimit(`book-cancel:${clientIp(req)}`, 10, 60 * 60 * 1000).ok) return Response.json({ error: "Too many requests." }, { status: 429 });
  const p = z.object({ token: z.string().min(10).max(60) }).safeParse(await req.json().catch(() => null));
  if (!p.success) return Response.json({ error: "Link not recognised." }, { status: 400 });
  const b = bookingByToken(p.data.token);
  if (!b) return Response.json({ error: "Booking not found." }, { status: 404 });
  if (b.status !== "confirmed") return Response.json({ ok: true });
  if (Date.parse(b.start_utc) < Date.now()) return Response.json({ error: "This call has already started." }, { status: 400 });
  await cancelBooking(b, "guest");
  return Response.json({ ok: true });
}
