import Link from "next/link";
import { HeroGlyphs } from "./hero-glyphs";
import { ClientLogos } from "./logo-strip";
import { PhotoStack } from "./photo-stack";
import { Button, Container } from "./ui";
import { profile } from "@/lib/site";

const d = (ms: number) => ({ "--d": `${ms}ms` }) as React.CSSProperties;

export function Hero() {
  return (
    <section className="hero-fold relative flex flex-col overflow-hidden">
      <HeroGlyphs />
      <Container className="relative z-10 flex flex-1 flex-col items-center justify-center text-center">
        {/* Availability: the first thing a hiring manager or client needs to know */}
        <Link
          href="/hire/"
          className="rise group mx-auto mb-[var(--g1)] inline-flex items-center gap-2.5 rounded-full border border-brand-200 bg-white py-1.5 pr-2 pl-3.5 text-sm font-medium text-ink shadow-[0_1px_2px_rgb(0_0_0/0.04)] transition-colors hover:border-ink/30"
          style={d(0)}
        >
          <span className="relative flex size-2" aria-hidden="true">
                        <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
          </span>
          <span>
            Open to select roles &amp; projects
          </span>
          <span className="rounded-full bg-surface px-2.5 py-0.5 text-[13px] font-semibold transition-colors group-hover:bg-ink group-hover:text-white dark:bg-[#2f5bea] dark:text-[#fff] dark:group-hover:bg-[#4a6ff0] dark:group-hover:text-[#fff]">
            Role fit →
          </span>
        </Link>

        {/* Role first (what recruiters search for), value second (what clients buy) */}
        <h1 className="rise mx-auto max-w-5xl text-[2rem] leading-[1.15] font-medium tracking-[-0.02em] text-balance sm:text-[2.75rem] lg:text-[3.1rem]" style={d(80)}>
          AI&#8209;Native Product Designer Bridging
          <br className="hidden sm:block" /> Strategy, UX &amp;{" "}
          <span className="whitespace-nowrap">Production Code</span>
        </h1>

        <div className="rise-move relative mx-auto mt-[var(--g2)] w-fit max-w-full">
          <PhotoStack />
        </div>

        <div className="rise mt-[var(--g4)] flex flex-wrap items-center justify-center gap-x-8 gap-y-3" style={d(300)}>
          <Button href="/work/" variant="brand" className="px-6 py-3.5 text-base">
            View selected work
          </Button>
          <Button href={profile.bookCall} variant="link" className="text-base">
            Book a 15-min intro call
          </Button>
        </div>
      </Container>

      <div className="rise relative z-10 w-full pt-[var(--g3)]" style={d(380)}>
        <ClientLogos />
      </div>
    </section>
  );
}
