"use server";

import { revalidatePath } from "next/cache";
import { requireAdminAction } from "@/lib/admin-auth";
import { audit } from "@/lib/audit";
import { saveMediaSettings } from "@/lib/media";

export async function saveMediaSettingsAction(_: string | null, fd: FormData) {
  await requireAdminAction();
  const s = { compress: fd.get("compress") === "on", maxWidth: Number(fd.get("maxWidth")), quality: Number(fd.get("quality")) };
  saveMediaSettings(s);
  audit("settings", "Media upload settings", `compress ${s.compress ? "on" : "off"}, ${s.maxWidth}px, q${s.quality}`);
  revalidatePath("/admin/media/");
  return "Saved.";
}
