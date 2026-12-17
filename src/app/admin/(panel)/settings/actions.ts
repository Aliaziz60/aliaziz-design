"use server";

import crypto from "node:crypto";
import { revalidatePath } from "next/cache";
import { requireAdminAction } from "@/lib/admin-auth";
import { audit } from "@/lib/audit";
import { setSetting } from "@/lib/settings";

export async function createIndexNowKey() {
  await requireAdminAction();
  setSetting("indexnow", { key: crypto.randomBytes(16).toString("hex") });
  audit("settings", "IndexNow key", "created");
  revalidatePath("/admin/settings/");
}

export async function testLeadShape(): Promise<string> {
  await requireAdminAction();
  if (!process.env.LEADSHAPE_KEY) return "No LEADSHAPE_KEY on the server yet.";
  try {
    const r = await fetch(`${(process.env.LEADSHAPE_URL ?? "https://leadshape.app").replace(/\/$/, "")}/api/v1/leads`, { method: "OPTIONS", signal: AbortSignal.timeout(8000) });
    return r.status < 500 ? `LeadShape is reachable (HTTP ${r.status}). Send a test enquiry from the contact form to confirm the key.` : `LeadShape replied HTTP ${r.status}.`;
  } catch (e) {
    return `Couldn't reach LeadShape: ${(e as Error).message}`;
  }
}
