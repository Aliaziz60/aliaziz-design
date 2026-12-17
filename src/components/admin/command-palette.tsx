"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Icon } from "./icons";

// Spotlight search over the whole admin: ⌘K / Ctrl+K anywhere, or the search box in the top bar.
// Results come from /api/admin/search and open the exact editor, item or field.
type Hit = { title: string; sub?: string; href: string; group: string };

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [hits, setHits] = useState<Hit[]>([]);
  const [sel, setSel] = useState(0);
  const [mac, setMac] = useState(true);
  const input = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => {
    const t = window.setTimeout(() => setMac(/Mac|iPhone|iPad/.test(navigator.platform)), 0);
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        (document.activeElement as HTMLElement | null)?.blur();
        setOpen((o) => !o);
      } else if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => (window.clearTimeout(t), window.removeEventListener("keydown", onKey));
  }, []);

  useEffect(() => {
    if (!open) return;
    const ctrl = new AbortController();
    const t = window.setTimeout(() => {
      fetch(`/api/admin/search?q=${encodeURIComponent(q)}`, { signal: ctrl.signal })
        .then((r) => r.json())
        .then((d) => (setHits(d.hits ?? []), setSel(0)))
        .catch(() => {});
    }, 90);
    return () => (window.clearTimeout(t), ctrl.abort());
  }, [q, open]);

  const close = () => (setOpen(false), setQ(""), setHits([]));
  const go = useCallback(
    (h: Hit) => {
      setOpen(false);
      setQ("");
      router.push(h.href);
    },
    [router],
  );

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="flex w-full max-w-xs items-center gap-2 rounded-lg border border-line bg-white px-3 py-1.5 text-sm text-muted hover:border-ink/25">
        <Icon name="search" />
        <span className="flex-1 text-left">Search anything…</span>
        <kbd className="rounded border border-line px-1.5 text-[11px]">{mac ? "⌘" : "Ctrl"} K</kbd>
      </button>
      {open && (
        <div className="fixed inset-0 z-[70] bg-ink/30 px-4 pt-[12vh]" onMouseDown={(e) => e.target === e.currentTarget && close()}>
          <div role="dialog" aria-modal="true" aria-label="Search the admin" className="mx-auto max-w-xl overflow-hidden rounded-2xl border border-line bg-bg shadow-2xl">
            <div className="flex items-center gap-2 border-b border-line px-4">
              <Icon name="search" className="size-[18px] text-muted" />
              <input
                ref={input}
                autoFocus
                value={q}
                onChange={(e) => setQ(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown") {
                    e.preventDefault();
                    setSel((s) => Math.min(s + 1, hits.length - 1));
                  } else if (e.key === "ArrowUp") {
                    e.preventDefault();
                    setSel((s) => Math.max(s - 1, 0));
                  } else if (e.key === "Enter" && hits[sel]) {
                    e.preventDefault();
                    go(hits[sel]);
                  }
                }}
                placeholder="Search content, case studies, posts, media, enquiries…"
                aria-label="Search"
                autoComplete="off"
                spellCheck={false}
                className="h-12 flex-1 bg-transparent text-[15px] text-ink outline-none"
              />
              <kbd className="rounded border border-line px-1.5 text-[11px] text-muted">esc</kbd>
            </div>
            <ul role="listbox" className="max-h-[55vh] overflow-auto py-1">
              {hits.map((h, i) => (
                <li key={h.href + i} role="option" aria-selected={i === sel}>
                  {(i === 0 || hits[i - 1].group !== h.group) && <p className="px-4 pt-2.5 pb-1 text-[10.5px] font-semibold tracking-[0.12em] text-muted uppercase">{h.group}</p>}
                  <button
                    type="button"
                    onMouseEnter={() => setSel(i)}
                    onClick={() => go(h)}
                    className={`block w-full px-4 py-2 text-left ${i === sel ? "bg-ink/[0.06]" : ""}`}
                  >
                    <span className="block truncate text-sm font-medium text-ink">{h.title}</span>
                    {h.sub && <span className="block truncate text-xs text-muted">{h.sub}</span>}
                  </button>
                </li>
              ))}
              {q && !hits.length && <li className="px-4 py-6 text-center text-sm text-muted">Nothing matches “{q}”.</li>}
            </ul>
            <div className="flex gap-4 border-t border-line px-4 py-2 text-[11px] text-muted">
              <span>↑ ↓ move</span>
              <span>↵ open</span>
              <span>esc close</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
