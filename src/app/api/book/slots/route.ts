import { bookingSettings } from "@/lib/booking";
import { slotsFor } from "@/lib/booking-service";
import { clientIp, rateLimit } from "@/lib/rate-limit";

// Public: the call types and the free start times for one of them.
export async function GET(req: Request) {
  if (!rateLimit(`slots:${clientIp(req)}`, 60, 10 * 60 * 1000).ok) return Response.json({ error: "Too many requests. Try again in a few minutes." }, { status: 429 });
  const s = bookingSettings();
  const types = s.types.filter((t) => t.enabled).map(({ slug, name, minutes, description }) => ({ slug, name, minutes, description }));
  const headers = { "Cache-Control": "no-store" };
  if (!s.enabled || !types.length) return Response.json({ enabled: false, types: [], slots: [] }, { headers });
  const want = new URL(req.url).searchParams.get("type");
  const type = s.types.find((t) => t.enabled && t.slug === want) ?? s.types.find((t) => t.enabled)!;
  const r = await slotsFor(s, type);
  if (!r.ok) return Response.json({ enabled: true, types, type: type.slug, hostTimezone: s.timezone, slots: [], error: r.error }, { headers });
  return Response.json({ enabled: true, types, type: type.slug, hostTimezone: s.timezone, slots: r.slots.map((t) => new Date(t).toISOString()) }, { headers });
}
