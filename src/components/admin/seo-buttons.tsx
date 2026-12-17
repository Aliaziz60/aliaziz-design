"use client";

import { useState, useTransition } from "react";
import { indexNowAction, runAuditAction } from "@/app/admin/(panel)/seo/actions";

export function RunAuditButton({ label = "Run check now" }: { label?: string }) {
  const [pending, start] = useTransition();
  return (
    <button type="button" disabled={pending} onClick={() => start(() => runAuditAction())} className="rounded-full bg-ink px-5 py-2 text-sm font-semibold text-white disabled:opacity-50">
      {pending ? "Checking every page…" : label}
    </button>
  );
}

export function IndexNowButton() {
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<{ ok: boolean; message: string } | null>(null);
  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <button type="button" disabled={pending} onClick={() => start(async () => setMsg(await indexNowAction()))} className="rounded-full border border-line bg-white px-4 py-2 text-sm font-medium text-ink disabled:opacity-50">
        {pending ? "Sending…" : "Send all pages to IndexNow"}
      </button>
      {msg && <span className={`text-xs ${msg.ok ? "text-emerald-700 dark:text-emerald-400" : "text-red-600"}`}>{msg.message}</span>}
    </span>
  );
}
