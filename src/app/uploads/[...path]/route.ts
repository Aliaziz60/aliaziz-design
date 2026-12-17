import fs from "node:fs";
import path from "node:path";
import { TYPES, UPLOAD_DIR } from "@/lib/media";

// Serves files uploaded in the admin (DATA_DIR/uploads). Names are made safe on upload; no sub-folders.
export async function GET(_: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const parts = (await params).path;
  const name = parts.length === 1 ? parts[0] : "";
  const type = TYPES[path.extname(name).toLowerCase()];
  const full = path.join(UPLOAD_DIR, name);
  if (!name || name.includes("..") || !type || !fs.existsSync(full)) return new Response("Not found", { status: 404 });
  return new Response(fs.readFileSync(full), {
    headers: {
      "Content-Type": type,
      "Cache-Control": "public, max-age=3600",
      "X-Content-Type-Options": "nosniff",
      // SVGs can carry scripts: never run any if one is opened directly
      "Content-Security-Policy": "default-src 'none'; img-src 'self' data:; style-src 'unsafe-inline'; sandbox",
    },
  });
}
