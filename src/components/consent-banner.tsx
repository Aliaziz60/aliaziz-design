"use client";

import { useEffect, useState } from "react";

export function ConsentBanner() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const t = window.setTimeout(() => setShow(!localStorage.getItem("aa-consent")), 0);
    return () => window.clearTimeout(t);
  }, []);
  if (!show) return null;
  const answer = (yes: boolean) => {
    localStorage.setItem("aa-consent", yes ? "yes" : "no");
    setShow(false);
    if (yes) (window as unknown as { __aaLoadTags?: () => void }).__aaLoadTags?.();
  };
  return (
    <div role="dialog" aria-label="Cookies" className="fixed inset-x-3 bottom-3 z-[60] mx-auto flex max-w-xl flex-wrap items-center gap-3 rounded-2xl border border-line bg-bg p-4 text-sm text-text shadow-xl sm:inset-x-auto sm:right-4">
      <p className="min-w-0 flex-1">I use analytics cookies to see which work people read, so I can improve the site.</p>
      <span className="flex gap-2">
        <button type="button" onClick={() => answer(false)} className="rounded-full border border-line px-4 py-2 font-medium text-ink">Decline</button>
        <button type="button" onClick={() => answer(true)} className="rounded-full bg-ink px-4 py-2 font-semibold text-bg">Accept</button>
      </span>
    </div>
  );
}
