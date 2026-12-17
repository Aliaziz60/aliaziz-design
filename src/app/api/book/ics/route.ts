import { bookingByToken } from "@/lib/booking";
import { ics } from "@/lib/booking-emails";

// The calendar file for a booking (secret token in the URL).
export async function GET(req: Request) {
  const b = bookingByToken(new URL(req.url).searchParams.get("t") ?? "");
  if (!b || b.status !== "confirmed") return new Response("Not found", { status: 404 });
  return new Response(ics(b, "REQUEST", b.meet_url ?? ""), {
    headers: { "Content-Type": "text/calendar; charset=utf-8", "Content-Disposition": 'attachment; filename="call-with-ali-aziz.ics"', "Cache-Control": "no-store" },
  });
}
