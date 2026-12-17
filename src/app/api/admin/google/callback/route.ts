import { cookies } from "next/headers";
import { audit } from "@/lib/audit";
import { exchangeCode, googleStatus } from "@/lib/google-calendar";
import { selfOrigin } from "@/lib/self-origin";

/**
 * Google sends the browser back here from accounts.google.com. The admin session cookie is
 * SameSite=Strict, so it is not sent on that cross-site redirect. Instead the flow is proven by
 * `aa_gstate`: a random, httpOnly, 10-minute cookie that only a signed-in admin can get (from
 * /api/admin/google/connect/) and that must match Google's `state`.
 */
export async function GET(req: Request) {
  const origin = await selfOrigin();
  // Return through a same-site page so the Strict admin cookie is sent on the next request.
  const back = (q: string) =>
    new Response(
      `<!doctype html><meta charset="utf-8"><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0;url=/admin/bookings/?google=${q}"><a href="/admin/bookings/?google=${q}">Back to Bookings</a>`,
      { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" } },
    );
  const u = new URL(req.url).searchParams;
  const jar = await cookies();
  const state = jar.get("aa_gstate")?.value;
  jar.delete({ name: "aa_gstate", path: "/api/admin/google/" });
  if (!state || state !== u.get("state")) return back("bad-state");
  if (u.get("error")) return back(encodeURIComponent(u.get("error")!));
  if (!u.get("code")) return back("bad-state");
  const r = await exchangeCode(origin, u.get("code")!);
  if (!r.ok) return back(encodeURIComponent(r.error ?? "failed"));
  audit("settings", "Google Calendar", `Connected ${googleStatus().email}`);
  return back("connected");
}
