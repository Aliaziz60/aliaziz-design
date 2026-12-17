// Uploaded images and files live in DATA_DIR/uploads (outside the release folder, so deploys keep them)
// and are served at /uploads/<name>. Site images that ship with the code (public/) are listed read-only.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { content } from "@/lib/content";
import { db } from "@/lib/db";
import { getSetting, setSetting } from "@/lib/settings";

export const UPLOAD_DIR = path.join(process.env.DATA_DIR ?? path.join(process.cwd(), "data"), "uploads");
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

export const TYPES: Record<string, string> = {
  ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".avif": "image/avif",
  ".gif": "image/gif", ".svg": "image/svg+xml", ".mp4": "video/mp4", ".webm": "video/webm", ".pdf": "application/pdf",
};
export const MAX_BYTES = 15 * 1024 * 1024;
const IMAGE = /\.(png|jpe?g|webp|avif|gif|svg)$/i;

export type MediaItem = { path: string; name: string; size: number; mtime: number; uploaded: boolean; alt?: string };

/* ---------- upload settings + compression (same approach as the Shield Agro CMS) ---------- */

export type MediaSettings = { compress: boolean; maxWidth: number; quality: number };
const MEDIA_DEFAULTS: MediaSettings = { compress: true, maxWidth: 2400, quality: 84 };
export const mediaSettings = () => getSetting("media", MEDIA_DEFAULTS);
export function saveMediaSettings(s: MediaSettings) {
  setSetting("media", { compress: !!s.compress, maxWidth: Math.min(6000, Math.max(400, Math.round(s.maxWidth) || 2400)), quality: Math.min(100, Math.max(40, Math.round(s.quality) || 84)) });
}

const COMPRESSIBLE = /\.(jpe?g|png|webp)$/i;
/** Re-encodes jpg/png/webp (same format, so the address never changes), downscales very wide images,
 *  and keeps the original when the result would not be smaller. */
async function compress(name: string, bytes: Buffer): Promise<Buffer> {
  const s = mediaSettings();
  if (!s.compress || !COMPRESSIBLE.test(name)) return bytes;
  try {
    const sharp = (await import("sharp")).default;
    let img = sharp(bytes, { animated: false }).rotate();
    const meta = await img.metadata();
    if (meta.width && meta.width > s.maxWidth) img = img.resize({ width: s.maxWidth });
    const out = /\.png$/i.test(name)
      ? await img.png({ compressionLevel: 9, palette: true, quality: s.quality }).toBuffer()
      : /\.webp$/i.test(name)
        ? await img.webp({ quality: s.quality }).toBuffer()
        : await img.jpeg({ quality: s.quality, mozjpeg: true }).toBuffer();
    return out.length < bytes.length ? out : bytes;
  } catch {
    return bytes;
  }
}

/* ---------- alt text + where a file is used ---------- */

db.exec("CREATE TABLE IF NOT EXISTS media_meta (path TEXT PRIMARY KEY, alt TEXT NOT NULL DEFAULT '')");
const altMap = () => new Map((db.prepare("SELECT path, alt FROM media_meta").all() as { path: string; alt: string }[]).map((r) => [r.path, r.alt]));
export function setAlt(p: string, alt: string) {
  db.prepare("INSERT INTO media_meta (path, alt) VALUES (?, ?) ON CONFLICT(path) DO UPDATE SET alt = excluded.alt").run(p, alt.slice(0, 300));
}

/** Content sections (and items) that reference a file. */
export function usageOf(p: string): { label: string; href: string }[] {
  const hits: { label: string; href: string }[] = [];
  const c = content() as Record<string, unknown>;
  for (const [key, v] of Object.entries(c)) {
    if (Array.isArray(v)) {
      v.forEach((it, i) => {
        if (JSON.stringify(it).includes(p)) {
          const o = (it ?? {}) as Record<string, unknown>;
          hits.push({ label: `${key} · ${String(o.name ?? o.title ?? o.client ?? o.slug ?? i + 1)}`, href: `/admin/content/${key}/${o && typeof o === "object" ? i + "/" : ""}` });
        }
      });
    } else if (JSON.stringify(v ?? "").includes(p)) hits.push({ label: key, href: `/admin/content/${key}/` });
  }
  return hits;
}

/** A safe file name: lower-case words, the original extension, and a short suffix when the name is taken. */
function safeName(original: string) {
  const ext = path.extname(original).toLowerCase();
  const base = path.basename(original, path.extname(original)).toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "file";
  let name = `${base}${ext}`;
  if (fs.existsSync(path.join(UPLOAD_DIR, name))) name = `${base}-${crypto.randomBytes(3).toString("hex")}${ext}`;
  return name;
}

export async function saveUpload(file: File) {
  const ext = path.extname(file.name).toLowerCase();
  if (!TYPES[ext]) throw new Error(`${file.name}: this file type isn't allowed.`);
  if (file.size > MAX_BYTES) throw new Error(`${file.name}: larger than 15 MB.`);
  const name = safeName(file.name);
  const raw = Buffer.from(await file.arrayBuffer());
  if (ext === ".svg" && /<script|\son\w+\s*=|javascript:/i.test(raw.toString("utf8"))) throw new Error(`${file.name}: this SVG contains scripts, so it was refused.`);
  const bytes = await compress(name, raw);
  fs.writeFileSync(path.join(UPLOAD_DIR, name), bytes);
  return { path: `/uploads/${name}`, before: raw.length, after: bytes.length };
}

export function deleteUpload(p: string) {
  const name = path.basename(p);
  if (!p.startsWith("/uploads/") || name !== p.slice("/uploads/".length)) return false;
  const full = path.join(UPLOAD_DIR, name);
  if (!fs.existsSync(full)) return false;
  fs.unlinkSync(full);
  db.prepare("DELETE FROM media_meta WHERE path = ?").run(p);
  return true;
}

function walk(dir: string, prefix: string, out: MediaItem[], uploaded: boolean, depth = 0) {
  if (!fs.existsSync(dir) || depth > 3) return;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name.startsWith(".")) continue;
    const full = path.join(dir, e.name);
    if (e.isDirectory()) walk(full, `${prefix}${e.name}/`, out, uploaded, depth + 1);
    else if (uploaded ? TYPES[path.extname(e.name).toLowerCase()] : IMAGE.test(e.name)) {
      const st = fs.statSync(full);
      out.push({ path: `${prefix}${e.name}`, name: e.name, size: st.size, mtime: st.mtimeMs, uploaded });
    }
  }
}

export function listMedia(): MediaItem[] {
  const out: MediaItem[] = [];
  walk(UPLOAD_DIR, "/uploads/", out, true);
  out.sort((a, b) => b.mtime - a.mtime);
  const site: MediaItem[] = [];
  for (const d of ["legacy", "portfolio", "blog", "hero", "media", "og", "portrait"]) walk(path.join(process.cwd(), "public", d), `/${d}/`, site, false);
  const alts = altMap();
  return [...out, ...site].map((m) => (alts.get(m.path) ? { ...m, alt: alts.get(m.path) } : m));
}
