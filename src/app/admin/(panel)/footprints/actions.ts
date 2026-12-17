"use server";

import { revalidatePath } from "next/cache";
import type { FootprintStatus, Platform } from "@/content/footprints";
import { requireAdminAction } from "@/lib/admin-auth";
import { audit } from "@/lib/audit";
import { saveContent } from "@/lib/content";
import { checkGitHub, footprintData, STATUS_LABEL, type Drift } from "@/lib/footprints";

type Patch = { status?: FootprintStatus; checked?: boolean; toggle?: string; notes?: string };

export async function updatePlatform(key: string, patch: Patch): Promise<{ ok: boolean; message: string; platform?: Platform }> {
  await requireAdminAction();
  const d = structuredClone(footprintData());
  const p = d.platforms.find((x) => x.key === key);
  if (!p) return { ok: false, message: "That profile no longer exists." };
  const notes: string[] = [];
  if (patch.status && patch.status in STATUS_LABEL) {
    p.status = patch.status;
    notes.push(`status → ${STATUS_LABEL[patch.status]}`);
  }
  if (patch.checked) {
    p.lastChecked = new Date().toISOString().slice(0, 10);
    notes.push("checked");
  }
  if (patch.toggle && p.todos.includes(patch.toggle)) {
    p.done = p.done.includes(patch.toggle) ? p.done.filter((t) => t !== patch.toggle) : [...p.done, patch.toggle];
    notes.push(`${p.done.includes(patch.toggle) ? "done" : "undone"}: ${patch.toggle.slice(0, 60)}`);
  }
  if (typeof patch.notes === "string") {
    p.notes = patch.notes.slice(0, 2000);
    notes.push("notes");
  }
  saveContent("footprints", d as never, `${p.name}: ${notes.join(", ")}`);
  audit("save", `Footprints · ${p.name}`, notes.join(", "));
  revalidatePath("/admin/footprints/");
  return { ok: true, message: "Saved", platform: p };
}

export async function checkGitHubAction(key: string): Promise<{ ok: boolean; drift: Drift[]; error?: string }> {
  await requireAdminAction();
  const d = footprintData();
  const p = d.platforms.find((x) => x.key === key);
  if (!p) return { ok: false, drift: [], error: "Not found" };
  return checkGitHub(p, d.blocks);
}
