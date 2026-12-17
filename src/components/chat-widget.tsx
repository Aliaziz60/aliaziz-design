"use client";

import { useEffect, useRef, useState } from "react";
import { AI_HINT_EVENT, type AiHint } from "./ai-brief";
import { profile as profileDefault } from "@/content/profile";
import { ChatMarkdown, type LinkLabels } from "./chat-markdown";

type Msg = { role: "user" | "assistant"; content: string };

const STARTERS = [
  "What AI products have you shipped?",
  "Are you open to full-time roles?",
  "Do you write production code?",
  "What are your rates?",
];

// The conversation survives closing the chat or moving between pages, for 10 minutes after the last message.
const STORE_KEY = "ali-ai-chat";
const STORE_TTL_MS = 10 * 60_000;
const norm = (q: string) => q.toLowerCase().replace(/[^a-z0-9$ ]+/g, " ").replace(/\s+/g, " ").trim();

function Avatar({ className = "size-9" }: { className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src="/ali-avatar.webp" alt="" width={80} height={80} className={`shrink-0 rounded-full object-cover ${className}`} />;
}

const GREETING: Msg = {
  role: "assistant",
  content: "Hi, this is Ali's AI. I answer as me, from what's on my site. Ask me about my work, case studies, skills or availability.",
};

// A conversation this long moves from the small panel above the bar into the side drawer.
const DRAWER_AFTER_MESSAGES = 4;
const DRAWER_AFTER_CHARS = 480;

// Phones skip the small panel: typing into a bar pinned above the keyboard is cramped, so chat opens as a full sheet.
const isPhone = () => typeof window !== "undefined" && window.matchMedia("(max-width: 639px)").matches;

function Spark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" className={className} fill="currentColor">
      <path d="M10 1.5c.4 3.9 2.3 6.4 6.9 7.4v.4c-4.6 1-6.5 3.5-6.9 7.4h-.4c-.4-3.9-2.3-6.4-6.9-7.4v-.4c4.6-1 6.5-3.5 6.9-7.4h.4Z" />
      <path d="M16 13.5c.2 1.6.9 2.5 2.5 2.9v.2c-1.6.4-2.3 1.3-2.5 2.9h-.2c-.2-1.6-.9-2.5-2.5-2.9v-.2c1.6-.4 2.3-1.3 2.5-2.9h.2Z" opacity=".6" />
    </svg>
  );
}

/**
 * "Ask my AI" composer docked at the bottom of the page.
 * - Before the stats line has scrolled away (home hero) and over the footer it shrinks to a small pill,
 *   so it never covers the hero logos or the footer CTAs.
 * - Click it and type: an animated AI gradient ring lights up; answers appear in a panel above the bar.
 * - Once the conversation gets long it moves into a side drawer (full-screen sheet on phones).
 * Other buttons open it with the "open-ai-chat" event (optionally with detail.question), and hovering a
 * work card turns the placeholder into "Ask about <project>".
 */
