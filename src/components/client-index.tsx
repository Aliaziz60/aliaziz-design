"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import type { ClientBrief } from "@/content/client-briefs";

export type IndexGroup = { group: string; clients: { name: string; brief: ClientBrief | null; mark: ReactNode }[] };

/**
 * The client index. Desktop: hovering or focusing a tile opens a small "Ask my AI" card beside it.
 * Touch / phones: tapping a tile opens the same summary as a bottom sheet. Esc or ✕ closes it.
 */
export function ClientIndex({ groups }: { groups: IndexGroup[] }) {
  const [open, setOpen] = useState<{ key: string; sheet: boolean } | null>(null);
  const closeTimer = useRef<number>(0);

  const show = useCallback((key: string, sheet: boolean) => {
    window.clearTimeout(closeTimer.current);
    setOpen({ key, sheet });
  }, []);
  const hideSoon = useCallback(() => {
    window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setOpen((o) => (o?.sheet ? o : null)), 140);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const hoverable = () => window.matchMedia("(hover: hover) and (min-width: 1024px)").matches;

  // The open tile's data, for the bottom sheet.
  const active = (() => {
    if (!open) return null;
    const [gi, ci] = open.key.split("-").map(Number);
    const c = groups[gi]?.clients[ci];
    return c ? { name: c.name, brief: c.brief, group: groups[gi].group } : null;
  })();

  return (
    <>
      <ol className="border-b border-line">
        {groups.map((g, gi) => (
          <li key={g.group} className="grid gap-3 border-t border-line py-5 sm:gap-4 sm:py-9 lg:grid-cols-[minmax(0,15rem)_minmax(0,1fr)] lg:gap-10">
            <div className="flex items-baseline gap-2.5 lg:block">
              <span className="text-[1.6rem] leading-none font-semibold tracking-[-0.04em] text-ink tabular-nums sm:text-[2.4rem] lg:text-[3.4rem]">
                {String(g.clients.length).padStart(2, "0")}
              </span>
              <h3 className="text-[1.02rem] leading-snug font-semibold text-ink sm:text-[1.15rem] lg:mt-3">{g.group}</h3>
              <span className="text-sm text-muted max-lg:hidden">{g.clients.length === 1 ? "product" : "products"}</span>
            </div>

            <ul className="grid grid-cols-4 gap-1.5 sm:gap-3 xl:grid-cols-5">
              {g.clients.map((c, ci) => {
                const key = `${gi}-${ci}`;
                const isOpen = open?.key === key;
                const rightSide = ci % (g.clients.length > 4 ? 5 : 4) >= 2;
                return (
                  <li key={key} className="relative" onMouseEnter={() => hoverable() && show(key, false)} onMouseLeave={() => hoverable() && hideSoon()}>
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={isOpen ? "client-brief" : undefined}
                      onClick={() => (isOpen && open?.sheet ? setOpen(null) : show(key, !hoverable()))}
                      onFocus={(e) => hoverable() && e.currentTarget.matches(":focus-visible") && show(key, false)}
                      onBlur={() => hoverable() && hideSoon()}
                      className={`group/tile relative flex h-12 w-full items-center justify-center overflow-hidden rounded-xl border px-1.5 text-center transition-[border-color,box-shadow,transform] duration-300 sm:h-[76px] sm:rounded-2xl ${
                        isOpen
                          ? "-translate-y-0.5 border-brand/50 bg-white shadow-[0_10px_30px_-12px_rgb(47_91_234/0.45)]"
                          : "border-line bg-white hover:-translate-y-0.5 hover:border-ink/20"
                      }`}
                    >
                      {c.mark ?? <span className="text-[11px] leading-tight font-semibold tracking-[-0.01em] text-ink/80 sm:text-[14px]">{c.name}</span>}
                      {c.mark && <span className="sr-only">{c.name}</span>}
                      <span
                        aria-hidden="true"
                        className={`absolute top-1 right-1.5 text-[9px] sm:text-[11px] transition-[opacity,transform] duration-300 sm:top-2 sm:right-2.5 ${
                          isOpen ? "scale-125 text-[#2f5bea] opacity-100" : "text-ink/30 opacity-70 group-hover/tile:text-[#2f5bea] group-hover/tile:opacity-100"
                        }`}
                      >
                        ✦
                      </span>
                    </button>

                    {isOpen && !open?.sheet && (
                      <div className={`absolute top-full z-40 w-[360px] pt-2 ${rightSide ? "right-0" : "left-0"}`}>
                        <BriefCard id="client-brief" name={c.name} brief={c.brief} group={g.group} onClose={() => setOpen(null)} />
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </li>
        ))}
      </ol>

      {/* Touch / phones: bottom sheet */}
      {open?.sheet && active && (
        <div className="fixed inset-0 z-[200] flex items-end justify-center p-3 sm:items-center" role="dialog" aria-modal="true" aria-label={`AI summary: ${active.name}`}>
          <button type="button" aria-label="Close summary" className="absolute inset-0 bg-[#0b0b0c]/45 backdrop-blur-[2px]" onClick={() => setOpen(null)} />
          <div className="relative w-full max-w-md">
            <BriefCard
              id="client-brief"
              name={active.name}
              brief={active.brief}
              group={active.group}
              onClose={() => setOpen(null)}
              sheet
            />
          </div>
        </div>
      )}
    </>
  );
}

function BriefCard({ id, name, brief, group, onClose, sheet }: { id: string; name: string; brief: ClientBrief | null; group: string; onClose: () => void; sheet?: boolean }) {
  const intro = brief?.intro ?? `I worked with ${name} (${group}). Ask my AI for the details.`;
  const [shown, setShown] = useState(0);
  const closeRef = useRef<HTMLButtonElement>(null);

  // Type the intro out, then reveal the points (skipped with reduced motion).
  useEffect(() => {
    let n = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? intro.length - 3 : 0;
    let raf = 0;
    const step = () => {
      n = Math.min(intro.length, n + 3);
      setShown(n);
      if (n < intro.length) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [intro]);

  useEffect(() => {
    if (sheet) closeRef.current?.focus();
  }, [sheet]);

  const done = shown >= intro.length;
  const ask = () => {
    onClose();
    window.dispatchEvent(new CustomEvent("open-ai-chat", { detail: { question: `What did Ali do for ${name}?` } }));
  };

  return (
    <div id={id} aria-live="polite" className="overflow-hidden rounded-2xl border border-line bg-white text-left shadow-[0_24px_60px_-20px_rgb(0_0_0/0.45)]">
      <div className="flex h-11 items-center gap-2 border-b border-line bg-surface-2 px-4">
        <span aria-hidden="true" className="size-2 rounded-full bg-[#2f5bea]" />
        <span className="text-[13px] font-semibold text-ink">✦ Ask my AI</span>
        <span className="min-w-0 flex-1 truncate text-[13px] text-ink/65">· {name}</span>
        <button ref={closeRef} type="button" onClick={onClose} aria-label="Close summary" className="-mr-2 grid size-9 place-items-center rounded-full text-ink/70 hover:bg-surface">
          <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
            <path d="m4 4 8 8M12 4l-8 8" />
          </svg>
        </button>
      </div>
      <div className="px-4 py-4 text-[14px] leading-[1.55] text-ink">
        <p className="font-medium">
          {intro.slice(0, shown)}
          {!done && <span aria-hidden="true" className="ml-0.5 inline-block h-[1.05em] w-[2px] translate-y-[2px] animate-pulse bg-[#2f5bea]" />}
        </p>
        {brief && brief.points.length > 0 && (
          <ul className={`mt-2.5 space-y-1.5 transition-opacity duration-500 ${done ? "opacity-100" : "opacity-0"}`}>
            {brief.points.map((p) => (
              <li key={p} className="flex gap-2 text-ink/85">
                <span aria-hidden="true" className="mt-[8px] size-1.5 shrink-0 rounded-full bg-[#2f5bea]" />
                {p}
              </li>
            ))}
          </ul>
        )}
        <div className={`mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 transition-opacity duration-500 ${done ? "opacity-100" : "opacity-0"}`}>
          {brief?.href && (
            <Link href={brief.href} className="inline-flex h-10 items-center rounded-full bg-ink px-4 text-[13px] font-semibold text-white">
              Read the case study →
            </Link>
          )}
          <button type="button" onClick={ask} className="inline-flex h-10 items-center text-[13px] font-semibold text-[#2f5bea] underline-offset-4 hover:underline dark:text-[#8aa4ff]">
            Ask a follow-up
          </button>
        </div>
      </div>
    </div>
  );
}
