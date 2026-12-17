"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { copyText } from "@/lib/browser";

const HOME_TZ = "Asia/Karachi";

/* ── Live clock ─────────────────────────────────────────────────────────── */

// Ticks every 15s; the server renders nothing so there's no hydration mismatch.
const subscribeClock = (cb: () => void) => {
  const id = window.setInterval(cb, 15_000);
  return () => window.clearInterval(id);
};
const clockSnapshot = () => Math.floor(Date.now() / 15_000);
const serverSnapshot = () => null;

const fmt = (tz: string) => new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: tz });
const hourIn = (tz: string) => Number(new Intl.DateTimeFormat("en-US", { hour: "numeric", hourCycle: "h23", timeZone: tz }).format(new Date()));

/** "It's 9:41 PM in Lahore · 11:41 AM where you are", with a sun/moon for Lahore. */
export function FooterClock() {
  const tick = useSyncExternalStore(subscribeClock, clockSnapshot, serverSnapshot);
  if (tick === null) return <div className="h-[92px]" aria-hidden />;

  const now = new Date();
  const visitorTz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const same = visitorTz === HOME_TZ || fmt(visitorTz).format(now) === fmt(HOME_TZ).format(now);
  const h = hourIn(HOME_TZ);
  const day = h >= 7 && h < 19;

  return (
    <div className="flex items-center gap-4">
      <span
        aria-hidden
        className={`grid size-12 shrink-0 place-items-center rounded-full ${day ? "bg-amber-300/15 text-amber-200" : "bg-indigo-400/15 text-indigo-200"}`}
      >
        {day ? <Sun /> : <Moon />}
      </span>
      <div>
        <p className="text-xs font-semibold tracking-[0.12em] text-white/55 uppercase">Right now in Lahore</p>
        <p className="mt-1 text-3xl font-semibold tracking-tight tabular-nums" suppressHydrationWarning>
          {fmt(HOME_TZ).format(now)}
        </p>
        <p className="mt-0.5 text-sm text-white/55">
          {same ? "Same time as you" : `${fmt(visitorTz).format(now)} where you are`}
        </p>
      </div>
    </div>
  );
}

/* ── Prompt that hands off to the site's AI assistant ───────────────────── */

const STARTERS = ["An AI feature for my SaaS", "A 0→1 MVP", "A design system", "A full-time role"];

export function FooterPrompt() {
  const [value, setValue] = useState("");
  const ask = (text: string) => {
    const q = text.trim();
    window.dispatchEvent(new CustomEvent("open-ai-chat", q ? { detail: { question: q } } : undefined));
    setValue("");
  };
  return (
    <div>
      <form
        className="ai-ring rounded-full"
        onSubmit={(e) => {
          e.preventDefault();
          ask(value ? `I'm working on: ${value}. How could Ali help?` : "");
        }}
      >
        <label className="flex items-center gap-3 rounded-full bg-ink py-2 pr-2 pl-5">
          <span className="sr-only">Tell my AI what you&apos;re building</span>
          <svg aria-hidden viewBox="0 0 16 16" className="size-4 shrink-0 text-[#a594ff]" fill="currentColor">
            <path d="M8 0c.4 3.9 2.1 5.6 6 6-3.9.4-5.6 2.1-6 6-.4-3.9-2.1-5.6-6-6 3.9-.4 5.6-2.1 6-6Zm5 10c.2 1.7.9 2.4 2.6 2.6-1.7.2-2.4.9-2.6 2.6-.2-1.7-.9-2.4-2.6-2.6 1.7-.2 2.4-.9 2.6-2.6Z" />
          </svg>
          <input
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="Tell my AI what you're building…"
            className="min-w-0 flex-1 bg-transparent py-2 text-base text-white sm:text-[15px] placeholder:text-white/50 focus:outline-none"
          />
          <button
            type="submit"
            aria-label="Ask"
            className="grid size-10 shrink-0 place-items-center rounded-full bg-white text-ink transition-transform hover:scale-105"
          >
            <svg aria-hidden viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M8 13V3M3.5 7.5 8 3l4.5 4.5" />
            </svg>
          </button>
        </label>
      </form>
      <ul className="mt-4 flex flex-wrap gap-2" aria-label="Quick starters">
        {STARTERS.map((s) => (
          <li key={s}>
            <button
              type="button"
              onClick={() => ask(`I'm looking for help with ${s.toLowerCase()}. How could Ali help?`)}
              className="min-h-11 rounded-full border border-white/15 px-4 py-2 text-sm font-medium text-white/75 sm:min-h-0 sm:px-3 sm:py-1.5 sm:text-xs transition-colors hover:border-white/30 hover:bg-white/5 hover:text-white"
            >
              {s}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ── Copy email ─────────────────────────────────────────────────────────── */

export function CopyEmail({ email }: { email: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        if (await copyText(email)) {
          setCopied(true);
          window.setTimeout(() => setCopied(false), 1800);
        } else {
          window.location.href = `mailto:${email}`;
        }
      }}
      className="group inline-flex h-12 min-w-0 flex-1 items-center justify-between gap-2 rounded-full bg-white/8 pr-2 pl-4 text-sm font-semibold text-white ring-1 ring-white/12 transition-colors hover:bg-white/12"
    >
      <span className="truncate">{email}</span>
      <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs transition-colors ${copied ? "bg-emerald-400/20 text-emerald-300" : "bg-white/10 text-white/60 group-hover:text-white"}`} aria-live="polite">
        {copied ? "Copied" : "Copy"}
      </span>
    </button>
  );
}

/* ── Wordmark with a cursor spotlight in the AI gradient ────────────────── */

export function FooterWordmark() {
  const ref = useRef<HTMLDivElement>(null);
  const move = (e: React.PointerEvent) => {
    const el = ref.current;
    if (!el || e.pointerType !== "mouse") return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
    el.dataset.lit = "on";
  };
  return (
    <div
      ref={ref}
      aria-hidden
      onPointerMove={move}
      onPointerLeave={() => ref.current && delete ref.current.dataset.lit}
      className="footer-mark relative -mb-[0.2em] text-center text-[22vw] leading-[0.8] font-semibold tracking-[-0.06em] whitespace-nowrap select-none"
    >
      <span className="block bg-[linear-gradient(180deg,rgb(255_255_255/0.16),rgb(255_255_255/0.03))] bg-clip-text text-transparent">ali aziz</span>
      <span className="footer-mark-lit absolute inset-0 block">
        <span className="block bg-[linear-gradient(90deg,#7c5cff,#2f5bea,#22d3ee,#f472b6,#ffb547)] bg-clip-text text-transparent">ali aziz</span>
      </span>
    </div>
  );
}

/* ── Back to top ────────────────────────────────────────────────────────── */

export function BackToTop() {
  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })}
      className="inline-flex min-h-11 items-center gap-1.5 text-white/60 transition-colors hover:text-white sm:min-h-0"
    >
      Back to top
      <svg aria-hidden viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M8 13V3M3.5 7.5 8 3l4.5 4.5" />
      </svg>
    </button>
  );
}

function Sun() {
  return (
    <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  );
}

function Moon() {
  return (
    <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
      <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
    </svg>
  );
}
