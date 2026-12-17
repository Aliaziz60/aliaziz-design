"use server";

import { revalidatePath } from "next/cache";
import { requireAdminAction } from "@/lib/admin-auth";
import { audit } from "@/lib/audit";
import { content, DEFAULTS, isContentKeyServer, REGISTRY, resetContent, restoreRevision, saveContent, type ContentKey } from "@/lib/content";

export type SaveResult = { ok: true; at: string } | { ok: false; error: string };

const kind = (v: unknown) => (Array.isArray(v) ? "list" : v === null ? "null" : typeof v);

/** Refresh every page that shows content (pages are prerendered; this rebuilds them on the next visit). */
function refreshSite() {
  revalidatePath("/", "layout");
  for (const p of ["/sitemap.xml", "/llms.txt", "/llms-full.txt", "/feed.xml", "/robots.txt", "/manifest.webmanifest"]) revalidatePath(p);
}

function check(key: ContentKey, value: unknown): string | null {
  const def = DEFAULTS[key] as unknown;
  if (kind(def) !== kind(value)) return `Expected a ${kind(def)}, got a ${kind(value)}.`;
  const itemKey = REGISTRY[key].itemKey;
  if (itemKey && Array.isArray(value)) {
    const seen = new Set<string>();
    for (const [i, it] of value.entries()) {
      const k = String((it as Record<string, unknown>)?.[itemKey] ?? "").trim();
      if (!k) return `Item ${i + 1} needs a ${itemKey}.`;
      if (itemKey === "slug" && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(k)) return `“${k}” isn't a valid slug: use lower-case letters, numbers and dashes.`;
      if (seen.has(k)) return `Two items share the ${itemKey} “${k}”.`;
      seen.add(k);
    }
  }
  if (JSON.stringify(value).length > 3_000_000) return "That's too large to save.";
  return null;
}

function itemName(key: ContentKey, item: unknown) {
  const f = REGISTRY[key].itemTitle ?? REGISTRY[key].itemKey;
  return f && item && typeof item === "object" ? String((item as Record<string, unknown>)[f] ?? "") : "";
}

function parseKey(k: string): ContentKey {
  if (!isContentKeyServer(k)) throw new Error("Unknown content");
  return k;
}

export async function saveDoc(k: string, json: string, note = ""): Promise<SaveResult> {
  await requireAdminAction();
  const key = parseKey(k);
  let value: unknown;
  try {
    value = JSON.parse(json);
  } catch {
    return { ok: false, error: "Couldn't read the form data." };
  }
  const err = check(key, value);
  if (err) return { ok: false, error: err };
  saveContent(key, value, note);
  audit("save", REGISTRY[key].label, note);
  refreshSite();
  return { ok: true, at: new Date().toISOString() };
}

/** Save one item of a list (index -1 adds it at the end). */
export async function saveItem(k: string, index: number, json: string): Promise<SaveResult> {
  await requireAdminAction();
  const key = parseKey(k);
  const list = [...((content()[key] as unknown[]) ?? [])];
  let item: unknown;
  try {
    item = JSON.parse(json);
  } catch {
    return { ok: false, error: "Couldn't read the form data." };
  }
  if (index === -1) list.push(item);
  else if (index >= 0 && index < list.length) list[index] = item;
  else return { ok: false, error: "That item no longer exists. Reload the page." };
  const err = check(key, list);
  if (err) return { ok: false, error: err };
  saveContent(key, list, index === -1 ? "Before adding an item" : `Before editing item ${index + 1}`);
  audit(index === -1 ? "add" : "save", REGISTRY[key].label, itemName(key, item));
  refreshSite();
  return { ok: true, at: new Date().toISOString() };
}

export async function listAction(k: string, op: "up" | "down" | "delete" | "duplicate", index: number): Promise<SaveResult> {
  await requireAdminAction();
  const key = parseKey(k);
  const list = [...((content()[key] as unknown[]) ?? [])];
  if (index < 0 || index >= list.length) return { ok: false, error: "That item no longer exists." };
  if (op === "up" && index > 0) [list[index - 1], list[index]] = [list[index], list[index - 1]];
  if (op === "down" && index < list.length - 1) [list[index + 1], list[index]] = [list[index], list[index + 1]];
  if (op === "delete") list.splice(index, 1);
  if (op === "duplicate") {
    const copy = structuredClone(list[index]) as Record<string, unknown>;
    const ik = REGISTRY[key].itemKey;
    if (ik) copy[ik] = `${copy[ik]}-copy`;
    list.splice(index + 1, 0, copy);
  }
  const err = check(key, list);
  if (err) return { ok: false, error: err };
  saveContent(key, list, `Before ${op} of item ${index + 1}`);
  audit(op === "delete" ? "remove" : op, REGISTRY[key].label, `item ${index + 1}`);
  refreshSite();
  return { ok: true, at: new Date().toISOString() };
}

export async function resetDoc(k: string): Promise<SaveResult> {
  await requireAdminAction();
  const key = parseKey(k);
  resetContent(key);
  audit("reset", REGISTRY[key].label, "Back to the version in the code");
  refreshSite();
  return { ok: true, at: new Date().toISOString() };
}

export async function restoreDoc(k: string, id: number): Promise<SaveResult> {
  await requireAdminAction();
  const key = parseKey(k);
  if (!restoreRevision(key, id)) return { ok: false, error: "That version wasn't found." };
  audit("restore", REGISTRY[key].label, `version #${id}`);
  refreshSite();
  return { ok: true, at: new Date().toISOString() };
}
