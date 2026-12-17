import { headers } from "next/headers";
import { profile } from "@/lib/site";

/** Where the server can reach its own pages: the live domain in production, localhost in dev. */
export async function selfOrigin() {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "";
  const live = new URL(profile.site).host;
  if (host === live || host === `www.${live}`) return profile.site.replace(/\/$/, "");
  if (/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host)) return `http://${host}`;
  return profile.site.replace(/\/$/, "");
}
