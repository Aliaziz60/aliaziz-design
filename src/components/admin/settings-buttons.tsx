"use client";

import { useState, useTransition } from "react";
import { createIndexNowKey, testLeadShape } from "@/app/admin/(panel)/settings/actions";

export function IndexNowKeyButton({ has }: { has: boolean }) {
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => (!has || confirm("Make a new key? The old key file stops working, which is fine: just send pages to IndexNow again.")) && start(() => createIndexNowKey())}
      className="rounded-full border border-line bg-white px-4 py-2 text-sm font-medium text-ink disabled:opacity-50"
    >
      {pending ? "Creating…" : has ? "Make a new key" : "Create IndexNow key"}
    </button>
  );
}

export function TestLeadShapeButton() {
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState("");
  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <button type="button" disabled={pending} onClick={() => start(async () => setMsg(await testLeadShape()))} className="rounded-full border border-line bg-white px-4 py-2 text-sm font-medium text-ink disabled:opacity-50">
        {pending ? "Testing…" : "Test connection"}
      </button>
      {msg && <span className="text-xs text-text">{msg}</span>}
    </span>
  );
}
