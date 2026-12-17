import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { OpenChatButton } from "./open-chat-button";
import { Arrow, Container } from "./ui";
import { profile } from "@/lib/site";

const ROW =
  "group flex w-full items-center gap-4 rounded-2xl border border-line bg-white p-4 text-left transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:border-ink/20 hover:shadow-[0_16px_32px_-20px_rgb(0_0_0/0.35)] sm:p-5";

function Row({ icon, title, sub }: { icon: ReactNode; title: string; sub: string }) {
  return (
    <>
      <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-surface text-ink transition-colors group-hover:bg-ink group-hover:text-white">{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold text-ink">{title}</span>
        <span className="block truncate text-sm text-muted">{sub}</span>
      </span>
      <Arrow className="shrink-0 text-ink/40 transition-[transform,color] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-ink" />
    </>
  );
}

const icon = "size-5";

/** Closing call to action: who I am, plus three ways to start (call, email, AI assistant). */
export function CtaBand() {
  return (
    <section className="mt-28">
      <Container>
        <div className="relative overflow-hidden rounded-[24px] border border-line bg-surface-2 px-6 py-10 sm:px-10 sm:py-14 lg:px-14">
          <div aria-hidden="true" className="absolute -top-32 -right-24 size-[420px] rounded-full bg-[#2f5bea]/10 blur-3xl" />
          <div className="relative grid grid-cols-[minmax(0,1fr)] items-center gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-14">
            <div>
              <div className="flex items-center gap-3">
                <span className="relative">
                  <Image src="/ali-headshot.webp" alt="" width={56} height={56} className="size-14 rounded-full object-cover ring-4 ring-white" />
                  <span aria-hidden="true" className="absolute right-0 bottom-0 size-3.5 rounded-full border-2 border-white bg-emerald-500" />
                </span>
                <span className="text-sm">
                  <span className="block font-semibold text-ink">{profile.name}</span>
                  <span className="text-muted">Open to select roles &amp; projects</span>
                </span>
              </div>
              <h2 className="mt-7 text-[2rem] leading-[1.1] font-semibold tracking-[-0.02em] text-balance sm:text-[2.6rem]">
                Building an AI product? <span className="text-[#6f6f6a] dark:text-[#8e8e89]">Let&apos;s make it one people trust.</span>
              </h2>
              <p className="mt-5 max-w-lg text-base leading-relaxed text-muted sm:text-lg">
                Tell me what you&apos;re building and where it&apos;s stuck. You&apos;ll talk to me directly — no account managers, no hand-offs.
              </p>
            </div>

            <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-3">
              <a href={profile.bookCall} className={ROW}>
                <Row
                  title="Book a 1:1 call"
                  sub="15 minutes, Google Meet"
                  icon={
                    <svg viewBox="0 0 24 24" className={icon} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
                      <rect x="3.5" y="5" width="17" height="15" rx="3" />
                      <path d="M3.5 10h17M8 3v4M16 3v4" />
                    </svg>
                  }
                />
              </a>
              <a href={`mailto:${profile.email}`} className={ROW}>
                <Row
                  title="Send an email"
                  sub={profile.email}
                  icon={
                    <svg viewBox="0 0 24 24" className={icon} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <rect x="3" y="5" width="18" height="14" rx="3" />
                      <path d="m4 7 8 6 8-6" />
                    </svg>
                  }
                />
              </a>
              <OpenChatButton className={ROW}>
                <Row
                  title="Ask my AI assistant"
                  sub="Instant answers about my work & availability"
                  icon={
                    <svg viewBox="0 0 24 24" className={icon} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z" />
                      <path d="M18.5 15.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z" />
                    </svg>
                  }
                />
              </OpenChatButton>
              <Link href="/contact/" className="mt-1 py-2 text-center text-sm text-muted underline decoration-ink/20 underline-offset-4 hover:text-ink">
                Prefer a form? Send a message
              </Link>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
