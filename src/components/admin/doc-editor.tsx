"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { listAction, resetDoc, restoreDoc, saveDoc, saveItem, type SaveResult } from "@/app/admin/(panel)/content/actions";
import { FieldEditor, MapField } from "./field-editor";

type Mode = { type: "doc" } | { type: "item"; index: number; listHref: string };

/** Edits one content document (or one item of a list) and saves it; the site updates right after. */
export function DocEditor({
  k,
  initial,
  template,
  optional,
  mode = { type: "doc" },
  map = false,
  viewHref,
}: {
  k: string;
  initial: unknown;
  template?: unknown;
  optional?: string[];
  mode?: Mode;
  map?: boolean;
  viewHref?: string;
}) {
  const router = useRouter();
  const [value, setValue] = useState(initial);
  const [saved, setSaved] = useState(JSON.stringify(initial));
  const [result, setResult] = useState<SaveResult | null>(null);
  const [pending, start] = useTransition();
  const [json, setJson] = useState(false);
  const dirty = JSON.stringify(value) !== saved;

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  // ⌘S / Ctrl+S saves
  const saveRef = useRef<() => void>(() => {});
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        saveRef.current();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Accordions remember what was open (per editor), and ?focus=path opens and scrolls to one field.
  const box = useRef<HTMLDivElement>(null);
  const focus = useSearchParams().get("focus");
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const store = `aa-acc:${k}:${mode.type === "item" ? mode.index : "doc"}`;
    let open: string[] = [];
    try {
      open = JSON.parse(localStorage.getItem(store) ?? "[]");
    } catch {}
    el.querySelectorAll<HTMLDetailsElement>("details[data-acc]").forEach((d) => {
      if (open.includes(d.dataset.acc!)) d.open = true;
    });
    const onToggle = (e: Event) => {
      const d = e.target as HTMLDetailsElement;
      if (!d.dataset?.acc) return;
      const now = new Set(open);
      if (d.open) now.add(d.dataset.acc);
      else now.delete(d.dataset.acc);
      open = [...now];
      localStorage.setItem(store, JSON.stringify(open));
    };
    el.addEventListener("toggle", onToggle, true);
    if (focus) {
      const parts = focus.split(".");
      for (let i = 1; i <= parts.length; i++) {
        const d = el.querySelector<HTMLDetailsElement>(`details[data-acc="${CSS.escape(parts.slice(0, i).join("."))}"]`);
        if (d) d.open = true;
      }
      const target = el.querySelector<HTMLElement>(`[data-path="${CSS.escape(focus)}"]`) ?? el.querySelector<HTMLElement>(`[data-path="${CSS.escape(parts[0])}"]`);
      if (target) {
        window.setTimeout(() => {
          target.scrollIntoView({ block: "center" });
          target.classList.add("ring-2", "ring-amber-400", "rounded-xl");
          target.querySelector<HTMLElement>("input, textarea")?.focus({ preventScroll: true });
          window.setTimeout(() => target.classList.remove("ring-2", "ring-amber-400"), 2400);
        }, 60);
      }
    }
    return () => el.removeEventListener("toggle", onToggle, true);
  }, [k, mode, focus, json]);

  function save() {
    if (pending || JSON.stringify(value) === saved) return;
    start(async () => {
      const body = JSON.stringify(value);
      const r = mode.type === "item" ? await saveItem(k, mode.index, body) : await saveDoc(k, body);
      setResult(r);
      if (r.ok) {
        setSaved(body);
        if (mode.type === "item" && mode.index === -1) router.push(mode.listHref);
        else router.refresh();
      }
    });
  }

  useEffect(() => {
    saveRef.current = save;
  });

  return (
    <div ref={box} className="pb-24">
      {json ? (
        <JsonView value={value} onChange={setValue} />
      ) : map && value && typeof value === "object" && !Array.isArray(value) ? (
        <MapField value={value as Record<string, unknown>} onChange={setValue} />
      ) : (
        <FieldEditor value={value} onChange={setValue} template={template} optional={optional} root />
      )}

      <div className="fixed inset-x-0 bottom-0 z-30 flex flex-wrap items-center gap-2 border-t border-line bg-bg/95 px-4 py-3 backdrop-blur sm:px-8 md:left-60">
        <button
          type="button"
          onClick={save}
          disabled={pending || !dirty}
          className="rounded-full bg-ink px-5 py-2 text-sm font-semibold text-white disabled:opacity-40"
        >
          {pending ? "Saving…" : mode.type === "item" && mode.index === -1 ? "Add" : "Save & publish"}
        </button>
        {dirty && (
          <button type="button" onClick={() => setValue(JSON.parse(saved))} className="rounded-full px-3 py-2 text-sm text-muted hover:bg-ink/[0.06]">
            Discard changes
          </button>
        )}
        <span className="text-sm" role="status">
          {dirty ? (
            <span className="text-amber-600">Unsaved changes · ⌘S to save</span>
          ) : result?.ok ? (
            <span className="text-emerald-600">Saved. Live on the site.</span>
          ) : null}
          {result && !result.ok && <span className="text-red-600">{result.error}</span>}
        </span>
        <span className="ml-auto flex items-center gap-3">
          {viewHref && (
            <a href={viewHref} target="_blank" className="text-sm font-medium text-muted hover:text-ink">
              View on site ↗
            </a>
          )}
          <button type="button" onClick={() => setJson((j) => !j)} className="rounded-full border border-line px-4 py-2 text-sm font-medium text-ink hover:bg-ink/[0.04]">
            {json ? "Form view" : "Advanced (JSON)"}
          </button>
        </span>
      </div>
    </div>
  );
}

