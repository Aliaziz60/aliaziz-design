"use server";

import { revalidatePath } from "next/cache";
import { requireAdminAction } from "@/lib/admin-auth";
import { audit } from "@/lib/audit";
import { activeTags, saveTracking, tracking, type Tracking } from "@/lib/tracking";

export async function saveTrackingAction(json: string): Promise<{ ok: boolean; message: string }> {
  await requireAdminAction();
  let t: Tracking;
  try {
    t = JSON.parse(json);
  } catch {
    return { ok: false, message: "Couldn't read the form." };
  }
  for (const e of t.events ?? []) {
    if (e.trigger === "click" && e.match) {
      if (/[<>{}]|javascript:/i.test(e.match)) return { ok: false, message: `“${e.label}”: that selector isn't allowed.` };
    }
  }
  saveTracking(t);
  const on = Object.entries(activeTags(tracking())).filter(([, v]) => v).map(([k]) => k);
  audit("settings", "Tracking", on.length ? `Loading: ${on.join(", ")}` : "No tags loading");
  revalidatePath("/", "layout");
  return { ok: true, message: on.length ? `Saved. Live on the site: ${on.join(", ")}.` : "Saved. No tags are loading yet." };
}
