import { isAdmin } from "@/lib/admin-auth";
import { footprintData, footprintMarkdown } from "@/lib/footprints";

export async function GET() {
  if (!(await isAdmin())) return new Response("Sign in again.", { status: 401 });
  return new Response(footprintMarkdown(footprintData()), {
    headers: { "Content-Type": "text/markdown; charset=utf-8", "Content-Disposition": 'attachment; filename="footprints.md"', "Cache-Control": "no-store" },
  });
}
