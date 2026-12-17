"use client";

import { useEffect, useState, type ReactNode } from "react";
import { copyText } from "@/lib/browser";
import { profile as profileDefault } from "@/content/profile";

type P = Pick<typeof profileDefault, "email" | "bookCall" | "socials">;

const tile =
  "group flex min-h-[132px] flex-col justify-between rounded-[20px] border p-5 text-left transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 focus-visible:-translate-y-0.5";
const light = `${tile} border-line bg-white hover:border-ink/25 hover:shadow-[0_20px_40px_-28px_rgb(0_0_0/0.35)]`;

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}

/** Four ways to reach Ali, fastest first. Every option works in one tap. */
export function HireActions({ profile = profileDefault }: { profile?: P }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    if (await copyText(profile.email)) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } else {
      window.location.href = `mailto:${profile.email}?subject=Role%20for%20Ali`;
    }
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-2">
      <a href={profile.bookCall} className={`${tile} border-ink bg-ink text-white sm:col-span-2`}>
        <span className="flex items-center justify-between">
          <span className="grid size-10 place-items-center rounded-xl bg-white/10">
            <Icon>
              <rect x="3.5" y="5" width="17" height="15" rx="2.5" />
              <path d="M3.5 10h17M8 3v4M16 3v4" />
            </Icon>
          </span>
          <span className="text-xs font-medium text-white/60">Fastest · 15 min</span>
        </span>
        <span>
          <span className="block text-xl font-semibold tracking-tight">Book an intro call</span>
          <span className="mt-1 block text-sm text-white/70">Pick a time that suits your time zone, with a Google Meet invite</span>
        </span>
      </a>

      <button type="button" onClick={copy} className={light} aria-live="polite">
        <span className="grid size-10 place-items-center rounded-xl bg-surface text-ink">
          <Icon>
            <rect x="3" y="5" width="18" height="14" rx="2.5" />
            <path d="m4 7 8 6 8-6" />
          </Icon>
        </span>
        <span className="min-w-0">
          <span className="block font-semibold text-ink">{copied ? "Email copied ✓" : "Copy my email"}</span>
          <span className="mt-0.5 block truncate text-sm text-muted">{profile.email}</span>
        </span>
      </button>

      <a href={profile.socials.linkedin} target="_blank" rel="noopener noreferrer" className={light}>
        <span className="grid size-10 place-items-center rounded-xl bg-surface text-[#0a66c2]">
          <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden="true">
            <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" />
          </svg>
        </span>
        <span>
          <span className="block font-semibold text-ink">Message on LinkedIn ↗</span>
          <span className="mt-0.5 block text-sm text-muted">Profile, history and recommendations</span>
        </span>
      </a>

      <button
        type="button"
        onClick={() => window.dispatchEvent(new CustomEvent("open-ai-chat", { detail: { question: "I'm hiring for a product design role. Is Ali a good fit, and what would he bring?" } }))}
        className={`${light} sm:col-span-2 !min-h-0 flex-row items-center gap-4 border-dashed`}
      >
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-surface">
          <AiSpark className="size-5" />
        </span>
        <span className="flex-1">
          <span className="block font-semibold text-ink">Not ready to talk? Ask my AI</span>
          <span className="mt-0.5 block text-sm text-muted">Ask about my experience, stack or fit for your role, any time.</span>
        </span>
      </button>
    </div>
  );
}

/** The AI mark in the same gradient as the chat bar's ring. */
export function AiSpark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="ai-spark-g" x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#7c5cff" />
          <stop offset="0.45" stopColor="#2f5bea" />
          <stop offset="0.75" stopColor="#22d3ee" />
          <stop offset="1" stopColor="#f472b6" />
        </linearGradient>
      </defs>
      <path d="M12 2.5c.6 4.6 2.9 6.9 7.5 7.5-4.6.6-6.9 2.9-7.5 7.5-.6-4.6-2.9-6.9-7.5-7.5 4.6-.6 6.9-2.9 7.5-7.5Z" fill="url(#ai-spark-g)" />
      <path d="M19 15.5c.25 1.9 1.1 2.75 3 3-1.9.25-2.75 1.1-3 3-.25-1.9-1.1-2.75-3-3 1.9-.25 2.75-1.1 3-3Z" fill="url(#ai-spark-g)" />
    </svg>
  );
}

/**
 * Hire page: once the contact options scroll out of view, a slim bar sticks under the header so
 * "write me an email" is always one tap away. It sits at the top so it never fights the chat dock at the bottom.
 */
export function HireStickyBar({ watch, profile = profileDefault }: { watch: string; profile?: P }) {
  const [show, setShow] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const el = document.getElementById(watch);
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setShow(!e.isIntersecting && e.boundingClientRect.top < 0));
    io.observe(el);
    return () => io.disconnect();
  }, [watch]);

  return (
    <div
      inert={!show}
      className={`fixed top-[88px] right-4 z-40 transition-[opacity,transform] duration-300 sm:top-[100px] xl:right-[max(1.5rem,calc((100vw-1280px)/2+1.5rem))] ${show ? "translate-y-0 opacity-100" : "pointer-events-none -translate-y-2 opacity-0"}`}
    >
      <div className="flex items-center gap-1 rounded-full border border-line bg-white/95 p-1 shadow-[0_12px_30px_-12px_rgb(0_0_0/0.25)] backdrop-blur-md dark:border-[#ffffff26] dark:bg-[#1c1c20f2] dark:shadow-[0_16px_40px_-12px_rgb(0_0_0/0.8)]">
        <button
          type="button"
          onClick={async () => {
            if (await copyText(profile.email)) {
              setCopied(true);
              setTimeout(() => setCopied(false), 1800);
            }
          }}
          className="inline-flex min-h-9 items-center rounded-full px-3 text-[13px] font-medium text-muted transition-colors hover:bg-surface hover:text-ink"
          aria-live="polite"
          title={`Copy ${profile.email}`}
        >
          {copied ? "Copied ✓" : "Copy email"}
        </button>
        <a
          href={`mailto:${profile.email}?subject=Role%20for%20Ali`}
          className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-ink px-3.5 text-[13px] font-semibold text-white transition-opacity hover:opacity-90"
        >
          <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg>
          Email me
        </a>
      </div>
    </div>
  );
}
