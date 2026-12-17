import crypto from "node:crypto";
import { cookies } from "next/headers";
import { isAdmin } from "@/lib/admin-auth";
import { authUrl, googleConn } from "@/lib/google-calendar";
import { selfOrigin } from "@/lib/self-origin";

export async function GET() {
  if (!(await isAdmin())) return new Response("Sign in again.", { status: 401 });
  const g = googleConn();
  if (!g.clientId || !g.clientSecret) return Response.redirect(new URL("/admin/bookings/?google=missing-client", await selfOrigin()), 303);
  const state = crypto.randomBytes(16).toString("hex");
  (await cookies()).set("aa_gstate", state, { httpOnly: true, secure: true, sameSite: "lax", path: "/api/admin/google/", maxAge: 600 });
  return Response.redirect(authUrl(await selfOrigin(), state), 303);
}
