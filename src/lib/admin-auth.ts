// Admin sign-in: one password (scrypt hash in ADMIN_PASSWORD_HASH) and a signed, http-only session cookie.
// Set or change the password on the server with: node scripts/admin-password.mjs <path-to-.env>
import crypto from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";

export const COOKIE = "aa_admin";
const TTL_S = 12 * 60 * 60; // 12 hours

const secret = () => process.env.ADMIN_SESSION_SECRET ?? "";
export const adminConfigured = () => !!process.env.ADMIN_PASSWORD_HASH && secret().length >= 32;

/** Hash format: scrypt:<N>:<salt b64>:<hash b64> (no "$": .env files expand it) (made by scripts/admin-password.mjs). */
export function checkPassword(password: string) {
  const [alg, n, salt, hash] = (process.env.ADMIN_PASSWORD_HASH ?? "").split(":");
  if (alg !== "scrypt" || !salt || !hash) return false;
  const want = Buffer.from(hash, "base64");
  const got = crypto.scryptSync(password, Buffer.from(salt, "base64"), want.length, { N: Number(n) || 16384, maxmem: 64 * 1024 * 1024 });
  return got.length === want.length && crypto.timingSafeEqual(got, want);
}

const sign = (data: string) => crypto.createHmac("sha256", secret()).update(data).digest("base64url");

export function makeSession() {
  const data = `${Math.floor(Date.now() / 1000) + TTL_S}.${crypto.randomBytes(9).toString("base64url")}`;
  return { value: `${data}.${sign(data)}`, maxAge: TTL_S };
}

export function validSession(value: string | undefined) {
  if (!value || !adminConfigured()) return false;
  const i = value.lastIndexOf(".");
  if (i < 0) return false;
  const data = value.slice(0, i);
  const sig = Buffer.from(value.slice(i + 1));
  const want = Buffer.from(sign(data));
  if (sig.length !== want.length || !crypto.timingSafeEqual(sig, want)) return false;
  return Number(data.split(".")[0]) > Date.now() / 1000;
}

export async function isAdmin() {
  const value = (await cookies()).get(COOKIE)?.value;
  await connection(); // per-request: the session check reads the clock
  return validSession(value);
}

/** Call at the top of every admin page, server action and admin API route. */
export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login/");
}

/** For server actions: also refuse requests that don't come from this site (CSRF). */
export async function requireAdminAction() {
  await requireAdmin();
  const h = await headers();
  const origin = h.get("origin");
  const host = h.get("x-forwarded-host") ?? h.get("host");
  if (origin && host && new URL(origin).host !== host) throw new Error("Bad origin");
}
