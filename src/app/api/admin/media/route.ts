import { isAdmin } from "@/lib/admin-auth";
import { audit } from "@/lib/audit";
import { deleteUpload, listMedia, saveUpload, setAlt, usageOf } from "@/lib/media";

// Admin media library: list, upload (multipart, field "file", several allowed) and delete.
const deny = () => Response.json({ error: "Sign in again." }, { status: 401 });
const sameOrigin = (req: Request) => {
  const o = req.headers.get("origin");
  return !o || new URL(o).host === (req.headers.get("x-forwarded-host") ?? req.headers.get("host"));
};

export async function GET(req: Request) {
  if (!(await isAdmin())) return deny();
  const usage = new URL(req.url).searchParams.get("usage");
  if (usage) return Response.json({ usage: usageOf(usage) }, { headers: { "Cache-Control": "no-store" } });
  return Response.json({ items: listMedia() }, { headers: { "Cache-Control": "no-store" } });
}

/** Save alt text: { path, alt } */
export async function PATCH(req: Request) {
  if (!(await isAdmin()) || !sameOrigin(req)) return deny();
  const b = (await req.json().catch(() => null)) as { path?: unknown; alt?: unknown } | null;
  if (typeof b?.path !== "string" || typeof b.alt !== "string" || !b.path.startsWith("/")) return Response.json({ error: "Bad request." }, { status: 400 });
  setAlt(b.path, b.alt.trim());
  audit("alt-text", b.path, b.alt.trim().slice(0, 80));
  return Response.json({ ok: true });
}

export async function POST(req: Request) {
  if (!(await isAdmin()) || !sameOrigin(req)) return deny();
  const form = await req.formData().catch(() => null);
  const files = (form?.getAll("file") ?? []).filter((f): f is File => f instanceof File && f.size > 0);
  if (!files.length) return Response.json({ error: "No file received." }, { status: 400 });
  const saved: { path: string; before: number; after: number }[] = [];
  const errors: string[] = [];
  for (const f of files) {
    try {
      const r = await saveUpload(f);
      saved.push(r);
      audit("upload", r.path, r.after < r.before ? `${Math.round(r.before / 1024)} KB → ${Math.round(r.after / 1024)} KB` : `${Math.round(r.after / 1024)} KB`);
    } catch (e) {
      errors.push((e as Error).message);
    }
  }
  return Response.json({ saved, errors }, { status: saved.length ? 200 : 400 });
}

export async function DELETE(req: Request) {
  if (!(await isAdmin()) || !sameOrigin(req)) return deny();
  const p = new URL(req.url).searchParams.get("path") ?? "";
  return deleteUpload(p) ? (audit("delete", p), Response.json({ ok: true })) : Response.json({ error: "Only uploaded files can be deleted." }, { status: 400 });
}
