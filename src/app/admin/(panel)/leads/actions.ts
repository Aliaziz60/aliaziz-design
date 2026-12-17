"use server";

import { revalidatePath } from "next/cache";
import { requireAdminAction } from "@/lib/admin-auth";
import { audit } from "@/lib/audit";
import { sendToLeadShape } from "@/lib/leadshape";

export async function retryLeadShape(id: number): Promise<{ ok: boolean; error?: string }> {
  await requireAdminAction();
  const r = await sendToLeadShape(Number(id));
  audit("leadshape-retry", `enquiry #${id}`, r.ok ? "sent" : (r.error ?? "failed"));
  revalidatePath("/admin/leads/");
  return r;
}