export function ChatWidget({ labels = {}, calendly = profileDefault.bookCall }: { labels?: LinkLabels; calendly?: string }) {
  const [view, setView] = useState<"closed" | "panel" | "drawer">("closed");
  const [messages, setMessages] = useState<Msg[]>([GREETING]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [hint, setHint] = useState<string | null>(null);
  const [roomy, setRoomy] = useState(false); // enough room on the page to show the full bar
  const [forced, setForced] = useState(false); // opened on purpose: show the full bar anywhere
  const listRef = useRef<HTMLDivElement>(null);
  const barInput = useRef<HTMLInputElement>(null);
  const drawerInput = useRef<HTMLTextAreaElement>(null);
  const sendRef = useRef<(q: string) => void>(() => {});
  const drawerRef = useRef<HTMLElement>(null);
  const restored = useRef(false);
  const [keyboard, setKeyboard] = useState(false); // phone keyboard is up

  const expanded = roomy || forced || view !== "closed";
  const history = messages.slice(1);

  // Restore a recent conversation once, then keep saving it.
  useEffect(() => {
    if (!restored.current) {
      restored.current = true;
      try {
        const saved = JSON.parse(sessionStorage.getItem(STORE_KEY) ?? "null") as { t: number; history: Msg[] } | null;
        if (saved && Date.now() - saved.t < STORE_TTL_MS && saved.history.length) {
          // After hydration, so server and browser render the same first frame.
          requestAnimationFrame(() => setMessages([GREETING, ...saved.history]));
        }
      } catch {}
      return;
    }
    if (busy) return;
    try {
      const h = messages.slice(1);
      if (h.length) sessionStorage.setItem(STORE_KEY, JSON.stringify({ t: Date.now(), history: h }));
    } catch {}
  }, [messages, busy]);

  // Analytics: one "chat_open" event per page visit (Admin → Tracking turns it into GA4/Meta/Clarity events).
  const opened = useRef(false);
  useEffect(() => {
    if (view === "closed" || opened.current) return;
    opened.current = true;
    const w = window as unknown as { dataLayer?: unknown[] };
    (w.dataLayer = w.dataLayer || []).push({ event: "chat_open" });
  }, [view]);

  // Phones: the chat is its own full screen. Lock the page behind it and fit the screen above the keyboard.
  useEffect(() => {
    if (view !== "drawer" || !isPhone()) return;
    const el = drawerRef.current;
    const vv = window.visualViewport;
    const root = document.documentElement;
    const prev = root.style.overflow;
    root.style.overflow = "hidden";
    // iOS Safari shows page content in the strip under its address bar while the keyboard is up; hide the page.
    root.classList.add("ai-open");
    const fit = () => {
      if (!el || !vv) return;
      el.style.height = `${vv.height}px`;
      el.style.top = `${vv.offsetTop}px`;
      const up = vv.height < window.innerHeight - 120;
      setKeyboard(up);
      // Keyboard just opened: keep the latest message in view above it.
      if (up) requestAnimationFrame(() => listRef.current?.scrollTo({ top: listRef.current.scrollHeight }));
    };
    fit();
    vv?.addEventListener("resize", fit);
    vv?.addEventListener("scroll", fit);
    return () => {
      root.style.overflow = prev;
      root.classList.remove("ai-open");
      vv?.removeEventListener("resize", fit);
      vv?.removeEventListener("scroll", fit);
      setKeyboard(false);
      if (el) {
        el.style.height = "";
        el.style.top = "";
      }
    };
  }, [view]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [messages, view]);

  // Full bar once the stats line is gone and the footer is not yet in view.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const strip = document.getElementById("at-a-glance");
      const footer = document.querySelector("footer");
      const pastStrip = strip ? strip.getBoundingClientRect().bottom < 0 : window.scrollY > window.innerHeight * 0.6;
      const footerVisible = !!footer && footer.getBoundingClientRect().top < window.innerHeight - 40;
      setRoomy(pastStrip && !footerVisible);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  // Other buttons open the assistant; hovering a work card offers that project.
  useEffect(() => {
    const onOpen = (e: Event) => {
      setForced(true);
      setView((v) => (v === "drawer" || isPhone() ? "drawer" : "panel"));
      const q = (e as CustomEvent<{ question?: string } | null>).detail?.question;
      if (q) setTimeout(() => sendRef.current(q), 0);
      else if (!isPhone()) setTimeout(() => barInput.current?.focus(), 50);
    };
    let clear: ReturnType<typeof setTimeout> | undefined;
    const onHint = (e: Event) => {
      const project = (e as CustomEvent<AiHint>).detail.project;
      clearTimeout(clear);
      if (project) setHint(project);
      else clear = setTimeout(() => setHint(null), 5000);
    };
    window.addEventListener("open-ai-chat", onOpen);
    window.addEventListener(AI_HINT_EVENT, onHint);
    return () => {
      window.removeEventListener("open-ai-chat", onOpen);
      window.removeEventListener(AI_HINT_EVENT, onHint);
      clearTimeout(clear);
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setView("closed");
      setForced(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    // On phones don't pop the keyboard over the conversation; the visitor taps the box when ready.
    if (view === "drawer" && !isPhone()) drawerInput.current?.focus();
  }, [view]);

  async function send(text: string) {
    const q = text.trim();
    if (!q || busy) return;
    const next = [...history, { role: "user" as const, content: q }];
    setInput("");
    if (isPhone()) drawerInput.current?.blur(); // drop the keyboard so the answer has the screen
    // Asked already in this chat: show that answer again instead of a new AI call.
    const prevIdx = history.findIndex((m, i) => m.role === "user" && norm(m.content) === norm(q) && history[i + 1]?.role === "assistant");
    if (prevIdx >= 0) {
      const leads = ["As I shared earlier:", "Like I mentioned a moment ago:", "Sure, here it is again:"];
      const lead = leads[history.filter((m) => m.role === "user" && norm(m.content) === norm(q)).length % leads.length];
      setMessages([GREETING, ...next, { role: "assistant", content: `${lead}\n\n${history[prevIdx + 1].content}` }]);
      setView((v) => (v === "drawer" || isPhone() ? "drawer" : "panel"));
      return;
    }
    setMessages([GREETING, ...next, { role: "assistant", content: "" }]);
    setBusy(true);
    setView((v) => (v === "drawer" || isPhone() || next.length + 1 >= DRAWER_AFTER_MESSAGES ? "drawer" : "panel"));
    let acc = "";
    try {
      const res = await fetch("/api/chat/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next.slice(-6) }),
      });
      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error ?? "Something went wrong.");
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        acc += decoder.decode(value, { stream: true });
        setMessages((m) => [...m.slice(0, -1), { role: "assistant", content: acc }]);
        if (acc.length > DRAWER_AFTER_CHARS) setView("drawer");
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Something went wrong.";
      setMessages((m) => [...m.slice(0, -1), { role: "assistant", content: `${msg} You can email hello@aliaziz.design instead.` }]);
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    sendRef.current = send;
  });

  const submitBar = () => {
    if (input.trim()) send(input);
    else if (hint) send(`What did you do on ${hint}?`);
  };
  const close = () => {
    setView("closed");
    setForced(false);
  };
  const newChat = () => {
    if (busy) return;
    setMessages([GREETING]);
    try {
      sessionStorage.removeItem(STORE_KEY);
    } catch {}
  };
  const placeholder = hint ? `Ask about ${hint}…` : "Ask my AI about my work…";

  const thread = (
    <div
      ref={listRef}
      onClickCapture={(e) => {
        // Opening a page on this site (case study, Hire me…) minimises the chat so the page is visible; the chat is kept.
        const a = (e.target as HTMLElement).closest("a");
        const href = a?.getAttribute("href") ?? "";
        if (href.startsWith("/") && !href.endsWith(".pdf") && a?.target !== "_blank") {
          setView("closed");
          setForced(false);
        }
      }}
      onPointerDown={(e) => {
        if (isPhone() && !(e.target as HTMLElement).closest("button,a")) drawerInput.current?.blur();
      }}
      className="flex-1 space-y-3 overflow-y-auto overscroll-contain px-4 py-4"
      aria-live="polite"
    >
      {messages.map((m, i) => (
        <div key={i} className={m.role === "user" ? "flex justify-end" : "flex"}>
          {m.role === "user" ? (
            <p className="max-w-[88%] rounded-[14px] bg-ink px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap text-white">{m.content}</p>
          ) : (
            <div className="max-w-[92%] rounded-[14px] bg-surface px-4 py-3 text-[14.5px] leading-[1.6] text-ink">
              {m.content ? <ChatMarkdown text={m.content} labels={labels} calendly={calendly} /> : <span className="ai-dots text-muted">Thinking</span>}
            </div>
          )}
        </div>
      ))}
      {history.length === 0 && (
        <div className="flex flex-wrap gap-2 pt-1">
          {STARTERS.map((s) => (
            <button key={s} type="button" onClick={() => send(s)} className="min-h-11 rounded-full border border-line px-4 py-2 text-sm text-ink transition-colors hover:border-ink sm:min-h-0 sm:px-3 sm:py-1.5 sm:text-xs">
              {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Docked composer (hidden while the drawer is open) */}
      <div
        className={`fixed bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 transition-[left,right,width,transform,opacity] duration-500 ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none sm:bottom-6 ${
          view === "drawer" ? "pointer-events-none translate-y-6 opacity-0" : "opacity-100"
        } ${expanded ? "right-3 left-3 sm:right-auto sm:left-1/2 sm:w-[min(640px,calc(100vw-3rem))] sm:-translate-x-1/2" : "right-4 left-auto w-auto sm:right-6"}`}
      >
        {/* Answer panel above the bar */}
        {view === "panel" && (
          <section
            id="ai-chat"
            role="dialog"
            aria-label="Ask Ali's AI assistant"
            className="absolute inset-x-0 bottom-full mb-3 flex max-h-[min(460px,60dvh)] flex-col overflow-hidden rounded-[18px] border border-line bg-white shadow-[0_24px_60px_-16px_rgb(0_0_0/0.3)]"
          >
            <header className="flex items-center gap-2 border-b border-line px-4 py-2.5">
              <Avatar className="size-6" />
              <p className="flex-1 text-sm font-semibold text-ink">Ali&apos;s AI</p>
              <button type="button" onClick={() => setView("drawer")} className="rounded-full px-2.5 py-1 text-xs font-medium text-muted hover:bg-surface hover:text-ink">
                Expand
              </button>
              <button type="button" onClick={close} aria-label="Close" className="grid size-9 place-items-center rounded-full text-muted hover:bg-surface hover:text-ink">
                ✕
              </button>
            </header>
            {thread}
          </section>
        )}

        {/* Phones: two thumb-sized actions, the main conversion path always in reach */}
        {expanded && (
          <div className="flex gap-2 sm:hidden">
            <button type="button" onClick={() => setView("drawer")} className="ai-ring h-12 flex-1 rounded-full">
              <span className="flex h-full items-center justify-center gap-2 rounded-full bg-white px-4 text-[15px] font-semibold text-ink">
                <Avatar className="size-6" />
                <span className="truncate">{hint ? `Ask about ${hint}` : history.length ? "Continue chat" : "Ask my AI"}</span>
              </span>
            </button>
            <a
              href={calendly}
              className="flex h-12 flex-1 items-center justify-center gap-1.5 rounded-full bg-ink px-4 text-[15px] font-semibold text-white shadow-[0_10px_30px_-10px_rgb(0_0_0/0.5)]"
            >
              Book a call
              <svg viewBox="0 0 16 16" className="size-3.5" fill="none" aria-hidden="true">
                <path d="M4 12 12 4M6 4h6v6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </a>
          </div>
        )}

        {expanded ? (
          <form
            className="ai-ring hidden rounded-full sm:block"
            onSubmit={(e) => {
              e.preventDefault();
              submitBar();
            }}
          >
            <div className="flex items-center gap-2 rounded-full bg-white py-1.5 pr-1.5 pl-4">
              <Spark className="size-[18px] shrink-0 text-[#7c5cff]" />
              <label htmlFor="ai-bar-input" className="sr-only">
                Ask my AI
              </label>
              <input
                id="ai-bar-input"
                ref={barInput}
                value={input}
                maxLength={600}
                autoComplete="off"
                onChange={(e) => setInput(e.target.value)}
                onFocus={() => setView((v) => (v === "closed" ? "panel" : v))}
                placeholder={placeholder}
                className="min-w-0 flex-1 bg-transparent py-2 text-base text-ink outline-none sm:text-[15px] placeholder:text-muted focus-visible:outline-none"
              />
              <button
                type="submit"
                disabled={busy || (!input.trim() && !hint)}
                aria-label="Send"
                className="grid size-10 shrink-0 place-items-center rounded-full bg-ink text-white transition-opacity disabled:opacity-30"
              >
                <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M8 13V3M3.5 7.5 8 3l4.5 4.5" />
                </svg>
              </button>
            </div>
          </form>
        ) : (
          <button
            type="button"
            onClick={() => {
              setForced(true);
              if (isPhone()) return setView("drawer");
              setView("panel");
              setTimeout(() => barInput.current?.focus(), 60);
            }}
            className="ai-ring min-h-11 rounded-full"
          >
            <span className="flex items-center gap-2 rounded-full bg-ink px-4 py-3 text-sm font-semibold text-white">
              <Avatar className="-my-1 -ml-1.5 size-6 ring-2 ring-white/20" />
              <span className="max-w-[60vw] truncate">{hint ? `Ask about ${hint}` : history.length ? "Continue chat" : "Ask my AI"}</span>
            </span>
          </button>
        )}
      </div>

      {/* Side drawer for longer conversations. Phones: a full screen, with a solid layer behind so no page shows around the keyboard */}
      <div
        aria-hidden={view !== "drawer"}
        onClick={close}
        className={`fixed inset-0 z-50 bg-white transition-opacity duration-300 sm:bg-ink/10 sm:backdrop-blur-[2px] ${view === "drawer" ? "opacity-100" : "pointer-events-none opacity-0"}`}
      />
      <section
        id="ai-drawer"
        role="dialog"
        aria-label="Conversation with Ali's AI assistant"
        aria-hidden={view !== "drawer"}
        inert={view !== "drawer"}
        ref={drawerRef}
        className={`fixed inset-x-0 top-0 z-[60] flex h-dvh flex-col overflow-hidden bg-white pt-[env(safe-area-inset-top)] shadow-[0_0_60px_-10px_rgb(0_0_0/0.35)] transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)] motion-reduce:transition-none sm:inset-y-3 sm:right-3 sm:left-auto sm:h-auto sm:w-[440px] sm:rounded-[22px] ${
          view === "drawer" ? "translate-y-0 sm:translate-x-0" : "translate-y-full sm:translate-x-[110%] sm:translate-y-0"
        }`}
      >
        <div className="ai-glow-line h-1 w-full shrink-0" aria-hidden="true" />
        <header className="flex items-center gap-2 border-b border-line py-3 pr-3 pl-2 sm:gap-3 sm:px-5 sm:py-4">
          {/* Phones: minimise back to the page; the conversation is kept */}
          <button type="button" onClick={close} aria-label="Minimise chat" className="grid size-11 shrink-0 place-items-center rounded-full text-muted hover:bg-surface hover:text-ink sm:hidden">
            <svg viewBox="0 0 16 16" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M4 6l4 4 4-4" />
            </svg>
          </button>
          <span className="relative">
            <Avatar className="size-10" />
            <span className="absolute right-0 bottom-0 size-2.5 rounded-full bg-[#22c55e] ring-2 ring-white" aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-bold text-ink">Ali&apos;s AI</span>
            <span className="block truncate text-xs text-muted">Answers as me, from my site · may make mistakes</span>
          </span>
          {history.length > 0 && (
            <button type="button" onClick={newChat} disabled={busy} className="rounded-full px-3 py-2 text-xs font-medium text-muted hover:bg-surface hover:text-ink disabled:opacity-40">
              New chat
            </button>
          )}
          <button type="button" onClick={() => setView("panel")} className="hidden rounded-full px-3 py-1.5 text-xs font-medium text-muted hover:bg-surface hover:text-ink sm:inline-flex">
            Minimise
          </button>
          <button type="button" onClick={close} aria-label="Close" className="grid size-11 place-items-center rounded-full text-lg text-muted hover:bg-surface hover:text-ink sm:size-9 sm:text-base">
            ✕
          </button>
        </header>
        {view !== "panel" && thread}
        <form
          className={`border-t border-line p-3 ${keyboard ? "pb-2" : "pb-[max(0.75rem,env(safe-area-inset-bottom))]"}`}
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
        >
          <div className="ai-ring rounded-[18px]">
            <div className="flex items-end gap-2 rounded-[17px] bg-white p-1.5 pl-3">
              <label htmlFor="ai-drawer-input" className="sr-only">
                Your question
              </label>
              <textarea
                id="ai-drawer-input"
                ref={drawerInput}
                rows={1}
                maxLength={600}
                enterKeyHint="send"
                autoComplete="off"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    send(input);
                  }
                }}
                placeholder={history.length ? "Ask a follow-up…" : "Ask me anything about my work…"}
                className="max-h-32 flex-1 resize-none bg-transparent py-2 text-base outline-none sm:text-sm placeholder:text-muted focus-visible:outline-none"
              />
              <button type="submit" disabled={busy || !input.trim()} aria-label="Send" className="grid size-11 shrink-0 place-items-center rounded-full bg-ink text-white disabled:opacity-30 sm:size-9">
                <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M8 13V3M3.5 7.5 8 3l4.5 4.5" />
                </svg>
              </button>
            </div>
          </div>
        </form>
      </section>
    </>
  );
}
