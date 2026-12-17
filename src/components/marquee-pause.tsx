"use client";

import { useState, type ReactNode } from "react";

/**
 * Wraps auto-scrolling content with a visible pause/play button (WCAG 2.2.2: moving content that lasts
 * more than 5 seconds needs a way to stop it; hover-to-pause alone doesn't work on phones).
 */
export function MarqueePause({ label, children }: { label: string; children: ReactNode }) {
  const [paused, setPaused] = useState(false);
  return (
    <div className="relative" data-paused={paused ? "" : undefined}>
      {children}
      <button
        type="button"
        onClick={() => setPaused((p) => !p)}
        aria-pressed={paused}
        aria-label={paused ? `Play ${label}` : `Pause ${label}`}
        className="absolute right-2 bottom-2 z-10 grid size-11 place-items-center rounded-full border border-line bg-white/95 text-ink shadow-sm backdrop-blur transition-colors hover:bg-surface motion-reduce:hidden"
      >
        <svg viewBox="0 0 16 16" className="size-4" fill="currentColor" aria-hidden="true">
          {paused ? <path d="M5 3.5v9l7-4.5-7-4.5Z" /> : <path d="M4.5 3h2.5v10H4.5zM9 3h2.5v10H9z" />}
        </svg>
      </button>
    </div>
  );
}