function JsonView({ value, onChange }: { value: unknown; onChange: (v: unknown) => void }) {
  const [text, setText] = useState(() => JSON.stringify(value, null, 2));
  const [err, setErr] = useState("");
  return (
    <div>
      <textarea
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          try {
            onChange(JSON.parse(e.target.value));
            setErr("");
          } catch {
            setErr("Not valid JSON yet. Changes apply once it is.");
          }
        }}
        rows={30}
        spellCheck={false}
        className="w-full rounded-lg border border-line bg-white p-3 font-mono text-[12.5px] text-ink"
      />
      {err && <p className="mt-1 text-xs text-amber-600">{err}</p>}
    </div>
  );
}

/** Rows of a list with move, duplicate and delete; each opens its own editor. */
export function ListActions({ k, index, last }: { k: string; index: number; last: boolean }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const run = (op: "up" | "down" | "delete" | "duplicate") => {
    if (op === "delete" && !confirm("Remove this item from the site? You can bring it back from History.")) return;
    start(async () => {
      const r = await listAction(k, op, index);
      if (!r.ok) alert(r.error);
      router.refresh();
    });
  };
  const b = "rounded-md px-2 py-1 text-xs font-medium text-muted hover:bg-ink/[0.06] hover:text-ink disabled:opacity-30";
  return (
    <span className={`flex shrink-0 items-center gap-0.5 ${pending ? "opacity-50" : ""}`}>
      <button type="button" className={b} disabled={index === 0 || pending} onClick={() => run("up")} aria-label="Move up">↑</button>
      <button type="button" className={b} disabled={last || pending} onClick={() => run("down")} aria-label="Move down">↓</button>
      <button type="button" className={b} disabled={pending} onClick={() => run("duplicate")}>Duplicate</button>
      <button type="button" className={`${b} hover:text-red-600`} disabled={pending} onClick={() => run("delete")}>Remove</button>
    </span>
  );
}

export function HistoryPanel({ k, edited, rows }: { k: string; edited: boolean; rows: { id: number; created_at: string; note: string; size: number }[] }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const act = (fn: () => Promise<SaveResult>, ask: string) => {
    if (!confirm(ask)) return;
    start(async () => {
      const r = await fn();
      if (!r.ok) alert(r.error);
      router.refresh();
    });
  };
  return (
    <details className="mt-10 rounded-xl border border-line p-4">
      <summary className="cursor-pointer text-sm font-semibold text-ink">History & undo {rows.length ? `(${rows.length})` : ""}</summary>
      <div className={`mt-3 space-y-1 ${pending ? "opacity-50" : ""}`}>
        {rows.length === 0 && <p className="text-sm text-muted">No earlier versions yet. Every save keeps the version it replaces here.</p>}
        {rows.map((r) => (
          <div key={r.id} className="flex items-center gap-3 rounded-lg px-2 py-1.5 text-sm hover:bg-ink/[0.04]">
            <span className="text-muted tabular-nums">{new Date(r.created_at.replace(" ", "T") + "Z").toLocaleString()}</span>
            <span className="truncate text-text">{r.note}</span>
            <button
              type="button"
              className="ml-auto shrink-0 text-xs font-medium text-[#2f5bea] hover:underline"
              onClick={() => act(() => restoreDoc(k, r.id), "Restore this version? The current one is kept in history.")}
            >
              Restore
            </button>
          </div>
        ))}
        {edited && (
          <button
            type="button"
            className="mt-3 text-xs text-muted hover:text-red-600"
            onClick={() => act(() => resetDoc(k), "Go back to the version in the code? Your edits stay in history.")}
          >
            Reset to the version in the code
          </button>
        )}
      </div>
    </details>
  );
}
