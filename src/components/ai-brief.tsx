"use client";

import { useEffect, useRef, useState } from "react";

/** Fired on card hover so the floating "Ask my AI" button can offer to talk about that project. */
export const AI_HINT_EVENT = "ai-hint";
export type AiHint = { project: string | null };

const OPEN_EVENT = "ai-brief-open"; // only one brief open at a time (matters on touch)
/**
 * Brief for a work card: a small "Ask my AI" chat panel that types out, in Ali's voice, what he did on the
 * project. Desktop: shows on hover/focus. Touch: the "AI summary" pill on the card (data-ai-toggle) opens it,
 * the ✕ in its header (data-ai-close) closes it, and a tap anywhere else opens the case study as usual.
 * The text is written ahead of time from the case study (no live AI call per hover), so it is instant,
 * free and always accurate.
 */
export function AiBrief({ project, intro, points, accent }: { project: string; intro: string; points: string[]; accent: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const parts = [intro, ...points];
  const total = parts.reduce((n, p) => n + p.length, 0);
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const card = ref.current?.closest("a");
    if (!card) return;
    const touch = window.matchMedia("(hover: none)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let timer: ReturnType<typeof setInterval> | undefined;

    const start = () => {
      window.dispatchEvent(new CustomEvent<AiHint>(AI_HINT_EVENT, { detail: { project } }));
      clearInterval(timer);
      if (reduce) return setShown(total);
      setShown(0);
      // wait for the panel to rise, then type ~3 characters a frame
      const begin = Date.now() + 260;
      timer = setInterval(() => {
        const n = Math.max(0, Math.floor((Date.now() - begin) / 6));
        setShown(Math.min(n, total));
        if (n >= total) clearInterval(timer);
      }, 16);
    };
    const stop = () => {
      clearInterval(timer);
      delete card.dataset.brief;
      window.dispatchEvent(new CustomEvent<AiHint>(AI_HINT_EVENT, { detail: { project: null } }));
    };

    // The pill toggles the brief, the ✕ closes it; any other tap follows the link.
    const onClick = (e: MouseEvent) => {
      const el = e.target as Element;
      if (el.closest("[data-ai-close]")) {
        e.preventDefault();
        return stop();
      }
      if (!el.closest("[data-ai-toggle]")) return;
      e.preventDefault();
      if (card.dataset.brief === "on") return stop();
      window.dispatchEvent(new CustomEvent(OPEN_EVENT, { detail: project }));
      card.dataset.brief = "on";
      start();
    };
    const onOther = (e: Event) => (e as CustomEvent<string>).detail !== project && card.dataset.brief === "on" && stop();
    const onOutside = (e: Event) => card.dataset.brief === "on" && !card.contains(e.target as Node) && stop();

    card.addEventListener("click", onClick);
    window.addEventListener(OPEN_EVENT, onOther);
    if (touch) {
      document.addEventListener("click", onOutside);
    } else {
      card.addEventListener("mouseenter", start);
      card.addEventListener("mouseleave", stop);
      card.addEventListener("focus", start);
      card.addEventListener("blur", stop);
    }
    return () => {
      stop();
      card.removeEventListener("click", onClick);
      window.removeEventListener(OPEN_EVENT, onOther);
      document.removeEventListener("click", onOutside);
      card.removeEventListener("mouseenter", start);
      card.removeEventListener("mouseleave", stop);
      card.removeEventListener("focus", start);
      card.removeEventListener("blur", stop);
    };
  }, [project, total]);

  // slice the typed characters across intro + bullet points
  let left = shown;
  const typed = parts.map((p) => {
    const t = p.slice(0, Math.max(0, left));
    left -= p.length;
    return t;
  });
  const typing = shown < total;
  const caretAt = typed.reduce((last, t, i) => (t.length ? i : last), 0);
  const caret = <span className="ml-px inline-block h-[1em] w-[2px] translate-y-[2px] animate-pulse rounded-full bg-ink/60" />;

  const shown_ = "group-hover:opacity-100 group-focus-visible:opacity-100 group-data-[brief=on]:opacity-100";
  return (
    <>
    {/* Dims the cover while the brief is open so the panel stands out */}
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 bg-[#0b0b0c]/35 opacity-0 transition-opacity duration-500 ${shown_}`} />
    <div
      ref={ref}
      className="pointer-events-none absolute inset-x-[5%] top-[9%] -bottom-px flex translate-y-[55%] flex-col overflow-hidden rounded-t-xl border border-b-0 border-black/10 bg-white opacity-0 shadow-[0_-14px_44px_-10px_rgb(0_0_0/0.45)] dark:border-white/15 dark:bg-[#1c1c20] transition-[transform,opacity] duration-500 ease-[cubic-bezier(.2,.8,.2,1)] group-hover:pointer-events-auto group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 group-data-[brief=on]:pointer-events-auto group-data-[brief=on]:translate-y-0 group-data-[brief=on]:opacity-100 motion-reduce:transition-none"
    >
      <div className="flex h-10 shrink-0 items-center gap-2 border-b border-line bg-surface-2 px-3.5 sm:px-4">
        <span className="relative flex size-2">
          <span className="absolute inline-flex size-full animate-ping rounded-full opacity-60 motion-reduce:hidden" style={{ background: accent }} />
          <span className="relative inline-flex size-2 rounded-full" style={{ background: accent }} />
        </span>
        <span className="text-[13px] font-semibold text-ink">✦ Ask my AI</span>
        <span className="min-w-0 flex-1 truncate text-[13px] text-ink/65">· {project}</span>
        {/* Close (touch): a 40px target; hidden where hover drives the brief */}
        <span
          data-ai-close
          aria-hidden="true"
          className="-mr-2 hidden size-10 shrink-0 cursor-pointer place-items-center rounded-full text-ink/70 group-data-[brief=on]:[@media(hover:none)]:grid max-sm:group-data-[brief=on]:grid"
        >
          <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="m4 4 8 8M12 4l-8 8" /></svg>
        </span>
      </div>
      <div className="flex-1 overflow-hidden px-3.5 py-3 text-[13px] leading-[1.5] text-ink sm:px-4">
        <p className="font-medium text-ink">
          {typed[0]}
          {typing && caretAt === 0 && caret}
        </p>
        <ul className="mt-2 space-y-1.5">
          {points.map((_, i) =>
            typed[i + 1] ? (
              <li key={i} className="flex gap-2">
                <span className="mt-[7px] size-1.5 shrink-0 rounded-full" style={{ background: accent }} />
                <span>
                  {typed[i + 1]}
                  {typing && caretAt === i + 1 && caret}
                </span>
              </li>
            ) : null,
          )}
        </ul>
      </div>
    </div>
    </>
  );
}
