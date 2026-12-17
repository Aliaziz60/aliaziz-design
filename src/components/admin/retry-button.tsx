"use client";

import { useState, useTransition } from "react";
import { retryLeadShape } from "@/app/admin/(panel)/leads/actions";

export function RetryButton({ id }: { id: number }) {
  const [pending, start] = useTransition();
  const [err, setErr] = useState("");
  return (
    <span>
      <button type="button" disabled={pending} onClick={() => start(async () => setErr((await retryLeadShape(id)).error ?? ""))} className="text-xs font-medium text-ink underline underline-offset-2 disabled:opacity-50">
        {pending ? "Sending…" : "Send to LeadShape"}
      </button>
      {err && <span className="block text-[11px] text-red-600">{err}</span>}
    </span>
  );
}
