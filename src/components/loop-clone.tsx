"use client";

import { useEffect, useRef } from "react";

/**
 * Renders its children once and adds the second, aria-hidden copy a seamless marquee loop needs
 * in the browser, so the duplicate isn't shipped in the HTML.
 */
export function LoopClone({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const first = useRef<HTMLDivElement>(null);
  const second = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const src = first.current;
    const dst = second.current;
    if (!src || !dst) return;
    dst.replaceChildren(...Array.from(src.childNodes, (n) => n.cloneNode(true)));
    dst.querySelectorAll("a, button, [tabindex]").forEach((el) => el.setAttribute("tabindex", "-1"));
  }, []);
  return (
    <>
      <div ref={first} className={className}>
        {children}
      </div>
      <div ref={second} aria-hidden="true" className={className} />
    </>
  );
}
