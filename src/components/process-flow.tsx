"use client";

import { useEffect, useRef, useState } from "react";
import { process as processDefault } from "@/content/profile";

const STEP_MS = 6500;

/**
 * "How I work" as an interactive pipeline. Each step shows what AI speeds up, what stays my call,
 * the tools and what the step produces. It plays through on its own while in view; hovering pauses it,
 * clicking a step takes over. Reduced motion: no autoplay, no typing.
 */
export function ProcessFlow({ steps: process = processDefault }: { steps?: typeof processDefault }) {
  const [active, setActive] = useState(0);
  const [inView, setInView] = useState(false);
  const [paused, setPaused] = useState(false);
  const [manual, setManual] = useState(false);
  const [reduced, setReduced] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.35 });
    if (root.current) io.observe(root.current);
    return () => {
      mq.removeEventListener("change", sync);
      io.disconnect();
    };
  }, []);

  const playing = inView && !paused && !manual && !reduced;

  useEffect(() => {
    if (!playing) return;
    const t = window.setTimeout(() => setActive((a) => (a + 1) % process.length), STEP_MS);
    return () => window.clearTimeout(t);
  }, [playing, active, process.length]);

  // On phones the steps are a sideways strip: keep the active one in view without scrolling the page.
  useEffect(() => {
    const btn = tabs.current[active];
    const strip = btn?.parentElement;
    if (!btn || !strip || strip.scrollWidth <= strip.clientWidth) return;
    // leave the strip's own side padding (16px phones, 24px tablets) to the left of the active step
    const gutter = parseFloat(getComputedStyle(strip).paddingLeft) || 16;
    strip.scrollTo({ left: Math.max(0, btn.offsetLeft - gutter), behavior: reduced ? "auto" : "smooth" });
  }, [active, reduced]);

  const pick = (i: number) => {
    setActive(i);
    setManual(true);
  };

  const onKey = (e: React.KeyboardEvent, i: number) => {
    const next = e.key === "ArrowDown" || e.key === "ArrowRight" ? i + 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? i - 1 : null;
    if (next === null) return;
    e.preventDefault();
    const n = (next + process.length) % process.length;
    pick(n);
    tabs.current[n]?.focus();
  };

  const step = process[active];

  return (
    <div
      ref={root}
      className="mt-10 grid gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-6"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Steps */}
      <div
        role="tablist"
        aria-label="My process"
        aria-orientation="vertical"
        className="relative -mx-4 flex snap-x scroll-px-4 gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:-mx-6 sm:scroll-px-6 sm:px-6 lg:mx-0 lg:flex-col lg:gap-1 lg:overflow-visible lg:px-0 lg:pb-0"
      >
        {/* Connecting line behind the step dots (desktop) */}
        <span aria-hidden className="absolute top-7 bottom-7 left-[27px] hidden w-px bg-brand-200 lg:block" />
        <span
          aria-hidden
          className="ai-glow-line absolute top-7 left-[27px] hidden w-px origin-top transition-[height] duration-500 lg:block"
          style={{ height: `calc((100% - 56px) * ${active / (process.length - 1)})` }}
        />
        {process.map((p, i) => {
          const on = i === active;
          return (
            <button
              key={p.step}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              role="tab"
              id={`process-tab-${i}`}
              aria-selected={on}
              aria-controls="process-panel"
              tabIndex={on ? 0 : -1}
              onClick={() => pick(i)}
              onKeyDown={(e) => onKey(e, i)}
              className={`group relative flex shrink-0 snap-start items-center gap-3 overflow-hidden rounded-[14px] py-2.5 pr-4 pl-2.5 text-left transition-colors lg:w-full lg:py-3 ${
                on ? "bg-white shadow-[0_1px_2px_rgb(0_0_0/0.05),0_8px_24px_rgb(0_0_0/0.06)]" : "hover:bg-white/60"
              }`}
            >
              <span
                className={`relative z-10 grid size-[34px] shrink-0 place-items-center rounded-full text-xs font-semibold transition-colors ${
                  on ? "bg-ink text-white" : i < active ? "bg-ink/80 text-white" : "border border-brand-200 bg-white text-muted"
                }`}
              >
                0{i + 1}
              </span>
              <span className="min-w-0">
                <span className={`block text-[15px] font-bold whitespace-nowrap ${on ? "text-ink" : "text-ink/70"}`}>{p.step}</span>
                <span className="hidden text-xs text-muted lg:block">{p.output}</span>
              </span>
              {/* Progress while autoplaying */}
              {on && playing && (
                <span
                  key={`bar-${active}`}
                  aria-hidden
                  className="ai-glow-line process-progress absolute bottom-0 left-0 h-[2px] w-full origin-left"
                  style={{ animationDuration: `${STEP_MS}ms` }}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Detail panel */}
      <div
        id="process-panel"
        role="tabpanel"
        aria-labelledby={`process-tab-${active}`}
        aria-live="polite"
        className="relative overflow-hidden rounded-[var(--radius)] bg-white p-6 sm:p-8"
      >
        <span aria-hidden className="ai-glow-line absolute inset-x-0 top-0 h-[3px]" />
        <div key={active} className={reduced ? "" : "process-in"}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-semibold text-muted">
              Step 0{active + 1} of 0{process.length}
            </p>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-surface px-2.5 py-1 text-xs font-semibold text-ink">
              <Spark /> AI-assisted, human-led
            </span>
          </div>
          <h3 className="mt-3 text-2xl font-bold tracking-tight sm:text-[28px]">{step.step}</h3>
          <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-muted">{step.body}</p>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <Lane tone="ai" title="AI speeds up" items={step.ai} reduced={reduced} />
            <Lane tone="human" title="I decide" items={step.human} reduced={reduced} offset={step.ai.length} />
          </div>

          <div className="mt-6 flex flex-col gap-4 border-t border-brand-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <ul className="flex flex-wrap gap-1.5" aria-label="Tools">
              {step.tools.map((t) => (
                <li key={t} className="rounded-full border border-brand-200 px-2.5 py-1 text-xs font-medium text-ink/80">
                  {t}
                </li>
              ))}
            </ul>
            <p className="flex items-center gap-2 text-sm font-semibold text-ink">
              <span aria-hidden className="text-muted">
                →
              </span>
              {step.output}
            </p>
          </div>
        </div>

        {/* Loop back hint on the last step */}
        {active === process.length - 1 && (
          <button
            onClick={() => pick(0)}
            className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-muted underline-offset-4 hover:text-ink hover:underline"
          >
            ↺ Back to Discover — the loop starts again
          </button>
        )}
      </div>
    </div>
  );
}

function Lane({
  tone,
  title,
  items,
  reduced,
  offset = 0,
}: {
  tone: "ai" | "human";
  title: string;
  items: readonly string[];
  reduced: boolean;
  offset?: number;
}) {
  const ai = tone === "ai";
  return (
    <div className={`rounded-[14px] p-4 ${ai ? "bg-[linear-gradient(135deg,rgb(124_92_255/0.08),rgb(34_211_238/0.06))]" : "bg-surface"}`}>
      <p className="flex items-center gap-2 text-xs font-semibold tracking-wide text-ink uppercase">
        {ai ? <Spark /> : <Person />}
        {title}
      </p>
      <ul className="mt-3 space-y-2">
        {items.map((it, i) => (
          <li
            key={it}
            className={`flex gap-2 text-sm leading-snug text-ink/85 ${reduced ? "" : "process-line"}`}
            style={reduced ? undefined : { animationDelay: `${180 + (offset + i) * 220}ms` }}
          >
            <span aria-hidden className={`mt-[7px] size-1.5 shrink-0 rounded-full ${ai ? "ai-glow-line" : "bg-ink"}`} />
            {it}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Spark() {
  return (
    <svg aria-hidden viewBox="0 0 16 16" className="size-3.5 text-[#7c5cff]" fill="currentColor">
      <path d="M8 0c.4 3.9 2.1 5.6 6 6-3.9.4-5.6 2.1-6 6-.4-3.9-2.1-5.6-6-6 3.9-.4 5.6-2.1 6-6Zm5 10c.2 1.7.9 2.4 2.6 2.6-1.7.2-2.4.9-2.6 2.6-.2-1.7-.9-2.4-2.6-2.6 1.7-.2 2.4-.9 2.6-2.6Z" />
    </svg>
  );
}

function Person() {
  return (
    <svg aria-hidden viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.6">
      <circle cx="8" cy="5" r="2.75" />
      <path d="M2.75 14c.6-2.6 2.7-4 5.25-4s4.65 1.4 5.25 4" strokeLinecap="round" />
    </svg>
  );
}
