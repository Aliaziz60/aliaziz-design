"use client";

import { useState, useTransition } from "react";
import { checkGitHubAction, updatePlatform } from "@/app/admin/(panel)/footprints/actions";
import type { CopyBlock, FootprintStatus, Platform } from "@/content/footprints";

const STATUS: { v: FootprintStatus; label: string; cls: string }[] = [
  { v: "todo", label: "Not started", cls: "bg-ink/[0.06] text-muted" },
  { v: "drafted", label: "Copy ready", cls: "bg-amber-500/15 text-amber-700 dark:text-amber-300" },
  { v: "live", label: "Live", cls: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300" },
  { v: "recheck", label: "Re-check", cls: "bg-sky-500/15 text-sky-700 dark:text-sky-300" },
];

function CopyButton({ text }: { text: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        await navigator.clipboard.writeText(text);
        setDone(true);
        setTimeout(() => setDone(false), 1500);
      }}
      className="shrink-0 rounded-full border border-line px-3 py-1 text-xs font-medium text-ink hover:bg-ink/[0.04]"
    >
      {done ? "Copied" : "Copy"}
    </button>
  );
}

function Count({ n, limit }: { n: number; limit?: number }) {
  if (!limit) return <span className="text-[11px] text-muted">{n} chars</span>;
  const over = n > limit;
  return <span className={`text-[11px] ${over ? "font-semibold text-red-600" : "text-muted"}`}>{n}/{limit}{over ? " · too long" : ""}</span>;
}

export function CopyBlocks({ blocks }: { blocks: CopyBlock[] }) {
  return (
    <div className="grid gap-3 lg:grid-cols-2">
      {blocks.map((b) => (
        <div key={b.key} className={`rounded-xl border border-line bg-white p-4 ${b.text.length > 300 ? "lg:col-span-2" : ""}`}>
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-ink">{b.label}</p>
              <p className="text-[11px] text-muted">{b.usedOn}</p>
            </div>
            <div className="flex items-center gap-2">
              <Count n={b.text.length} limit={b.limit} />
              <CopyButton text={b.text} />
            </div>
          </div>
          <p className={`mt-2 text-sm whitespace-pre-line text-text ${b.text.length > 300 ? "max-h-40 overflow-y-auto" : ""}`}>{b.text}</p>
        </div>
      ))}
    </div>
  );
}

type Resolved = { label: string; text: string; limit?: number; blockLabel?: string };

export function PlatformCard({ initial, fields, github }: { initial: Platform; fields: Resolved[]; github?: boolean }) {
  const [p, setP] = useState(initial);
  const [pending, start] = useTransition();
  const [check, setCheck] = useState<Awaited<ReturnType<typeof checkGitHubAction>> | null>(null);
  const [open, setOpen] = useState(initial.status !== "live");
  const save = (patch: Parameters<typeof updatePlatform>[1]) =>
    start(async () => {
      const r = await updatePlatform(p.key, patch);
      if (r.platform) setP(r.platform);
    });
  const st = STATUS.find((s) => s.v === p.status) ?? STATUS[0];
  const doneCount = p.todos.filter((t) => p.done.includes(t)).length;

  return (
    <div id={p.key} className="scroll-mt-24 rounded-xl border border-line bg-white">
      <div className="flex flex-wrap items-center gap-3 px-4 py-3">
        <button type="button" onClick={() => setOpen(!open)} className="flex min-w-0 flex-1 items-center gap-2 text-left" aria-expanded={open}>
          <span className={`text-muted transition-transform ${open ? "rotate-90" : ""}`} aria-hidden="true">›</span>
          <span className="font-semibold text-ink">{p.name}</span>
          <span className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${st.cls}`}>{st.label}</span>
          <span className="text-xs text-muted">
            {doneCount}/{p.todos.length} done{p.lastChecked ? ` · checked ${p.lastChecked}` : ""}
          </span>
        </button>
        <a href={p.url} target="_blank" rel="noreferrer" className="text-xs font-medium text-ink underline underline-offset-2">
          Open profile ↗
        </a>
      </div>
      {open && (
        <div className="grid gap-5 border-t border-line px-4 py-4 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          <div className="space-y-3">
            <p className="text-xs font-semibold tracking-wide text-muted uppercase">Paste this</p>
            {fields.length === 0 && <p className="text-sm text-muted">Nothing to paste here.</p>}
            {fields.map((f) => (
              <div key={f.label} className="rounded-lg bg-ink/[0.03] p-3">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-semibold text-ink">
                    {f.label}
                    {f.blockLabel && <span className="font-normal text-muted"> · {f.blockLabel}</span>}
                  </p>
                  <div className="flex items-center gap-2">
                    <Count n={f.text.length} limit={f.limit} />
                    <CopyButton text={f.text} />
                  </div>
                </div>
                <p className="mt-1.5 line-clamp-4 text-sm whitespace-pre-line text-text">{f.text}</p>
              </div>
            ))}
            {github && (
              <div className="rounded-lg border border-line p-3">
                <button type="button" disabled={pending} onClick={() => start(async () => setCheck(await checkGitHubAction(p.key)))} className="text-xs font-medium text-ink underline underline-offset-2 disabled:opacity-50">
                  Check the live GitHub profile
                </button>
                {check?.error && <p className="mt-1 text-xs text-red-600">{check.error}</p>}
                {check && !check.error && (
                  <ul className="mt-2 space-y-1 text-xs">
                    {check.drift.map((d) => (
                      <li key={d.field} className={d.ok ? "text-emerald-700 dark:text-emerald-300" : "text-red-600"}>
                        {d.ok ? "✓" : "✗"} {d.field}
                        {!d.ok && <span className="text-muted">: live says “{d.actual || "(empty)"}”</span>}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
          <div className="space-y-3">
            <p className="text-xs font-semibold tracking-wide text-muted uppercase">To do</p>
            <ul className="space-y-1.5">
              {p.todos.map((t) => (
                <li key={t}>
                  <label className="flex cursor-pointer items-start gap-2 text-sm text-text">
                    <input type="checkbox" className="mt-1" checked={p.done.includes(t)} disabled={pending} onChange={() => save({ toggle: t })} />
                    <span className={p.done.includes(t) ? "text-muted line-through" : ""}>{t}</span>
                  </label>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <label className="text-xs text-muted" htmlFor={`st-${p.key}`}>
                Status
              </label>
              <select id={`st-${p.key}`} value={p.status} disabled={pending} onChange={(e) => save({ status: e.target.value as FootprintStatus })} className="rounded-lg border border-line bg-white px-2 py-1 text-sm text-ink">
                {STATUS.map((s) => (
                  <option key={s.v} value={s.v}>
                    {s.label}
                  </option>
                ))}
              </select>
              <button type="button" disabled={pending} onClick={() => save({ checked: true })} className="rounded-full border border-line px-3 py-1 text-xs font-medium text-ink disabled:opacity-50">
                Mark checked today
              </button>
            </div>
            <p className="text-[11px] text-muted">Who: {p.owner}</p>
            <textarea
              defaultValue={p.notes}
              placeholder="Notes (e.g. waiting for Toptal review)"
              onBlur={(e) => e.target.value !== p.notes && save({ notes: e.target.value })}
              rows={2}
              className="w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink"
            />
          </div>
        </div>
      )}
    </div>
  );
}
