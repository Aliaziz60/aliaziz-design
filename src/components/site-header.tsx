"use client";

import { ThemeToggle } from "./theme-toggle";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { nav as navDefault, profile as profileDefault } from "@/content/profile";
import { ProofGroup } from "./badges";

/** `nav` and `profile` come from the live content (layout passes them); the code defaults are a fallback. */
export function SiteHeader({ nav = navDefault, profile = profileDefault }: { nav?: typeof navDefault; profile?: typeof profileDefault }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [openedAt, setOpenedAt] = useState(pathname);
  const toggle = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLElement>(null);

  // Close when the route changes (covers links, back/forward). Adjusting state during render is the
  // React-recommended way to reset on a prop change, so no effect is needed.
  if (open && openedAt !== pathname) {
    setOpen(false);
    setOpenedAt(pathname);
  }

  // While the menu is open: lock page scroll, close on Escape, move focus into the menu and back after.
  useEffect(() => {
    if (!open) return;
    const button = toggle.current;
    // Lock on <html>, not <body>: with `overflow-x: clip` on html, a hidden body becomes its own scroll box and the
    // sticky header jumps to the top of the page.
    const root = document.documentElement;
    const { overflow } = root.style;
    root.style.overflow = "hidden";
    menu.current?.querySelector<HTMLElement>("a")?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      root.style.overflow = overflow;
      window.removeEventListener("keydown", onKey);
      button?.focus({ preventScroll: true });
    };
  }, [open]);

  return (
    <header className="sticky top-3 z-50 px-3 sm:top-4">
      <div className="relative z-10 mx-auto flex min-h-[64px] max-w-[1280px] items-center justify-between gap-4 rounded-[16px] border border-line bg-white/90 px-4 py-2 shadow-[0_6px_20px_rgb(179_179_179/0.145)] backdrop-blur-md sm:min-h-[73px]">
        <div className="flex shrink-0 flex-col leading-none">
          <Link href="/" aria-label={`${profile.name} — home`} className="flex min-h-6 items-center">
            <Image src="/legacy/Aliaziz-Logo.svg" alt="" width={92} height={19} priority className="logo-mono" />
          </Link>
          <a
            href={profile.socials.toptal}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-6 items-center opacity-90 transition-opacity hover:opacity-100"
            aria-label="Part of the top 3% of global talent on Toptal — view profile"
          >
            <Image src="/legacy/toptal-mark.svg" alt="" width={150} height={12} className="logo-mono" />
          </a>
        </div>

        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex items-center gap-1">
            {nav.map((item) => {
              const active = pathname.startsWith(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`relative px-3 py-2 text-[15px] font-medium transition-colors after:absolute after:inset-x-3 after:-bottom-0.5 after:h-px after:origin-left after:bg-ink after:transition-transform ${
                      active ? "text-ink after:scale-x-100" : "text-ink/70 after:scale-x-0 hover:text-ink hover:after:scale-x-100"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-3">
          <ProofGroup className="hidden lg:flex" profile={profile} />
          <ThemeToggle />
          <a
            href={profile.bookCall}
            className="hidden items-center rounded-full bg-ink px-5 py-3 text-sm font-semibold text-white transition-colors hover:opacity-90 sm:inline-flex"
          >
            Book 1:1 call
          </a>
          <button
            ref={toggle}
            type="button"
            className="inline-flex size-11 items-center justify-center rounded-[12px] bg-surface transition-colors active:bg-brand-100 md:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => {
              setOpenedAt(pathname);
              setOpen((v) => !v);
            }}
          >
            <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
            <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
              {open ? (
                <path d="M5 5l10 10M15 5 5 15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              ) : (
                <path d="M3 6h14M3 10h14M3 14h14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile menu: an overlay under the header, so opening it never pushes the page down */}
      <div
        aria-hidden
        onClick={() => setOpen(false)}
        className={`fixed inset-0 -z-10 bg-ink/25 backdrop-blur-[2px] dark:bg-[#000000a6] transition-opacity duration-300 md:hidden ${open ? "opacity-100" : "pointer-events-none opacity-0"}`}
      />
      <nav
        ref={menu}
        id="mobile-nav"
        aria-label="Mobile"
        inert={!open}
        className={`absolute inset-x-3 top-full mt-2 max-h-[calc(100dvh-6rem)] origin-top overflow-y-auto overscroll-contain rounded-[18px] border border-[#eae9e9] bg-white p-2 shadow-[0_24px_60px_-16px_rgb(0_0_0/0.3)] transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none md:hidden ${
          open ? "translate-y-0 scale-100 opacity-100" : "pointer-events-none -translate-y-2 scale-[0.98] opacity-0"
        }`}
      >
        <ul className="grid">
          {nav.map((item) => {
            const active = pathname.startsWith(item.href);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setOpen(false)}
                  className={`flex min-h-12 items-center justify-between rounded-[12px] px-4 text-[17px] font-medium transition-colors active:bg-surface ${
                    active ? "bg-surface text-ink" : "text-ink/80"
                  }`}
                >
                  {item.label}
                  <span aria-hidden className="text-muted">
                    →
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
        <div className="mt-2 grid gap-2 border-t border-line p-2 pt-4">
          <a
            href={profile.bookCall}
            className="flex min-h-12 items-center justify-center rounded-full bg-ink px-4 text-base font-semibold text-white"
          >
            Book a 15-min intro call
          </a>
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              window.dispatchEvent(new Event("open-ai-chat"));
            }}
            className="ai-ring min-h-12 rounded-full"
          >
            <span className="flex min-h-12 items-center justify-center gap-2 rounded-full bg-white px-4 text-base font-semibold text-ink">
              <span aria-hidden className="text-[#7c5cff]">
                ✦
              </span>
              Ask my AI about my work
            </span>
          </button>
          <ProofGroup className="mt-1 flex justify-center" profile={profile} />
        </div>
      </nav>
    </header>
  );
}
