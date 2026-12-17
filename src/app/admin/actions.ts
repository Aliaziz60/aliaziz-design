"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { adminConfigured, checkPassword, COOKIE, makeSession } from "@/lib/admin-auth";
import { audit } from "@/lib/audit";
import { rateLimit } from "@/lib/rate-limit";

export type LoginState = { error?: string };

export async function login(_: LoginState, form: FormData): Promise<LoginState> {
  if (!adminConfigured()) return { error: "The admin password isn't set on this server yet." };
  const h = await headers();
  const ip = h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  const rl = rateLimit(`admin-login:${ip}`, 5, 15 * 60 * 1000);
  if (!rl.ok) return { error: `Too many attempts. Try again in ${Math.ceil(rl.retryAfter / 60)} min.` };
  const password = String(form.get("password") ?? "");
  if (!password || !checkPassword(password)) {
    audit("login-failed", "admin", "", ip);
    return { error: "That password isn't right." };
  }
  audit("login", "admin", "", ip);
  const s = makeSession();
  (await cookies()).set(COOKIE, s.value, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: s.maxAge,
  });
  redirect("/admin/");
}

export async function logout() {
  audit("logout", "admin");
  (await cookies()).delete(COOKIE);
  redirect("/admin/login/");
}
