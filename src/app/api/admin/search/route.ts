import { isAdmin } from "@/lib/admin-auth";
import { search } from "@/lib/admin-search";

export async function GET(req: Request) {
  if (!(await isAdmin())) return Response.json({ hits: [] }, { status: 401 });
  const q = new URL(req.url).searchParams.get("q") ?? "";
  return Response.json({ hits: search(q.slice(0, 100)) }, { headers: { "Cache-Control": "no-store" } });
}
