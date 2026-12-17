"use client";

import { useActionState } from "react";
import { saveMediaSettingsAction } from "@/app/admin/(panel)/media/actions";

export function MediaSettingsForm({ s }: { s: { compress: boolean; maxWidth: number; quality: number } }) {
  const [state, action, pending] = useActionState(saveMediaSettingsAction, null);
  return (
    <details className="mb-4 rounded-xl border border-line bg-white">
      <summary className="cursor-pointer px-4 py-3 text-sm font-semibold text-ink">
        Upload settings: <span className="font-normal text-muted">compression {s.compress ? "on" : "off"} · max {s.maxWidth}px · quality {s.quality}</span>
      </summary>
      <form action={action} className="flex flex-wrap items-end gap-4 border-t border-line p-4 text-sm">
        <label className="flex items-center gap-2">
          <input type="checkbox" name="compress" defaultChecked={s.compress} /> Compress JPG, PNG and WebP on upload
        </label>
        <label>
          <span className="block text-xs text-muted">Max width (px)</span>
          <input name="maxWidth" type="number" min={400} max={6000} defaultValue={s.maxWidth} className="mt-1 w-28 rounded-lg border border-line px-2.5 py-1.5" />
        </label>
        <label>
          <span className="block text-xs text-muted">Quality (40–100)</span>
          <input name="quality" type="number" min={40} max={100} defaultValue={s.quality} className="mt-1 w-24 rounded-lg border border-line px-2.5 py-1.5" />
        </label>
        <button disabled={pending} className="rounded-full bg-ink px-4 py-2 font-semibold text-white disabled:opacity-50">{pending ? "Saving…" : "Save"}</button>
        {state && <span className="text-xs text-emerald-700 dark:text-emerald-400">{state}</span>}
        <p className="w-full text-xs text-muted">Files keep their format and address. A file is only replaced by the compressed one when that is smaller.</p>
      </form>
    </details>
  );
}
