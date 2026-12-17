import { isAdmin } from "@/lib/admin-auth";
import { auditRows } from "@/lib/audit";

const cell = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;

export async function GET(req: Request) {
  if (!(await isAdmin())) return new Response("Sign in again.", { status: 401 });
  const u = new URL(req.url).searchParams;
  const rows = auditRows({ q: u.get("q") ?? "", action: u.get("action") ?? "", limit: 100000 });
  const csv = ["When (UTC),Action,What,Detail,IP", ...rows.map((r) => [r.at, r.action, r.target, r.detail, r.ip].map(cell).join(","))].join("\n");
  return new Response(csv, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="admin-history.csv"' } });
}
