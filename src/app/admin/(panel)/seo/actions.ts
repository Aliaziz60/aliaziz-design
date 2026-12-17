"use server";

import { revalidatePath } from "next/cache";
import { requireAdminAction } from "@/lib/admin-auth";
import { audit } from "@/lib/audit";
import { selfOrigin } from "@/lib/self-origin";
import { runAudit, submitIndexNow } from "@/lib/seo-audit";

export async function runAuditAction() {
  await requireAdminAction();
  const r = await runAudit(await selfOrigin());
  audit("seo-check", "SEO & AI search", `SEO ${r.seo} · AEO ${r.aeo} · GEO ${r.geo} · ${r.pages.length} pages`);
  revalidatePath("/admin/seo/");
  revalidatePath("/admin/");
}

export async function indexNowAction(): Promise<{ ok: boolean; message: string }> {
  await requireAdminAction();
  const r = await submitIndexNow(await selfOrigin());
  audit("indexnow", "IndexNow", r.message);
  return r;
}
